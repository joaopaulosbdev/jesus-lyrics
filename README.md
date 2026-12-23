# Jesus Lyrics

Painel de letras com biblioteca SQLite, projeção pública e retorno de palco para Windows e Linux. A biblioteca recebe a música de demonstração somente quando está vazia na migração inicial.

## Configuração inicial e projeção

Na primeira abertura, use **Avançar** ou escolha uma das quatro etapas. **Concluir** salva as preferências neste computador. **Usar padrões** mantém o comportamento original. Fechar com **Esc** ou **×** descarta o rascunho e deixa o assistente para a próxima abertura. Para rever as opções, abra **Ferramentas → Configurações de projeção**.

- **Músicas** permite manter as quebras de linha da biblioteca, ajustar maiúsculas e acrescentar uma capa com título e artista. Os slides são montados na apresentação, sem editar a letra salva.
- **Bíblia** define a posição da referência e o limite por slide. A divisão usa 180 caracteres por padrão. Desative-a para manter o versículo inteiro.
- **Aparência** oferece três cores de destaque e um fundo de espera. Escolha o tema, preto ou uma imagem local. O fundo de evento tem prioridade e a tecla **B** continua ocultando toda a projeção.
- **Telas** identifica o monitor do operador e permite destinar as demais telas ao público e ao palco. Ajuste as margens de texto de 0 a 15% e escolha se o retorno mostra relógio, próximo slide e notas privadas.

O programa guarda as preferências no perfil local do aplicativo. A simulação do navegador tem preferências próprias. Alterações de conteúdo aparecem ao salvar. Para mudar o monitor ou o tamanho da janela, feche a saída e abra-a novamente. Se conectar outra tela com o painel aberto, use **Atualizar telas**.

## Painel do operador

Use **Arquivo** para criar, importar ou buscar músicas. **Editar** reúne a música selecionada, temas, playlist e eventos. **Exibir** controla as janelas e a saída pública. **Ferramentas** dá acesso à Bíblia, mídia, controle remoto, OBS e atalhos.

A barra tem duas páginas, **Principal** e **Bíblia**. A Principal começa com **Letras** e **Mídia** à esquerda, a preparação do conteúdo no centro e a **Playlist** abaixo da prévia da projeção à direita. Clique no título de um painel para acessar os controles completos.

- Arraste as linhas divisórias para redimensionar os painéis. Também é possível usar Tab e as setas. Dois cliques numa divisória restauram o tamanho original daquele lado.
- Arraste os seis pontos do cabeçalho de Letras, Mídia ou Playlist até outro painel para trocar suas posições. Também é possível focar os pontos com Tab e usar as setas.
- Em **Letras**, o botão **Adicionar à playlist**, ao lado de **Projetar**, inclui a seleção sem apresentá-la. Na fila, um clique no título da música prepara os slides. Use dois cliques ou o botão ▶ para apresentar o item. Clique em **Playlist** para organizar e salvar a lista.

Os menus abrem janelas móveis sobre a página atual. Arraste uma janela pelo título e ajuste seu tamanho pelo canto inferior direito. Para encaixar, arraste até uma borda, um canto ou o cabeçalho de um dos três painéis. Solte quando a área desejada ficar destacada. Arraste novamente para soltar ou clique em **Desencaixar**. Ao fechar a janela, o painel original reaparece.

O programa guarda a última posição e o tamanho de cada janela neste computador. **Restaurar layout** recupera a disposição inicial. O posicionamento é independente da projeção pública e do monitor de palco.

**Ctrl+1** abre o cadastro, **Ctrl+F** foca a busca de músicas e **F7** abre a página da Bíblia. Para consultar a Bíblia em uma janela, use **Ferramentas → Ir para Bíblia**. Os botões superiores de projeção e palco mantêm o acesso direto às saídas.

**Enter** apresenta a seleção de Músicas, Bíblia, Mídia ou Playlist. Na playlist, clique no título para preparar o item. Na busca bíblica, o primeiro **Enter** seleciona o resultado e o segundo apresenta. Para mídia, abra a janela de projeção antes de iniciar.

**Esc** encerra a apresentação, inclusive mídia, contagem ou aviso, e volta ao fundo de espera. As janelas de projeção e palco também aceitam as duas teclas. Menus, buscas abertas da Bíblia e diálogos usam **Esc** para fechar primeiro. Se a saída já estiver livre, **Esc** na Bíblia volta para Músicas.

## Operar a biblioteca

