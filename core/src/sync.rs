use crate::db::Database;
use crate::error::Result;
use crate::mail::{MailSource, message};
use crate::model::{FolderRole, MessageSummary, SyncReport};

/// Pull mailboxes and recent messages from a source into the local store.
/// Idempotent: a second run over the same source adds nothing new.
pub fn sync_account<S: MailSource>(
    db: &Database,
    account_id: &str,
    source: &S,
    limit: u32,
) -> Result<SyncReport> {
    let mut report = SyncReport::default();
    for path in source.list_mailboxes()? {
        let folder_id = db.upsert_folder(account_id, &path, &path, FolderRole::classify(&path))?;
        report.folders += 1;
        for raw in source.fetch_recent(&path, limit)? {
            let p = message::parse(&raw.body);
            let summary = MessageSummary {
                id: String::new(),
                account_id: account_id.into(),
                folder_id: folder_id.clone(),
                subject: p.subject,
                from_name: p.from_name,
                from_address: p.from_address,
                preview: p.preview,
                date: p.date,
                seen: raw.seen,
                flagged: raw.flagged,
                has_attachments: p.has_attachments,
            };
            if db.upsert_message(
                account_id,
                &folder_id,
                raw.uid,
                &summary,
                p.text.as_deref(),
                p.html.as_deref(),
            )? {
                report.new_messages += 1;
            } else {
                report.updated_messages += 1;
            }
        }
    }
    Ok(report)
}
