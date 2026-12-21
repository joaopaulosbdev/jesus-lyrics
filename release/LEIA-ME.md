# Jesus Lyrics 0.1.0 · x64

## Windows

Execute **Jesus-Lyrics_0.1.0_windows-x64-setup.exe**. O aplicativo usa Microsoft Edge WebView2. Se o componente estiver ausente, a instalação pode precisar de conexão com a internet. Ao concluir, abra **Jesus Lyrics** pelo menu Iniciar.

## Linux

Pacote para Debian 12 amd64 com WebKitGTK 4.1 e glibc 2.36 ou posterior. Em um terminal na pasta do instalador, execute

```sh
sudo apt install ./jesus-lyrics_0.1.0_amd64.deb
```

O APT usa os repositórios configurados para instalar as dependências. Inicie pelo menu de aplicativos ou pelo comando `jesus-lyrics` usando sua conta normal. Esta distribuição não inclui um pacote RPM.

## Verificação

Os instaladores não têm assinatura digital. Compare os hashes com **SHA256SUMS.txt**. Em Linux, use `sha256sum -c SHA256SUMS.txt` na pasta que contém ambos os arquivos. No PowerShell, use `Get-FileHash .\Jesus-Lyrics_0.1.0_windows-x64-setup.exe -Algorithm SHA256`.

O aplicativo inclui um processo auxiliar Node.js para controle remoto e OBS. O servidor começa desligado. Os avisos de componentes distribuídos acompanham os instaladores em **AVISOS.txt**.

## Antes do primeiro evento

A biblioteca da simulação no navegador é independente da versão instalada. Os dados do navegador não são migrados automaticamente. Confira a seleção dos monitores, os codecs dos seus arquivos, a reprodução do YouTube, a saída de áudio e a conexão dos dispositivos antes do uso ao vivo.

Os instaladores corrigidos mantêm a versão 0.1.0. Se você recebeu um pacote anterior com o mesmo nome, verifique a soma SHA-256 antes de instalar. Consulte o [relatório de validação](VALIDACAO-0.1.0.md) para conferir os testes e os limites de cada plataforma.

## Desinstalação

No Windows, feche o aplicativo e use **Configurações → Aplicativos → Jesus Lyrics → Desinstalar**. Deixe desmarcada a opção de excluir dados caso queira manter o acervo.

No Debian, feche o aplicativo e execute `sudo apt remove jesus-lyrics`. A biblioteca fica na pasta de dados da conta de usuário. Faça uma cópia de segurança antes de trocar de máquina.