1. Clique em **Nova música**. Preencha título e letra. Artista e notas de palco são opcionais. Separe slides com uma linha em branco e use rótulos como [Verso] ou [Refrão] em linhas próprias.
2. Busque por título ou trecho, com ou sem acentos. Um clique seleciona a música sem mudar o que está no ar. Dois cliques em um trecho da letra abrem a projeção diretamente nesse slide. Se a janela já estiver aberta, o programa usa a mesma saída. Dois cliques no título da música apresentam a partir do primeiro slide.
3. Use o lápis para editar a música selecionada. Se ela estiver no ar, salvar atualiza as saídas e mantém o índice atual, limitado ao último slide disponível. Cancelar descarta o rascunho.
4. Abra **Visão de palco** para acompanhar relógio, letra atual, próxima parte e notas privadas. A tela preta e a limpeza afetam apenas a saída pública.
5. Pressione **Esc** no painel ou na projeção para retirar a música e voltar ao fundo sem fechar as janelas. Use **L** para ocultar e restaurar temporariamente a letra durante a apresentação. No editor de músicas, **Esc** fecha o editor.

No desktop, SQLx mantém library.sqlite3 na pasta de dados do aplicativo. A simulação usa SQLite via sql.js e salva a base no IndexedDB da origem atual. Os acervos são independentes. Limpar os dados do site apaga o acervo da simulação. Use apenas uma aba de controle por vez.

### Importar letras de arquivos locais

Em **Músicas → Importar TXT ou PPTX**, escolha um arquivo por música. O nome do arquivo sugere o título. Revise o texto, ajuste os campos e clique em **Salvar**. Cancelar descarta o rascunho. O cadastro mantém a projeção atual e funciona sem internet.

- **TXT** até 2 MB. Separe estrofes com linhas em branco. O importador aceita UTF-8, UTF-16 com marca de ordem dos bytes e Windows-1252.
- **PPTX** até 64 MB. O importador lê o texto editável na ordem da apresentação e cria uma estrofe por slide com texto. Ignora as notas do apresentador, imagens, formatação visual e slides vazios. Confira a ordem das caixas de texto antes de salvar.

## Backup completo e mudança de computador

1. Salve as edições em andamento. Em **Arquivo → Backup completo**, clique em **Criar backup**. Espere o download do arquivo `.jlbackup` terminar antes de copiá-lo. Se faltar uma mídia vinculada, corrija o item indicado e tente novamente.
2. No outro computador, abra uma versão compatível do Jesus Lyrics. Faça uma cópia dos dados existentes se quiser conservá-los. Encerre apresentações em andamento.
3. Acesse **Arquivo → Restaurar backup**, selecione o arquivo e confira a data e as quantidades. Marque a confirmação e clique em **Restaurar dados**. O programa substitui os dados locais e recarrega a interface. Confira as telas de projeção e palco no novo equipamento.

A cópia inclui letras e notas de palco, históricos, playlists e modelos, mídias vinculadas, configurações, temas, fundos, eventos, integrantes, funções, escalas, traduções importadas e favoritos da Bíblia. Uma fila com alterações ainda não salvas ganha uma playlist própria. Os vídeos do YouTube permanecem como links com os ajustes de reprodução.

O arquivo contém dados pessoais sem criptografia. Guarde-o em local protegido e restaure somente cópias de confiança. Senhas, posições físicas das janelas nativas e arquivos sem vínculo com o programa ficam de fora. Para acrescentar apenas letras, use **Arquivo → Importar letras em lote**.

## Bíblia

Durante a projeção bíblica, use **↓** para ir ao próximo versículo e **↑** para voltar diretamente ao anterior. **→** e **←** percorrem também as partes de um versículo longo. As setas funcionam no painel, na projeção e no palco. A leitura continua além da seleção inicial, atravessa capítulos e livros e pula referências sem texto. No início e no fim da tradução, o texto permanece na tela.

Abra **Bíblia** ou pressione **F7**. Duas edições em português de domínio público acompanham o aplicativo e funcionam sem internet. Ambas usam os 66 livros da grade, em 1.189 capítulos.

