use sqlx::{sqlite::SqliteConnectOptions, SqlitePool};
use tauri::{Manager, State, WebviewWindow};

#[derive(serde::Serialize, serde::Deserialize, sqlx::FromRow)]
pub struct Song {
    id: Option<i64>,
    title: String,
    artist: String,
    lyrics: String,
    notes: String,
}

pub async fn connect(app: &tauri::App) -> Result<SqlitePool, Box<dyn std::error::Error>> {
    let dir = app.path().app_data_dir()?;
    std::fs::create_dir_all(&dir)?;
    let options = SqliteConnectOptions::new()
        .filename(dir.join("library.sqlite3"))
        .create_if_missing(true)
        .foreign_keys(true);
    let pool = SqlitePool::connect_with(options).await?;
    sqlx::migrate!("./migrations").run(&pool).await?;
    Ok(pool)
}

pub(crate) fn operator(window: &WebviewWindow) -> Result<(), String> {
    if window.label() != "main" {
        return Err("A biblioteca é exclusiva do operador".into());
    }
    Ok(())
}

#[tauri::command]
pub async fn list_songs(window: WebviewWindow, pool: State<'_, SqlitePool>) -> Result<Vec<Song>, String> {
    operator(&window)?;
    sqlx::query_as::<_, Song>(
        "SELECT id,title,coalesce(artist,'') AS artist,lyrics,notes FROM songs ORDER BY id"
    ).fetch_all(pool.inner()).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn save_song(window: WebviewWindow, pool: State<'_, SqlitePool>, song: Song)
    -> Result<i64, String>
{
    operator(&window)?;
    if song.title.trim().is_empty() || song.lyrics.trim().is_empty() {
        return Err("Informe título e letra".into());
    }
    let query = match song.id {
        Some(id) => sqlx::query_scalar::<_, i64>(
            "UPDATE songs SET title=?,artist=?,lyrics=?,notes=?,updated_at=CURRENT_TIMESTAMP
             WHERE id=? RETURNING id"
        ).bind(song.title).bind(song.artist).bind(song.lyrics).bind(song.notes).bind(id),
        None => sqlx::query_scalar::<_, i64>(
            "INSERT INTO songs(title,artist,lyrics,notes) VALUES(?,?,?,?) RETURNING id"
        ).bind(song.title).bind(song.artist).bind(song.lyrics).bind(song.notes),
    };
    query.fetch_one(pool.inner()).await.map_err(|e| e.to_string())
}
