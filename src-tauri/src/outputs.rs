use crate::library::operator;
use tauri::{Emitter, Manager, Monitor, PhysicalPosition, PhysicalSize, WebviewWindow};

#[derive(serde::Serialize)]
pub struct Screen {
    id: String,
    name: String,
    width: u32,
    height: u32,
    operator: bool,
}

fn screens(window: &WebviewWindow) -> Result<Vec<(Screen, Monitor)>, String> {
    let current = window.current_monitor().map_err(|e| e.to_string())?;
    let monitors = window.available_monitors().map_err(|e| e.to_string())?;
    Ok(monitors.iter().enumerate().map(|(i, m)| {
        let p = m.position();
        let name = m.name().cloned().unwrap_or_default();
        let unique = !name.is_empty() && monitors.iter().filter(|x| x.name() == m.name()).count() == 1;
        let info = Screen {
            id: if unique { format!("display-{name}") } else { format!("pos-{}-{}", p.x, p.y) },
            name: format!("Tela {}", i + 1),
            width: m.size().width,
            height: m.size().height,
            operator: current.as_ref().is_none_or(|c| c.position() == p),
        };
        (info, m.clone())
    }).collect())
}

#[tauri::command]
pub fn output_monitors(window: WebviewWindow) -> Result<Vec<Screen>, String> {
    operator(&window)?;
    Ok(screens(&window)?.into_iter().map(|(info, _)| info).collect())
}

#[tauri::command]
pub async fn open_output(window: WebviewWindow, target: String, monitor: String,
                         width: u32, height: u32, reuse: bool) -> Result<(), String> {
    operator(&window)?;
    let other = match target.as_str() {
        "projection" => "stage",
        "stage" => "projection",
        _ => return Err("Saída inválida".into()),
    };
    let output = window.get_webview_window(&target).ok_or("Saída indisponível")?;
    if reuse && output.is_visible().map_err(|e| e.to_string())? {
        if output.is_minimized().map_err(|e| e.to_string())? {
            output.unminimize().map_err(|e| e.to_string())?;
        }
        return Ok(());
    }
    let displays = screens(&window)?;
    let external = displays.iter().find(|(info, _)| !info.operator && info.id == monitor);
    if let Some((_, screen)) = external {
        if let Some(sibling) = window.get_webview_window(other) {
            if sibling.is_visible().map_err(|e| e.to_string())?
                && sibling.current_monitor().map_err(|e| e.to_string())?
                    .is_some_and(|m| m.position() == screen.position()) {
                return Err("Esta tela já está em uso. Feche a outra saída antes de trocar as telas.".into());
            }
        }
    }
    output.set_fullscreen(false).map_err(|e| e.to_string())?;
    if let Some((_, screen)) = external {
        output.set_position(*screen.position()).map_err(|e| e.to_string())?;
        output.show().map_err(|e| e.to_string())?;
        output.set_fullscreen(true).map_err(|e| e.to_string())?;
    } else {
        let m = window.current_monitor().map_err(|e| e.to_string())?.ok_or("Tela do operador indisponível")?;
        let w = width.clamp(320, 3840).min(m.size().width.saturating_sub(48).max(1));
        let h = height.clamp(180, 2160).min(m.size().height.saturating_sub(96).max(1));
        let x = m.position().x + (m.size().width.saturating_sub(w) / 2) as i32;
        let y = m.position().y + (m.size().height.saturating_sub(h) / 2) as i32;
        output.set_position(PhysicalPosition::new(x, y)).map_err(|e| e.to_string())?;
        output.set_size(PhysicalSize::new(w, h)).map_err(|e| e.to_string())?;
        output.show().map_err(|e| e.to_string())?;
    }
    output.emit_to(&*target, "media-visible", true).map_err(|e| e.to_string())?;
    if external.is_some() { window } else { output }.set_focus().map_err(|e| e.to_string())
}
