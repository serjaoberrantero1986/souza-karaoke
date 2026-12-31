# DoRéMiFode Web — cronograma prioritário e diário

**W04 encerrada com ressalvas · W05 decisão concluída com riscos · W06–W10 concluídas · W11 aguarda autorização · 31/12/2026**

[Equivalência e critérios](web-parity.md) · [Roteiros W03](web-tests.md) · [Histórico P pausado](studio-checklist.md) · [Avançar em cópia local](avancar.html) · [Regras](../../AGENTS.md)

## Retomar pelo celular, pelo PC ou em nova conversa

1. Conferir a branch, o último commit, diferenças locais e este diário na versão mais recente do GitHub. Se o dispositivo não tem cópia de trabalho, registrar essa limitação. Não sobrescrever alterações concorrentes.
2. Consultar a matriz e o diário antes de agir. A próxima autorização curta é **Autorizo W11**. Para sincronizar a entrega, acrescentar **incluindo commit e push**. No celular basta enviar o pedido na conversa. O HTML local apenas copia uma sugestão, que pode ficar desatualizada.
3. Executar uma etapa autorizada por vez. Registrar adaptações aprovadas aqui, na matriz e nas regras afetadas. Manter resumo, diário e botão alinhados. Se parcial ou bloqueada, conservar o ID. Registrar data, base, alterações, validação, pendências, reversão e próximo passo. Indicar ao responsável o commit publicado ou o que continua local.
4. Em W49, aplicar os critérios da matriz. Comunicar explicitamente quando a web alcançar a referência Windows. Aguardar nova autorização antes da P05D.3.

## Decisões do responsável

