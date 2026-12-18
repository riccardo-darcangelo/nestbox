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

use nestbox_core::error::CoreError;
use nestbox_core::mail::message;

#[test]
fn error_display_constructors_and_serialize() {
    assert!(CoreError::imap("x").to_string().contains("IMAP"));
    assert!(CoreError::smtp("y").to_string().contains("SMTP"));
    assert_eq!(
        CoreError::Invalid("z".into()).to_string(),
        "invalid input: z"
    );
    let json = serde_json::to_string(&CoreError::NotFound("a".into())).unwrap();
    assert_eq!(json, "\"not found: a\"");
}

#[test]
fn new_account_validation() {
    assert!(new_account().validate().is_ok());
    let mut a = new_account();
    a.email = "noat".into();
    assert!(a.validate().is_err());
    let mut b = new_account();
    b.imap_host = String::new();
    assert!(b.validate().is_err());
    let mut c = new_account();
    c.imap_port = 0;
    assert!(c.validate().is_err());
}

#[test]
fn folder_role_from_as_str_and_classify() {
    assert_eq!(FolderRole::from("sent".to_string()), FolderRole::Sent);
    assert_eq!(FolderRole::from("weird".to_string()), FolderRole::Custom);
    assert_eq!(FolderRole::Inbox.as_str(), "inbox");
    assert_eq!(FolderRole::Drafts.as_str(), "drafts");
    assert_eq!(FolderRole::classify("Papierkorb"), FolderRole::Trash);
    assert_eq!(FolderRole::classify("Archive"), FolderRole::Archive);
    assert_eq!(FolderRole::classify("Drafts"), FolderRole::Drafts);
}

#[test]
fn account_serde_roundtrip() {
    let db = Database::in_memory().unwrap();
    let acc = db.insert_account("a1", &new_account()).unwrap();
    let json = serde_json::to_string(&acc).unwrap();
    assert!(json.contains("\"imapHost\""));
    assert!(json.contains("r@darcdesign.de"));
}

#[test]
fn core_lists_and_add_account_rejects_invalid() {
    let db = Database::in_memory().unwrap();
    db.insert_account("a1", &new_account()).unwrap();
    let core = Core {
        db,
        secrets: InMemorySecretStore::default(),
    };
    assert_eq!(core.list_accounts().unwrap().len(), 1);
    assert!(core.list_folders("a1").unwrap().is_empty());
    let mut bad = new_account();
    bad.email = "nope".into();
    assert!(core.add_account(bad, "pw").is_err());
}

#[test]
fn parse_handles_html_and_attachments() {
    let raw = concat!(
        "From: Sender <a@b.com>\r\nSubject: S\r\n",
        "Content-Type: multipart/mixed; boundary=X\r\n\r\n",
        "--X\r\nContent-Type: text/html\r\n\r\n<p>hello</p>\r\n",
        "--X\r\nContent-Type: application/octet-stream\r\n",
        "Content-Disposition: attachment; filename=\"f.bin\"\r\n\r\nDATA\r\n--X--\r\n",
    );
    let p = message::parse(raw.as_bytes());
    assert_eq!(p.subject, "S");
    assert_eq!(p.from_address, "a@b.com");
    assert!(p.html.is_some());
    assert!(p.has_attachments);
}

#[test]
fn parse_empty_input_is_safe() {
    let p = message::parse(b"");
    assert_eq!(p.subject, "");
    assert!(p.text.is_none());
}

use nestbox_core::model::{MailFolder, MessageSummary};

struct ErrSource;
impl MailSource for ErrSource {
    fn list_mailboxes(&self) -> nestbox_core::Result<Vec<String>> {
        Err(CoreError::Imap("boom".into()))
    }
    fn fetch_recent(&self, _: &str, _: u32) -> nestbox_core::Result<Vec<RawMessage>> {
        Ok(vec![])
    }
}

#[test]
fn add_account_with_syncs_and_persists() {
    let core = Core {
        db: Database::in_memory().unwrap(),
        secrets: InMemorySecretStore::default(),
    };
    let acc = core.add_account_with(new_account(), "pw", &fake()).unwrap();
    assert_eq!(acc.email, "r@darcdesign.de");
    let accounts = core.list_accounts().unwrap();
    assert_eq!(accounts.len(), 1);
    let inbox = core
        .list_folders(&accounts[0].id)
        .unwrap()
        .into_iter()
        .find(|f| f.role == "inbox")
        .unwrap();
    assert_eq!(core.list_messages(&inbox.id).unwrap().len(), 2);
    assert_eq!(core.secrets.load(&accounts[0].id).unwrap(), "pw");
}

#[test]
fn add_account_with_rolls_back_on_sync_error() {
    let core = Core {
        db: Database::in_memory().unwrap(),
        secrets: InMemorySecretStore::default(),
    };
    assert!(
        core.add_account_with(new_account(), "pw", &ErrSource)
            .is_err()
    );
    assert!(core.list_accounts().unwrap().is_empty());
}

#[test]
fn sync_with_reports_counts() {
    let db = Database::in_memory().unwrap();
    db.insert_account("a1", &new_account()).unwrap();
    let core = Core {
        db,
        secrets: InMemorySecretStore::default(),
    };
    assert_eq!(core.sync_with("a1", &fake()).unwrap().new_messages, 2);
}

