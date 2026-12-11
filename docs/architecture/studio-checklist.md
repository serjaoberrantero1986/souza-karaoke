# DoRéMiFode AI Studio — checklist de continuidade

Última revisão: 07/12/2026. Este documento é o mapa de trabalho entre sessões e
ambientes. Antes de iniciar uma etapa, conferir o estado real do Git, os arquivos
e as instruções de `AGENTS.md`. Atualizar o checklist somente com a autorização
aplicável e distinguir implementação, validação e pendências. Marcar uma caixa
somente quando o item tiver sido concluído e sua evidência registrada.

## Objetivo e decisões

- Preservar as telas, a identidade visual, os fluxos e o nome DoRéMiFode.
- O responsável deseja buscar músicas online no YouTube, priorizar gravações
  originais de estúdio, baixar o áudio selecionado, convertê-lo e prepará-lo
  localmente; também deseja usar arquivos locais e músicas já preparadas.
- O acordo entre colaboradores sobre código não substitui as condições da fonte
  de mídia. O aplicativo atual usa serviços da API do YouTube; as políticas desses
  serviços restringem armazenamento e modificação de conteúdo audiovisual sem
  aprovação aplicável. Registrar a decisão e as permissões pertinentes antes de
  integrar esse fluxo; não presumir que uso pessoal concede essa autorização.
  Referência: https://developers.google.com/youtube/terms/developer-policies?hl=pt-br
- A biblioteca deve sobreviver à reinstalação quando o usuário mantiver seus
  arquivos. O formato proposto está em [studio-biblioteca-v1.md](studio-biblioteca-v1.md).
- Os controles de instrumental, voz principal e backing vocal serão independentes;
  a separação das duas vozes é candidata e requer avaliação auditiva.
- Letra, áudio e notas devem permanecer sincronizados. O preenchimento por palavra
  existe em protótipos; tempos reais de sílabas ainda não estão comprovados.
- O projeto compartilhado pode fornecer processamento, busca de letra e ideias de
  sincronização. Seu layout não deve ser incorporado ao aplicativo principal.

## Estado conhecido

- [x] Análise inicial do projeto compartilhado a partir de `compartilhado.zip`.
- [x] Testes isolados de busca e alinhamento; quatro músicas foram ouvidas pelo
  responsável com resultado considerado bom, com ressalvas registradas na conversa.
- [x] Protótipo isolado de reanálise de palavras atrasadas em `tools/studio/lyrics_repair.py`.
- [x] Definição documental inicial da biblioteca, sem afirmar implementação.
- [ ] Revisar e ampliar a validação da reanálise para pausas longas, backing vocal,
  refrões repetidos, idiomas e falsos positivos; registrar versões e evidências.
- [ ] Confirmar o estado dos arquivos locais, prévias temporárias e documentos
  não commitados antes de qualquer integração ou publicação.

## Sequência de implementação e validação

### Próximas etapas aprovadas em 09/12/2026

Antes de retomar sincronização silábica e as demais etapas abaixo:

- [ ] Notificações com histórico, contagem de não lidas, detalhes e orientações;
  diagnosticar falhas de preparação, conclusão, fotos e pontuações qualificadas.
  Central persistente com até 100 avisos; conclusão ou falha de preparo, foto
  enviada pelo celular e nova melhor pontuação válida da sessão acima do mínimo
  configurado geram aviso. A preparação distingue letra não encontrada, recurso
  indisponível e falha no alinhamento quando o processo informa o diagnóstico.
  Testados os textos e a lógica do recorde; faltam validação no Electron com
  processamento real, confirmação visual e teste após reiniciar.
  Controles para marcar todas como lidas e excluir somente as lidas foram
  implementados e verificados em teste de navegador com estado simulado.
