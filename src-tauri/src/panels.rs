use tauri::{Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

#[tauri::command]
pub async fn panel_window(window: WebviewWindow, panel: String, close: bool) -> Result<(), String> {
    crate::library::operator(&window)?;
    let (title, width, height) = match panel.as_str() {
        "panel-lyrics" => ("Letras", 820., 660.),
        "panel-media" => ("Mídia", 500., 650.),
        "panel-playlist" => ("Playlist", 470., 590.),
        "panel-preview" => ("Prévia da projeção", 660., 700.),
        _ => return Err("Painel desconhecido".into()),
    };
    if let Some(existing) = window.get_webview_window(&panel) {
        if close {
            return existing.close().map_err(|e| e.to_string());
        }
        existing.unminimize().map_err(|e| e.to_string())?;
        return existing.set_focus().map_err(|e| e.to_string());
    }
    if !close {
        let panel = WebviewWindowBuilder::new(window.app_handle(), panel, WebviewUrl::App("index.html".into()))
            .title(format!("{title} · Jesus Lyrics"))
            .inner_size(width, height)
            .min_inner_size(360., 340.)
            .resizable(true)
            .build()
            .map_err(|e| e.to_string())?;
        crate::session::place(&panel).await;
    }
    Ok(())
}