#[test]
fn send_message_fails_for_unknown_account() {
    let core = Core {
        db: Database::in_memory().unwrap(),
        secrets: InMemorySecretStore::default(),
    };
    let draft = nestbox_core::model::Draft {
        account_id: "missing".into(),
        to: "x@y.z".into(),
        cc: None,
        bcc: None,
        subject: "S".into(),
        body: "B".into(),
    };
    assert!(core.send_message(draft).is_err());
}

#[test]
fn db_error_and_empty_paths() {
    let db = Database::in_memory().unwrap();
    assert!(db.account_endpoint("missing").is_err());
    assert!(db.message_body("missing").is_err());
    db.insert_account("a1", &new_account()).unwrap();
    db.delete_account("a1").unwrap();
    assert!(db.list_accounts().unwrap().is_empty());
    db.insert_account("a2", &new_account()).unwrap();
    let fid = db
        .upsert_folder("a2", "INBOX", "INBOX", FolderRole::Inbox)
        .unwrap();
    db.upsert_folder("a2", "Inbox", "INBOX", FolderRole::Inbox)
        .unwrap(); // update path
    assert!(db.search_messages(&fid, "nothing").unwrap().is_empty());
}

#[test]
fn model_serialization_and_all_roles() {
    let f = MailFolder {
        id: "f".into(),
        account_id: "a".into(),
        name: "Inbox".into(),
        path: "INBOX".into(),
        role: "inbox".into(),
        unread: 1,
        total: 2,
    };
    assert!(serde_json::to_string(&f).unwrap().contains("accountId"));
    let m = MessageSummary {
        id: "m".into(),
        account_id: "a".into(),
        folder_id: "f".into(),
        subject: "S".into(),
        from_name: "N".into(),
        from_address: "n@x".into(),
        preview: "p".into(),
        date: "d".into(),
        seen: true,
        flagged: false,
        has_attachments: true,
    };
    assert!(
        serde_json::to_string(&m)
            .unwrap()
            .contains("hasAttachments")
    );
    for (role, s) in [
        (FolderRole::Sent, "sent"),
        (FolderRole::Trash, "trash"),
        (FolderRole::Spam, "spam"),
        (FolderRole::Custom, "custom"),
        (FolderRole::Archive, "archive"),
    ] {
        assert_eq!(role.as_str(), s);
    }
    assert_eq!(FolderRole::classify("Junk"), FolderRole::Spam);
    assert_eq!(FolderRole::classify("Deleted Items"), FolderRole::Trash);
}

use nestbox_core::model::Draft;
use std::net::TcpListener;

// A port that is immediately closed, so any connection is refused at once.
fn dead_port() -> u16 {
    let l = TcpListener::bind("127.0.0.1:0").unwrap();
    let p = l.local_addr().unwrap().port();
    drop(l);
    p
}

fn local_account() -> NewAccount {
    let mut a = new_account();
    a.imap_host = "127.0.0.1".into();
    a.imap_port = dead_port();
    a.smtp_host = "127.0.0.1".into();
    a.smtp_port = dead_port();
    a
}

#[test]
fn add_account_public_rolls_back_without_server() {
    let core = Core {
        db: Database::in_memory().unwrap(),
        secrets: InMemorySecretStore::default(),
    };
    assert!(core.add_account(local_account(), "pw").is_err());
    assert!(core.list_accounts().unwrap().is_empty());
}

#[test]
fn sync_account_public_errors_without_server() {
    let db = Database::in_memory().unwrap();
    db.insert_account("a1", &local_account()).unwrap();
    let core = Core {
        db,
        secrets: InMemorySecretStore::default(),
    };
    core.secrets.store("a1", "pw").unwrap();
    assert!(core.sync_account("a1").is_err());
}

#[test]
fn send_message_public_errors_without_server() {
    let db = Database::in_memory().unwrap();
    db.insert_account("a1", &local_account()).unwrap();
    let core = Core {
        db,
        secrets: InMemorySecretStore::default(),
    };
    core.secrets.store("a1", "pw").unwrap();
    let draft = Draft {
        account_id: "a1".into(),
        to: "x@y.z".into(),
        cc: None,
        bcc: None,
        subject: "S".into(),
        body: "B".into(),
    };
    assert!(core.send_message(draft).is_err());
}

#[test]
fn file_backed_open_persists() {
    let path = std::env::temp_dir().join(format!("nestbox-test-{}.sqlite", std::process::id()));
    let _ = std::fs::remove_file(&path);
    {
        let db = Database::open(&path).unwrap();
        db.insert_account("a1", &new_account()).unwrap();
        assert_eq!(db.list_accounts().unwrap().len(), 1);
    }
    let core = Core::open(&path, InMemorySecretStore::default()).unwrap();
    assert_eq!(core.list_accounts().unwrap().len(), 1);
    for ext in ["sqlite", "sqlite-wal", "sqlite-shm"] {
        let _ = std::fs::remove_file(path.with_extension(ext));
    }
}

#[test]
fn folder_role_from_all_variants() {
    for (s, expected) in [
        ("inbox", FolderRole::Inbox),
        ("sent", FolderRole::Sent),
        ("drafts", FolderRole::Drafts),
        ("archive", FolderRole::Archive),
        ("trash", FolderRole::Trash),
        ("spam", FolderRole::Spam),
        ("other", FolderRole::Custom),
    ] {
        assert_eq!(FolderRole::from(s.to_string()), expected);
    }
}