- [ ] Busca em lista ou grade responsiva com controle de tamanho; substituir o
  filtro de duração, preservar seleção, busca e indicação de músicas prontas.
  Primeira versão implementada; teste de navegador verificou seleção, títulos
  abaixo das imagens, ausência de sobreposição e fonte constante nos tamanhos
  mínimo e máximo. Falta conferência no aplicativo Electron pelo responsável.
  Atalhos agora usam artistas recentes do histórico; o link selecionado é
  identificado e apresentado isoladamente. Verificado no navegador com respostas
  simuladas; ainda falta teste do link e da fila no Electron com serviço real.
- [ ] Backup e restauração da biblioteca no Google Drive, com autenticação,
  progresso, retomada, integridade, tratamento de conflitos e teste real entre
  computadores. Definir e documentar os dados incluídos e os requisitos da conta.
  Outros provedores ficam para avaliação futura.
  Implementada primeira integração no Electron: OAuth com PKCE e credenciais
  protegidas pelo sistema, inventário SHA-256, upload em partes com retomada,
  catálogo verificado e restauração em pasta nova. Validados em serviços
  simulados, com teste de interrupção, integridade e interface. O Electron abriu
  com perfil isolado; faltam teste real com conta Google, restauração entre PCs,
  verificação de cotas e revisão de projetos que não tenham original portátil.
  Projetos locais podem reutilizar o WAV original guardado no próprio projeto
  quando o caminho da origem não existir; a identidade e as faixas são conferidas
  pelo fluxo de processamento. Testado com arquivos sintéticos e simulando a
  ausência do MP3; ainda falta restauração real em outro computador e o tratamento
  de projetos antigos que não possuam cópia e hash do original.
  Na restauração, o manifesto da cópia verificada é ajustado para apontar ao WAV
  restaurado; projetos sem original portátil são informados ao usuário.
  Em 11/12/2026, a conexão deixou de pedir o JSON no diálogo: usa o cliente já
  salvo ou a configuração privada de desenvolvimento fora do repositório, abrindo
  o navegador para autorização. O cliente local foi validado sem expor seu conteúdo;
  autenticação Google real e provisão da configuração para distribuição continuam
  pendentes. Não incluir JSON, segredos ou tokens no Git.
- [ ] Retomar sincronização silábica automática e o restante deste checklist.
  Em 11/12/2026, integrada uma primeira versão automática: o alinhamento
  silábico é salvo separadamente, preserva a letra de origem e usa reanálise
  conservadora em trechos suspeitos; o player mostra linhas simultâneas e mantém
  o alinhamento por palavra como alternativa. O ambiente e os modelos foram
  preparados apenas neste computador. Pendente teste de conversão completa no
  Electron, avaliação auditiva de novas músicas e instalação em outro PC. Os pesos
  do modelo utilizado são CC BY-NC 4.0; o código do Echora Kara é AGPL-3.0.
  Em 11/12/2026, iniciado empacotamento Windows x64 com interpretadores Python
  isolados, scripts, FFmpeg, Deno, modelos e identificador público Google; tokens,
  segredos e biblioteca pessoal não são incluídos. A validação em outro PC e
  dos serviços online continua pendente.

### Música ambiente

- Arquivo único, pasta de áudio e faixas instrumentais da biblioteca são fontes
  selecionáveis. A ordem padrão é sequencial; a opção aleatória percorre cada
  faixa uma vez por ciclo. A reprodução ambiente pausa durante apresentações e
  retoma da mesma posição. O desktop lê o áudio por streaming local.
- A validação isolada no Electron usou WAVs sintéticos e confirmou a configuração
  de arquivo único já existente, a seleção de pasta, a ordem da biblioteca,
  o sorteio, a pausa e a retomada e o aviso ao ativar uma pasta sem configuração.
  Falta conferir a reprodução com a biblioteca e o equipamento do responsável.

### Fluxo aprovado para a experiência de cantar

- [ ] Preparar os pedidos em segundo plano, em sequência: uma tarefa de download e
  separação por vez, com reutilização da biblioteca e deduplicação por origem.
  Implementada primeira versão no desktop; validada com testes simulados de
  sequência, pedidos repetidos, remoção e falha, e com ponte Electron usando um
  projeto já preparado. Ainda falta teste real com vários downloads e interface.
