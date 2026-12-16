pub mod imap;
pub mod message;
pub mod smtp;

use crate::error::Result;

pub struct RawMessage {
    pub uid: u32,
    pub seen: bool,
    pub flagged: bool,
    pub body: Vec<u8>,
}

/// Where messages come from. Real impl is `imap::ImapSource`; tests use a fake,
/// which is why the sync engine depends on this and not on IMAP directly.
pub trait MailSource {
    fn list_mailboxes(&self) -> Result<Vec<String>>;
    fn fetch_recent(&self, mailbox: &str, limit: u32) -> Result<Vec<RawMessage>>;
}