- Prioridade da web online. Referência funcional e visual do Windows 0.4.1 após P05D.2A em [445ddf8](https://github.com/serjaoberrantero1986/souza-karaoke/tree/445ddf8b8a55b3796cd839f2ceeca4a7486987d1). Preservar Windows e sua operação local. Reaproveitar seletivamente a demonstração demo/web-vercel, sem tratá-la como base atual.
- Sem seção dedicada ao AI Studio. Todas as funções, inclusive avançadas, devem ter destino no fluxo principal. Preservar o motor e a compatibilidade com projetos existentes. A matriz descreve os destinos propostos. O Windows ainda possui a tela antiga.
- Manter P05D.3 a P21 suspensas. Não antecipar recursos futuros para declarar paridade. Android, iOS e TVs como aplicativos próprios ficam para avaliação posterior.
- Preferir núcleo compartilhado e integrações por plataforma. Serviços, fornecedores, custos e hospedagem ainda dependem de validação. Não há autorização de implantação em W00. Segurança e regressão Windows devem ser verificadas durante todo o trabalho.

## Etapas

✅ concluída com evidência · 🟡 parcial · ⛔ bloqueada · ⬜ pendente

### Ciclo W1 — Auditoria e preparação

- ✅ W00 Planejamento, registro da decisão e continuidade entre dispositivos.
- ✅ W01 Inventariar telas, funções, permissões e fluxos Windows, inclusive falhas e ferramentas avançadas. Registrar caminhos e evidências na matriz.
- ✅ W02 Auditar cada dependência do Electron, processos Python e armazenamento local.
- ✅ W03 Completar a matriz Windows × Web e definir testes reproduzíveis por fluxo.
- 🟡 W04 Provar os pontos críticos com mídia autorizada, incluindo sincronismo, memória, latência, múltiplas telas e desconexão. Encerrada com dispensa expressa das medições físicas restantes em 30/12/2026.
- ✅ W05 Definir arquitetura e limites de custo a partir das medições disponíveis e registrar alternativas. [Decisão e testes transferidos](w05.md). A execução ARM e o custo em carga real não foram aprovados.

### Ciclo W2 — Fundação multiplataforma

- ✅ W06 Organizar monorepositório de forma incremental. [Pacote web reservado e validação](w06.md).
- ✅ W07 Extrair regras compartilhadas. [Primeira regra e validação](w07.md).
- ✅ W08 Compartilhar componentes e identidade visual. [Primeiros componentes e tokens](w08.md).
- ✅ W09 Isolar integrações nativas por plataforma. [Ponte e validação](w09.md).
- ✅ W10 Montar aplicação web funcional e prever prévia privada para revisão pelo celular. [Base web e validação](w10.md).
- ⬜ W11 Adaptar layout para toque e diferentes resoluções e instalar como PWA.

### Ciclo W3 — Serviços e persistência

- ⬜ W12 Definir API, contratos e tratamento de erros.
- ⬜ W13 Persistência PostgreSQL e migrações reversíveis.
- ⬜ W14 Contas, autenticação, permissões e recuperação.
- ⬜ W15 Armazenamento privado de arquivos e isolamento por usuário.
- ⬜ W16 Biblioteca, importação compatível com Windows e seleção de pastas sem mover originais.
- ⬜ W17 Backup, restauração e integração Google Drive.

### Ciclo W4 — Player e experiência musical

- ⬜ W18 Reprodução local e online de conteúdo autorizado.
- ⬜ W19 Fila, playlists, histórico e estatísticas.
- ⬜ W20 Integração oficial com YouTube dentro das permissões do provedor.
- ⬜ W21 Player multifaixas e revisão da mixagem no player.
- ⬜ W22 Controle de volumes, tom e velocidade para fontes compatíveis.
- ⬜ W23 Letras, palavras e sílabas.
- ⬜ W24 Relógio de reprodução equivalente a P05D.2A.
- ⬜ W25 Música ambiente.

### Ciclo W5 — Processamento de áudio e letras no fluxo principal

- ⬜ W26 Serviço de processamento independente da interface.
- ⬜ W27 Fila de trabalhos, limites de recursos e acompanhamento.
- ⬜ W28 Integrar preparação automática e manual de mídia autorizada, inclusive modos avançados.
- ⬜ W29 Equivalência da busca, validação e sincronização das letras.
- ⬜ W30 Reutilização de projetos preparados e integridade do acervo.
- ⬜ W31 Cancelamento, erros, nova tentativa e recuperação.
- ⬜ W32 Comparar resultados Windows × Web e verificar acesso a todas as funções sem seção dedicada.

### Ciclo W6 — Participação e apresentações

- ⬜ W33 Sessões isoladas e comunicação em tempo real.
- ⬜ W34 QR e pedidos pelo celular.
- ⬜ W35 Operador remoto e permissões.
- ⬜ W36 Pontuação, votação e reações existentes.
- ⬜ W37 Microfones e análise vocal.
- ⬜ W38 Câmeras, fotos e galeria.
- ⬜ W39 Segundo monitor e tela externa com alternativa de pareamento.
- ⬜ W40 Configurações, atalhos, personalização e diagnóstico integrado.

### Ciclo W7 — Infraestrutura e validação final

- ⬜ W41 Validar implantação de homologação e reversão.
- ⬜ W42 Operação offline e reconexão.
- ⬜ W43 Auditar segurança, privacidade e isolamento entre sessões.
- ⬜ W44 Medir desempenho, memória, rede e custo de processamento.
- ⬜ W45 Compatibilidade por navegador e dispositivo.
- ⬜ W46 Comparação visual Windows × Web.
- ⬜ W47 Regressão funcional completa nas duas plataformas.
- ⬜ W48 Apresentação real de ponta a ponta com operador, convidados e tela externa.
- ⬜ W49 Aceite documentado, relatório de equivalência e comunicação ao responsável.

## Diário de entregas

### 31/12/2026 · Publicação e retomada em outro computador

As alterações W05–W10 foram integradas ao trabalho remoto de 27/12/2026, preservando os registros de ambas as máquinas. O estado atual está no HEAD de `main`: W11 é a próxima etapa autorizável, W04 mantém ressalvas para W49 e P05D.3 segue pausada. Para retomar, conferir `git status`, `git fetch origin main`, atualizar a cópia local sem descartar trabalho próprio e pedir **“Vamos continuar de onde parei”**. A leitura de `AGENTS.md`, deste diário e da matriz define o contexto; o pedido curto não autoriza W11 automaticamente.

### 31/12/2026 · W10 · ✅ Primeira aplicação web funcional

`apps/web` inicia uma interface com seleção e reprodução de áudio local durante a sessão do navegador. Ela usa `@karaoke/shared` e `@karaoke/ui`, sem alterar o desktop. [Escopo, testes, plano de prévia privada e limites](w10.md). Build web, HTTP do Vite web, fluxo de áudio sintético no Chromium e regressão Windows (98 testes) passaram. O Vite desktop permanece com timeout de causa indeterminada. A prévia no celular foi planejada, sem implantação; nenhuma linha da matriz foi declarada equivalente. W11 é a próxima etapa, mediante autorização. A validação foi local; a publicação veio depois, sem incluir mídia pessoal.

### 31/12/2026 · W09 · ✅ Acesso ao Electron isolado no renderer

O contrato da ponte e os 79 acessos nativos do renderer foram centralizados em `platform/electronBridge.ts`, preservando as verificações existentes. [Escopo, testes, limites e reversão](w09.md). Typecheck, lint, build, 98 testes, prévia compilada no Chromium e smoke Electron com perfil temporário passaram. O servidor Vite de desenvolvimento não respondeu durante uma tentativa E2E; causa pendente. O remoto está um commit à frente (`d4fe67d`) e deverá ser conciliado antes de publicação. W10 é a próxima etapa, mediante autorização. Trabalho local, sem commit ou push.

### 31/12/2026 · W08 · ✅ Controles básicos e tokens visuais compartilhados

O pacote privado `@karaoke/ui` passou a fornecer `Button`, `IconButton`, `EmptyState` e seus estilos com os tokens atuais. O desktop mantém os imports anteriores. [Escopo, riscos e validação](w08.md). Typecheck, lint, build e 96 testes passaram; comparação visual física, Playwright e consumo pela web não foram executados. W09 é a próxima etapa. Trabalho local, sem commit ou push; alterações preexistentes preservadas.

### 31/12/2026 · W07 · ✅ Regras de apresentação e tempo de letra compartilhadas

`displayTrack` e três funções de tempo da letra foram extraídas para o pacote privado `@karaoke/shared`, mantendo os módulos desktop como reexports. [Escopo, risco e reversão](w07.md). Typecheck, lint, build e 96 testes passaram. Interface Electron, instalação e consumo pela web não foram testados. W08 é a próxima etapa. Trabalho local, sem commit ou push; diferenças pessoais preexistentes preservadas.

### 30/12/2026 · W06 · ✅ Workspace preparado sem mover o desktop

Criado o pacote privado vazio `@karaoke/web` em `apps/web`; o lockfile ganhou somente seu importador. O desktop permaneceu no local e o lint passou a ignorar `release/`, pasta de instaladores gerados. [Escopo, testes e reversão](w06.md). Workspace com três projetos; typecheck, build e 96 testes unitários passaram; lint padrão passou após ajuste. Playwright, smoke Electron e execução em OCI não foram rodados porque nenhuma interface ou runtime mudou. W07 é a próxima etapa, ainda não iniciada. Alterações locais, sem commit ou push.

### 30/12/2026 · W05 · ✅ Decisão de arquitetura e limites de custo

[Decisão W05](w05.md#decisão-w05-para-orientar-w06-a-w49): OCI A1 Always Free como destino da camada web, acervo local com backup Google Drive e motor Windows preservado. Preparação web na A1 condicionada ao teste de worker em W26/W27; orçamento real e carga integrada em W44; equivalência apenas em W49. Cenários de armazenamento mostram que a franquia de objetos não comporta um acervo crescente. A conclusão é documental, sem VM, implantação, migração ou teste ARM. W06 é a próxima etapa e ainda não foi iniciada. Registros locais, sem commit ou push; arquivos pessoais e exclusões preexistentes não foram incorporados.

### 30/12/2026 · W05 · 🟡 Diagnóstico reproduzível da A1

Criado [diagnóstico de leitura](../../tools/w05/arm_probe.py) para executar futuramente na A1 sem instalar pacotes ou usar mídia. Ele foi validado nos três ambientes Python do Windows; detectou os dois modelos de separação e a diferença de versões Torch/Torchaudio no ambiente de sílabas. `pip check` não encontrou requisitos quebrados. [Comandos, resultados e limites](w05.md#diagnóstico-reproduzível-sem-instalação). Não houve teste ARM ou faixa completa. O aplicativo e o acervo não foram modificados. W05 e botão Avançar continuam em W05; alterações locais, sem commit ou push.

### 30/12/2026 · W05 · 🟡 Pacotes ARM64 publicados; execução pendente

O PC tinha 5.341.016.064 bytes de RAM livre; a faixa completa não foi iniciada. A [auditoria de pacotes e roteiro ARM](w05.md#auditoria-de-pacotes-arm64-em-30122026) encontrou distribuições públicas para Python 3.12/Linux ARM64 de Torch 2.14.1 e ONNX Runtime 1.31.0, além do wheel genérico de audio-separator 0.47.1. Não há acesso à VM A1 nesta sessão, portanto instalação, modelos, letras e desempenho continuam sem prova. Não foram alterados o player, dependências ou arquivos de música. W05 e botão Avançar permanecem em W05. Registros locais, sem commit ou push.

### 30/12/2026 · W05 · 🟡 Compatibilidade ARM e divisão provisória de responsabilidades

A RAM livre nesta retomada era de 4.490.207.232 bytes, abaixo do limite mínimo do ensaio completo; a separação não foi iniciada. A leitura de `tools/studio/separate.py`, dos requisitos Python e de `tools/studio/CLOUD.md` identificou dependências nativas que precisam de teste na A1 ARM. [Arquitetura provisória e critérios de validação](w05.md#compatibilidade-arm-e-critério-de-decisão). O processamento permanece sem validação em ARM, sem instalação ou migração. A instrução curta deste cronograma foi alinhada à W05. Alterações locais, sem commit ou push.

### 30/12/2026 · W05 · 🟡 Limites de acervo na OCI

Nova leitura encontrou 4,76 GB de RAM livre, ainda abaixo dos 8 GiB exigidos para o ensaio da faixa inteira. Sem iniciar separação, foram examinados os tempos de 22 manifestos locais concluídos: média de 365,69 s apenas para a separação no Windows. A [análise W05](w05.md#capacidade-de-armazenamento-e-tempos-observados) confronta a amostra de 311 GB por 1.000 projetos com a franquia OCI de 200 GB de volumes, incluindo boot, e 20 GB de Object Storage. A1 ARM, letras, fila e custo real permanecem sem validação. O pedido copiado pelo botão Avançar foi alinhado à W05; alterações locais, sem commit ou push.

### 30/12/2026 · W05 · 🟡 Faixa completa adiada por margem de RAM

O Windows tinha aproximadamente 3,8 GB de RAM livre; o trecho anterior alcançou 3,21 GB de memória residente observada. [O ensaio da faixa completa](w05.md#ensaio-da-faixa-completa-adiado-por-memória-insuficiente) não foi iniciado para preservar o PC. O script local agora prevê limite de memória e verificação prévia, que recusou a execução sem criar saída. Interrupção durante processamento, faixa completa e ARM ainda não validados. Sem alteração do aplicativo, commit ou push.

### 30/12/2026 · W05 · 🟡 Medição contínua de separação

Segunda execução de trecho de 20 s. [103 amostras e tempos por passagem](w05.md#medição-contínua-de-20-s-no-windows). Manifesto concluído em 73,08 s, pico observado de 3,21 GB de RAM agregada e 114 MB de arquivos temporários. Resultado Windows, sem letra e sem ARM. A W05 continua parcial.

### 30/12/2026 · W05 · 🟡 Ensaio local de separação

Trecho de 20 s de projeto já preparado, isolado em diretório temporário. [Resultado e limitações](w05.md#ensaio-local-de-separação-em-30122026). Tempo de 87,38 s, saída de 26,46 MB, leitura pontual de aproximadamente 3,14 GB no processo Python. Ainda faltam pico contínuo, tempo por passagem, letra, música inteira e medição em ARM para concluir a meta Always Free.

### 30/12/2026 · W05 · meta Always Free registrada

O responsável confirmou OCI e a meta de reduzir recursos para a franquia Ampere A1 Always Free. A cota oficial de referência é 2 OCPUs e 12 GB de RAM no total das instâncias A1. [Critérios de medição e limitações](w05.md#requisito-de-capacidade-da-oracle-cloud). O pico anterior não foi localizado nesta cópia. Próximo ensaio: medir cada etapa do processo Python, incluindo picos e espaço temporário, antes de decidir hospedá-lo.

### 30/12/2026 · W05 · 🟡 Medição do acervo e pesquisa de custos

Base local fc590f6. Lidos manifestos e tamanhos de 22 projetos autorizados. Média de 235,13 s e 296,7 MiB por diretório. [Premissas, fontes oficiais e decisão provisória](w05.md#amostra-local-e-referências-de-30122026). A duração do processamento e o cenário de uso ainda faltam para dimensionar a OCI. Nenhum serviço contratado ou implantado.

### 30/12/2026 · W05 · correção da infraestrutura escolhida

O responsável esclareceu que pretende permanecer na Oracle Cloud. A pesquisa anterior de Cloud Run, R2 e S3 foi um desvio da preferência do projeto. A W05 passa a comparar configurações locais, OCI e híbridas, com preços e limites oficiais da Oracle. Ainda não há orçamento aprovado.

### 30/12/2026 · W04 → W05 · decisão do responsável

O responsável dispensou a filmagem da latência ponta a ponta e a validação com segundo monitor por indisponibilidade dos equipamentos. Relatou atraso mínimo na escuta. Esses dois critérios permanecem sem medição e não recebem aprovação. A W04 encerra com ressalvas para permitir a W05. A validação física continua como risco antes de declarar equivalência em W49. W05 inicia pela definição da arquitetura e levantamento de custos.

### 27/12/2026 · W05 · 🟡 Recorte musical processado na VPS

Um WAV de 30 segundos, autorizado e conferido por SHA-256 após transferência
temporária, foi processado no contêiner isolado sem rede, com 1 CPU e 4 GiB.
As duas separações encadeadas produziram quatro faixas em 350 segundos;
pico de 2,64 GB. [Registro e limites](w05-plan.md#prova-isolada-na-vps-oracle--27122026).
Pendente escuta das saídas, teste de música completa, concorrência e
remoção do recorte temporário. O contêiner parado conserva os resultados
para revisão. W04 e W05 permanecem parciais; botão em W04. Registro local,
reversível pela remoção desta seção e da medição no plano W05. Próxima
ação: exportar as faixas da prova para escuta e avaliar a arquitetura.

### 27/12/2026 · W05 · 🟡 Prova CPU ARM na VPS

[Evidências e limites](w05-plan.md#prova-isolada-na-vps-oracle--27122026).
Contêiner isolado com limite de 1 CPU e 4 GiB instalou o pipeline de
separação, carregou os dois modelos com hashes idênticos aos do PC e
produziu faixas de um sinal técnico de 12 segundos. Tempos isolados:
2min02s e 1min28s; pico de 2,14 GB medido apenas no segundo. Nenhuma
música pessoal foi enviada ou convertida na VPS. A prova encadeada
terminou em 195 segundos, com pico de 2,59 GB e logs preservados após
queda da conexão SSH. O custo observado da instância foi R$ 0,00 entre
junho e dezembro, mas a cota atual publicada
não confirma a gratuidade futura da configuração. Imagem e volume de
laboratório permanecem na VPS. Próxima ação: prova encadeada com uma
amostra musical autorizada e medição de recursos, após combinar a
transferência do arquivo. W04 e W05 seguem parciais; botão em W04.
Registro local, reversível pela remoção desta seção e do registro W05.

### 27/12/2026 · W05 · 🟡 Cenários de custos para planejamento condicional

O [rascunho W05](w05-plan.md#cenários-de-preço-público-em-27122026)
registra preços oficiais consultados em 27/12/2026 e cenários mensais
ilustrativos de arquivos, tráfego e banco. Processamento remoto permanece
sem preço até medir tempo faturável em infraestrutura escolhida. Nenhum
fornecedor, orçamento, implantação ou migração foi aprovado. W04 segue
parcial e continua como ID do botão. Próxima ação: definir hipóteses reais
de uso e critérios de arquitetura para decisão da W05. Registros locais;
reversão pela remoção desta seção e dos cenários no rascunho.

### 27/12/2026 · W04 · 🟡 Aceite para planejamento condicional

Com apenas PC e celular, a W04 tem evidência de três músicas,
controle físico e reconexão. O [parecer](w04.md#proposta-de-decisão-sobre-a-w04--27122026)
mantém a etapa parcial e registra segundo monitor e latência
física como pendências. O responsável aceitou usar os dados
disponíveis para [planejar a W05](w05-plan.md), sem autorizar
implementação nem marcar W04 como concluída.

### 27/12/2026 · W04 · 🟡 Revisão estrita da segunda música

Nove marcas ouvidas novamente com critério de nova palavra no ponto
indicado, todas confirmadas. Síntese de 21 marcas confirmadas entre
as três músicas, com oito candidatas rejeitadas nas demais.
[Registro](w04.md#27122026--revisão-estrita-da-segunda-música).

### 27/12/2026 · W04 · Cinco marcas na primeira música

Dez candidatas adicionais avaliadas. Quatro confirmadas e seis
rejeitadas pelo critério de nova palavra no ponto indicado. Restos
da frase anterior foram rejeitados. Com a marca anterior, cinco
referências vocais válidas.
Mediana de 20 ms no Edge e Electron contra o destaque da palavra.
[Evidências](w04.md#27122026--mais-marcas-na-primeira-música).

### 27/12/2026 · W04 · 🟡 Consolidação de três músicas

Três músicas completas somaram 755 palavras observadas no Edge e no
Electron. A terceira teve escuta positiva em nove trechos e sete
marcas vocais confirmadas, com duas rejeitadas após esclarecimento.
Comandos do celular e reconexão têm evidência; segunda tela e
latência física precisa seguem pendentes. A W04 não foi encerrada.
[Síntese e próximos critérios](w04.md#pendências-antes-da-w05).

### 27/12/2026 · W04 · 🟡 Novas marcas vocais

Nove candidatas avaliadas na terceira amostra, em duas sessões. O
responsável esclareceu depois que as marcas 4 e 5 continham apenas a
continuação da palavra anterior. Foram rejeitadas. Sete marcas ficaram
confirmadas. Somente essas sete entraram no resumo. Medianas de
28 ms no Edge e 20 ms no Electron, com máximos de 52 e 71 ms.
[Registro](w04.md#27122026--ampliação-da-referência-vocal-da-terceira-amostra).

### 27/12/2026 · W04 · 🟡 Escuta da terceira amostra

Nove trechos avaliados. Instrumental e voz principal foram considerados
adequados em três pontos cada. O responsável esclareceu que as três
marcações “Com problema” no coral decorreram de não ter percebido qual
faixa estava ouvindo. Elas não indicam defeito. Após o esclarecimento,
o responsável considerou os três trechos de coral adequados. A
avaliação perceptiva foi positiva nos nove trechos amostrados.
Somente uma marca vocal passou no filtro automático estrito.
[Registro](w04.md#27122026--escuta-da-terceira-amostra-em-andamento).

### 26/12/2026 · W04 · 🟡 Terceira amostra integral

Projeto adicional de 174,289 s com três faixas e 289 palavras.
Edge e Electron observaram 289 de 289 destaques, com medianas por
terço estáveis. O manifesto ainda pede revisão auditiva da separação.
[Evidências](w04.md#26122026--terceira-amostra-integral).

### 26/12/2026 · W04 · 🟡 Revisão das pendências

O diário foi alinhado aos ensaios recentes. Permanecem terceira faixa
autorizada, referência vocal mais ampla, segundo monitor e medição física
precisa. Validação local com 96 testes, tipos e lint aprovados. W05
permanece pendente. [Pendências atualizadas](w04.md#pendências-antes-da-w05).

### 26/12/2026 · W04 · 🟡 Pico do Electron não reproduzido

Repetição integral de 294,092 s concluiu 203 de 203 palavras.
Mediana 9 ms, máximo 29 ms, sem atrasos acima de 80 ms. O pico
anterior de 720 ms não se repetiu. A causa da pausa anterior na
amostragem continua desconhecida. [Registro](w04.md#26122026--repetição-do-pico-no-electron).

### 26/12/2026 · W04 · 🟡 Segunda música integral

Edge e Electron observaram 203 de 203 palavras em 294,092 s.
Medianas por terço estáveis. Picos isolados de 121 ms no Edge e
720 ms no Electron. Repetição do Electron interrompida por fechamento
da janela. [Evidências e limites](w04.md#26122026--segunda-música-integral-e-deriva).

### 26/12/2026 · W04 · 🟡 Música inteira no renderer

Reprodução integral de 171,178 s no Edge e Electron. Após corrigir
o coletor para frases repetidas, 263 de 263 palavras foram observadas
nos dois ambientes. Mediana de 11 ms contra os tempos salvos. Esta é
verificação do renderer, sem referência vocal independente para todas
as palavras. [Método e limites](w04.md#26122026--música-integral-e-263-palavras).

### 26/12/2026 · W04 · 🟡 Revisão das marcas vocais

Dez trechos foram avaliados sem exibir a letra. O responsável confirmou
início vocal perceptível nas dez marcas, sem rejeições ou dúvidas. Ainda
faltam referência temporal precisa para mais palavras e validação física
do painel e alto-falantes. [Registro](w04.md#26122026--revisão-auditiva-das-dez-marcas).

### 26/12/2026 · W04 · 🟡 Repetição audível

Dez trechos curtos de voz por ambiente foram reproduzidos com destaque
da letra. Diferenças de −9 a 71 ms no Edge e −9 a 89 ms no Electron
relativas às candidatas vocais. A avaliação auditiva do responsável e
a medição da saída física permanecem pendentes. Na repetição com pausas,
o responsável confirmou bom acompanhamento de voz e letra nos dois
ambientes.

### 26/12/2026 · W04 · 🟡 Palavras internas

Quatro palavras internas adicionadas à amostra, com dez marcas vocais
por ambiente no total. A observação do destaque no DOM funcionou.
Correspondências vocais ainda precisam de revisão independente e
comparação com áudio audível. [Detalhes](w04.md#26122026--palavras-internas-contra-marcas-vocais).

### 26/12/2026 · W04 · 🟡 Cobertura de palavras e sílabas

Os dois projetos possuem 66 linhas e 466 palavras com tempos, mas
nenhuma sílaba marcada. A varredura de sílabas ficou indisponível para
estas amostras. Próxima ação proposta é validar mais entradas vocais
independentemente e comparar o destaque das palavras.

### 26/12/2026 · W04 · 🟡 Destaque contra marcas vocais

Seis inícios de linha observados no DOM durante trechos com relógio de
áudio. Edge entre 1 e 81 ms após a marca vocal, Electron entre −9 e
71 ms, com janela visível. Ainda faltam painel, áudio de saída e
amostragem de mais linhas. [Método e limites](w04.md#26122026--destaque-visível-contra-referência-vocal).

### 26/12/2026 · W04 · 🟡 Referência vocal para sincronismo

Seis entradas vocais estáveis foram associadas a inícios de linha com
diferenças de −20 a +70 ms nos arquivos preparados. A verificação do
destaque renderizado contra essas marcas permanece pendente.
[Método e limites](w04.md#26122026--referência-vocal-independente).

### 26/12/2026 · W04 · 🟡 Controle pelo celular na tela principal

Base fc590f6. Dez comandos simulados e dez do mesmo celular com resposta
esperada. Mediana estimada de 64 ms do evento de toque até a confirmação
do aplicativo. [Método e limites](w04.md#ensaio-adaptado-na-tela-principal).
Permanecem pendentes câmera em relógio comum e tela estendida. Sem W05.

### 21/12/2026 · W04 · 🟡 Pausa solicitada pelo responsável

Base a9b4cb6. Concluídos os ensaios de comandos simulados e a escuta com o celular. O operador aprovou os dois trechos. A resposta física completa ainda não foi medida. O player principal foi preservado.

Ao retomar, conferir a main, ler as [pendências da W04](w04.md#pendências-antes-da-w05) e confirmar disponibilidade de câmera adicional e segunda tela. Manter o botão em W04 e aguardar nova autorização. W05 e P05D.3 permanecem suspensas.

### 21/12/2026 · W04 · ✅ Escuta com celular

Base a9b4cb6. [Escuta no Electron](w04.md#escuta-no-electron) aprovada pelo operador para os dois trechos. Oito comandos remotos. Medidor de trocas corrigido após a sessão, seis verificações isoladas. Próxima proposta — medir dez comandos com vídeo em relógio comum. Segunda tela pendente. Reversão pela retirada do modo listen de tools/w04, sem alterar o aplicativo.

### 21/12/2026 · W04 · ✅ Comandos concorrentes simulados

Base a9b4cb6. [Electron e Edge](w04.md#comandos-concorrentes-durante-a-limpeza), 120 comandos em 36 sequências corretas. Primeiro sinal após 427–462 ms desde a primeira ação. Próxima proposta — escuta e resposta física pelo celular. Segunda tela pendente. Modo opcional em tools/w04, sem mudança no player.

### 21/12/2026 · W04 · ✅ Ensaio isolado de reutilização com faixas reais

[Duas sessões com 20 trechos cada](w04.md#reutilização-com-músicas-reais). Corrigida a leitura de notação científica no ensaio. Repetição com 420 comparações corretas, 60 interrupções sem resíduo detectado e 51 MiB em repouso. Próxima proposta — comandos concorrentes durante a drenagem. Escuta, latência física e segunda tela pendentes.

### 21/12/2026 · W04 · ✅ Prova sintética de reutilização

[280 sinais no Electron](w04.md#reutilização-no-electron). Reutilizar o processador diretamente deixou resíduo em 38/38 trocas. Com 250 ms de entrada silenciosa, 0/38. Próxima proposta — validar músicas e comandos rápidos em isolamento. Latência física e segunda tela pendentes.

### 21/12/2026 · W04 · ✅ Isolamento do AudioWorklet

[280 contextos fechados no Electron](w04.md#isolamento-do-audioworklet). A retenção também ocorreu ao registrar só o módulo neutro. Próxima proposta W04 — ensaio isolado com contexto reutilizado, sem modificar o player. Latência física e segunda tela pendentes.

### 21/12/2026 · W04 · ✅ Comparação com e sem áudio

[40 rodadas no Electron](w04.md#controle-sem-áudio-e-retenção). Após coleta, zero buffers e fontes monitorados acessíveis, mas 20 contextos fechados ainda acessíveis. W04 parcial. Próxima proposta — isolar o ciclo de vida dos contextos com e sem worklet. Latência física e segunda tela pendentes.

### 21/12/2026 · W04 · ✅ Ensaio de dez pares e repouso

[Electron, 20 trechos e 60 s de repouso](w04.md#trocas-e-repouso-no-electron). Memória privada +32 MiB entre primeiro e último par. Diagnóstico parcial. Próxima ação proposta na W04 — controle sem áudio e análise de retenção. Latência física e segunda tela pendentes.

### 21/12/2026 · W04 · ✅ Medição curta de memória

[12 rodadas no Windows](w04.md#memória-dos-renderizadores-no-windows--21122026). Contextos encerrados, sem retornos inesperados. Próxima ação proposta na W04 — acompanhar os 16 MiB adicionais de memória privada no Electron com sessão prolongada e repouso. Vídeo de latência e segunda tela pendentes.

### 21/12/2026 · W04 · ✅ Reconexão do administrador no ensaio isolado

Celular e Electron, 12 comandos, áudio e letra contínuos, pedido preservado. [Evidência e limites](w04.md#ensaio-com-celular-em-21122026). Pendentes vídeo em relógio comum, memória do processo e segunda tela. W04 parcial.

### 21/12/2026 · W04 · 🟡 Comparação automática no Windows

Base 4027a30. Três rodadas por música e ambiente, 12 no total, 1.440 leituras
sem retrocessos inesperados. Pausa estável e três fontes sincronizadas
na partida. [Medições, limites e reprodução](w04.md#comparação-automática-em-21122026).
Manter W04 para medição física e memória de processo. Sem alteração do aplicativo,
da biblioteca ou da Vercel. Reversão retirando compare.mjs, trial.js e os
registros desta rodada. Entrega local, sem commit ou push.

### 20/12/2026 · W04 · 🟡 Preparação da medição de sincronismo

Na faixa de voz de “Like a Stone”, a análise de energia em janelas de
10 ms indicou seis possíveis entradas perto de inícios de linha. Respiração
e ruído podem interferir. Validar as marcas antes de usá-las como referência.
A comparação automática foi interrompida antes das três reproduções por
ambiente. Retomar na W04. Validação da entrega em Windows com 96 testes
aprovados, verificação de tipos e lint sem erros.

### 20/12/2026 · W04 · 🟡 Comparação audível

O responsável confirmou boa reprodução nos dois trechos no Edge e no
Electron. Quatro pausas com posição estável e retomada, com ajuste manual
da mixagem no primeiro trecho no Edge. Próximo passo proposto para a W04
é comparar a letra com uma referência independente de tempos.
[Evidências e pendências](w04.md).

### 20/12/2026 · W04 · 🟡 Repetição em perfis independentes

Mais duas sessões integrais no Edge. No total das três, 18 reproduções,
15 trocas e três filas esvaziadas. Variação final de −27 a +43 MiB frente
à base de cada perfil. Próximo ensaio proposto com áudio audível no Edge
e comparação com o Electron. [Resultados e limites](w04.md).

### 20/12/2026 · W04 · 🟡 Reprodução integral no Edge

Em 24min12s, duas músicas alternadas três vezes sem saltos, cinco trocas
automáticas e fila esvaziada. Pico de 820 MiB e última leitura de 477 MiB.
Uma sessão silenciada com ponte temporária. Repetir para avaliar a variação
entre sessões. [Método e pendências](w04.md).

### 20/12/2026 · W04 · 🟡 Trocas consecutivas no Edge

Três filas de seis trechos concluídas com ponte local e saída silenciada.
Foram 15 trocas automáticas. Memória final de 502 a 506 MiB, pico observado
de 1109 MiB. Próxima verificação proposta com músicas integrais, sem saltos.
[Método e limites](w04.md).

### 20/12/2026 · W04 · 🟡 Fila, celular e segundo monitor

No Electron, o responsável confirmou continuidade durante a queda do Wi-Fi,
pausa e retomada pelo celular e troca automática com letra sincronizada.
Houve avanço manual na segunda música. Permanecem as medições controladas e
a repetição no navegador. [Evidências e limites](w04.md).

### 20/12/2026 · W04 · 🟡 Áudio local

- Base 4388a09. [Ensaios de áudio e memória](w04.md#áudio-local-e-letra-por-palavra--20122026).
  Dois trechos ouvidos e aprovados pelo responsável quanto ao acompanhamento
  do som e da letra. Verificados ganhos, pausa e retomada no player isolado.
  Próxima ação W04: medir memória em trocas naturais e continuidade com
  celular e tela externa durante reprodução real. Registros locais reversíveis
  retirando apenas as seções desta rodada do diário, relatório e matriz.

### 20/12/2026 · W04 · 🟡 Atualização dos QR no Windows

- Base 4388a09, alterações locais. [Diagnóstico e teste no aplicativo](w04.md#qr-do-aplicativo-windows--20122026).
  Celular físico conectado, troca simulada de interfaces e 96 testes aprovados.
  Reversão por remoção isolada das mudanças de controle remoto e do teste.
  Próxima ação W04: áudio e letra com amostra autorizada e validação física
  da troca de endereço. Manter W05 e P05D.3 em espera.

### 20/12/2026 · W04 · 🟡 Segundo monitor físico

- Base 4388a09. [Tela pública do laboratório](w04.md#segundo-monitor-físico--20122026) verificada na saída externa 1920 × 1080, com pausa e retomada enviadas pelo PC. Registro local. Para reverter o registro, retirar somente os acréscimos desta sessão nos três documentos.
- O celular controlou o monitor externo pela rede local. Dez comandos em ordem, papel e fila recuperados e relógio simulado avançando durante a segunda queda. Pendentes áudio e letra com material autorizado, vídeo de referência e interrupção cronometrada de 10 s no aplicativo. O botão continua em W04.

### 20/12/2026 · W04 · 🟡 Retomada no Windows

- Base 4388a09. [Resultados e limites](w04.md#retomada-no-windows). Repetidas as verificações de prontidão e a sessão local. As duas páginas do Edge registraram dez comandos em ordem e retomada do operador com a fila preservada.
- Próxima ação na W04: ensaiar a referência e o navegador com amostra A autorizada, áudio longo, segundo monitor e celular em rede de teste. Manter o botão em W04. Registros locais, reversíveis removendo apenas as seções desta retomada no diário, na matriz e no relatório.

### 20/12/2026 · W04 · 🟡 Provas locais e simulações

- Base remota 2dae130. [Método, medições, reprodução e pendências](w04.md). Protótipos em tools/w04, sem alterar fontes do aplicativo, dependências, configuração de implantação ou contratar serviços. Reversão isolada do commit de laboratório mediante autorização.
- Prontidão sem a ponte reproduzida. Três coletas SDL silenciosas de 370 amostras cada, análise de estado e letra sintética. Transporte entre processos locais com dez comandos e retomada do controle após 10 s. O atraso do leitor inclui espera artificial. Sem validação audiovisual ou de rede física.
- Sem acesso ao PC ou mídia A. Abertura de monitor virtual indisponível. Retomar W04 com navegador, Windows, material autorizado, segundo monitor, celular e conexão reais. Manter W03 sem aceite de execução. Não iniciar W05 ou P05D.3. Sem deploy manual. O push pode acionar a integração automática preexistente.

### 20/12/2026 · W03 · ✅ Matriz e roteiros definidos

- Base main bd16cf2. Referência Windows 445ddf8 sem alteração funcional. Consulta remota, sem acesso ao PC. [49 roteiros por ID](web-tests.md), condições de entrada, variantes, resultados esperados, evidências e registro por plataforma.
- Validação documental de correspondência entre inventário, índice e roteiros, âncoras, cronograma e pedido W04. Nenhum ensaio de paridade executado. Todos os resultados Windows e web permanecem pendentes. Reversão isolada do commit documental W03 mediante autorização.
- W04 aguarda autorização para provas de conceito isoladas de prontidão, sincronismo, memória, latência, tela externa e reconexão. Apresentar escopo e condições reais antes de executar. Distinguir simulações de medições em dispositivos. P05D.3 permanece suspensa.

### 19/12/2026 · W02 · ✅ Dependências Windows

- Base main e5f955e. Conferida a ausência de diferenças de aplicativo desde 445ddf8. Consulta remota, sem acesso ao estado local do PC.
- [Auditoria por fluxo](web-parity.md#w02) com WIN-01 a WIN-49, 49 funções da ponte em 48 canais, três ambientes Python, serviços, persistência e limites de migração. Preservar o Windows e as funções avançadas no fluxo principal sem tela dedicada.
- Conferidos os 49 vínculos de interface e processo principal, 200 referências de código da auditoria, cobertura dos IDs, cronograma e pedido W03. Análise estática sem executar Electron, Python, mídia ou serviços externos. As alternativas continuam propostas. Reversão por reversão isolada do commit documental W02 mediante autorização.
- W03 aguarda autorização para detalhar a matriz, cenários reproduzíveis e evidências por fluxo. Priorizar prontidão real sem Electron, paridade do acervo, permissões e estados de falha. P05D.3 permanece suspensa.

### 19/12/2026 · W01 · ✅ Inventário Windows

- Base main bf9eaac. A comparação com 445ddf8 confirmou apenas os seis registros documentais de W00. Consulta remota, sem acesso ao estado local do PC.
- [Inventário funcional](web-parity.md) com WIN-01 a WIN-49, permissões, condições de falha, funções administrativas, caminhos de origem e testes existentes. Verificar especialmente o bloqueio de reprodução, os filtros de formato, a visibilidade da fila e a diferença entre revisão e apresentação.
- Conferidos IDs, referências à revisão Windows, nove rotas, 13 seções, cronograma e texto gerado para W02. Análise estática. Sem execução do aplicativo ou das suítes, acesso a mídia, alterações funcionais ou comprovação de paridade. Reversão documental isolada do commit W01 mediante autorização.
- Próxima etapa: W02, mapear as dependências de Electron, Python e armazenamento por ID. Aguardar autorização. P05D.3 segue pausada. O botão local inclui commit e push no pedido.

### 19/12/2026 · W00 · ✅ Planejamento

- Base main 445ddf8. Registrados 50 itens, pausa P, matriz inicial, integração de funções, instruções de retomada e botão W01. Escopo exclusivamente documental.
- Verificação documental de sequência, referências, destino do botão e preservação das etapas P. Sem execução do aplicativo, testes de mídia ou validação de paridade. Reversão por reversão isolada do commit W00, após autorização.
- Próximo pedido possível: **Autorizo W01, incluindo commit e push do inventário e dos registros de continuidade.** W01 deve detalhar a referência Windows e as evidências disponíveis. Nenhuma implementação está autorizada por este registro.
