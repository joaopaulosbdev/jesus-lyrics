use super::release::{select, verify};
use serde_json::json;
use sha2::{Sha256,Digest};

#[test]
#[ignore = "consulta e baixa o pacote estável real, sem executar"]
fn github_download() {
    tauri::async_runtime::block_on(async {
        let package = super::github::latest("0.0.0",std::env::consts::OS).await.unwrap().unwrap();
        let dir=tempfile::tempdir().unwrap();
        let file=super::github::download(package,dir.path(),|_|{}).await.unwrap();
        println!("Conferido: {} ({} bytes)",file.info.name,file.info.size);
        verify(&file.info,std::fs::File::open(&file.file).unwrap()).unwrap();
    });
}

fn release(tag: &str, name: &str) -> Vec<u8> {
    serde_json::to_vec(&json!({
        "tag_name":tag, "draft":false, "prerelease":false,
        "assets":[{"name":name,"digest":format!("sha256:{:x}",Sha256::digest(b"abc")),"size":3}]
    })).unwrap()
}

#[test]
fn compares_numeric_versions_and_selects_the_exact_package() {
    let win = release("v0.10.0","Jesus-Lyrics_0.10.0_windows-x64-setup.exe");
    let deb = release("v0.10.0","jesus-lyrics_0.10.0_amd64.deb");
    let update = select(&win, "0.9.0", "windows").unwrap().unwrap();
    assert_eq!(update.version, "0.10.0");
    assert!(select(&deb, "0.9.0", "linux").unwrap().is_some());
    assert!(select(&deb, "0.10.0", "linux").unwrap().is_none());
    assert!(select(&win, "1.0.0", "windows").unwrap().is_none());
    assert!(select(&win, "0.9.0", "linux").is_err());
    assert!(select(&deb, "0.9.0", "windows").is_err());
    assert!(select(&win, "0.9.0", "macos").is_err());
}

#[test]
fn rejects_bad_metadata_and_ignores_unstable_releases() {
    let bytes = release("v1.0.0","Jesus-Lyrics_1.0.0_windows-x64-setup.exe");
    let check = |data:&serde_json::Value| select(&serde_json::to_vec(data).unwrap(),"0.2.1","windows");
    for flag in ["draft","prerelease"] {
        let mut data:serde_json::Value = serde_json::from_slice(&bytes).unwrap();
        data[flag]=json!(true);
        assert!(check(&data).unwrap().is_none());
    }
    let mut data:serde_json::Value = serde_json::from_slice(&bytes).unwrap();
    data["tag_name"]=json!("v1.0.0-rc.1");
    assert!(check(&data).unwrap().is_none());
    data["tag_name"]=json!("v1.0.0/../foo");
    assert!(check(&data).is_err());
    for (field,bad) in [("size",json!(0)),("size",json!(999999999)),("digest",json!("sha256:bad")),
                         ("digest",json!(null)),("name",json!("../setup.exe"))] {
        let mut data:serde_json::Value = serde_json::from_slice(&bytes).unwrap();
        data["assets"][0][field]=bad;
        assert!(check(&data).is_err());
    }
}

#[test]
fn installer_integrity_before_execution() {
    let data = release("v1.0.0","jesus-lyrics_1.0.0_amd64.deb");
    let package=select(&data,"0.2.1","linux").unwrap().unwrap();
    assert!(verify(&package,b"abc".as_slice()).is_ok());
    for bytes in [b"abc!".as_slice(),b"ab",b"bad"] {
        assert!(verify(&package,bytes).is_err());
    }
}
