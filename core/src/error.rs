//! A single rich error type for the whole core. Every fallible operation returns

#[derive(Debug, thiserror::Error)]
pub enum CoreError {
    #[error("Datenbankfehler: {0}")]
    Db(#[from] rusqlite::Error),

    #[error("Migrationsfehler: {0}")]
    Migration(String),

    #[error("IMAP-Fehler: {0}")]
    Imap(String),

    #[error("SMTP-Fehler: {0}")]
    Smtp(String),

    #[error("Konnte Nachricht nicht verarbeiten: {0}")]
    Parse(String),

    #[error("Schlüsselbund-Fehler: {0}")]
    Secret(String),

    #[error("Nicht gefunden: {0}")]
    NotFound(String),

    #[error("Ungültige Eingabe: {0}")]
    Invalid(String),

    #[error("Interner Fehler: {0}")]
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
