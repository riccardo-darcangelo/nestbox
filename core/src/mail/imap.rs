use super::{MailSource, RawMessage};
use crate::error::{CoreError, Result};
use crate::model::FolderRole;
use ::imap::types::Flag;

pub struct ImapSource {
    host: String,
    port: u16,
    user: String,
    pass: String,
}

impl ImapSource {
    pub fn new(host: &str, port: u16, user: &str, pass: &str) -> Self {
        Self {
            host: host.into(),
            port,
            user: user.into(),
            pass: pass.into(),
        }
    }

    fn session(&self) -> Result<::imap::Session<native_tls::TlsStream<std::net::TcpStream>>> {
        let tls = native_tls::TlsConnector::builder()
            .build()
            .map_err(CoreError::imap)?;
        let client = ::imap::connect((self.host.as_str(), self.port), &self.host, &tls)
            .map_err(CoreError::imap)?;
        client
            .login(&self.user, &self.pass)
            .map_err(|(e, _)| CoreError::imap(e))
    }

    /// Store a copy of a sent message in the account's Sent mailbox (best-effort).
    pub fn append_sent(&self, raw: &[u8]) -> Result<()> {
        let mut session = self.session()?;
        let names: Vec<String> = {
            let listed = session.list(Some(""), Some("*")).map_err(CoreError::imap)?;
            listed.iter().map(|n| n.name().to_string()).collect()
        };
        let sent = names
            .into_iter()
            .find(|n| matches!(FolderRole::classify(n), FolderRole::Sent));
        let res = match sent {
            Some(mbox) => session
                .append_with_flags(&mbox, raw, &[Flag::Seen])
                .map_err(CoreError::imap),
            None => Ok(()),
        };
        let _ = session.logout();
        res
    }
}

impl MailSource for ImapSource {
    fn list_mailboxes(&self) -> Result<Vec<String>> {
        let mut session = self.session()?;
        let names = session.list(Some(""), Some("*")).map_err(CoreError::imap)?;
        let out = names.iter().map(|n| n.name().to_string()).collect();
        let _ = session.logout();
        Ok(out)
    }

    fn fetch_recent(&self, mailbox: &str, limit: u32) -> Result<Vec<RawMessage>> {
        let mut session = self.session()?;
        let mbox = session.select(mailbox).map_err(CoreError::imap)?;
        let total = mbox.exists;
        if total == 0 {
            let _ = session.logout();
            return Ok(vec![]);
        }
        let start = total.saturating_sub(limit).saturating_add(1);
        let fetches = session
            .fetch(format!("{start}:{total}"), "(UID FLAGS RFC822)")
            .map_err(CoreError::imap)?;
        let mut out = Vec::new();
        for f in fetches.iter() {
            let Some(body) = f.body() else { continue };
            out.push(RawMessage {
                uid: f.uid.unwrap_or(0),
                seen: f.flags().iter().any(|fl| matches!(fl, Flag::Seen)),
                flagged: f.flags().iter().any(|fl| matches!(fl, Flag::Flagged)),
                body: body.to_vec(),
            });
        }
        let _ = session.logout();
        Ok(out)
    }
}
