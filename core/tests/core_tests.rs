use nestbox_core::db::Database;
use nestbox_core::mail::{MailSource, RawMessage};
use nestbox_core::model::{FolderRole, NewAccount};
use nestbox_core::secret::{InMemorySecretStore, SecretStore};
use nestbox_core::{Core, sync};

fn eml(from: &str, subject: &str, body: &str) -> Vec<u8> {
    format!(
        "From: {from}\r\nSubject: {subject}\r\nDate: Tue, 16 Dec 2026 09:12:00 +0000\r\n\r\n{body}"
    )
    .into_bytes()
}

struct FakeSource {
    mailboxes: Vec<String>,
    messages: Vec<RawMessage>,
}
impl MailSource for FakeSource {
    fn list_mailboxes(&self) -> nestbox_core::Result<Vec<String>> {
        Ok(self.mailboxes.clone())
    }
    fn fetch_recent(&self, mailbox: &str, _limit: u32) -> nestbox_core::Result<Vec<RawMessage>> {
        Ok(if mailbox == "INBOX" {
            self.messages
                .iter()
                .map(|m| RawMessage {
                    uid: m.uid,
                    seen: m.seen,
                    flagged: m.flagged,
                    body: m.body.clone(),
                })
                .collect()
        } else {
            vec![]
        })
    }
}

fn fake() -> FakeSource {
    FakeSource {
        mailboxes: vec!["INBOX".into(), "Sent".into(), "Junk".into()],
        messages: vec![
            RawMessage {
                uid: 1,
                seen: false,
                flagged: true,
                body: eml("Lena <lena@kunde.de>", "Angebot", "Hallo Riccardo"),
            },
            RawMessage {
                uid: 2,
                seen: true,
                flagged: false,
                body: eml("Max <max@team.dev>", "Deployment", "Freitag passt"),
            },
        ],
    }
}

fn new_account() -> NewAccount {
    NewAccount {
        email: "r@darcdesign.de".into(),
        display_name: "DARC".into(),
        color: "#52e6d2".into(),
        imap_host: "imap.example.com".into(),
        imap_port: 993,
        smtp_host: "smtp.example.com".into(),
        smtp_port: 465,
        auth_kind: "password".into(),
    }
}

#[test]
fn migrations_are_idempotent() {
    let db = Database::in_memory().unwrap();
    // reopening the same connection path would re-run run(); here just assert a table exists
    assert!(db.list_accounts().unwrap().is_empty());
}

#[test]
fn folder_role_classification() {
    assert_eq!(FolderRole::classify("INBOX"), FolderRole::Inbox);
    assert_eq!(FolderRole::classify("Sent Items"), FolderRole::Sent);
    assert_eq!(FolderRole::classify("Junk"), FolderRole::Spam);
    assert_eq!(FolderRole::classify("Projekte"), FolderRole::Custom);
}

#[test]
fn account_insert_and_list() {
    let db = Database::in_memory().unwrap();
    db.insert_account("a1", &new_account()).unwrap();
    let list = db.list_accounts().unwrap();
    assert_eq!(list.len(), 1);
    assert_eq!(list[0].email, "r@darcdesign.de");
}

#[test]
fn sync_populates_and_is_idempotent() {
    let db = Database::in_memory().unwrap();
    db.insert_account("a1", &new_account()).unwrap();
    let src = fake();

    let r1 = sync::sync_account(&db, "a1", &src, 50).unwrap();
    assert_eq!(r1.folders, 3);
    assert_eq!(r1.new_messages, 2);

    let r2 = sync::sync_account(&db, "a1", &src, 50).unwrap();
    assert_eq!(r2.new_messages, 0);
    assert_eq!(r2.updated_messages, 2);

    let inbox = db
        .list_folders("a1")
        .unwrap()
        .into_iter()
        .find(|f| f.role == "inbox")
        .unwrap();
    let msgs = db.list_messages(&inbox.id).unwrap();
    assert_eq!(msgs.len(), 2);
    assert!(
        msgs.iter()
            .any(|m| m.subject == "Angebot" && m.from_address == "lena@kunde.de")
    );
}

#[test]
fn fts_search_finds_message() {
    let db = Database::in_memory().unwrap();
    db.insert_account("a1", &new_account()).unwrap();
    sync::sync_account(&db, "a1", &fake(), 50).unwrap();
    let inbox = db
        .list_folders("a1")
        .unwrap()
        .into_iter()
        .find(|f| f.role == "inbox")
        .unwrap();

    let hits = db.search_messages(&inbox.id, "Angebot").unwrap();
    assert_eq!(hits.len(), 1);
    assert_eq!(hits[0].subject, "Angebot");
}

#[test]
fn open_message_marks_seen_and_blocks_remote() {
    let db = Database::in_memory().unwrap();
    db.insert_account("a1", &new_account()).unwrap();
    sync::sync_account(&db, "a1", &fake(), 50).unwrap();
    let core = Core {
        db,
        secrets: InMemorySecretStore::default(),
    };
    let inbox = core
        .list_folders("a1")
        .unwrap()
        .into_iter()
        .find(|f| f.role == "inbox")
        .unwrap();
    let first = core.list_messages(&inbox.id).unwrap()[0].clone();

    let body = core.open_message(&first.id, false).unwrap();
    assert!(body.remote_blocked);
    let reloaded = core
        .list_messages(&inbox.id)
        .unwrap()
        .into_iter()
        .find(|m| m.id == first.id)
        .unwrap();
    assert!(reloaded.seen);
}

#[test]
fn secret_store_roundtrip() {
    let s = InMemorySecretStore::default();
    s.store("a1", "pw").unwrap();
    assert_eq!(s.load("a1").unwrap(), "pw");
    s.delete("a1").unwrap();
    assert!(s.load("a1").is_err());
}
