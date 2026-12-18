mod commands;
mod secrets;

use commands::AppState;
use nestbox_core::Core;
use secrets::KeyringSecrets;
use std::sync::Arc;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&dir)?;
            let core = Core::open(&dir.join("nestbox.sqlite"), KeyringSecrets)?;
            app.manage(AppState(Arc::new(core)));
            #[cfg(desktop)]
            {
                // Auto-update from GitHub releases; degrade gracefully if unconfigured.
                let _ = app.handle().plugin(tauri_plugin_updater::Builder::new().build());
                let _ = app.handle().plugin(tauri_plugin_process::init());
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::list_accounts,
            commands::add_account,
            commands::list_folders,
            commands::list_messages,
            commands::open_message,
            commands::sync_account,
            commands::send_message,
        ])
        .run(tauri::generate_context!())
        .expect("failed to start Nestbox");
}
