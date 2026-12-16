pub mod migrations;

use crate::error::{CoreError, Result};
use crate::model::{Account, FolderRole, MailFolder, MessageSummary, NewAccount};
use rusqlite::{Connection, params};
use std::path::Path;
use std::sync::Mutex;

pub struct Database {
    conn: Mutex<Connection>,
}

impl Database {
    pub fn open(path: &Path) -> Result<Self> {
        let conn = Connection::open(path)?;
        conn.pragma_update(None, "journal_mode", "WAL")?;
        conn.pragma_update(None, "foreign_keys", "ON")?;
        conn.pragma_update(None, "busy_timeout", 5000)?;
        migrations::run(&conn)?;
        Ok(Self {
            conn: Mutex::new(conn),
        })
    }

    pub fn in_memory() -> Result<Self> {
        let conn = Connection::open_in_memory()?;
        conn.pragma_update(None, "foreign_keys", "ON")?;
        migrations::run(&conn)?;
        Ok(Self {
            conn: Mutex::new(conn),
        })
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, Connection> {
        self.conn.lock().expect("db mutex poisoned")
    }

    pub fn insert_account(&self, id: &str, a: &NewAccount) -> Result<Account> {
        self.lock().execute(
            "INSERT INTO accounts (id,email,display_name,color,imap_host,imap_port,smtp_host,smtp_port,auth_kind)
             VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)",
            params![id, a.email, a.display_name, a.color, a.imap_host, a.imap_port, a.smtp_host, a.smtp_port, a.auth_kind],
        )?;
        Ok(Account {
            id: id.into(),
            email: a.email.clone(),
            display_name: a.display_name.clone(),
            color: a.color.clone(),
            imap_host: a.imap_host.clone(),
            imap_port: a.imap_port,
            smtp_host: a.smtp_host.clone(),
            smtp_port: a.smtp_port,
            auth_kind: a.auth_kind.clone(),
            unread: 0,
        })
    }

    pub fn delete_account(&self, id: &str) -> Result<()> {
        self.lock()
            .execute("DELETE FROM accounts WHERE id = ?1", [id])?;
        Ok(())
    }

    pub fn list_accounts(&self) -> Result<Vec<Account>> {
        let conn = self.lock();
        let mut stmt = conn.prepare(
            "SELECT id,email,display_name,color,imap_host,imap_port,smtp_host,smtp_port,auth_kind,
                    (SELECT COUNT(*) FROM messages m WHERE m.account_id=a.id AND m.seen=0)
             FROM accounts a ORDER BY display_name",
        )?;
        let rows = stmt.query_map([], |r| {
            Ok(Account {
                id: r.get(0)?,
                email: r.get(1)?,
                display_name: r.get(2)?,
                color: r.get(3)?,
                imap_host: r.get(4)?,
                imap_port: r.get(5)?,
                smtp_host: r.get(6)?,
                smtp_port: r.get(7)?,
                auth_kind: r.get(8)?,
                unread: r.get(9)?,
            })
        })?;
        Ok(rows.collect::<std::result::Result<_, _>>()?)
    }