- [ ] Mostrar espera, etapa real, falha e tentativa novamente na fila; não chamar
  de karaokê pronto um projeto que ainda não tenha letra e sincronização validadas.
  Estados e tentativa novamente implementados no desktop; estado/progresso também
  enviado ao celular. A fila ainda não controla reprodução preparada nem persiste
  após reiniciar; o áudio concluído é indicado como letra pendente.
- [ ] Integrar letra e sincronização ao processo e ao estado de prontidão.
  A fila agora busca candidatos sincronizados no LRCLIB, preserva o LRC original
  e pode alinhar palavras com stable-ts em ambiente Python separado. O resultado é
  candidato, não pronto para o karaokê; sílabas, correção automática e exibição no
  player permanecem pendentes. A letra é salva ao lado da biblioteca escolhida ou
  em `.studio-data/lyrics`, sem modificar os projetos de áudio.
- [ ] Ligar faixas, controles de voz/coral, tom e letra ao mesmo relógio do player;
  validar pausa, busca, próximo, histórico, celular e segundo monitor. Primeira
  integração implementada para músicas já preparadas na sessão: três faixas em
  um único contexto de áudio e letra por palavra. Ponte testada com projeto real;
  reprodução, pausa, busca e controles testados em navegador isolado com áudio
  sintético e faixas reais; tela de público testada com dados simulados. Ainda
  faltam audição, medição de latência, teste no Electron e em segundo monitor
  físico, celular, alterações de tom e transições entre músicas reais.
- [ ] Acrescentar espectro que responda ao áudio, efeitos visuais e apresentação de
  imagens da pasta escolhida, preservando contraste e desempenho. Preservar letra
  em primeiro plano, oferecer barras, animação, fotos com zoom suave e fundo simples;
  testar no segundo monitor e em computadores sem aceleração gráfica.
- [ ] Validar o percurso completo antes de retirar o acesso visual ao Studio.
  A fila de apresentações e a fila sequencial de preparação permanecem distintas;
  pedidos repetidos compartilham preparação e continuam separados para os cantores.

### 1. Biblioteca persistente e recuperação

- [ ] Revisar o contrato v1 e concluir o validador, testes e leitor modular.
  Implementado leitor isolado em `tools/studio/library_reader.py`, com classificação
  inicial e verificação de existência, tamanho, extensão, caminhos e hash quando
  fornecido. Ainda faltam decodificação real, duração, validação de conteúdo e
  teste de links/reparse points no Windows; ainda não está ligado à interface.
- [ ] Selecionar e persistir a pasta da biblioteca fora da instalação do app.
- [ ] Indexar pacotes, identificar o conteúdo pelo manifesto e verificar arquivos,
  duração e integridade antes de classificá-los como prontos.
- [ ] Reabrir a mesma biblioteca depois de reinstalação ou em outro computador;
  não apagar, substituir ou migrar automaticamente dados anteriores.
- [ ] Reconhecer projetos legados dos dois protótipos e planejar importação
  reversível, sem tratar o formato proposto como já implementado.
- [ ] Tratar pasta indisponível, pacote incompleto, duplicatas e versões futuras.

### 2. Fonte e processamento

- [ ] Integrar a escolha de arquivo local bruto e de pacote já preparado.
- [ ] Adaptar a busca online para priorizar gravações originais, preservando a
  escolha do usuário e sem garantir que metadados identifiquem a versão correta.
  Preparada função isolada `searchYoutubeOriginal`, usando a API existente, sem
  acrescentar karaokê; não está ligada à interface e foi testada com respostas
  simuladas, não com busca ao vivo nesta etapa. O download permanece pendente.
- [ ] Resolver as condições de uso do fluxo de aquisição online antes de integrá-lo;
  manter explícito que a intenção solicitada inclui download e conversão.
