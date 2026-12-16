use crate::secrets::KeyringSecrets;
use nestbox_core::Core;
use nestbox_core::error::CoreError;
use nestbox_core::model::{
    Account, Draft, MailFolder, MessageBody, MessageSummary, NewAccount, SyncReport,
};
use std::sync::Arc;
use tauri::State;

pub type App = Arc<Core<KeyringSecrets>>;
pub struct AppState(pub App);

type R<T> = std::result::Result<T, CoreError>;

/// Run blocking core work off the UI thread.
async fn run<T, F>(core: App, f: F) -> R<T>
where
    T: Send + 'static,
    F: FnOnce(&Core<KeyringSecrets>) -> R<T> + Send + 'static,
{
    tauri::async_runtime::spawn_blocking(move || f(&core))
        .await
        .map_err(|e| CoreError::Internal(e.to_string()))?
}

#[tauri::command]
pub async fn list_accounts(state: State<'_, AppState>) -> R<Vec<Account>> {
    run(state.0.clone(), |c| c.list_accounts()).await
}

#[tauri::command]
pub async fn add_account(
    state: State<'_, AppState>,
    account: NewAccount,
    secret: String,
) -> R<Account> {
    run(state.0.clone(), move |c| c.add_account(account, &secret)).await
}

#[tauri::command]
pub async fn list_folders(state: State<'_, AppState>, account_id: String) -> R<Vec<MailFolder>> {
    run(state.0.clone(), move |c| c.list_folders(&account_id)).await
}

#[tauri::command]
pub async fn list_messages(
    state: State<'_, AppState>,
    folder_id: String,
) -> R<Vec<MessageSummary>> {
    run(state.0.clone(), move |c| c.list_messages(&folder_id)).await
}

#[tauri::command]
pub async fn open_message(
    state: State<'_, AppState>,
    message_id: String,
    load_remote: bool,
) -> R<MessageBody> {
    run(state.0.clone(), move |c| {
        c.open_message(&message_id, load_remote)
    })
    .await
}

#[tauri::command]
pub async fn sync_account(state: State<'_, AppState>, account_id: String) -> R<SyncReport> {
    run(state.0.clone(), move |c| c.sync_account(&account_id)).await
}

#[tauri::command]
pub async fn send_message(state: State<'_, AppState>, draft: Draft) -> R<()> {
    run(state.0.clone(), move |c| c.send_message(draft)).await
}
