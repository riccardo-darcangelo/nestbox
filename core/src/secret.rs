use crate::error::Result;

/// Abstracts where account secrets live. The Tauri app binds this to the OS
/// keychain; tests use an in-memory implementation.
pub trait SecretStore: Send + Sync {
    fn store(&self, account_id: &str, secret: &str) -> Result<()>;
    fn load(&self, account_id: &str) -> Result<String>;
    fn delete(&self, account_id: &str) -> Result<()>;
}

#[derive(Default)]
pub struct InMemorySecretStore {
    map: std::sync::Mutex<std::collections::HashMap<String, String>>,
}

impl SecretStore for InMemorySecretStore {
    fn store(&self, account_id: &str, secret: &str) -> Result<()> {
        self.map
            .lock()
            .unwrap()
            .insert(account_id.into(), secret.into());
        Ok(())
    }
    fn load(&self, account_id: &str) -> Result<String> {
        self.map
            .lock()
            .unwrap()
            .get(account_id)
            .cloned()
            .ok_or_else(|| crate::error::CoreError::NotFound(format!("secret for {account_id}")))
    }
    fn delete(&self, account_id: &str) -> Result<()> {
        self.map.lock().unwrap().remove(account_id);
        Ok(())
    }
}
