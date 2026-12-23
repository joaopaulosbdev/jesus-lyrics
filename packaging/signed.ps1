param([string]$Thumbprint, [string]$TimestampUrl)
$ErrorActionPreference = 'Stop'
$env:PSModulePath = "$PSHOME\Modules;" + $env:PSModulePath
Set-Location (Split-Path $PSScriptRoot)
$Thumbprint = $Thumbprint -replace '\s',''
if ($Thumbprint -notmatch '^[a-fA-F0-9]{40}$') { throw 'Informe a impressao digital do certificado de assinatura de codigo.' }
$cert = Get-ChildItem -Path Cert:\CurrentUser\My -CodeSigningCert | Where-Object Thumbprint -eq $Thumbprint
if (!$cert -or !$cert.HasPrivateKey -or $cert.Issuer -eq $cert.Subject -or !$cert.Verify()) {
  throw 'Certificado ausente, autoassinado, sem chave privada ou sem cadeia de confianca valida.'
}
if (!$TimestampUrl -or ![uri]::IsWellFormedUriString($TimestampUrl,'Absolute') -or
    ([uri]$TimestampUrl).Scheme -notin 'https','http') {
  throw 'Informe a URL de carimbo de tempo RFC 3161 da autoridade certificadora.'
}
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
$config = @{bundle=@{windows=@{
  certificateThumbprint=$Thumbprint
  digestAlgorithm='sha256'
  timestampUrl=$TimestampUrl
  tsp=$true
}}} | ConvertTo-Json -Depth 4
$null = New-Item -ItemType Directory -Path .build-tools -Force
$override = Join-Path $PWD ('.build-tools\sign-' + [guid]::NewGuid() + '.json')
try {
  [IO.File]::WriteAllText($override,$config,[Text.UTF8Encoding]::new($false))
  npm.cmd run tauri -- build --bundles nsis --config $override
  if ($LASTEXITCODE) { throw 'Falha na compilacao ou assinatura.' }
  $setup = "src-tauri/target/release/bundle/nsis/Jesus Lyrics_$($version)_x64-setup.exe"
  foreach ($file in 'src-tauri/target/release/jesus-lyrics.exe',$setup) {
    $signature = Get-AuthenticodeSignature -FilePath $file
    if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Thumbprint -ne $Thumbprint -or
        !$signature.TimeStamperCertificate) {
      throw "Assinatura ou carimbo de tempo invalido em $file."
    }
  }
  $dest = "release/Jesus-Lyrics_$($version)_windows-x64-signed-setup.exe"
  Copy-Item -LiteralPath $setup -Destination $dest
  Get-FileHash -LiteralPath $dest
} finally {
  if (Test-Path -LiteralPath $override) { Remove-Item -LiteralPath $override }
}
