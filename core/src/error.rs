#[derive(Debug, thiserror::Error)]
pub enum CoreError {
    #[error("database error: {0}")]
    Db(#[from] rusqlite::Error),

    #[error("migration error: {0}")]
    Migration(String),

    #[error("IMAP error: {0}")]
    Imap(String),

    #[error("SMTP error: {0}")]
    Smtp(String),

    #[error("could not parse message: {0}")]
    Parse(String),

    #[error("keychain error: {0}")]
    Secret(String),

    #[error("not found: {0}")]
    NotFound(String),

    #[error("invalid input: {0}")]
    Invalid(String),

    #[error("internal error: {0}")]
    Internal(String),
}

pub type Result<T> = std::result::Result<T, CoreError>;

impl CoreError {
    pub fn imap(e: impl std::fmt::Display) -> Self {
        CoreError::Imap(e.to_string())
    }
    pub fn smtp(e: impl std::fmt::Display) -> Self {
        CoreError::Smtp(e.to_string())
    }
}

// Errors cross the Tauri IPC boundary as plain strings.
impl serde::Serialize for CoreError {
    fn serialize<S: serde::Serializer>(&self, s: S) -> std::result::Result<S::Ok, S::Error> {
        s.serialize_str(&self.to_string())
    }
}