- [Almeida Recebida (AR)](https://www.almeidarecebida.org/) é a edição inicial. A [versão 1.7](https://www.almeidarecebida.org/files/Almeida-Recebida-%28version-1.7%29.mysql.zip) contém 31.102 versículos.
- [Bíblia Portuguesa Mundial (BPM)](https://ebible.org/bible/details.php?id=porbrbsl) está em revisão. A seleção dos 66 livros do [arquivo de texto da eBible](https://ebible.org/Scriptures/porbrbsl_vpl.zip) contém 31.098 versículos com texto. Lucas 17:36, Atos 8:37, 15:34, 24:7 e Romanos 16:25 estão vazios na fonte e aparecem desativados. A numeração segue cada edição.

Os arquivos em `public/bibles` contêm listas de livros, capítulos e versículos, com espaços normalizados e `null` nas lacunas. As edições integradas são de leitura, separadas das importações em SQLite.

Escolha livro, capítulo e versículo ou use **/**, digite **Jo 3:16** e pressione **Enter**. A busca também aceita trechos do texto. Um clique prepara a leitura. Dois cliques no versículo o projetam. Para selecionar um intervalo, segure **Shift** ao clicar no último versículo ou use **Até o versículo**. O coração salva a seleção em **Favoritos**. O **Histórico** reúne as últimas 50 passagens distintas exibidas a partir do leitor neste perfil.

Para acrescentar outras edições, clique em **Importar** e selecione um arquivo por tradução que tenha autorização para usar. A seta ao lado de **Importar** permite definir o nome antes de selecionar o arquivo. Por padrão, vale o nome do arquivo. Para atualizar uma edição importada, use o mesmo nome e confirme a substituição.

- JSON em UTF-8 aceita uma lista de versículos como `[{"book":43,"chapter":3,"verse":16,"text":"Texto de teste"}]`. Também aceita um objeto com essa lista em `verses` ou livros com `name` e `chapters`, sendo cada capítulo um array de textos.
- XML aceita `<bible><verse book="43" chapter="3" verse="16">Texto de teste</verse></bible>` e a hierarquia BIBLEBOOK, CHAPTER e VERS com atributos bnumber, cnumber e vnumber.
- SQLite aceita uma tabela `verses` ou `bible_verses` com as colunas book, chapter, verse e text. O arquivo precisa conter apenas uma tradução. Referências duplicadas interrompem a importação.

Use o número do livro na ordem de 1 (Gênesis) a 66 (Apocalipse) ou o nome em português. Busque um texto ou selecione livro, capítulo e intervalo. **Exibir passagem** envia os slides à saída. **Adicionar à playlist** guarda a seleção sem trocar o slide atual. Versículos longos são divididos em partes. Na leitura em dois idiomas, a versão mais curta mantém sua última parte até terminar a mais longa. Se faltar um versículo no palco, ele usa a versão pública. **Somente referência** preserva o texto no palco.

## Temas e fundos

Em **Editar → Temas e fundos**, dê um nome ao estilo e acompanhe a prévia dentro do editor. Selecione montanhas, cor sólida, gradiente, gradiente animado, imagem ou vídeo. O vídeo de fundo é mudo e se repete. Ajuste fonte, tamanho, alinhamento, cor, contorno, sombra, maiúsculas e transição. O tamanho escolhido é o máximo, reduzido automaticamente para caber. **Salvar e aplicar** atualiza o tema de mesmo nome e a saída. Para criar uma variante, mude o nome antes de salvar.

### Relógio na projeção

Abra **Ferramentas → Relógio do papel de parede**. Escolha uma das nove posições, a fonte, o tamanho de 1% a 10% da largura, a cor e a exibição de segundos. Confira o resultado na prévia e clique em **Salvar configurações**. Esses ajustes valem para o fundo de espera e os eventos. As letras e o retorno de palco mantêm seus próprios ajustes.

Em **Automático**, o relógio segue o tema. Se o tema não tiver ajuste de relógio, a hora do computador aparece sobre as imagens de espera e dos eventos. Personalizar o relógio ativa **Mostrar**. Escolha **Ocultar** para desligá-lo no papel de parede.

Em **Editar → Temas e fundos**, abaixo das opções de fundo, marque **Mostrar relógio na projeção**. Durante as letras, o relógio pode ficar no topo ou no rodapé. Escolha a fonte do relógio, o tamanho, a cor e a exibição de segundos. Confira a prévia, dê um nome ao tema e clique em **Salvar e aplicar**. Para desligar, desmarque a opção e salve novamente.

O relógio usa a hora local do computador em formato de 24 horas. Ele continua visível ao limpar a letra e fica oculto na tela preta ou durante a reprodução de mídia em primeiro plano. A visão de palco mantém seu próprio relógio.

## Eventos semanais

1. Abra **Editar → Eventos semanais**, informe o nome, o dia da semana e o horário local. Escolha uma imagem PNG, JPEG ou WebP de até 16 MB e clique em **Salvar evento**. Cada horário do mesmo dia aceita um único evento.
2. Abra a projeção normalmente. Se cadastrar hoje um evento de hoje cujo horário já passou, a imagem entra ao salvar, desde que nenhum evento mais recente tenha começado. O fundo permanece até o próximo evento, inclusive na virada da semana. Ao reabrir o programa, a agenda recupera o evento vigente.
3. Use **Projetar** ou dê dois cliques na música para apresentar. A troca de evento não interrompe o conteúdo. Use **Esc** para retirar a música ou **Voltar ao fundo** para encerrar a exibição e mostrar a imagem vigente. **Limpar texto** também revela o fundo quando não há mídia em reprodução. **Tela preta** tem prioridade.

A agenda fica no SQLite. No desktop, o programa copia as imagens para a subpasta `eventos` da pasta de dados indicada no cadastro. Ao fazer backup, inclua essa pasta e o banco. A simulação no navegador usa armazenamento local próprio. Editar ou excluir o cadastro preserva os arquivos de imagem.

## Playlist do culto

1. Preencha **Nome do culto**, escolha um tipo e clique em **Adicionar item**. Para passagens, faça a seleção em **Bíblia**. Para guardar cortes, volume e repetição de um vídeo ou áudio, prepare a mídia e use **Adicionar à playlist** antes de projetar.
2. Segure o título e arraste até a posição desejada no painel **Playlist** ou no editor central. Os botões de subir e descer também reordenam a playlist. A duração em segundos define o tempo estimado na linha do tempo e a duração real da contagem regressiva. A lista avança manualmente, inclusive após chegar a zero.
3. Use **Salvar playlist** antes de recarregar ou abrir outra lista. Marque **Salvar como modelo** para reutilizar a sequência. Selecione o modelo e clique em **Usar modelo** para salvar uma cópia com outro nome.
4. Para começar, abra a projeção e clique no botão de reprodução de um item ou em **Próximo item**. Vídeos e áudios abrem os controles de **Mídia**. Para avançar, escolha outro item na fila ou clique no título **Playlist**.

Ao adicionar um vídeo do YouTube ou abrir uma playlist com vídeos sem título, o aplicativo consulta o YouTube pelo identificador do vídeo. Se a consulta falhar, o identificador permanece visível. Use **Salvar playlist** para guardar os títulos encontrados e poder consultá-los offline.

O SQLite guarda traduções, estilos e ordem do culto. Arquivos selecionados como fundo ou adicionados a listas ficam no IndexedDB local, inclusive no desktop. Preserve os originais. Copiar apenas o banco SQLite para outra máquina não transfere os arquivos. A simulação e o aplicativo usam armazenamentos separados.

## Escalas de integrantes e funções

1. Abra **Escala → Integrantes e funções**. Cadastre os nomes da equipe e as funções, como vocal, som e projeção. Para homônimos, use nomes que os diferenciem.
2. Escolha **Por integrante** ou **Por função** e clique em **Nova escala**. Informe o culto, a data e o horário. Se já houver um evento semanal, você pode usá-lo para preencher a próxima ocorrência. A escala é independente da agenda de fundos.
3. Clique em **Salvar escala** e escolha as funções de cada integrante ou os integrantes de cada função. Os dois modos alteram a mesma escala. Cada atribuição é salva localmente. Use o **×** ao lado do nome para desfazer o vínculo.
4. Abra **Relatório → Escala** para consultar as atribuições por período, integrante ou função. **Exportar CSV** inclui apenas os resultados dos filtros.

Uma pessoa pode ter várias funções no mesmo culto. O programa impede atribuí-la a dois eventos com a mesma data e hora de início. Renomear um cadastro atualiza as escalas vinculadas. Para excluir um cadastro em uso, remova seus vínculos primeiro. Excluir uma escala mantém os cadastros de integrantes e funções.

## Histórico e relatórios de músicas

Em **Relatório → Músicas tocadas**, consulte as apresentações mais recentes com data, hora, música, artista e origem. O histórico local começa com as projeções feitas a partir da Fase 7. O painel registra a música quando ela entra em apresentação, mesmo se a janela pública estiver fechada. Isso contempla o uso do OBS. Selecionar uma música, preparar slides ou adicionar à playlist não gera registros.

Cada apresentação conta uma vez. Trocar de estrofe, limpar e restaurar o texto, alternar a tela preta e reapresentar a mesma música sem sair dela mantêm a contagem. Quando a música começa por trás de uma tela preta ou de uma mídia, o registro aguarda a letra ou capa aparecer. Use **Esc** para encerrar a música antes de iniciar uma nova execução.

Em **Mais tocadas**, a classificação usa o cadastro da música, com o título e artista da última ocorrência no filtro. Em caso de empate, a projeção mais recente vem primeiro. O histórico mantém os dados de cada execução mesmo depois de edições. Use a busca por música ou artista e as datas locais, incluindo os dias inicial e final. **Exportar CSV** inclui todas as páginas da consulta atual, sem letras nem notas de palco.

## Projetar mídia

1. Abra **Abrir projeção** e, no operador, clique em **Mídia**. Aguarde o indicador de conexão.
2. Selecione um arquivo de áudio ou vídeo ou cole a URL de um vídeo do YouTube. A prévia é independente da saída. O arquivo local começa sem som na prévia. A prévia do YouTube exige um clique.
3. Novas mídias começam com volume em **100%**. A playlist respeita volumes salvos. Pressione **M** ou clique no alto-falante para silenciar e reativar o som sem pausar ou perder o volume escolhido. O mudo permanece até ser desativado ou o aplicativo ser fechado. Se necessário, informe os tempos de início e fim em segundos e marque **Repetir trecho**. Campos vazios usam o arquivo inteiro. Para links com marca de tempo, preencha o início manualmente.
4. Clique em **Projetar**. O painel mostra a posição, a duração quando disponível e o estado da saída. Durante a reprodução e a pausa, o título do YouTube aparece acima dos controles. Se o título não estiver salvo na playlist e a consulta falhar, o painel mostra o identificador do vídeo. Use a barra para avançar, pause ou encerre com **Parar** ou **Fade · 2 s**. A reprodução de áudio local mantém a saída visual preta.
5. Clique em **Letras** para preparar os slides enquanto o vídeo continua tocando. O painel **Mídia** mantém o título e os controles rápidos. Durante a reprodução local ou do YouTube, **Espaço** pausa ou retoma. **←** volta 5 segundos e **→** avança 5 segundos, inclusive em pausa. Os atalhos funcionam no painel, na projeção e no palco. Quando a mídia termina, as setas voltam a navegar pelos slides e versículos. **B** oculta a imagem e mantém o áudio. O palco continua nas letras. Final, parada ou erro detectado restauram o slide preparado, respeitando o preto e a limpeza.

O link funciona sem chave. Para habilitar a busca, crie um arquivo `.env.local` com `VITE_YOUTUBE_API_KEY=sua_chave` e reinicie o Vite ou refaça o build. A chave fica visível no cliente. Use uma chave restrita à [YouTube Data API](https://developers.google.com/youtube/v3/docs/search/list) e ao ambiente de uso. A pesquisa consome cota.

### Filtro experimental do YouTube

No aplicativo desktop, **Mídia → Bloquear anúncios do YouTube** vem ativado por padrão. A escolha fica salva neste computador para a prévia, a projeção e os vídeos da playlist. Para voltar ao player sem filtro, pare a mídia, desmarque a opção e inicie o vídeo novamente. A versão no navegador não inclui o filtro.

As [políticas do YouTube para clientes da API](https://developers.google.com/youtube/terms/developer-policies) proíbem bloquear ou modificar anúncios do player incorporado. Ativar o filtro contraria essas regras. A reprodução pode falhar e o YouTube pode mudar o formato dos anúncios. Para uma apresentação que precisa ocorrer sem interrupções, prefira um arquivo local autorizado.

O filtro tenta remover a programação de anúncios antes da reprodução. Quando o player identifica uma pausa publicitária, ele tenta ocultar e silenciar o anúncio e acionar o botão de pular quando disponível. Pode haver tela preta durante a pausa. Publicidade integrada ao próprio vídeo não é removida. A detecção e o salto foram adaptados do [YouTube Ad Skipper de Sailesh Pusarla](https://github.com/SaileshPusarla/YouTube-ad-skipper/tree/32c042db07f506681af5f727b55a11bc9142b72b) sob [licença MIT](src/media/YouTube-Ad-Skipper.LICENSE). O código está no aplicativo e não instala extensões no navegador.

## Controle remoto no celular

O servidor começa desligado. Use uma rede privada de confiança e mantenha o painel aberto.

1. Abra **Ferramentas → Controle remoto e OBS**. Em **Interface de rede**, selecione o IPv4 do computador na rede do celular. **Teste local** usa somente 127.0.0.1. **Somente OBS** não abre a porta do controle.
2. Defina uma senha exclusiva de 8 a 128 caracteres e clique em **Ativar servidor**. O endereço exibido usa a porta TCP 17362 na interface selecionada. Se necessário, permita essa porta apenas no perfil privado do firewall. A porta 1420 é do painel de desenvolvimento e deve permanecer local.
3. No celular, leia o QR Code ou abra o endereço e informe a senha. Cada código concede acesso direto uma única vez por até dois minutos. **Novo QR Code** invalida o anterior. Não exiba o código em uma transmissão.
4. Controle os slides, limpe o texto, alterne a tela preta ou navegue pelos itens da playlist. Escolher um resultado de busca apresenta a música ou o versículo. Os controles de mídia ficam disponíveis quando há uma mídia ativa na projeção.
5. A sessão dura até oito horas e permite reconexão na mesma aba. **Sair** encerra a sessão do aparelho. **Revogar acessos** invalida todas as sessões e gera outro código. Para mudar a senha, desative e reative o servidor. Cinco falhas de autenticação por IP em um minuto suspendem novos logins daquele IP até a janela expirar.

### Instalação da PWA e HTTPS

Em HTTP na rede, o celular pode usar a página pelo navegador, mas a senha, os códigos de acesso e os comandos trafegam sem criptografia. Para instalar a PWA em outro aparelho, use [HTTPS confiável](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable). Antes de iniciar o aplicativo ou o Vite, configure as variáveis de ambiente do processo `JL_TLS_CERT` e `JL_TLS_KEY` com caminhos absolutos para o certificado PEM e a chave privada PEM. Mantenha a chave fora da pasta do projeto. O certificado precisa incluir o IP selecionado e ser aceito pelo celular.

Abra o endereço HTTPS no celular e use a opção de instalar ou adicionar à tela inicial. O service worker guarda a interface. O controle exige conexão com o operador e não enfileira comandos quando a rede cai. A exceção de instalação por HTTP em loopback vale apenas no próprio computador.

## OBS Studio

Com o servidor ativo, copie **URL do OBS** e adicione uma [Fonte de navegador](https://obsproject.com/kb/browser-source) no OBS do mesmo computador. Use `http://127.0.0.1:17361/obs`, largura 1920 e altura 1080 ou a resolução da transmissão. Ative o servidor antes de carregar a fonte. Se o OBS abrir primeiro, atualize a fonte após a ativação.

O texto aparece na faixa inferior com fundo transparente. A fonte não possui controles e só recebe o texto público. Limpar, ativar a tela preta ou reproduzir mídia remove a legenda. O fundo do tema, as notas de palco e a tradução privada não são enviados. Com a perda da conexão, a fonte apaga o texto e tenta reconectar.

## Instaladores

Baixe o [Jesus Lyrics para Windows x64 e Debian amd64](https://github.com/joaopaulosbdev/jesus-lyrics/releases/latest). Antes de atualizar, salve uma cópia da biblioteca e feche o programa. Os pacotes são distribuídos sem assinatura digital. Confira a soma SHA-256 publicada com cada versão.

A pasta [release](./release/) contém a documentação e os [hashes](./release/SHA256SUMS.txt) dos instaladores originais da versão 0.1.0. Os instaladores ficam fora do repositório. Para gerar um pacote com o código atual, siga as instruções de [execução](#executar) e use `npm run tauri build` no sistema de destino.

### Atualizações pelo aplicativo

A partir da versão 0.2.2, o painel instalado consulta a versão estável mais recente no GitHub ao abrir. Se houver uma versão nova, aparece o botão **Atualizar** no painel do operador. A consulta usa a internet e não envia a biblioteca. O programa continua funcionando offline. Para consultar novamente, use **Ferramentas → Verificar atualizações**.

1. Clique em **Baixar atualização**. O programa busca o pacote de Windows x64 ou Debian amd64 da release oficial e compara o tamanho e a soma SHA-256 com os dados fornecidos pelo GitHub.
2. Para adiar, escolha **Agora não**. Salve suas edições e sua playlist, encerre a projeção de conteúdo e feche as janelas de edição. Faça um backup completo antes de atualizar.
3. Clique em **Instalar e reiniciar**. O Windows abre o instalador de atualização. O Debian pede autorização pelo sistema com `pkexec` para instalar o pacote com `dpkg`. Se cancelar, você pode tentar de novo pelo menu.

O primeiro upgrade da 0.2.1 ou anterior exige o instalador da 0.2.2 ou posterior. A simulação no navegador não instala programas. Quem publica deve criar uma release estável com tag `vX.Y.Z` e anexar `Jesus-Lyrics_X.Y.Z_windows-x64-setup.exe` e `jesus-lyrics_X.Y.Z_amd64.deb` antes de marcá-la como a mais recente. A verificação de integridade depende do GitHub e não substitui a assinatura digital do editor.

### Distribuição para Windows

A [Microsoft explica como o SmartScreen avalia downloads](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation). Os instaladores até a 0.2.2 no GitHub são distribuídos sem assinatura. A soma SHA-256 permite comparar arquivos, mas não identifica o fornecedor.

Para a [Microsoft Store](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options), instale o SDK do Windows e reserve o aplicativo no Partner Center. Use os três valores da página de identidade do produto. Depois de instalar as dependências do projeto e configurar o Rust, execute no PowerShell:

```powershell
npm run windows:store -- -IdentityName "NOME_DO_PACOTE" -Publisher "CN=IDENTIFICADOR" -PublisherDisplayName "NOME_DO_EDITOR"
```

Envie o arquivo MSIX de `release/` ao Partner Center. Ele só deve ser distribuído pela loja após certificação. O aplicativo usa `runFullTrust` para abrir janelas de projeção, ler arquivos locais e iniciar o processo auxiliar do controle remoto e do OBS. Valide o WebView2 e faça backup antes de migrar entre instalações. Para conferir o empacotamento sem publicar, use `npm run windows:store -- -Check` com a compilação local atual.

Para distribuição direta pelo GitHub, o comando abaixo usa um certificado público de assinatura de código instalado no repositório pessoal do usuário atual. Use a impressão digital do certificado e o endereço de carimbo de tempo RFC 3161 fornecido pela autoridade certificadora. A chave privada permanece fora do projeto.

```powershell
npm run windows:signed -- -Thumbprint "IMPRESSAO_DIGITAL" -TimestampUrl "URL_DA_AUTORIDADE"
```

O comando confere as assinaturas e os carimbos do aplicativo e do instalador antes de copiar o arquivo `*-signed-setup.exe` para `release/`. Publique em uma nova versão com as somas atualizadas. Downloads recentes ainda podem exibir um aviso até acumularem reputação.

## Executar

Use Node 24 e npm. Na primeira instalação rode `npm ci`.

- **Simulação** — `npm run dev` e [localhost:1420](http://localhost:1420). Clique em **Abrir projeção** e permita a janela secundária. Use uma aba de controle por vez.
- **Desktop** — instale os [pré-requisitos do Tauri](https://v2.tauri.app/start/prerequisites/) e rode `npm run tauri dev`. Requer Rust estável e Cargo. No Windows, use MSVC, Windows SDK e WebView2. No Linux, instale o ambiente de compilação e WebKitGTK 4.1 da distribuição. Execute `npm run tauri build` em cada sistema para empacotar.
- **Verificação** — `npm run check` valida TypeScript e gera o frontend. `npm test` aplica a migração em SQLite em memória e testa duas janelas com Playwright. Usa Edge no Windows. No Linux, prepare o Chromium com `npx playwright install --with-deps chromium`. Para verificar Rust execute `cargo check --manifest-path src-tauri/Cargo.toml`.

Com foco no controle, clique no slide ou use ← e →. **L** alterna o texto mantendo o fundo. **B** alterna o preto e tem prioridade. Avançar durante o preto prepara a próxima letra sem revelá-la.

## Arquitetura

Tauri 2 gerencia três janelas locais. Rust guarda o último quadro e emite o evento `slide` para cada saída. A projeção recebe texto, preto e revisão. O palco também recebe título, letra atual, próxima parte e notas. Cada janela registra a escuta antes de pedir `snapshot` e ignora revisões antigas. A simulação usa canais BroadcastChannel separados. A biblioteca é carregada na abertura e a busca usa um índice normalizado em memória.

As saídas nativas ficam ocultas até a abertura. Em modo automático, a primeira tela externa disponível recebe o público e a segunda recebe o palco, respeitando as escolhas manuais. Cada tela externa usa a resolução nativa. Quando uma tela está desconectada ou não há uma saída livre, a apresentação abre em janela no monitor do operador. O tamanho solicitado é limitado à área disponível. Confira a disposição antes do evento, especialmente em Wayland. Fechar uma saída nativa apenas a oculta.

| Caminho | Responsabilidade | Estado |
| --- | --- | --- |
| src/control/ | Painel, seleção e atalhos | Implementado |
| src/library/ | Busca, edição e SQLite no navegador | Implementado |
| src/stage/ | Retorno de palco | Implementado |
| src/projection/ | Renderização, sincronização e teste Playwright | Implementado |
| src/database/ | Teste da migração | Implementado |
| src-tauri/src/main.rs | Estado, comandos, eventos e janelas | Compilado para Windows e Linux x64 |
| src-tauri/migrations/ | SQL inicial | Testado com Node SQLite |
| src-tauri/src/library.rs | SQLx, migrações e gravação local | Banco criado na inicialização nos dois sistemas |
| src/media/ | Painel, prévia, player local e YouTube | Validado no Edge, desktop pendente |
| src/bible/, src/themes/, src/playlist/ | Passagens, temas e programação | Validado no Edge |
| src-tauri/queries/, src/database/catalog.ts | Consultas comuns do catálogo e transações | Validado no SQLite da simulação |
| src-tauri/src/network.rs, src/remote/ | Inicialização e painel de rede | Compilado, teste em rede física pendente |
| network/, network/public/ | Servidor Node.js, WebSocket, PWA e fonte OBS | Testados em loopback |

### Dados offline

[SQL inicial](src-tauri/migrations/0001_initial.sql). SQLx no processo Rust centralizará as gravações. Ativar chaves estrangeiras em cada conexão e usar transações para reordenação. Separar a letra original da ordem de apresentação.

| Tabela | Conteúdo |
| --- | --- |
| songs | Título indexado, artista, categoria, letra, tema e data de atualização |
| bible_verses | Chave composta por tradução, livro, capítulo e versículo |
| themes | Nome e estilo em JSON |
| playlists | Nome, criação e indicador de modelo |
| playlist_items | Posição única por lista, tipo incluindo youtube, música, tema, origem, duração, cortes em ms e opções JSON |
| settings | Chave e valor JSON para preferências locais |
| song_history | Música, título e artista na apresentação, data e hora locais, origem e nome da playlist |

Itens do YouTube usam o identificador do vídeo em source. Arquivos locais usam a chave do IndexedDB. As passagens guardam os textos e referências de ambas as telas em options_json conforme selecionados. Para atualizar a passagem depois de substituir uma tradução, adicione-a novamente.

## Roadmap e critérios de aceite

1. **Janelas, projeção e letras.** Validar a base em Windows e Linux. Integrar SQLx, cadastro, edição ao vivo, busca por trecho, categorias, rótulos, reordenação por apresentação, histórico e relatórios. Adicionar congelamento e retorno com relógio, notas privadas, cifras, próximo slide e alertas. Configurar margens, posição e resolução por tela. Aceite quando reabrir a saída restaurar o quadro, a busca funcionar offline após reiniciar e notas nunca aparecerem no público. Medir a latência do comando à pintura com trocas rápidas.
2. **Mídia local e YouTube.** Player e controles integrados. Validar arquivos representativos, reprodução automática, saída de áudio, identificação do cliente YouTube e reconexão nas WebViews de Windows e Linux. Avaliar libmpv se os codecs disponíveis forem insuficientes.
3. **Bíblia, temas e programação.** Importar JSON, XML e SQLite, dividir versos longos, exibir referência ou traduções distintas por tela. Configurar tipografia, sombra, contorno, caixa, alinhamento, gradientes, imagens, vídeos e transições. Unificar letras, Bíblia, mídias, avisos e contagens em listas com tempos, modelos e escalas. Aceite ao salvar, reabrir e executar um culto misto offline com arquivos locais.
4. **Controle remoto e OBS.** A simulação e o desktop usam o mesmo servidor Node.js. O Vite o inicia sob demanda. O Tauri inicia um processo auxiliar com o runtime da máquina de build, empacotado por `npm run network:build` antes de `tauri dev` e `tauri build`. Gere cada pacote na plataforma de destino com Node 24. O processo termina quando o operador se desconecta. Para validar no local do evento, teste a leitura do QR no aparelho, uma queda de Wi-Fi, a revogação de sessão e a fonte do OBS sobre vídeo.

### Decisão de mídia para a fase 2

O player local usa HTMLMediaElement da WebView. Os codecs disponíveis dependem do sistema. O arquivo selecionado é compartilhado localmente com a projeção por BroadcastChannel e recebe uma URL temporária na saída. Use um operador por origem. Verifique o formato e o áudio no computador do evento.

- O YouTube roda em iframe de outra origem com enablejsapi. O adaptador confere origem e janela ao receber mensagens. Os comandos usam o protocolo de mensagens do player, que pode mudar. Para testar online no PowerShell, execute `$env:TEST_YOUTUBE='1'` e depois `npx playwright test src/media -g "YouTube online"`. O teste usa o exemplo da [IFrame API](https://developers.google.com/youtube/iframe_api_reference).
- O limite de abertura é de 20 segundos. Se a rede cair durante o vídeo e o player ficar aguardando dados, use **Parar** e selecione uma cópia local autorizada. Os cortes usam o tempo reportado pelo player e não têm precisão de quadro.
- O player oficial não garante resolução fixa ou ausência de sugestões. [Parâmetros do player](https://developers.google.com/youtube/player_parameters#rel) limitam sugestões ao canal com rel=0. As [políticas da API](https://developers.google.com/youtube/terms/developer-policies) restringem bloqueio de anúncios e cópias offline. Não oferecer esses recursos como garantias do YouTube.

### Validação da versão 0.1.0

Consulte o [relatório de validação](release/VALIDACAO-0.1.0.md) para identificar os ambientes, a cobertura e os limites dos testes dos instaladores.

Execute `npm run check` e `npm test` para validar o código e a simulação. Com o instalador Debian em `release/`, execute também `node --test packaging/linux.spec.ts`. O teste confere se o arquivo inclui as pastas antes dos arquivos e se o programa e o Node têm permissão de execução.

O teste opcional `src/control/startup.spec.ts` verifica o acesso à biblioteca, o palco e a projeção pelo WebView2. Abra o Jesus Lyrics em um perfil temporário de teste com depuração local, informe a porta desse perfil em `JESUS_LYRICS_WEBVIEW_PORT` e execute `npx playwright test src/control/startup.spec.ts`. Encerre o aplicativo e remova a variável após o teste.

### Validação no local do evento

Em cada sistema, iniciar com uma tela e repetir em modo estendido. Avançar antes de abrir, conferir o monitor escolhido, alternar L e B, fechar a projeção, avançar e reabrir. Confirmar que o operador continua com os atalhos, que não há controles no projetor e que fechar o painel encerra o processo.
