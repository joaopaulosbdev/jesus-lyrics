use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Emitter, Manager, PhysicalPosition, PhysicalSize, WebviewWindow, Window};
use sqlx::SqlitePool;
use crate::library::operator;

static READY: AtomicBool = AtomicBool::new(false);

#[tauri::command]
pub fn operator_ready(window: WebviewWindow) -> Result<(), String> {
    operator(&window)?;
    READY.store(true, Ordering::SeqCst);
    Ok(())
}

pub fn request_close(window: &Window) -> bool {
    READY.swap(false, Ordering::SeqCst) && window.emit_to("main", "before-quit", ()).is_ok()
}

// A posição física pertence a este computador. Não é copiada entre instalações.
pub fn remember(window: &Window) {
    if let Some(panel) = window.get_webview_window(window.label()) { save_box(&panel); }
}

fn save_box(window: &WebviewWindow) {
    if window.is_minimized().unwrap_or(true) { return; }
    let (Ok(pos), Ok(size)) = (window.outer_position(), window.inner_size()) else { return; };
    let key = format!("geometry_{}", window.label());
    let maximized = window.is_maximized().unwrap_or(false);
    let pool = window.state::<SqlitePool>();
    let _ = tauri::async_runtime::block_on(
        sqlx::query("INSERT INTO settings(key,value_json) VALUES(?,json_array(?,?,?,?,?))
            ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json")
            .bind(key).bind(pos.x).bind(pos.y).bind(size.width as i64).bind(size.height as i64)
            .bind(maximized).execute(pool.inner())
    );
}

pub async fn place(window: &WebviewWindow) {
    let pool = window.state::<SqlitePool>();
    let result = sqlx::query_as::<_, (i32, i32, i32, i32, i32)>(
        "SELECT value_json->>0,value_json->>1,value_json->>2,value_json->>3,value_json->>4
         FROM settings WHERE key=?")
        .bind(format!("geometry_{}", window.label())).fetch_optional(pool.inner()).await;
    let Ok(Some((x, y, w, h, maximized))) = result else { return; };
    let Ok(monitors) = window.available_monitors() else { return; };
    let Some(display) = monitors.iter().find(|m| {
        let p = m.position();
        let s = m.size();
        x >= p.x-16 && y >= p.y-16 && x < p.x+s.width as i32-120 && y < p.y+s.height as i32-60
    }) else { return; };
    let p = display.position();
    let width = display.size().width as i32;
    let height = display.size().height as i32;
    let _ = window.set_position(PhysicalPosition::new(x.max(p.x),y.max(p.y)));
    if maximized != 0 {
        let _ = window.maximize();
    } else if w>0 && h>0 {
        let _ = window.set_size(PhysicalSize::new(w.min(width) as u32, h.min((height-60).max(1)) as u32));
    }
}

#[tauri::command]
pub fn finish_quit(window: WebviewWindow) -> Result<(),String> {
    operator(&window)?;
    remember_all(&window);
    window.app_handle().exit(0);
    Ok(())
}

pub fn remember_all(window: &WebviewWindow) {
    for (name, current) in window.webview_windows() {
        if name=="main" || name.starts_with("panel-") { save_box(&current); }
    }
}