- [ ] Reaproveitar etapas adequadas do projeto compartilhado: identificação,
  conversão, separação, busca de letra, alinhamento, mapa de notas e cache.
- [ ] Combinar a separação de voz/instrumental com a tentativa de separar voz
  principal e backing vocal, preservando o arquivo de entrada e registrando modelos.
- [ ] Usar fila de tarefas, estados verificáveis, cancelamento seguro, recuperação
  de erro e gravação temporária antes de publicar um pacote concluído.
- [ ] Exibir progresso por etapa no padrão visual existente; indicar progresso
  indeterminado quando não houver percentual real.

### 3. Letras e sincronização

- [ ] Buscar automaticamente letras e selecionar candidatos por artista, título,
  versão e duração; registrar origem e nível de sincronização disponível.
- [ ] Alinhar palavras à voz e preservar tanto o resultado original quanto a
  reanálise; não sobrescrever silenciosamente uma versão aprovada.
- [ ] Integrar a reanálise automática de lacunas depois de validada; registrar
  propostas, decisões, incertezas e falhas sem ocultar ausência de letra.
- [ ] Pesquisar e validar tempos de sílabas reais ou estimados; diferenciar ambos
  na interface e oferecer correção pontual quando necessário.
- [ ] Reaproveitar a lógica adequada de preenchimento progressivo e implementar
  a bolinha sobre a letra se aprovada; o ZIP analisado não comprovou sua existência.

### 4. Player, vozes e análise vocal

- [ ] Integrar a reprodução do pacote ao player existente sem trocar seu design.
- [ ] Implementar volumes independentes do instrumental, voz principal e backing
  vocal; verificar ganhos, clipping, sincronização, pausa, busca e encerramento.
- [ ] Sincronizar alterações de tom nas faixas locais com a letra e o mapa de notas.
- [ ] Integrar a exibição ao segundo monitor e aos controles autorizados do celular.
- [ ] Validar mapa de referência, microfone, latência, ruído, oitavas e pontuação
  com cantores reais; não apresentar estimativa de atividade como afinação validada.

### 5. Instalação, segurança e aceite

- [ ] Definir distribuição e versões compatíveis de Python, modelos, FFmpeg e
  ffprobe; validar espaço, download, integridade e licenças de cada componente.
- [ ] Validar o instalador Windows em computador limpo, sem ambiente de desenvolvimento.
- [ ] Cobrir acesso do administrador, permissões de convidados, sessão, rede local,
  arquivos corrompidos e proteção de credenciais.
- [ ] Executar testes de regressão do player, YouTube, arquivos locais, fila,
  playlists, fotos, microfones, pontuação, controle remoto e segundo monitor.
- [ ] Fazer testes reais com músicas completas em estilos e idiomas diferentes;
  registrar tempos, recursos usados, qualidade e aprovação auditiva do responsável.
- [ ] Revisar alterações concorrentes, documentação e dados privados antes de
  commit/push; não incluir músicas, modelos, credenciais ou resultados temporários.

## Registro de continuidade

- 10/12/2026: configurados no PC novo os ambientes locais de separação e
  alinhamento com Python 3.12, FFmpeg do Studio, modelos UVR e Whisper base,
  além do Deno e do componente JavaScript do yt-dlp. A separação local de
  WAV sintético gerou três faixas, e a rotina da fila reabriu o projeto.
  O alinhamento de fala sintética produziu tempos por palavra. O teste online
  identificou o formato de áudio de um vídeo de teste sem baixá-lo.
  A fila passou a explicar no toast e no histórico quando falta o ambiente.
  Falta repetir a preparação das duas músicas que falharam no PC novo.

- 07/12/2026: formato v1 proposto e checklist criados. Nenhum item de integração
  foi implementado por esta revisão documental. A reanálise permanece isolada.
- Próxima etapa proposta: implementar e testar o leitor/validador da biblioteca v1
  em módulo isolado; seleção de pasta e integração visual exigem escopo próprio.
