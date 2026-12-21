use std::io::{BufRead, BufReader};
use std::process::{Command, Stdio};
use tauri::{Manager, WebviewWindow};

#[tauri::command]
pub async fn network_boot(window: WebviewWindow, interfaces: bool) -> Result<String,String> {
    crate::library::operator(&window)?;
    let dir = if cfg!(debug_assertions) {
        std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("network-runtime")
    } else {
        window.path().resource_dir().map_err(|e| e.to_string())?.join("network-runtime")
    };
    tauri::async_runtime::spawn_blocking(move || {
        let mut command = Command::new(dir.join(if cfg!(windows) { "node.exe" } else { "node" }));
        command.arg(dir.join("server.cjs")).current_dir(&dir)
            .env_remove("NODE_OPTIONS").env_remove("NODE_PATH")
            .stdin(Stdio::null()).stdout(Stdio::piped());
        if interfaces { command.arg("interfaces"); }
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            command.creation_flags(0x08000000);
        }
        let mut child = command.spawn().map_err(|e| e.to_string())?;
        let pipe = child.stdout.take().ok_or("Servidor indisponível")?;
        std::thread::spawn(move || { let _ = child.wait(); });
        let mut line = String::new();
        BufReader::new(pipe).read_line(&mut line).map_err(|e| e.to_string())?;
        Ok::<String,String>(line)
    }).await.map_err(|e| e.to_string())?
}
