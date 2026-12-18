pub mod db;
pub mod error;
pub mod mail;
pub mod model;
pub mod secret;
pub mod sync;

pub use error::{CoreError, Result};
pub use model::*;

use db::Database;
use mail::{MailSource, imap::ImapSource, smtp};
use secret::SecretStore;
use std::path::Path;

const FETCH_LIMIT: u32 = 50;

/// The whole native backend behind one type. Tauri commands call these methods.
pub struct Core<S: SecretStore> {
    pub db: Database,
    pub secrets: S,
}

impl<S: SecretStore> Core<S> {
    pub fn open(db_path: &Path, secrets: S) -> Result<Self> {
        Ok(Self {
            db: Database::open(db_path)?,
            secrets,
        })
    }

    pub fn list_accounts(&self) -> Result<Vec<Account>> {
        self.db.list_accounts()
    }

    pub fn list_folders(&self, account_id: &str) -> Result<Vec<MailFolder>> {
        self.db.list_folders(account_id)
    }

    pub fn list_messages(&self, folder_id: &str) -> Result<Vec<MessageSummary>> {
        self.db.list_messages(folder_id)
    }

    pub fn open_message(&self, id: &str, load_remote: bool) -> Result<MessageBody> {
        let (text, html) = self.db.message_body(id)?;
        Ok(MessageBody {
            id: id.into(),
            text,
            html,
            remote_blocked: !load_remote,
        })
    }

    /// Insert the account, store its secret, and do a first sync. Rolls back on failure.
    pub fn add_account(&self, account: NewAccount, secret: &str) -> Result<Account> {
        let source = ImapSource::new(
            &account.imap_host,
            account.imap_port,
            &account.email,
            secret,
        );
        self.add_account_with(account, secret, &source)
    }

    /// `add_account` with an explicit mail source. Injection point for tests.
    pub fn add_account_with(
        &self,
        account: NewAccount,
        secret: &str,
        source: &impl MailSource,
    ) -> Result<Account> {
        account.validate()?;
        let id = uuid::Uuid::new_v4().to_string();
        let created = self.db.insert_account(&id, &account)?;
        self.secrets.store(&id, secret)?;
        if let Err(e) = sync::sync_account(&self.db, &id, source, FETCH_LIMIT) {
            let _ = self.secrets.delete(&id);
            let _ = self.db.delete_account(&id);
            return Err(e);
        }
        Ok(created)
    }

    pub fn sync_account(&self, account_id: &str) -> Result<SyncReport> {
        let (imap_host, imap_port, _, _, email) = self.db.account_endpoint(account_id)?;
        let secret = self.secrets.load(account_id)?;
        let source = ImapSource::new(&imap_host, imap_port, &email, &secret);
        self.sync_with(account_id, &source)
    }

    /// `sync_account` with an explicit mail source. Injection point for tests.
    pub fn sync_with(&self, account_id: &str, source: &impl MailSource) -> Result<SyncReport> {
        sync::sync_account(&self.db, account_id, source, FETCH_LIMIT)
    }

    pub fn send_message(&self, draft: Draft) -> Result<()> {
        let (imap_host, imap_port, smtp_host, smtp_port, email) =
            self.db.account_endpoint(&draft.account_id)?;
        let secret = self.secrets.load(&draft.account_id)?;
        let raw = smtp::send(&smtp_host, smtp_port, &email, &secret, &email, &draft)?;
        // best-effort: keep a copy in the Sent mailbox; a failure must not fail the send
        let source = ImapSource::new(&imap_host, imap_port, &email, &secret);
        let _ = source.append_sent(&raw);
        Ok(())
    }
}
