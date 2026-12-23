#!/usr/bin/env bash
set -euo pipefail
test "$(dpkg --print-architecture)" = amd64
version=$(node -p "require('./package.json').version")
root=$(mktemp -d)
trap 'rm -rf -- "$root"' EXIT
install -Dm755 src-tauri/target/release/jesus-lyrics "$root/usr/bin/jesus-lyrics"
runtime="$root/usr/lib/Jesus Lyrics/network-runtime"
mkdir -p "$runtime" "$root/DEBIAN" "$root/usr/share/applications"
cp -R src-tauri/network-runtime/public "$runtime/"
install -m755 src-tauri/network-runtime/node "$runtime/"
install -m644 src-tauri/network-runtime/{server.cjs,AVISOS.txt,YouTube-Ad-Skipper.LICENSE} "$runtime/"
install -Dm644 network/public/512x512.png "$root/usr/share/icons/hicolor/512x512/apps/jesus-lyrics.png"
install -Dm644 release/AVISOS.txt "$root/usr/share/doc/jesus-lyrics/copyright"
cat > "$root/usr/share/applications/jesus-lyrics.desktop" <<'EOF'
[Desktop Entry]
Type=Application
Name=Jesus Lyrics
Comment=Projeção de letras, Bíblia e mídia
Exec=jesus-lyrics
Icon=jesus-lyrics
Terminal=false
Categories=AudioVideo;Presentation;
StartupNotify=true
EOF
cat > "$root/DEBIAN/control" <<EOF
Package: jesus-lyrics
Version: $version
Architecture: amd64
Maintainer: Jesus Lyrics <jesus-lyrics@localhost>
Section: video
Priority: optional
Installed-Size: $(du -sk "$root/usr" | cut -f1)
Depends: libc6 (>= 2.36), libgcc-s1, libstdc++6, libgtk-3-0, libwebkit2gtk-4.1-0, libayatana-appindicator3-1, libxdo3, libdbus-1-3, libx11-6, libsoup-3.0-0, libjavascriptcoregtk-4.1-0, libssl3, ca-certificates, pkexec
Recommends: gstreamer1.0-plugins-good, gstreamer1.0-libav
Description: Jesus Lyrics
 Painel de letras, Bíblia, mídia, retorno de palco e controle remoto.
EOF
(cd "$root" && find usr -type f -print0 | sort -z | xargs -0 md5sum > DEBIAN/md5sums)
chmod 755 "$root"
dpkg-deb --root-owner-group -Zgzip -z6 --build "$root" "release/jesus-lyrics_${version}_amd64.deb"
