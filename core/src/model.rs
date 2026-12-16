//! Domain types shared with the frontend. Serialized as camelCase so the Angular

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum FolderRole {
    Inbox,
    Sent,
    Drafts,
    Archive,
    Trash,
    Spam,
    Custom,
}

impl FolderRole {
    pub fn as_str(&self) -> &'static str {
        match self {
            FolderRole::Inbox => "inbox",
            FolderRole::Sent => "sent",
            FolderRole::Drafts => "drafts",
            FolderRole::Archive => "archive",
            FolderRole::Trash => "trash",
            FolderRole::Spam => "spam",
            FolderRole::Custom => "custom",
        }
    }

    /// Classify a mailbox by its IMAP path/name.
    pub fn classify(path: &str) -> FolderRole {
        let p = path.to_ascii_lowercase();
        if p == "inbox" {
            FolderRole::Inbox
        } else if p.contains("sent") {
            FolderRole::Sent
        } else if p.contains("draft") {
            FolderRole::Drafts
        } else if p.contains("archive") {
            FolderRole::Archive
        } else if p.contains("trash") || p.contains("deleted") || p.contains("papierkorb") {
            FolderRole::Trash
        } else if p.contains("spam") || p.contains("junk") {
            FolderRole::Spam
        } else {
            FolderRole::Custom
        }
    }
}

impl From<String> for FolderRole {
    fn from(s: String) -> Self {
        match s.as_str() {
            "inbox" => FolderRole::Inbox,
            "sent" => FolderRole::Sent,
            "drafts" => FolderRole::Drafts,
            "archive" => FolderRole::Archive,
            "trash" => FolderRole::Trash,
            "spam" => FolderRole::Spam,
            _ => FolderRole::Custom,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Account {
    pub id: String,
    pub email: String,
    pub display_name: String,
    pub color: String,
    pub imap_host: String,
    pub imap_port: u16,
    pub smtp_host: String,
    pub smtp_port: u16,
    pub auth_kind: String,
    pub unread: i64,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NewAccount {
    pub email: String,
    pub display_name: String,
    pub color: String,
    pub imap_host: String,
    pub imap_port: u16,
    pub smtp_host: String,
    pub smtp_port: u16,
    pub auth_kind: String,
}

impl NewAccount {
    pub fn validate(&self) -> crate::error::Result<()> {
        use crate::error::CoreError;
        if !self.email.contains('@') {
            return Err(CoreError::Invalid("E-Mail-Adresse ungültig".into()));
        }
        if self.imap_host.is_empty() || self.smtp_host.is_empty() {
            return Err(CoreError::Invalid("Server dürfen nicht leer sein".into()));
        }
        if self.imap_port == 0 || self.smtp_port == 0 {
            return Err(CoreError::Invalid("Ports müssen gesetzt sein".into()));
        }
        Ok(())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MailFolder {
    pub id: String,
    pub account_id: String,
    pub name: String,
    pub path: String,
    pub role: String,
    pub unread: i64,
    pub total: i64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MessageSummary {
    pub id: String,
    pub account_id: String,
    pub folder_id: String,
    pub subject: String,
    pub from_name: String,
    pub from_address: String,
    pub preview: String,
    pub date: String,
    pub seen: bool,
    pub flagged: bool,
    pub has_attachments: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MessageBody {
    pub id: String,
    pub html: Option<String>,
    pub text: Option<String>,
    pub remote_blocked: bool,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Draft {
    pub account_id: String,
    pub to: String,
    #[serde(default)]
    pub cc: Option<String>,
    #[serde(default)]
    pub bcc: Option<String>,
    pub subject: String,
    pub body: String,
}

#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SyncReport {
    pub folders: usize,
    pub new_messages: usize,
    pub updated_messages: usize,
}
