use semver::Version;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::io::Read;

pub const INVALID:&str = "Versão inválida ou incompleta no GitHub. Tente novamente mais tarde.";
pub const DAMAGED:&str = "O arquivo não passou na verificação de integridade. Baixe novamente.";

#[derive(Deserialize)]
struct Release {
    tag_name: String,
    draft: bool,
    prerelease: bool,
    assets: Vec<Asset>,
}

#[derive(Deserialize)]
struct Asset {
    name: String,
    size: u64,
    digest: Option<String>,
}

#[derive(Serialize, Debug, PartialEq)]
pub struct Package {
    pub version: String,
    pub name: String,
    pub size: u64,
    pub digest: String,
}

pub fn select(bytes: &[u8], installed: &str, os: &str) -> Result<Option<Package>,String> {
    let release: Release = serde_json::from_slice(bytes).map_err(|_| INVALID)?;
    if release.draft || release.prerelease { return Ok(None); }
    let version = release.tag_name.strip_prefix('v').ok_or(INVALID)?;
    let candidate = Version::parse(version).map_err(|_| INVALID)?;
    let current = Version::parse(installed).map_err(|_| INVALID)?;
    if !candidate.pre.is_empty() || !candidate.build.is_empty() || candidate <= current {
        return Ok(None);
    }
    let name = match os {
        "windows" => format!("Jesus-Lyrics_{version}_windows-x64-setup.exe"),
        "linux" => format!("jesus-lyrics_{version}_amd64.deb"),
        _ => return Err("Sistema sem instalador disponível.".into()),
    };
    let asset = release.assets.into_iter().find(|a| a.name == name)
        .ok_or("A nova versão ainda não tem instalador para este sistema.")?;
    let digest = asset.digest.as_deref().and_then(|s|s.strip_prefix("sha256:")).ok_or(INVALID)?;
    if !(1..=512*1024*1024).contains(&asset.size)
        || digest.len()!=64 || !digest.bytes().all(|c|c.is_ascii_hexdigit()) {
        return Err(INVALID.into());
    }
    Ok(Some(Package { version:version.to_owned(),name,size:asset.size,digest:digest.to_ascii_lowercase() }))
}

pub fn verify(info:&Package, input:impl Read) -> Result<(),String> {
    let mut hash = Sha256::new();
    let size = std::io::copy(&mut input.take(info.size+1),&mut hash).map_err(|_| DAMAGED)?;
    if size != info.size || format!("{:x}",hash.finalize())!=info.digest {
        return Err(DAMAGED.into());
    }
    Ok(())
}