    /// (imap_host, imap_port, smtp_host, smtp_port, email)
    pub fn account_endpoint(&self, id: &str) -> Result<(String, u16, String, u16, String)> {
        self.lock()
            .query_row(
                "SELECT imap_host,imap_port,smtp_host,smtp_port,email FROM accounts WHERE id=?1",
                [id],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?, r.get(4)?)),
            )
            .map_err(|_| CoreError::NotFound(format!("account {id}")))
    }

    pub fn upsert_folder(
        &self,
        account_id: &str,
        name: &str,
        path: &str,
        role: FolderRole,
    ) -> Result<String> {
        let id = format!("{account_id}:{path}");
        self.lock().execute(
            "INSERT INTO folders (id,account_id,name,path,role) VALUES (?1,?2,?3,?4,?5)
             ON CONFLICT(account_id,path) DO UPDATE SET name=excluded.name, role=excluded.role",
            params![id, account_id, name, path, role.as_str()],
        )?;
        Ok(id)
    }

    pub fn list_folders(&self, account_id: &str) -> Result<Vec<MailFolder>> {
        let conn = self.lock();
        let mut stmt = conn.prepare(
            "SELECT f.id,f.account_id,f.name,f.path,f.role,
                    (SELECT COUNT(*) FROM messages m WHERE m.folder_id=f.id AND m.seen=0),
                    (SELECT COUNT(*) FROM messages m WHERE m.folder_id=f.id)
             FROM folders f WHERE f.account_id=?1
             ORDER BY CASE f.role WHEN 'inbox' THEN 0 WHEN 'sent' THEN 1 WHEN 'drafts' THEN 2 ELSE 3 END, f.name")?;
        let rows = stmt.query_map([account_id], |r| {
            Ok(MailFolder {
                id: r.get(0)?,
                account_id: r.get(1)?,
                name: r.get(2)?,
                path: r.get(3)?,
                role: r.get(4)?,
                unread: r.get(5)?,
                total: r.get(6)?,
            })
        })?;
        Ok(rows.collect::<std::result::Result<_, _>>()?)
    }

    /// Returns true when the row was newly inserted (vs. updated).
    #[allow(clippy::too_many_arguments)]
    pub fn upsert_message(
        &self,
        account_id: &str,
        folder_id: &str,
        uid: u32,
        s: &MessageSummary,
        body_text: Option<&str>,
        body_html: Option<&str>,
    ) -> Result<bool> {
        let id = format!("{folder_id}:{uid}");
        let conn = self.lock();
        let existed: bool = conn
            .query_row("SELECT 1 FROM messages WHERE id=?1", [&id], |_| Ok(()))
            .is_ok();
        conn.execute(
            "INSERT INTO messages (id,account_id,folder_id,uid,subject,from_name,from_address,preview,date,seen,flagged,has_attachments,body_text,body_html)
             VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14)
             ON CONFLICT(id) DO UPDATE SET seen=excluded.seen, flagged=excluded.flagged",
            params![id, account_id, folder_id, uid, s.subject, s.from_name, s.from_address, s.preview, s.date,
                    s.seen as i64, s.flagged as i64, s.has_attachments as i64, body_text, body_html],
        )?;
        Ok(!existed)
    }

    pub fn list_messages(&self, folder_id: &str) -> Result<Vec<MessageSummary>> {
        let conn = self.lock();
        let mut stmt = conn.prepare(
            "SELECT id,account_id,folder_id,subject,from_name,from_address,preview,date,seen,flagged,has_attachments
             FROM messages WHERE folder_id=?1 ORDER BY date DESC LIMIT 500")?;
        Ok(stmt
            .query_map([folder_id], map_summary)?
            .collect::<std::result::Result<_, _>>()?)
    }

    pub fn search_messages(&self, folder_id: &str, query: &str) -> Result<Vec<MessageSummary>> {
        let conn = self.lock();
        let mut stmt = conn.prepare(
            "SELECT m.id,m.account_id,m.folder_id,m.subject,m.from_name,m.from_address,m.preview,m.date,m.seen,m.flagged,m.has_attachments
             FROM messages_fts f JOIN messages m ON m.rowid=f.rowid
             WHERE f.messages_fts MATCH ?1 AND m.folder_id=?2 ORDER BY rank LIMIT 200")?;
        Ok(stmt
            .query_map(params![query, folder_id], map_summary)?
            .collect::<std::result::Result<_, _>>()?)
    }

    /// Reads the body and marks the message seen.
    pub fn message_body(&self, id: &str) -> Result<(Option<String>, Option<String>)> {
        let conn = self.lock();
        let body = conn
            .query_row(
                "SELECT body_text,body_html FROM messages WHERE id=?1",
                [id],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .map_err(|_| CoreError::NotFound(format!("message {id}")))?;
        conn.execute("UPDATE messages SET seen=1 WHERE id=?1", [id])?;
        Ok(body)
    }
}

fn map_summary(r: &rusqlite::Row<'_>) -> rusqlite::Result<MessageSummary> {
    Ok(MessageSummary {
        id: r.get(0)?,
        account_id: r.get(1)?,
        folder_id: r.get(2)?,
        subject: r.get(3)?,
        from_name: r.get(4)?,
        from_address: r.get(5)?,
        preview: r.get(6)?,
        date: r.get(7)?,
        seen: r.get::<_, i64>(8)? != 0,
        flagged: r.get::<_, i64>(9)? != 0,
        has_attachments: r.get::<_, i64>(10)? != 0,
    })
}
