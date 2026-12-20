# DoRéMiFode · W03 · Roteiros de equivalência Windows × Web

20/12/2026 · [Cronograma e diário](web-checklist.md) · [Inventário e dependências](web-parity.md)

**49 roteiros definidos. Nenhuma execução nesta etapa.** WIN-01 a WIN-49 identificam os fluxos da W01. Não confundir WIN-49 (restauração) com W49 (aceite global). A fonte de referência é Windows 0.4.1, commit [445ddf8](https://github.com/serjaoberrantero1986/souza-karaoke/commit/445ddf8b8a55b3796cd839f2ceeca4a7486987d1), após P05D.2A. As expectativas foram deduzidas do código. Se a execução divergir, guardar o resultado e investigar antes de alterar o critério.

## Procedimento comum

1. Usar perfis descartáveis e cópias isoladas. Registrar data e fuso, commits, SO, navegador e versão, equipamento, resolução, rede, permissões, papel e IDs dos dados. Começar com valores padrão e fila vazia, salvo instrução específica. Preparar a mesma condição nas duas plataformas.
2. Rodar cada variante primeiro no Windows e depois na web. Aplicar à web o comportamento de referência e o critério adicional descrito. Para funções nativas, documentar alternativa e diferença. Testar em largura desktop de 1366 × 768 e, nas interfaces de toque, em 390 × 844 e 844 × 390. Registrar dimensões reais caso diferentes.
3. Comparar resultado, estados intermediários, falhas, efeitos persistentes e recuperação. Separar ensaio simulado de dispositivo real. Onde a abordagem web muda por privacidade, plataforma ou redistribuição do Studio, registrar a diferença e o aceite do responsável. Respeitar as restrições de cada provedor.
4. Após cada caso, restaurar dados, relógio, rede, permissões e preferências do perfil de teste. Não alterar biblioteca pessoal. Não gravar credenciais, códigos, QR, dados pessoais ou mídia no Git. Guardar somente evidências permitidas e anonimizadas.

## Dados de referência

- **A** é uma cópia de projeto autorizado de pelo menos 60 s com três faixas, áudio identificável por canal, letra validada e mapa dos instantes esperados. Para ensaios longos, usar outra amostra autorizada com duração registrada. **B** é outra mídia local compatível, apta e distinguível. Quando indicado, substituir por cópia incompleta ou pendente. Para ensaios de preparação, começar sem cache da cópia, exceto no teste de reuso. Usar os mesmos hashes nas duas plataformas.
- **Y** é um vídeo de teste autorizado para incorporação pelo player oficial. Usar dados controlados para filtros e falhas, sem extrair ou modificar conteúdo remoto. Isolar os testes de processamento em arquivos próprios ou autorizados.
- **C1 e C2** são convidados em aparelhos distintos. **O** é o operador com PIN de teste. Usar uma segunda sessão isolada para conferir permissões. Reservar tela externa, microfone e câmera quando aplicável. Para imagens usar um cartão sem pessoas ou dados pessoais.
- Usar conta de homologação para backup e recuperação. Se faltar permissão, dispositivo ou fonte válida, registrar bloqueio. Os roteiros não autorizam acesso a contas, envio de mensagens ou mudanças externas.

## Registro de execução

NE = não executado. Usar também passou, falhou ou bloqueado. Registrar uma linha de evidência por variante e plataforma. Só marcar equivalente após validar os dois lados e todas as variantes, com evidência. Diferença aceita exige decisão explícita registrada. Um bloqueio impede concluir a linha. Não classificar uma versão web ausente como aprovada.

| Fluxo | Área | Windows | Web | Parecer |
|---|---|---|---|---|
| [WIN-01](#win-01) | Início / | NE | NE | Pendente |
| [WIN-02](#win-02) | Geral | NE | NE | Pendente |
| [WIN-03](#win-03) | Atalhos | NE | NE | Pendente |
| [WIN-04](#win-04) | Personalização | NE | NE | Pendente |
| [WIN-05](#win-05) | Sobre | NE | NE | Pendente |
| [WIN-06](#win-06) | Avisos | NE | NE | Pendente |
| [WIN-07](#win-07) | Músicas /karaokes | NE | NE | Pendente |
| [WIN-08](#win-08) | Ordem de busca | NE | NE | Pendente |
| [WIN-09](#win-09) | Arquivos locais | NE | NE | Pendente |
| [WIN-10](#win-10) | YouTube | NE | NE | Pendente |
| [WIN-11](#win-11) | Avaliar versão | NE | NE | Pendente |
| [WIN-12](#win-12) | Playlists /playlists | NE | NE | Pendente |
| [WIN-13](#win-13) | Histórico /history | NE | NE | Pendente |
| [WIN-14](#win-14) | Estatísticas | NE | NE | Pendente |
| [WIN-15](#win-15) | Fila /queue | NE | NE | Pendente |
| [WIN-16](#win-16) | Elegibilidade | NE | NE | Pendente |
| [WIN-17](#win-17) | Coordenação | NE | NE | Pendente |
| [WIN-18](#win-18) | Identificação | NE | NE | Pendente |
| [WIN-19](#win-19) | Sincronização | NE | NE | Pendente |
| [WIN-20](#win-20) | Estados | NE | NE | Pendente |
| [WIN-21](#win-21) | Recuperação | NE | NE | Pendente |
| [WIN-22](#win-22) | Player /player | NE | NE | Pendente |
| [WIN-23](#win-23) | Reprodução | NE | NE | Pendente |
| [WIN-24](#win-24) | Motores | NE | NE | Pendente |
| [WIN-25](#win-25) | Mixagem ao cantar | NE | NE | Pendente |
| [WIN-26](#win-26) | Letra em tela | NE | NE | Pendente |
| [WIN-27](#win-27) | Relógio P05D.2A | NE | NE | Pendente |
| [WIN-28](#win-28) | Continuidade | NE | NE | Pendente |
| [WIN-29](#win-29) | Música ambiente | NE | NE | Pendente |
| [WIN-30](#win-30) | Tela do público | NE | NE | Pendente |
| [WIN-31](#win-31) | Conexão | NE | NE | Pendente |
| [WIN-32](#win-32) | Controle pelo celular | NE | NE | Pendente |
| [WIN-33](#win-33) | Convidado | NE | NE | Pendente |
| [WIN-34](#win-34) | Visibilidade | NE | NE | Pendente |
| [WIN-35](#win-35) | Operador remoto | NE | NE | Pendente |
| [WIN-36](#win-36) | Recuperação | NE | NE | Pendente |
| [WIN-37](#win-37) | Pontuação | NE | NE | Pendente |
| [WIN-38](#win-38) | Reações | NE | NE | Pendente |
| [WIN-39](#win-39) | Microfone | NE | NE | Pendente |
| [WIN-40](#win-40) | Recorde e convite | NE | NE | Pendente |
| [WIN-41](#win-41) | Captura remota | NE | NE | Pendente |
| [WIN-42](#win-42) | Fotos /photos | NE | NE | Pendente |
| [WIN-43](#win-43) | Acesso /studio | NE | NE | Pendente |
| [WIN-44](#win-44) | Pasta de projetos | NE | NE | Pendente |
| [WIN-45](#win-45) | Preparação manual | NE | NE | Pendente |
| [WIN-46](#win-46) | Abrir projeto | NE | NE | Pendente |
| [WIN-47](#win-47) | Revisão avançada | NE | NE | Pendente |
| [WIN-48](#win-48) | Backup no Drive | NE | NE | Pendente |
| [WIN-49](#win-49) | Restauração | NE | NE | Pendente |

Modelo para anexar ao diário na etapa de execução:

| ID e variante | Plataforma e commit | Contexto e entradas | Esperado | Observado e medidas | Evidência | Estado, divergência e próxima ação |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |

## Medições prioritárias para W04

- WIN-16, 17, 20 e 21. Registrar eventos de pedido, início, cancelamento, erro e prontidão, com relógio monotônico e ID de trabalho. Verificar ordem, avanço da fila e ausência de conclusão duplicada.
- WIN-25 a 27. Realizar três repetições por ambiente. Amostrar a posição do motor e do estado a cada 100 ms, comparar o instante de destaque com o mapa de A e separar pausas e buscas. Registrar mediana, máximo absoluto e diferença entre início e fim em ms. Medir memória antes da carga, pico e após liberar o player. Identificar o método de medição. Não misturar memória total de processo com heap JavaScript.
- WIN-30, 31 e 35. Medir dez comandos alternados de pausa e retomada, do toque à atualização da tela, por vídeo em relógio comum com taxa registrada. Anotar mediana, máximo e comandos perdidos. Desconectar a rede do controle por 10 s, reconectar, medir recuperação e verificar fila, papel e continuidade do áudio.
- Comparar números com a mesma amostra e equipamento. Tolerâncias de desempenho aguardam medições e decisão documentada. Não declarar aceite quantitativo enquanto faltarem limites. Saltos indevidos, ações não autorizadas, perda de dados ou reprodução duplicada devem ser registrados como falhas.


## Entrada e preferências

<a id="win-01"></a>

### WIN-01 · Início /

- **Preparação e ações.** Perfil limpo, QR ativo. Abrir a inicial, visitar músicas, fotos e ajustes, voltar, enfileirar A e cancelar a saída.
- **Referência Windows.** Marca, convite e atalhos visíveis. Fila passa de 0 a 1. Cancelar mantém a sessão.
- **Critério web.** Conferir também em retrato e paisagem, sem botões cortados. Encerrar sessão exige alternativa a fechar o processo.
- **Evidência.** Capturas das três larguras e contador.

<a id="win-02"></a>

### WIN-02 · Geral

- **Preparação e ações.** Perfil descartável. Alternar QR, recentes, sugestões por histórico e lembretes. Reiniciar. Ocultar ajustes por último.
- **Referência Windows.** Preferências persistem. A fonte escolhida reflete o histórico. Menu oculto sai da inicial.
- **Critério web.** Verificar recarga e acesso autorizado aos ajustes. Registrar início com Windows como integração específica.
- **Evidência.** Antes e depois da recarga, sem QR legível.

<a id="win-03"></a>

### WIN-03 · Atalhos

- **Preparação e ações.** A tocando e B na fila. Usar Espaço duas vezes, −, =, Q e seta direita. Atribuir uma tecla livre e tentar repetir outra já usada. Digitar na busca.
- **Referência Windows.** Pausa, retomada, tom, fila e próxima respondem. Atalho duplicado é recusado. Digitação não dispara transporte.
- **Critério web.** Teclado externo e controles por toque executam ações equivalentes. Registrar atalhos reservados pelo navegador.
- **Evidência.** Vídeo das ações e estado final.

<a id="win-04"></a>

### WIN-04 · Personalização

- **Preparação e ações.** Carregar logo e fundo de teste. Trocar cor, alternar sólido e degradê, ajustar opacidade. Reabrir e restaurar.
- **Referência Windows.** Prévia e inicial refletem edição. Restaurar preserva nome personalizado.
- **Critério web.** Conferir também após recarregar em tela pequena e com imagem grande.
- **Evidência.** Capturas nas duas apresentações e após restaurar.

<a id="win-05"></a>

### WIN-05 · Sobre

- **Preparação e ações.** Em Sobre, tentar mudar nome sem PIN, com PIN incorreto e correto. Reabrir e consultar celular.
- **Referência Windows.** Somente a confirmação válida muda o nome. Comparar tema da sessão e nome exibido.
- **Critério web.** Restringir edição ao responsável e atualizar o controle vinculado sem afetar outra sessão.
- **Evidência.** Resultado das três tentativas e rótulos anonimizados.

<a id="win-06"></a>

### WIN-06 · Avisos

- **Preparação e ações.** Gerar dois avisos diferentes, abrir um, recarregar, marcar todos como lidos e excluir lidos.
- **Referência Windows.** Contagem acompanha o estado. Detalhes persistem. Aviso temporário não reaparece como evento novo.
- **Critério web.** Repetir ao reconectar. Nenhum evento duplicado nem aviso de outra sessão.
- **Evidência.** Contagem e lista após cada ação.


## Busca e acervo

<a id="win-07"></a>

### WIN-07 · Músicas /karaokes

- **Preparação e ações.** Buscar título e artista de A. Alternar origem, grade, lista, tamanho e ordenação. Abrir link Y, consultar página seguinte quando disponível, selecionar A e B, limpar e reenfileirar uma vez.
- **Referência Windows.** Filtros refletem origem, seleção limpa sem alterar fila e pedido final inclui os dois itens escolhidos.
- **Critério web.** Repetir mudando rapidamente a consulta. Resultado antigo não deve substituir o atual.
- **Evidência.** Consulta, identificadores retornados e ordem final.

<a id="win-08"></a>

### WIN-08 · Ordem de busca

- **Preparação e ações.** Preparar A, ter B apenas local e Y remoto com termo comum. Buscar o termo com origens combinadas, repetir A com mesmo ID e alternar ordenação.
- **Referência Windows.** Preparado precede local e remoto. Não duplicar a mesma chave. Índice não garante prontidão.
- **Critério web.** Aplicar prioridade após atualizar índice e verificar novamente ao tocar.
- **Evidência.** Ordem por ID e estado ao tocar.

<a id="win-09"></a>

### WIN-09 · Arquivos locais

- **Preparação e ações.** Pasta de teste com subpasta, sete extensões de WIN-09, FLAC e TXT. Selecionar, reiniciar, desconectar a cópia e tentar reabrir.
- **Referência Windows.** Verificar sete formatos indexados, sem TXT ou FLAC pela varredura atual. Registrar erro ou lista na ausência da pasta.
- **Critério web.** Importação autorizada deve explicar formatos aceitos e permitir reconectar sem apagar referências. Cruzar com WIN-16.
- **Evidência.** Lista por extensão antes e depois.

<a id="win-10"></a>

### WIN-10 · YouTube

- **Preparação e ações.** Usar conta de teste. Buscar sem chave, configurar credencial de teste, mudar região, rever indisponíveis e remover a chave.
- **Referência Windows.** Sem configuração, busca dependente de chave sinaliza limitação. Registrar sucesso e estado após remoção.
- **Critério web.** Validar busca pelo provedor autorizado e falha recuperável sem expor credencial do serviço.
- **Evidência.** Estados de busca e região, sem dados de autenticação.

<a id="win-11"></a>

### WIN-11 · Avaliar versão

- **Preparação e ações.** Com Y no player e avaliação ativa, marcar 1 e depois 5. Reabrir Y e depois A local. Desativar avaliação.
- **Referência Windows.** Última avaliação de Y permanece. Controle ausente para A e quando desabilitado. Não modifica nota do cantor.
- **Critério web.** Separar avaliações por versão e usuário. Repetir após recarga.
- **Evidência.** Estrelas de Y e nota do cantor antes e depois.

<a id="win-12"></a>

### WIN-12 · Playlists /playlists

- **Preparação e ações.** Criar lista L com A e B, renomear, inverter, fechar e abrir. Enfileirar, limpar fila e tocar lista. Remover um item e excluir L.
- **Referência Windows.** Ordem B,A persiste. Tocar inicia B apta e enfileira A. Excluir L preserva as fontes.
- **Critério web.** Verificar persistência na conta e tentativa com primeiro item ainda pendente.
- **Evidência.** Sequência de IDs, fila e acervo após exclusão.

<a id="win-13"></a>

### WIN-13 · Histórico /history

- **Preparação e ações.** Concluir A e B com nomes fictícios distintos. Buscar pelo cantor, alternar origem, selecionar e recolocar na fila. Limpar histórico no perfil de teste.
- **Referência Windows.** Filtros, seleção e limpeza afetam os itens esperados. Comparar em separado o histórico da sessão.
- **Critério web.** Conferir isolamento entre contas e preservação das playlists.
- **Evidência.** Contagens antes e depois e fila resultante.

<a id="win-14"></a>

### WIN-14 · Estatísticas

- **Preparação e ações.** Histórico controlado com A duas vezes no dia D e B uma vez em D+1, longe da meia-noite. Filtrar D a D e limpar filtro.
- **Referência Windows.** D contém duas entradas de A. Sem filtro são três. Conferir horários e ranking.
- **Critério web.** Usar mesmo fuso e registrar divergência em ensaio adicional próximo à meia-noite.
- **Evidência.** Datas, fuso, totais e gráficos.

<a id="win-15"></a>

### WIN-15 · Fila /queue

- **Preparação e ações.** Enfileirar A,B,A com solicitantes distintos. Subir o último item, descer, remover a última A, iniciar a primeira e limpar a fila com confirmação.
- **Referência Windows.** Só a ocorrência escolhida muda. A continua com o solicitante original e a fila fica vazia.
- **Critério web.** Conferir ordem e solicitante no celular após cada ação.
- **Evidência.** IDs dos três pedidos e estado durante a limpeza.


## Preparação e falhas

<a id="win-16"></a>

### WIN-16 · Elegibilidade

- **Preparação e ações.** Comparar MP3 com caminho, vídeo MP4 local, ID Y de teste sem processar conteúdo remoto e metadado FLAC com caminho em teste isolado. Abrir também sem ponte desktop.
- **Referência Windows.** MP3, FLAC e ID de vídeo geram chave, MP4 local não. Sem ponte a guarda atual libera o item sem provar preparo.
- **Critério web.** Em fonte que exija preparo, tentar tocar antes de existir projeto válido. Bloquear ou indicar modo direto distinto. Verificar saída efetiva.
- **Evidência.** Chave anonimizada, estado, modo e reprodução observada.

<a id="win-17"></a>

### WIN-17 · Coordenação

- **Preparação e ações.** Pedir A duas vezes e B uma vez com preparo lento. Remover uma A e depois a última enquanto ativa.
- **Referência Windows.** Pedidos repetidos compartilham trabalho. Primeira remoção não cancela. Última solicita cancelamento e B pode prosseguir.
- **Critério web.** Após reconectar, ignorar eventos atrasados de A e verificar ausência de trabalho duplicado.
- **Evidência.** Linha do tempo por pedido e trabalho.

<a id="win-18"></a>

### WIN-18 · Identificação

- **Preparação e ações.** Usar duas gravações autorizadas com mesmo título, uma ao vivo, durações distintas e resposta de letra controlada. Repetir busca após cache.
- **Referência Windows.** Comparar artista, versão e duração. Tempos incompatíveis não podem ser herdados automaticamente.
- **Critério web.** Repetir com texto alternativo e evidência vocal insuficiente. Manter dúvida explícita.
- **Evidência.** IDs, durações, origem da decisão e cache.

<a id="win-19"></a>

### WIN-19 · Sincronização

- **Preparação e ações.** Projeto válido com palavras, sílabas e revisão. Em cópias independentes alterar a referência da revisão e retirar sílabas obrigatórias.
- **Referência Windows.** Revisão inválida é ignorada. Sílabas obrigatórias ausentes impedem ativação preparada.
- **Critério web.** Confirmar que a versão íntegra continua utilizável e que a cópia inválida não substitui o original.
- **Evidência.** Hashes antes e depois, decisão do leitor e trecho temporal sem letra.

<a id="win-20"></a>

### WIN-20 · Estados

- **Preparação e ações.** Simular pendente, em andamento, áudio pronto sem letra utilizável e projeto válido. Tentar iniciar em cada estado pela fila e pelo operador.
- **Referência Windows.** Estado de áudio pronto isolado é insuficiente. Somente projeto apto libera reprodução preparada.
- **Critério web.** Aplicar mesma regra na playlist e após recarregar. Exigir áudio e tempo de letra avançando no caso válido.
- **Evidência.** Estado exibido, prontidão, posição e resultado por entrada.

<a id="win-21"></a>

### WIN-21 · Recuperação

- **Preparação e ações.** Repetir com resposta vazia, incerta, serviço indisponível, erro de alinhamento e biblioteca desconectada. Manter B apta. Corrigir a causa e tentar novamente.
- **Referência Windows.** Distinguir diagnósticos e manter a fila utilizável. Verificar áudio preservado no erro de alinhamento.
- **Critério web.** Sem sucesso fictício ou duplicação de pedidos. Verificar recuperação e acesso a B em cada variante.
- **Evidência.** Causa, mensagem, tentativas e quantidade de entradas.


## Player, som e tela externa

<a id="win-22"></a>

### WIN-22 · Player /player

- **Preparação e ações.** Iniciar A pela fila, adicionar B durante A, pausar e retomar, reiniciar, avançar, voltar e fechar o painel lateral.
- **Referência Windows.** Título e cantor acompanham a faixa ativa. Painel não interrompe áudio. Reiniciar retorna ao início.
- **Critério web.** Validar sequência por toque e teclado sem duas saídas simultâneas.
- **Evidência.** Vídeo da transição, fila e tempo.

<a id="win-23"></a>

### WIN-23 · Reprodução

- **Preparação e ações.** Configurar intervalo de 7 s, iniciar B após A, antecipar início e repetir com intervalo zero. Ajustar tom até os limites e alternar memória.
- **Referência Windows.** Contagem respeita preferência quando aplicável. Tom fica entre −12 e +12 e é mantido ou zerado conforme ajuste.
- **Critério web.** Conferir controle em fonte compatível e indicação clara na incompatível.
- **Evidência.** Cronologia, fonte e valores de tom.

<a id="win-24"></a>

### WIN-24 · Motores

- **Preparação e ações.** Abrir vídeo local, Y pelo player oficial e A preparada. Invalidar acesso a uma faixa de A em cópia de teste e escolher original disponível.
- **Referência Windows.** Motor corresponde à fonte. Erro preparado oferece alternativa explícita.
- **Critério web.** Não trocar silenciosamente de versão. Testar indisponibilidade do original e restrições do provedor.
- **Evidência.** Motor, erro e ação de recuperação.

<a id="win-25"></a>

### WIN-25 · Mixagem ao cantar

- **Preparação e ações.** Abrir A com três faixas distinguíveis. Isolar efeitos dos controles alternando voz e coral entre 0 e 100, ajustar volume geral e buscar outra posição.
- **Referência Windows.** Instrumental permanece como base. Voz e coral variam independentemente. Volume geral afeta a saída.
- **Critério web.** Conferir alinhamento após busca e pausa. Medir memória com a versão longa.
- **Evidência.** Valores dos controles, níveis de saída e diferença temporal.

<a id="win-26"></a>

### WIN-26 · Letra em tela

- **Preparação e ações.** Usar mapa de tempos de A. Observar início, pausa, refrão repetido, transição curta e última frase. Buscar antes e depois de cada marco.
- **Referência Windows.** Linha e destaque acompanham a posição, incluindo retorno manual. Não repetir a ocorrência anterior na progressão normal.
- **Critério web.** Comparar índice de linha, palavra e sílaba nos mesmos instantes, incluindo fim.
- **Evidência.** Índices esperados e observados, tempo e captura anonimizada.

<a id="win-27"></a>

### WIN-27 · Relógio P05D.2A

- **Preparação e ações.** Rodar A por 30 s, pausar por 3 s, buscar 10 s, retomar e reiniciar. Repetir em mídia direta e conferir o fim natural.
- **Referência Windows.** Durante pausa, posição estável. Sem avanço extra de um segundo pelo temporizador geral. Um único término natural.
- **Critério web.** Amostras do relógio de mídia e do estado devem conservar a mesma sequência de eventos. Medir desvio sem confundir busca com salto.
- **Evidência.** Série temporal e contagem de términos.

<a id="win-28"></a>

### WIN-28 · Continuidade

- **Preparação e ações.** Encerrar A com B apta, depois com B pendente e por fim com avanço automático desligado. Desativar nota e foto.
- **Referência Windows.** Primeiro caso avança. Segundo interrompe e avisa. Terceiro não inicia B. Registrar A uma vez por término.
- **Critério web.** Repetir com B tornando-se apta depois do aviso. Não reservar aprovação para retomada automática futura.
- **Evidência.** Histórico, estado de B e aviso.

<a id="win-29"></a>

### WIN-29 · Música ambiente

- **Preparação e ações.** Ativar ambiente por arquivo, pasta e biblioteca em execuções separadas. Percorrer repouso, intervalo, canto, nota e repouso. Desconectar a fonte.
- **Referência Windows.** Ambiente permitido no repouso e intervalo, pausado nas outras fases. Observar repetição, aleatoriedade e erro.
- **Critério web.** Se o navegador exigir gesto, mostrar como iniciar. Não sobrepor ambiente e canto.
- **Evidência.** Fonte, volume e estado por fase.

<a id="win-30"></a>

### WIN-30 · Tela do público

- **Preparação e ações.** Abrir apresentação com e sem segundo monitor. Passar por espera, intervalo, A, nota e foto. Desconectar e reabrir a tela.
- **Referência Windows.** Janela externa ou prévia acompanha mídia, letra e estado. Registrar a marca antiga na espera como divergência conhecida.
- **Critério web.** Usar alternativa pareada quando necessário. Conferir continuidade do operador e ausência de áudio duplicado.
- **Evidência.** Captura das duas telas com relógios e tempo de recuperação.


## Controles e recuperação

<a id="win-31"></a>

### WIN-31 · Conexão

- **Preparação e ações.** Na rede de teste, conectar convidado e operador pelos QR próprios. Reiniciar com permanência desligada e ligada. Testar código de sessão encerrada.
- **Referência Windows.** Papéis distintos, contagem de aparelhos e persistência conforme opção. Observar rejeição de vínculo revogado.
- **Critério web.** Revogar e reconectar sem cruzar sessões. Conferir nova autorização do operador.
- **Evidência.** Papéis, estados de sessão e contagens, sem links.

<a id="win-32"></a>

### WIN-32 · Controle pelo celular

- **Preparação e ações.** Com nome obrigatório, limite 3 e intervalo zero, tentar pedido sem nome, três válidos e quarto do mesmo aparelho. Repetir de outro aparelho. Testar pausa, intervalo de 10 s e fila pré-carregada com 100 itens.
- **Referência Windows.** Rejeitar cada violação sem alterar a fila. Outro aparelho tem cota própria. Busca remota depende da configuração.
- **Critério web.** Aplicar limites na sessão inclusive após reconexão. Distinguir limite por aparelho e capacidade da fila.
- **Evidência.** Quantidades antes e depois por aparelho.

<a id="win-33"></a>

### WIN-33 · Convidado

- **Preparação e ações.** Em mídia local compatível a 20 s, alternar as quatro combinações de permissão de transporte e tom. Testar pausa, retomada, reinício, voltar 10 s e tom.
- **Referência Windows.** Cada grupo obedece à permissão independente. Retorno de 20 s para cerca de 10 s quando permitido. P09 continua futura.
- **Critério web.** Ação proibida não altera o player. Conferir também após mudança de permissões durante a sessão.
- **Evidência.** Tabela de permissões e estado antes e depois.

<a id="win-34"></a>

### WIN-34 · Visibilidade

- **Preparação e ações.** Inserir pedido com nome fictício. Desativar visibilidade da fila e comparar convidado e operador. Observar apenas dados da sessão controlada.
- **Referência Windows.** Interface do convidado oculta fila, operador mantém acesso. Registrar que a ponte atual ainda monta o campo de fila.
- **Critério web.** Exigir filtragem dos dados restritos no serviço. Corrigir a exposição não conta como perda funcional.
- **Evidência.** Inventário dos campos visíveis e recebidos, sem valores pessoais.

<a id="win-35"></a>

### WIN-35 · Operador remoto

- **Preparação e ações.** Com operador desligado, depois ligado com PIN inválido e válido, comparar convidado e operador. Tentar iniciar, mover, remover, anterior, próxima e confirmar nota na fase adequada.
- **Referência Windows.** Somente operador habilitado e autenticado quando exigido executa comandos exclusivos. Validar também faixa pendente.
- **Critério web.** Trocar sessão e revogar papel. Controles antigos não produzem efeito.
- **Evidência.** Matriz de papel, comando, fase e efeito.

<a id="win-36"></a>

### WIN-36 · Recuperação

- **Preparação e ações.** Com caixa e relógio de teste, validar e-mail e redefinir PIN. Repetir com cinco erros, prazo superior a 10 min, reuso de código e serviço indisponível.
- **Referência Windows.** Código válido permite troca. Expiração e esgotamento impedem uso. Registrar resultado do reuso. Falha de envio é comunicada.
- **Critério web.** Desafio de uso único, escopo e limite verificados no serviço. Conferir que PIN antigo não funciona.
- **Evidência.** Prazo, tentativas e resultado sem códigos ou endereços.


## Nota e fotografia

<a id="win-37"></a>

### WIN-37 · Pontuação

- **Preparação e ações.** Encerrar A com pontuação desligada, aleatória em cada dificuldade, manual, público e microfone. Na manual aguardar além do tempo configurado e confirmar 0 e 100 separadamente.
- **Referência Windows.** Sem nota quando desligada. Faixas aleatórias fácil 78–100, normal 68–90 e difícil 55–77. Manual espera confirmação e aceita zero.
- **Critério web.** Comparar limites, estados e duração com animação ligada e desligada. Não exigir sorteios idênticos.
- **Evidência.** Modo, nota final e linha do tempo.

<a id="win-38"></a>

### WIN-38 · Reações

- **Preparação e ações.** Habilitar notas do público. Dois aparelhos votam 60 e 100. Primeiro tenta trocar para 80. Repetir com troca bloqueada, liberada e sem votos.
- **Referência Windows.** Média 80 com troca bloqueada e 90 com troca permitida. Sem votos há aviso. Cada aparelho tem um peso.
- **Critério web.** Repetir após reconexão e iniciar novo cantor sem herdar votos.
- **Evidência.** Totais, média e aviso por apresentação.

<a id="win-39"></a>

### WIN-39 · Microfone

- **Preparação e ações.** Testar permissão recusada, entrada removida, silêncio e fala sustentada em microfone autorizado.
- **Referência Windows.** Registrar nível e faixa de voz quando disponíveis. Amostra insuficiente gera aviso. A medida é de participação vocal.
- **Critério web.** Permitir recuperação após consentimento. Não confundir falha de dispositivo com nota musical.
- **Evidência.** Estado da permissão, nível e mensagem, sem gravação.

<a id="win-40"></a>

### WIN-40 · Recorde e convite

- **Preparação e ações.** Ativar foto com mínimo 90. Confirmar 89, 90, 90 e 91 em sequência na mesma sessão. Receber foto e testar pular em ensaios distintos.
- **Referência Windows.** Convite a partir de 90. Recorde só ao superar máximo válido. Contagem inicial 60 s e após recebimento 20 s.
- **Critério web.** Verificar limiar inclusivo e ausência de segundo recorde no empate. Ensaiar também opção de foto desligada.
- **Evidência.** Notas, avisos e transições temporizadas.

<a id="win-41"></a>

### WIN-41 · Captura remota

- **Preparação e ações.** Pedido de C1. Tentar foto por C2, depois C1 com cartão de teste. Ajustar 4:3, 1:1, 3:4, zoom, rotação e filtros, refazer e enviar. Testar operador separadamente.
- **Referência Windows.** Outro convidado não envia no lugar de C1. Conferir exceção do operador, rejeição fora da fase e imagem inválida.
- **Critério web.** Verificar vínculo, edição e descarte. Negar câmera e repetir após liberar sem gravar captura recusada.
- **Evidência.** Resultado por papel e dimensões da imagem neutra.

<a id="win-42"></a>

### WIN-42 · Fotos /photos

- **Preparação e ações.** Escolher pasta de teste, moldura e carimbos, alternar download remoto, abrir galeria, baixar e excluir apenas a imagem criada.
- **Referência Windows.** Foto e dados escolhidos aparecem no destino. Opção móvel controla download no celular. Galeria reflete exclusão.
- **Critério web.** Verificar persistência e escopo por sessão. Outra conta não deve acessar a imagem.
- **Evidência.** Metadados anônimos e contagem antes e depois.


## Administração integrada e backup

<a id="win-43"></a>

### WIN-43 · Acesso /studio

- **Preparação e ações.** Tentar revisão avançada sem PIN, com PIN incorreto e correto de 4 e 8 dígitos, depois bloquear e tentar de novo.
- **Referência Windows.** Tela legada restringe acesso e permite bloqueio. Registrar efeito da ausência de configuração.
- **Critério web.** Abrir opções administrativas pelos fluxos principais, sem seção dedicada. Bloqueio impede novas operações privilegiadas.
- **Evidência.** Entrada usada, papel e resultado após bloqueio.

<a id="win-44"></a>

### WIN-44 · Pasta de projetos

- **Preparação e ações.** Selecionar pastas distintas para mídia e preparados. Tentar trocar acervo durante trabalho ativo. Desconectar e religar cópia após concluir.
- **Referência Windows.** Seleção bloqueada durante trabalho. Indisponibilidade informada. Verificar manutenção das duas referências.
- **Critério web.** Em Arquivos locais, reconectar sem mover ou substituir originais. Comparar índices.
- **Evidência.** Inventário e hashes antes e depois, sem caminhos pessoais.

<a id="win-45"></a>

### WIN-45 · Preparação manual

- **Preparação e ações.** Preparar arquivo autorizado fora da fila em modo karaokê e instrumentos. Cancelar execução adicional. Comparar com solicitação automática do mesmo arquivo.
- **Referência Windows.** Modo manual não altera fila. Registrar metadados de letra enviados em cada caminho e resultado do cancelamento.
- **Critério web.** Repetir nas opções da música. Preservar preparação antecipada e separar a disponibilidade de faixas da disponibilidade da letra.
- **Evidência.** Modo, número de faixas, estado de letra e fila.

<a id="win-46"></a>

### WIN-46 · Abrir projeto

- **Preparação e ações.** Abrir cópias de projetos concluídos com três e quatro faixas. Em cópias distintas faltar uma faixa, corromper manifesto ou indicar trabalho parcial.
- **Referência Windows.** Ambos os conjuntos válidos abrem. Casos incompletos produzem diagnóstico. Não presumir quatro faixas para karaokê.
- **Critério web.** Importar pelo acervo, inclusive após recarregar. Itens rejeitados não entram como prontos.
- **Evidência.** Resultado por cópia, hashes e quantidade de faixas.

<a id="win-47"></a>

### WIN-47 · Revisão avançada

- **Preparação e ações.** Abrir cada modo de WIN-46. Alternar solo, mudo, volumes individual e geral. Pausar, buscar, reiniciar e restaurar mixagem.
- **Referência Windows.** Conferir efeito por faixa e restauração dos controles sem reescrever as fontes.
- **Critério web.** Repetir no player avançado sob permissão administrativa. Conferir que a mixagem normal continua disponível.
- **Evidência.** Níveis e posição antes e depois, hash das fontes.

<a id="win-48"></a>

### WIN-48 · Backup no Drive

- **Preparação e ações.** Conta e biblioteca de teste. Iniciar cópia, cancelar durante envio, reabrir, retomar na mesma conta. Repetir para descarte confirmado e conta diferente.
- **Referência Windows.** Progresso e estado pendente observáveis. Retomar na origem compatível. Descarte não remove originais.
- **Critério web.** Separar concessão da web e impedir retomada cruzada. Conferir lista de projetos e letras sem presumir inclusão das preferências.
- **Evidência.** Inventário, estado e totais por tentativa, sem tokens.

<a id="win-49"></a>

### WIN-49 · Restauração

- **Preparação e ações.** Restaurar backup íntegro em destino novo, validar e ativar. Repetir em destino limpo com cópia de teste alterada e outra interrompida.
- **Referência Windows.** Comparar tamanho e hash, reconhecer A restaurada e abrir. Falha preserva arquivos existentes e não ativa acervo parcial.
- **Critério web.** Validar integridade antes da troca, recuperar biblioteca anterior e reportar sobras. Provar reprodução com a origem de teste desconectada.
- **Evidência.** Relatório de hashes, seleção ativa e abertura do projeto.
