use keyring::Entry;
use nestbox_core::error::{CoreError, Result};
use nestbox_core::secret::SecretStore;

const SERVICE: &str = "de.darcdesign.nestbox";

/// Keyring-backed secret store: account passwords/tokens live in the OS keychain.
pub struct KeyringSecrets;

fn entry(account_id: &str) -> Result<Entry> {
    Entry::new(SERVICE, account_id).map_err(|e| CoreError::Secret(e.to_string()))
}

impl SecretStore for KeyringSecrets {
    fn store(&self, account_id: &str, secret: &str) -> Result<()> {
        entry(account_id)?
            .set_password(secret)
            .map_err(|e| CoreError::Secret(e.to_string()))
    }
    fn load(&self, account_id: &str) -> Result<String> {
        entry(account_id)?
            .get_password()
            .map_err(|e| CoreError::Secret(e.to_string()))
    }
    fn delete(&self, account_id: &str) -> Result<()> {
        entry(account_id)?
            .delete_credential()
            .map_err(|e| CoreError::Secret(e.to_string()))
    }
}
