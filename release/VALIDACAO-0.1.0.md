# Validação do Jesus Lyrics 0.1.0

Use os instaladores desta pasta e compare as somas com [SHA256SUMS.txt](SHA256SUMS.txt). A versão permaneceu 0.1.0 durante a validação. Os arquivos substituem os primeiros pacotes com o mesmo nome. Os instaladores são x64 e não têm assinatura digital.

## Correções verificadas

| Falha reproduzida | Correção e teste |
| --- | --- |
| A janela do Windows abria com erro de acesso à biblioteca porque o comando de listagem chegava antes da conexão SQLite. | O Tauri cria a janela do operador depois das migrações e do registro da conexão. O teste de inicialização abriu o painel e conferiu as duas saídas no WebView2 instalado. |
| O dpkg interrompia a instalação ao gravar o Node na pasta do processo auxiliar. | O pacote passou a declarar os diretórios antes dos arquivos. O teste de empacotamento verifica essa ordem e as permissões de execução. |
| O Vite encerrava o servidor com erro EBUSY ao monitorar um arquivo de cookies bloqueado pelo WebView2. | Excluímos as pastas temporárias de compilação do monitoramento. A suíte chegou ao último teste com o servidor ativo. |

## Windows x64

O desinstalador NSIS e o instalador corrigido foram executados em modo silencioso. Ambos retornaram código zero. A desinstalação removeu o diretório do aplicativo, o processo auxiliar empacotado, a entrada de desinstalação e os atalhos da área de trabalho e do menu Iniciar. A reinstalação restaurou esses itens. O executável instalado correspondeu à compilação corrigida.

O teste preservou a biblioteca existente. O SHA-256 de `library.sqlite3` permaneceu idêntico e o SQLite informou `ok` em `PRAGMA integrity_check`. O teste não usou a opção de apagar dados pessoais.

A instalação final abriu o operador, a projeção e o palco, reproduziu vídeo local e YouTube sem som e respondeu nas URLs da PWA e do OBS. Os testes de escrita usaram a mesma base de código em uma compilação com identificador separado. Músicas, traduções, tema e playlist foram recuperados após encerrar e reiniciar o processo. A biblioteca de teste também passou na verificação de integridade.

## Debian 12.15 amd64

O APT instalou o arquivo local em uma máquina virtual QEMU com dependências previamente baixadas, sem acesso à rede. O dpkg registrou a versão 0.1.0 e 17 arquivos. A verificação do pacote e a conferência das dependências não indicaram erros. O Node empacotado executou e o painel abriu no WebKitGTK com monitor virtual Xvfb. O SQLite informou `ok` e registrou duas migrações.

O teste enviou a tecla de seta para a direita e conferiu a mudança do verso para o refrão. Compare a [primeira tela](validacao-linux.png) com a [tela após o avanço](validacao-linux-avanco.png).

Depois de encerrar o processo, `dpkg -r jesus-lyrics` removeu os 17 arquivos. A consulta de pacotes confirmou a remoção. O comando de limpeza posterior informou que o pacote já não estava instalado. O banco permaneceu com o mesmo SHA-256. O teste usou a conta root na máquina virtual descartável. O serviço de acessibilidade AT-SPI estava ausente nesse ambiente e a acessibilidade não foi validada.

## Cobertura funcional

`npm run check` concluiu sem erros. As duas execuções finais de `npm test` passaram nos 4 testes de banco e autenticação e nos 22 testes de interface. Os testes específicos do pacote Debian, da inicialização no WebView2 e do YouTube online foram executados separadamente e passaram.

| Fase | Cenários verificados |
| --- | --- |
| 1 · Biblioteca e palco | Migração do banco, cadastro, edição, busca por título e letra sem acentos, recarga, próximo slide, notas privadas, limpeza e tela preta. |
| 2 · Mídia | Áudio e vídeo locais, volume, posição, cortes, repetição, fade, arquivos inválidos, retorno às letras, erros de rede e reprodução online do exemplo da API do YouTube. |
| 3 · Bíblia e culto | Importação JSON, XML e SQLite, rejeição de duplicatas, traduções por saída, referência, fundo animado, vídeo sem som, reordenação e execução de playlist mista. |
| 4 · PWA e OBS | Senha, expiração, sessão, pareamento pelo link do QR, bloqueio de reutilização, revogação, controle de vídeo e fonte transparente sem notas privadas. |

A suíte de navegador usou Edge e um banco de simulação independente. O teste nativo do controle remoto usou o servidor empacotado, conexão local, navegador em dimensões de celular e a URL da fonte de navegador do OBS.

## Limites

A validação não incluiu celular físico, leitura do QR pela câmera, queda de Wi-Fi real, composição no OBS Studio, saída de áudio em caixas ou projetores físicos. Antes do culto, teste esses dispositivos e os codecs dos arquivos no computador do evento. A cobertura funcional completa foi executada no Windows. O Linux foi verificado em máquina virtual sem rede externa.

