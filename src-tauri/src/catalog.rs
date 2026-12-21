use sqlx::SqlitePool;
use tauri::{State, WebviewWindow};
use crate::library::operator;

#[tauri::command]
pub async fn catalog(window: WebviewWindow, pool: State<'_, SqlitePool>, full: Option<bool>) -> Result<String,String> {
    operator(&window)?;
    let query = include_str!("../queries/catalog.sql");
    let snapshot;
    let sql = if full.unwrap_or(false) {
        snapshot = include_str!("../queries/snapshot.sql").replace("#catalog#",query);
        &snapshot
    } else { query };
    sqlx::query_scalar(sql)
        .fetch_one(pool.inner()).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn song_history(window: WebviewWindow, pool: State<'_, SqlitePool>,
                          start: String, end: String) -> Result<String,String> {
    operator(&window)?;
    sqlx::query_scalar(include_str!("../queries/song_history.sql"))
        .bind(start).bind(end).fetch_one(pool.inner()).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn save_catalog(window: WebviewWindow, pool: State<'_, SqlitePool>, kind: String,
                          payload: String) -> Result<(),String> {
    operator(&window)?;
    let sql = match kind.as_str() {
        "full" => include_str!("../queries/restore_full.sql"),
        "songs" => include_str!("../queries/song_batch.sql"),
        "preferences" => include_str!("../queries/preferences.sql"),
        "restore" => include_str!("../queries/restore.sql"),
        "history" => include_str!("../queries/record_song.sql"),
        "roster" => include_str!("../queries/roster.sql"),
        "events" => include_str!("../queries/events.sql"),
        "theme" => include_str!("../queries/theme.sql"),
        "bible" => include_str!("../queries/bible.sql"),
        "playlist" => include_str!("../queries/playlist.sql"),
        _ => return Err("Operação inválida".into()),
    };
    let mut tx = pool.begin().await.map_err(|e| e.to_string())?;
    for statement in sql.split(';').map(str::trim).filter(|s| !s.is_empty()) {
        let mut q = sqlx::query(statement);
        if statement.contains('?') { q = q.bind(&payload); }
        q.execute(&mut *tx).await.map_err(|e| e.to_string())?;
    }
    tx.commit().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn read_preferences(window: WebviewWindow, pool: State<'_, SqlitePool>) -> Result<String,String> {
    operator(&window)?;
    sqlx::query_scalar(include_str!("../queries/read_preferences.sql"))
        .fetch_one(pool.inner()).await.map_err(|e| e.to_string())
}
