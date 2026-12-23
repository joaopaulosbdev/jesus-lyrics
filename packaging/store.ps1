param(
  [string]$IdentityName,
  [string]$Publisher,
  [string]$PublisherDisplayName,
  [switch]$Check
)
$ErrorActionPreference = 'Stop'
$env:PSModulePath = "$PSHOME\Modules;" + $env:PSModulePath
Set-Location (Split-Path $PSScriptRoot)
if ($Check) {
  $IdentityName = 'JesusLyrics.LocalValidation'
  $Publisher = 'CN=LocalValidation'
  $PublisherDisplayName = 'Local validation only'
} elseif ($IdentityName -notmatch '^[A-Za-z0-9.-]{3,50}$' -or $Publisher -notmatch '^CN=.+' -or
    [string]::IsNullOrWhiteSpace($PublisherDisplayName)) {
  throw 'Informe IdentityName, Publisher e PublisherDisplayName do Partner Center.'
}
$bin = Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Windows Kits\10\bin'
$sdk = Get-ChildItem -LiteralPath $bin -Directory | Where-Object {
  $_.Name -match '^10\.0\.\d+\.\d+$' -and (Test-Path "$($_.FullName)\x64\makeappx.exe")
} | Sort-Object { [version]$_.Name } -Descending | Select-Object -First 1
if (!$sdk) { throw 'Instale o Windows SDK com MakeAppx.' }
$makeappx = Join-Path $sdk.FullName 'x64\makeappx.exe'
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Versao MSIX invalida.' }
if (!$Check) {
  npm.cmd run tauri -- build --no-bundle
  if ($LASTEXITCODE) { throw 'Falha ao compilar o aplicativo.' }
}
$exe = Get-Item src-tauri/target/release/jesus-lyrics.exe
if ($exe.VersionInfo.ProductVersion -ne $version) { throw 'Compile a versao atual antes de validar.' }
$work = Join-Path $PWD ('.build-tools\store-' + [guid]::NewGuid())
$stage = Join-Path $work 'package'
$assets = Join-Path $stage 'Assets'
$runtime = Join-Path $stage 'network-runtime'
$msix = Join-Path $work 'Jesus-Lyrics.msix'
$null = New-Item -ItemType Directory -Path $assets,$runtime -Force
try {
  Copy-Item -LiteralPath $exe.FullName -Destination $stage
  foreach ($item in 'server.cjs','node.exe','AVISOS.txt','YouTube-Ad-Skipper.LICENSE') {
    Copy-Item -LiteralPath "src-tauri/network-runtime/$item" -Destination $runtime
  }
  Copy-Item -LiteralPath 'network/public' -Destination $runtime -Recurse
  Add-Type -AssemblyName System.Drawing
  $icon = [Drawing.Image]::FromFile((Resolve-Path src-tauri/icons/icon.png).Path)
  try {
    foreach ($pixels in 44,50,150) {
      $bitmap = [Drawing.Bitmap]::new($icon,$pixels,$pixels)
      try { $bitmap.Save("$assets\Logo$pixels.png",[Drawing.Imaging.ImageFormat]::Png) }
      finally { $bitmap.Dispose() }
    }
  } finally { $icon.Dispose() }

  [xml]$xml = Get-Content packaging/AppxManifest.xml -Encoding UTF8 -Raw
  $id = $xml.Package.Identity
  $id.SetAttribute('Name',$IdentityName)
  $id.SetAttribute('Publisher',$Publisher)
  $id.SetAttribute('Version',"$version.0")
  $xml.Package.Properties.PublisherDisplayName = $PublisherDisplayName
  $xml.Save("$stage\AppxManifest.xml")
  & $makeappx pack /d $stage /p $msix /o
  if ($LASTEXITCODE) { throw 'Falha ao criar o pacote MSIX.' }
  $out = Join-Path $work 'unpacked'
  & $makeappx unpack /p $msix /d $out /o
  if ($LASTEXITCODE) { throw 'Falha ao validar o pacote MSIX.' }
  foreach ($file in Get-ChildItem -LiteralPath $stage -Recurse -File) {
    $path = Join-Path $out $file.FullName.Substring($stage.Length+1)
    if ((Get-FileHash -LiteralPath $file.FullName).Hash -ne (Get-FileHash -LiteralPath $path).Hash) {
      throw "Arquivo divergente: $path"
    }
  }
  if ($Check) { Write-Output 'Estrutura MSIX validada com identidade de teste.' }
  else {
    $target = "release/Jesus-Lyrics_" + $version + "_x64.msix"
    Copy-Item -LiteralPath $msix -Destination $target
    Write-Output "Pacote para envio ao Partner Center: $target"
  }
} finally {
  $base = (Resolve-Path .build-tools).Path
  $dir = Get-Item -LiteralPath $work
  if ($dir.Parent.FullName -eq $base -and $dir.Name -match '^store-[0-9a-f-]{36}$' -and
      !($dir.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
    Remove-Item -LiteralPath $dir.FullName -Recurse -Force
  }
}
