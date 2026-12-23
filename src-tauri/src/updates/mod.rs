mod github;
mod release;
#[cfg(test)]
mod tests;

use crate::{library::operator,session};
use std::{env::consts::OS,fs::File,process::Command,sync::Mutex};
use tauri::{Emitter,Manager,State,WebviewWindow};

const VERSION: &str=env!("CARGO_PKG_VERSION");
const AGAIN: &str="A atualização mudou ou expirou. Verifique novamente.";

#[derive(Default)]
pub struct Pending(Mutex<Option<github::Download>>);

#[tauri::command]
pub async fn check_update(window:WebviewWindow) -> Result<Option<release::Package>,String> {
    operator(&window)?;
    if !cfg!(target_arch="x86_64") {return Err("Atualizações disponíveis somente para x64.".into());}
    github::latest(VERSION,OS).await
}

#[tauri::command]
pub async fn download_update(window:WebviewWindow, pending:State<'_,Pending>,
                             version:String,digest:String) -> Result<(),String> {
    operator(&window)?;
    // A interface não escolhe URLs, caminhos, argumentos ou programas a executar.
    let info=check_update(window.clone()).await?.ok_or(AGAIN)?;
    if info.version!=version || info.digest!=digest {return Err(AGAIN.into());}
    let path=window.path().app_cache_dir().map_err(|e|e.to_string())?.join("updates");
    let file=github::download(info,&path,|percent|{let _=window.emit("update-progress",percent);}).await?;
    *pending.0.lock().map_err(|_|AGAIN)?=Some(file);
    Ok(())
}

#[tauri::command]
pub async fn install_update(window:WebviewWindow,pending:State<'_,Pending>,
                            version:String,digest:String) -> Result<(),String> {
    operator(&window)?;
    let file=pending.0.lock().map_err(|_|AGAIN)?.take().ok_or(AGAIN)?;
    if file.info.version!=version || file.info.digest!=digest {return Err(AGAIN.into());}
    tauri::async_runtime::spawn_blocking(move || {
        session::remember_all(&window);
        release::verify(&file.info,File::open(&file.file).map_err(|_|AGAIN)?)?;
        launch(file)?;
        window.app_handle().exit(0);
        Ok(())
    }).await.map_err(|_|"Não foi possível iniciar a instalação.")?
}

#[cfg(windows)]
fn launch(file:github::Download) -> Result<(),String> {
    Command::new(&file.file).args(["/P","/UPDATE","/R"]).spawn()
        .map_err(|_|"O Windows não conseguiu abrir o instalador. Verifique as permissões.")?;
    // O instalador deve sobreviver ao encerramento do operador.
    let _=file.file.keep();
    Ok(())
}

#[cfg(target_os="linux")]
fn launch(file:github::Download) -> Result<(),String> {
    let status=Command::new("/usr/bin/pkexec").arg("/usr/bin/dpkg")
        .arg("--install").arg(&file.file).status()
        .map_err(|_|"Não foi possível solicitar permissão. Confira a instalação do pkexec.")?;
    if !status.success() {
        return Err("Instalação cancelada ou recusada pelo sistema. Confira as permissões e dependências.".into());
    }
    drop(file);
    Command::new("/usr/bin/jesus-lyrics").spawn()
        .map_err(|_|"Atualização instalada. Feche e abra o Jesus Lyrics para concluir.")?;
    Ok(())
}

#[cfg(not(any(target_os="linux", windows)))]
fn launch(_:github::Download) -> Result<(),String> {
    Err("Plataforma sem suporte a instalação automática.".into())
}

pub fn setup(app:&tauri::App) {
    app.manage(Pending::default());
    if let Ok(dir)=app.path().app_cache_dir(){github::clean(&dir.join("updates"));}
}
