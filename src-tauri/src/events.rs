use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{ipc::{InvokeBody, Request, Response}, Manager, WebviewWindow};

const LIMIT: usize = 16 * 1024 * 1024;

fn folder(window: &WebviewWindow) -> Result<PathBuf, String> {
    let path = window.path().app_data_dir().map_err(|e| e.to_string())?.join("eventos");
    fs::create_dir_all(&path).map_err(|e| e.to_string())?;
    Ok(path)
}

#[tauri::command]
pub fn event_folder(window: WebviewWindow) -> Result<PathBuf, String> {
    crate::library::operator(&window)?;
    folder(&window)
}

#[tauri::command]
pub async fn store_event_image(window: WebviewWindow, request: Request<'_>) -> Result<String,String> {
    crate::library::operator(&window)?;
    let InvokeBody::Raw(bytes) = request.body() else {
        return Err("Envie uma imagem.".into());
    };
    if bytes.len() > LIMIT {
        return Err("A imagem deve ter até 16 MB.".into());
    }
    let ext = if bytes.starts_with(b"\x89PNG\r\n\x1a\n") {
        "png"
    } else if bytes.starts_with(b"\xff\xd8\xff") {
        "jpeg"
    } else if bytes.starts_with(b"RIFF") && bytes.get(8..12) == Some(b"WEBP") {
        "webp"
    } else {
        return Err("Use uma imagem PNG, JPEG ou WebP.".into());
    };
    let stamp = SystemTime::now().duration_since(UNIX_EPOCH).map_err(|e| e.to_string())?;
    let id = format!("event-{}.{ext}",stamp.as_nanos());
    let path = folder(&window)?.join(&id);
    let mut file = OpenOptions::new().write(true).create_new(true).open(path)
        .map_err(|e| e.to_string())?;
    file.write_all(bytes).map_err(|e| e.to_string())?;
    Ok(id)
}

#[tauri::command]
pub async fn load_event_image(window: WebviewWindow, id: String) -> Result<Response,String> {
    if !matches!(window.label(), "main" | "projection" | "panel-preview") {
        return Err("Saída inválida.".into());
    }
    let invalid = "Imagem do evento indisponível. Selecione novamente.";
    let (stamp,ext) = id.strip_prefix("event-").and_then(|s| s.split_once('.')).ok_or(invalid)?;
    if stamp.is_empty() || !stamp.bytes().all(|b| b.is_ascii_digit()) ||
        !matches!(ext, "png" | "jpeg" | "webp") {
        return Err(invalid.into());
    }
    let path = folder(&window)?.join(id);
    let meta = path.symlink_metadata().map_err(|_| invalid)?;
    if !meta.is_file() || meta.len() > LIMIT as u64 {
        return Err(invalid.into());
    }
    Ok(Response::new(fs::read(path).map_err(|_| invalid)?))
}