- 07/12/2026, etapa seguinte: iniciados o leitor isolado da biblioteca e a função
  separada de busca de gravações originais; cobertura e limitações estão acima.
  As telas e o download não foram integrados nesta etapa.
- 07/12/2026, integração autorizada: o Studio usa busca e obtenção por yt-dlp,
  adaptadas do projeto compartilhado, com conversão em arquivo temporário e cache
  em `.studio-data/youtube-sources`. Busca real verificada; download, conversão,
  cancelamento e integração completa ainda requerem validação real no aplicativo.
  O cache não é a biblioteca portátil proposta e a separação é refeita a cada pedido.
  O usuário autorizou a implementação; as permissões da fonte de mídia e políticas
  do provedor para baixar e modificar o conteúdo continuam por verificar.
- 07/12/2026, teste real via linha de comando: busca retornou resultados; o vídeo
  oficial `YE7VzlLtp-4` de Big Buck Bunny (Blender, CC BY; música e som de Jan
  Morgenstern) foi obtido por ID, convertido e reutilizado do cache. A separação
  de 15 segundos terminou com manifesto `completed` no projeto
  `b172117e3c944d5c9a6c30006915bbd8`. A busca não mostrou o vídeo oficial entre
  os primeiros resultados. Interface Electron, cancelamento e qualidade auditiva
  de voz/coral continuam sem validação; o trecho de filme não comprova qualidade
  vocal. Fontes: https://www.youtube.com/watch?v=YE7VzlLtp-4 e
  https://studio.blender.org/projects/big-buck-bunny/pages/credits/.
- 07/12/2026, teste Electron com perfil isolado: a busca real retornou oito
  resultados e a seleção funcionou. Corrigida perda de foco na digitação causada
  pela remontagem da seção. Em outro teste, a busca foi simulada com o ID do
  Blender já em cache para testar o processamento: o separador iniciou, mas após
  cancelar a tela ainda mostrava log técnico e o botão permanecia desabilitado
  na verificação feita cerca de 1,2 segundo depois. Cancelamento, encerramento de
  subprocessos e abertura do projeto completo pela interface seguem pendentes.
- 07/12/2026, correção seguinte: cancelamento no Windows passou a solicitar o
  encerramento da árvore do processo iniciado pelo Studio; logs técnicos deixaram
  de ser exibidos como status. Em novo teste Electron com resultado de busca
  simulado e áudio em cache, a interface informou “Processamento cancelado.” e
  liberou o botão. Ainda faltam testes de cancelamento em outras etapas e verificar
  a recuperação de arquivos temporários e trabalhos incompletos.
- 07/12/2026, validação integral pela interface Electron em perfil isolado: o
  arquivo local `Benson Boone - Beautiful Things.mp3` foi selecionado por diálogo
  simulado e processado sem corte. O projeto `78185dadb08f4a14aee8db7a4b18d1a6`
  terminou em 284,47 s para 192,66 s de áudio, e três faixas abriram no Studio.
  A reprodução foi acionada e o volume da primeira faixa foi ajustado a 35%.
  Não houve avaliação auditiva nem medição independente da saída sonora; busca e
  download online até a abertura completa continuam sem teste ponta a ponta.
- 07/12/2026, teste completo online autorizado pelo responsável: na primeira
  busca, uma versão acústica foi priorizada indevidamente; o áudio foi baixado,
  convertido e processado até a abertura das faixas. Corrigida a classificação de
  `acoustic`, `slowed` e outras variantes; quatro testes simulados passaram.
  No segundo teste Electron, a busca real selecionou “Beautiful Things” de
  Benson Boone - Topic, ID `Pp-d_DPi1Jk`, com download e conversão reais. O projeto
  `fb1d83de0c25484697d624a34b024503` concluiu 179,88 s em 295,48 s, abriu três
  faixas, acionou reprodução e alterou o volume de voz a 40%. Não houve avaliação
  auditiva independente, nem validação da origem, licenças e permissões externas.
  A afirmação de autorização para o teste foi fornecida pelo responsável; não foi
  verificada junto aos titulares ou ao provedor.
