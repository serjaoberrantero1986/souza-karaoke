# DoRéMiFode Web — cronograma prioritário e diário

**W04 parcial e pausada · aguardando equipamentos para medições físicas · 21/12/2026**

[Equivalência e critérios](web-parity.md) · [Roteiros W03](web-tests.md) · [Histórico P pausado](studio-checklist.md) · [Avançar em cópia local](avancar.html) · [Regras](../../AGENTS.md)

## Retomar pelo celular, pelo PC ou em nova conversa

1. Conferir a branch, o último commit, diferenças locais e este diário na versão mais recente do GitHub. Se o dispositivo não tem cópia de trabalho, registrar essa limitação. Não sobrescrever alterações concorrentes.
2. Consultar a matriz e o diário antes de agir. A próxima autorização curta é **Autorizo retomar somente W04**. Para sincronizar a entrega, acrescentar **incluindo commit e push**. No celular basta enviar o pedido na conversa. O HTML local apenas copia uma sugestão, que pode ficar desatualizada.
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
- 🟡 W04 Provar os pontos críticos com mídia autorizada, incluindo sincronismo, memória, latência, múltiplas telas e desconexão.
- ⬜ W05 Definir arquitetura e custos a partir das medições e registrar alternativas.

### Ciclo W2 — Fundação multiplataforma

- ⬜ W06 Organizar monorepositório de forma incremental.
- ⬜ W07 Extrair regras compartilhadas.
- ⬜ W08 Compartilhar componentes e identidade visual.
- ⬜ W09 Isolar integrações nativas por plataforma.
- ⬜ W10 Montar aplicação web funcional e prever prévia privada para revisão pelo celular.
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
