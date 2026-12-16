use crate::error::{CoreError, Result};
use rusqlite::Connection;

const MIGRATIONS: &[&str] = &[include_str!("migrations/0001_init.sql")];

/// Apply pending migrations tracked via PRAGMA user_version. Forward-only.
pub fn run(conn: &Connection) -> Result<()> {
    let current: i64 = conn.query_row("PRAGMA user_version", [], |r| r.get(0))?;
    for (i, sql) in MIGRATIONS.iter().enumerate().skip(current as usize) {
        conn.execute_batch(sql)
            .map_err(|e| CoreError::Migration(format!("Migration {}: {e}", i + 1)))?;
        conn.execute_batch(&format!("PRAGMA user_version = {}", i + 1))?;
    }
    Ok(())
}