- 07/12/2026, reabertura autorizada: projetos legados concluídos em
  `.studio-data/jobs` são reconhecidos pelo SHA-256 do áudio, modo, nomes de
  modelos e seleção completa, e suas faixas são conferidas antes de reutilização.
  Projetos parciais, ausentes ou inseguros são ignorados sem alteração. O teste
  Electron reabriu automaticamente e manualmente o projeto
  `fb1d83de0c25484697d624a34b024503`; a busca nesse teste foi simulada para
  selecionar o ID já preparado. Permanecem pendentes biblioteca externa,
  restauração após reinstalação, verificação integral de conteúdo das faixas e
  controle de versões/hashes dos modelos. Projetos antigos não foram migrados.
- 07/12/2026, biblioteca portátil inicial: o Studio permite escolher uma pasta;
  projetos concluídos são copiados ao serem preparados ou reutilizados, com
  verificação SHA-256 das faixas e sem sobrescrever projetos existentes. Para
  vídeos, o identificador é preservado e permite localizar a cópia antes de novo
  download. Testados cópia real e reabertura com o download bloqueado, além da
  ponte Electron com diálogo simulado. Não houve teste de reinstalação real nem
  de seleção pelo diálogo visual nesta etapa; preservação depende de manter a
  pasta escolhida. Projetos antigos só são copiados quando selecionados novamente.
  A estrutura usa manifestos legados; o pacote v1 e a listagem offline continuam
  pendentes. A busca do player e do controle remoto permanece focada em karaokê.
- 07/12/2026, busca geral autorizada: o player e o controle remoto usam a busca
  sem acrescentar “karaoke” e priorizam possíveis gravações originais quando a
  ordenação é por relevância. Mantêm-se as restrições de incorporação, região e
  indisponibilidade do player atual; a ordem por título pode substituir a relevância.
  A autenticidade das versões não é garantida pelos metadados. O fluxo de preparar
  automaticamente cada pedido, progresso na fila e mixer no player foi proposto
  para análise e ainda não foi implementado nem aprovado como alteração.
- 07/12/2026, letras na fila: busca de candidato por artista, título e duração,
  seguida de alinhamento por palavra em ambiente Python isolado. Testes reais
  com “Beautiful Things” e “Farra Pinga e Foguete” produziram respectivamente
  245 e 268 palavras, sem tempos fora da duração ou ordem invertida. Esses números
  validam apenas a estrutura, não a precisão auditiva. A reanálise de lacunas, a
  sincronização silábica, a instalação limpa e a exibição no player continuam
  pendentes. Se a busca ou o alinhador falhar, o áudio é mantido e a fila permite
  nova tentativa sem afirmar que a letra está pronta.
- 07/12/2026, primeira integração do player: projetos com três faixas e letra por
  palavra preparados na sessão podem ser ativados pela ponte Electron. A tela do
  player oferece volumes de voz e coral e envia a letra à tela de público. Foram
  testados relógio e busca com áudio sintético e com o projeto real já preparado,
  sem audição humana ou medição de latência. O uso do player antigo permanece se
  o pedido ainda não estiver preparado. A fila ainda não aguarda automaticamente
  uma música em preparação; sílabas, visuais animados e avaliação vocal seguem
  pendentes.
- 09/12/2026: o responsável confirmou no aplicativo que o histórico e o
  reaproveitamento de músicas preparadas funcionaram. A busca passou a consultar
  a biblioteca escolhida em modo somente leitura, destacar projetos com faixas
  e letra presentes e priorizá-los, seguidos pelos arquivos locais. A conferência
  integral de integridade continua no processamento ao adicionar à fila; não
  se deve tratar a indicação da busca como validação de hashes ou qualidade.
  A consulta reconheceu quatro projetos reais, incluindo The Emptiness Machine.
  Um teste automatizado cobre faixa e letra ausentes; falta teste visual completo
  no Electron após reiniciar e com a biblioteca desconectada.
