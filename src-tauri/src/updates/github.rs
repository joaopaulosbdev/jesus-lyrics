use super::release::{self,Package};
use reqwest::{Client, Response, StatusCode, redirect::Policy};
use std::{io::Write,path::Path,time::Duration};
use tempfile::TempPath;

const LATEST: &str = "https://api.github.com/repos/joaopaulosbdev/jesus-lyrics/releases/latest";
const BASE: &str = "https://github.com/joaopaulosbdev/jesus-lyrics/releases/download";
const NETWORK: &str = "Não foi possível conectar ao GitHub. Confira a internet e tente novamente.";
const DISK: &str = "Não foi possível salvar a atualização. Confira o espaço disponível.";

fn client() -> Result<Client,String> {
    Client::builder().https_only(true)
        .user_agent(concat!("Jesus-Lyrics/",env!("CARGO_PKG_VERSION")))
        .connect_timeout(Duration::from_secs(10))
        .redirect(Policy::custom(|attempt|{
            let host=attempt.url().host_str().unwrap_or("");
            if attempt.previous().len()<4 && attempt.url().scheme()=="https"
                && matches!(host,"github.com"|"release-assets.githubusercontent.com"|"objects.githubusercontent.com") {
                attempt.follow()
            } else { attempt.stop() }
        }))
        .build().map_err(|_| NETWORK.into())
}

async fn request(url:&str,seconds:u64) -> Result<Response,String> {
    let response=client()?.get(url).timeout(Duration::from_secs(seconds)).send().await.map_err(|_|NETWORK)?;
    match response.status() {
        StatusCode::OK => Ok(response),
        StatusCode::FORBIDDEN|StatusCode::TOO_MANY_REQUESTS => Err("O GitHub limitou as consultas. Tente mais tarde.".into()),
        _ => Err("O GitHub não disponibilizou a atualização. Tente novamente mais tarde.".into()),
    }
}

pub async fn latest(installed:&str, os:&str) -> Result<Option<Package>,String> {
    let mut response=request(LATEST,20).await?;
    let mut bytes=Vec::new();
    while let Some(chunk)=response.chunk().await.map_err(|_|NETWORK)? {
        if bytes.len()+chunk.len()>2*1024*1024 { return Err(release::INVALID.into()); }
        bytes.extend_from_slice(&chunk);
    }
    release::select(&bytes,installed,os)
}

pub struct Download {
    pub info:Package,
    pub file:TempPath,
}

pub async fn download(info:Package,dir:&Path,progress:impl Fn(u64)) -> Result<Download,String> {
    let url=format!("{BASE}/v{}/{}",info.version,info.name);
    let mut response=request(&url,600).await?;
    if response.content_length().is_some_and(|size|size!=info.size) {return Err(release::DAMAGED.into());}
    std::fs::create_dir_all(dir).map_err(|_|DISK)?;
    let suffix=if info.name.ends_with(".deb"){".deb"}else{".exe"};
    let mut file=tempfile::Builder::new().prefix("jl-update-").suffix(suffix)
        .tempfile_in(dir).map_err(|_|DISK)?;
    let mut received=0;
    let mut percent=0;
    while let Some(chunk)=response.chunk().await.map_err(|_|NETWORK)? {
        received+=chunk.len() as u64;
        if received>info.size { return Err(release::DAMAGED.into()); }
        file.write_all(&chunk).map_err(|_|DISK)?;
        let next=received*100/info.size;
        if next>percent {percent=next;progress(percent);}
    }
    file.flush().map_err(|_|DISK)?;
    release::verify(&info,file.reopen().map_err(|_|DISK)?)?;
    Ok(Download{info,file:file.into_temp_path()})
}

// A versão instalada pode estar em execução quando o instalador anterior termina.
pub fn clean(dir:&Path) {
    if let Ok(files)=std::fs::read_dir(dir) {
        for entry in files.flatten() {
            let name=entry.file_name();
            let name=name.to_string_lossy();
            if name.starts_with("jl-update-") && (name.ends_with(".exe")||name.ends_with(".deb"))
                && entry.file_type().is_ok_and(|kind|kind.is_file())
                && entry.metadata().and_then(|m|m.modified()).ok().and_then(|t|t.elapsed().ok())
                    .is_some_and(|d|d.as_secs()>86400) {
                let _=std::fs::remove_file(entry.path());
            }
        }
    }
}
