#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod library;
mod catalog;
mod network;
mod events;
mod outputs;
mod panels;
mod session;
mod updates;

use std::sync::Mutex;
use tauri::{Emitter, Manager, State, WebviewWindow};

#[derive(Clone, Default, serde::Serialize, serde::Deserialize)]
struct Stage {
    title: String,
    current: String,
    next: String,
    notes: String,
    end: String,
}

#[derive(Clone, Default, serde::Serialize, serde::Deserialize)]
struct StageView {
    clock: bool,
    next: bool,
    margin: u8,
}

#[derive(Clone, Default, serde::Serialize, serde::Deserialize)]
struct Frame {
    text: String,
    black: bool,
    revision: u64,
    theme: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    stage: Option<Stage>,
    #[serde(skip_serializing_if = "Option::is_none")]
    view: Option<StageView>,
}

impl Frame {
    fn public(&self) -> Self {
        Self { stage: None, view: None, ..self.clone() }
    }
}

#[tauri::command]
fn snapshot(window: WebviewWindow, state: State<Mutex<Frame>>) -> Frame {
    let current = state.lock().unwrap();
    if window.label() == "stage" { current.clone() } else { current.public() }
}

#[tauri::command]
fn publish(window: WebviewWindow, state: State<Mutex<Frame>>, frame: Frame) -> Result<(), String> {
    if window.label() != "main" {
        return Err("Apenas o operador pode projetar".into());
    }
    let mut current = state.lock().unwrap();
    if frame.revision > current.revision {
        *current = frame.clone();
        window.emit_to("projection", "slide", frame.public()).map_err(|e| e.to_string())?;
        window.emit_to("stage", "slide", frame).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn main() {
    let youtube_filter = tauri::plugin::Builder::<_>::new("youtube-filter")
        .js_init_script_on_all_frames(concat!(
            "/*\n", include_str!("../../src/media/YouTube-Ad-Skipper.LICENSE"), "\n*/\n",
            include_str!("../../src/media/youtubeFilter.js")
        ))
        .build();
    tauri::Builder::default()
        .plugin(youtube_filter)
        .setup(|app| {
            updates::setup(app);
            let pool = tauri::async_runtime::block_on(library::connect(app))?;
            app.manage(pool);
            // O operador consulta a biblioteca assim que a WebView carrega.
            let operator = app.config().app.windows.iter()
                .find(|window| window.label == "main")
                .ok_or("Janela do operador ausente")?;
            let main = tauri::WebviewWindowBuilder::from_config(app.handle(), operator)?.build()?;
            tauri::async_runtime::block_on(session::place(&main));
            Ok(())
        })
        .manage(Mutex::new(Frame::default()))
        .invoke_handler(tauri::generate_handler![
            updates::check_update, updates::download_update, updates::install_update,
            session::operator_ready, session::finish_quit,
            snapshot, publish, panels::panel_window, outputs::open_output, outputs::output_monitors, library::list_songs, library::save_song,
            catalog::catalog, catalog::read_preferences, catalog::save_catalog, catalog::song_history, network::network_boot,
            events::store_event_image, events::load_event_image, events::event_folder
        ])
        .on_window_event(|window, event| {
            if window.label().starts_with("panel-") {
                if matches!(event, tauri::WindowEvent::CloseRequested { .. }) {
                    session::remember(window);
                }
                if matches!(event, tauri::WindowEvent::Destroyed) {
                    let _ = window.emit_to("main", "panel-closed", window.label());
                }
                return;
            }
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if window.label() != "main" {
                    api.prevent_close();
                    let _ = window.emit_to(window.label(), "media-visible", false);
                    let _ = window.hide();
                } else if session::request_close(window) {
                    api.prevent_close();
                } else {
                    window.app_handle().exit(0);
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("Falha ao iniciar Jesus Lyrics");
}
