# DoRéMiFode — cronograma P pausado

**19/12/2026 · Prioridade atual: [cronograma web e diário](web-checklist.md).**
A última entrega Windows foi P05D.2A. P05D.3 permanece pendente até o aceite
W49 e nova autorização. As referências a próximas etapas no histórico abaixo
refletem as datas dos registros. O [botão Avançar](avancar.html) acompanha W.
A decisão atual é integrar todas as funções do AI Studio no aplicativo principal,
sem seção dedicada. Preservar o histórico, o motor e as bibliotecas existentes.

## Cronograma de 18/12/2026 · suspenso em 19/12/2026

✅ P00 Planejamento registrado. **Retomada futura em P05D.3.**
As 38 etapas de P01 a P21, incluindo P05A–P05G, P05D.1–P05D.4, P05D.2A, P08A–P08C e P09A–P09C,
têm prioridade sobre as listas históricas abaixo. Seguir a ordem escrita. Uma etapa por
autorização, na ordem indicada. Cada entrega inclui testes pertinentes e registro.
O prazo de cada etapa depende dos testes reais. Reestimar após medir P01.
✅ concluída com evidência · 🟡 parcial · ⛔ bloqueada · ⬜ pendente.
Para a próxima solicitação, consultar o [diário web](web-checklist.md).

### Ciclo 1 — reduzir espera sem perder músicas

- ✅ P01 [Diagnóstico da fila, tempos e contratos](p01-diagnostico.md). Separação e alinhamento reais, serviço de letras simulado e leitura da biblioteca.
- ✅ P02 Identificação de artista, título, versões indicadas e duração do manifesto. Título bruto preservado para novos candidatos. Ver diário para limitações.
- ✅ P03 Consultar biblioteca e antecipar busca antes da separação. Reutilizar resposta e validar duração. Distinguir busca vazia, dúvida e serviço indisponível. Liberar a fila em caso de falha.
- ✅ P04 Texto sem tempos alinhado à voz, sem marcação manual. [Comparação de palavras, sílabas, pausas, repetições e plateia](p04-alinhamento.md).
- ✅ P05A Identificar duplas brasileiras e canais oficiais. Tratar “e” e “&” apenas no artista, evitar duplicação e preservar versão, duração e cache anterior.
- ✅ P05B Até cinco consultas distintas ao LRCLIB por pedido, grafias da dupla, simplificação de participação e promoção apenas na consulta, título isolado e revalidação original. Parar ao encontrar candidato compatível ou falhar a conexão.
- ✅ P05C Separar composição provável de gravação compatível. Validar artista e título normalizados, versões, edições, local e duração antes de aceitar ou salvar tempos.
- ✅ P05D Após esgotar a busca direta, usar apenas o texto de uma gravação alternativa da mesma composição. Conferir contra transcrição da voz local antes de gerar palavras e sílabas. Ver limites no diário.
- ✅ P05D.1 Integridade da letra. Conferir lacunas, alongamentos e sobreposições, consultar pares de frases dos resultados disponíveis, recuperar uma frase confirmada pela voz, inclusive no início. Triagem de coral por energia relativa, sem alteração visual.
- ✅ P05D.2 Seleção híbrida em memória, transições curtas confirmadas por palavras, última frase pelo fim e pausa de até 1,5 s. Testes de duetos, pausas e busca manual.
- ✅ P05D.2A Reservar o temporizador geral para intervalo, pontuação e foto. Durante a música, cada motor informa posição e término.
- ⬜ P05D.3 Comparar qualidade, manter versão anterior restaurável e impedir substituição silenciosa de sincronizações prontas.
- ⬜ P05D.4 Lixeira do administrador com confirmação. Refazer só a letra, reconverter ou excluir dados preparados e cache da gravação. Proteger originais e arquivos compartilhados.
- ⬜ P05E Medir cobertura e erros do LRCLIB. Comparar fontes complementares por qualidade, disponibilidade, termos e custo. Apresentar resultados antes de integrar outro provedor.
- ⬜ P05F Melhorar Tentar novamente conforme a causa, sem repetir inutilmente consultas nem descartar trabalho válido.
- ⬜ P05G Comparar antes e depois em pelo menos 30 músicas incluindo os quatro exemplos, sertanejo, rock nacional e internacional, MPB, gospel e versões ao vivo. Distinguir retorno da busca, compatibilidade e reprodução validada.
- ⬜ P06 Retomar etapas por gravação, versão do motor e integridade. Testar falha, encerramento e nova tentativa. Invalidar apenas dependências afetadas. Excluir parciais de prontos e backup. Limpeza restrita ao cache próprio.
- ⬜ P07 Antecipar apenas consultas de letra das próximas músicas com limite, cancelamento, deduplicação e espera após falha temporária. Manter uma única conversão por vez. Validar remoção e reordenação.
- ⬜ P08 Manter três etapas visuais (letra, áudio, sincronização), progresso real e notificações específicas em português. Testar repetição sem duplicar avisos e continuidade da fila.
- ⬜ P08A Criar dois modelos responsivos com temas claro e escuro automáticos. Seguir as prévias aprovadas de [música ambiente](notificacao-musical.png) e [avisos compactos](notificacao-compacta.png). Usar texto dinâmico, sem incorporar os exemplos das imagens. Faixa com fade à direita, sem flecha. Reservar logotipo circular, nome personalizado (inclusive em branco), título, artista e nota neon para música ambiente. Nos avisos, usar ícone circular por evento, título, descrição e brilho discreto. Testar contraste, nomes longos e escala na TV.
- ⬜ P08B Animar entrada pela esquerda e saída gradual, sem som. Na faixa musical, ondulação sutil e rastros neon, com pulsação da nota se houver sinal de áudio disponível. Permanência inicial de 6 s para música e 4 s para avisos. Evitar sobreposição e respeitar redução de movimento.
- ⬜ P08C Mostrar a faixa no canto inferior esquerdo uma vez por início efetivo de música ambiente. Não repetir ao retomar ou ajustar volume. Descartar anúncios obsoletos, ocultar ao iniciar apresentação e não registrar no histórico nem nas não lidas. Usar avisos compactos para fila, preparação, erros, fotos, backup e recordes. Preservar a central e os detalhes de erros. Testar trocas rápidas, falha ao tocar e proteção da letra, contagem e pontuação.

### Ciclo 2 — apresentação e controles

- ⬜ P09 Retirar Voltar 10s do celular, permissões remotas e descrição. Preservar posicionamento interno e testar convidado e operador.
- ⬜ P09A Criar perfil opcional no celular. Manter identificador independente do nome e da foto, persistir no navegador quando disponível e recuperar ao reconectar na mesma origem. Prever mudança de IP ou porta. Limpar dados temporários do computador ao encerrar a sessão. Permitir pedidos sem foto.
- ⬜ P09B Reutilizar o editor de fotos para câmera e galeria. Oferecer corte livre e proporções 1:1, 4:3, 3:4, 16:9 e 9:16, rotação, espelhamento nos dois eixos, zoom por pinça e controle, brilho, contraste, saturação e restauração. Prévia circular do enquadramento final quadrado (alvo 512 × 512). Confirmar, editar e remover. Manter avatares fora da galeria comemorativa.
- ⬜ P09C Mostrar avatar circular junto ao nome no celular, computador, fila, histórico da sessão e notificações. Usar iniciais sem foto, preservar miniaturas das músicas e propagar alterações aos aparelhos conectados. Respeitar o anonimato de P17.
- ⬜ P10 Separar animação e permanência da nota. Iniciar o tempo configurado após revelar o resultado. Testar foto, próxima música, interrupção e fim da fila.
  Mostrar nome e avatar do cantor junto à pontuação final.
- ⬜ P11 Fazer toda nova apresentação passar pela contagem configurada após prontidão, inclusive primeira e única música, busca, histórico e celular. Não repetir ao despausar. Retirar “Prepare-se para cantar” da letra e verificar áudio e círculo.
  Apresentar “{nome} vai cantar”, música e artista. Usar o contorno do avatar grande como indicador da contagem, com cerca de 25% da altura da tela. Verificar leitura à distância e transição sem sobrepor a letra.
- ⬜ P12 Indicar entrada vocal na introdução e após solos usando tempos confiáveis. Testar início imediato, pausa e retomada sem sobrepor texto.
- ⬜ P13 Reservar centro para letra e laterais para reações sem deslocar a letra a cada voto. Validar janelas pequenas, Full HD, 4K e segundo monitor.
- ⬜ P14 Em Personalização, oferecer fontes disponíveis, negrito, itálico e tamanho limitado pelo espaço real. Prévia animada pequena com o mesmo componente, contraste e quebra de linha do palco. Testar frase longa, fonte ausente e persistência sem iniciar apresentação.
- ⬜ P15 Ocultar controles após inatividade e restaurar por interação ou foco. Manter acessibilidade e separar tela do cantor e operador. Testar ajustes de voz e coral.

### Ciclo 3 — participação do público e foto

- ⬜ P16 Fixar a primeira nota válida por aparelho e apresentação. Remover a opção de troca e ignorar valor legado. Garantir bloqueio no receptor e celular, inclusive toque duplo, reconexão e reinício da mesma execução. Liberar em nova apresentação. Conferir média final e caso sem votos.
  Vincular o voto ao identificador do participante na sessão. Editar nome ou foto não libera novo voto em nenhum modo.
- ⬜ P17 Somente na pontuação pelo público, exibir a primeira reação imediatamente e depois no máximo uma por intervalo global configurável (padrão 10 s). Proposta para rajadas: sortear uma reação real ainda inédita entre as recebidas no intervalo e descartar as demais só da animação. Sem repetir nem acumular atrasos. Começar em lado aleatório e alternar. Nota individual grande, emoji e partículas douradas na coroa de 100. Pausar relógio com a música e limpar ao final. Testar rajadas e média independente.
  O administrador escolhe avaliações identificadas (padrão, com nome e avatar junto ao emoji e à nota) ou anônimas (somente emoji e nota). Omitir identificação pública também em avisos de voto. Preservar controle interno de voto único e cálculo da média.
- ⬜ P18 Vincular cantor ao aparelho do pedido. Se atingir o mínimo, mostrar uma única vez convite destacado com tirar foto ou dispensar, som curto quando permitido e aviso visual persistente. Sem abrir câmera automaticamente. Para pedido do operador ou aparelho desconhecido, definir associação explícita antes do envio. Testar dois celulares, reconexão, recusa, prévia e recebimento.
  Usar o perfil do cantor no convite e confirmar o destinatário mesmo com nomes iguais. A foto comemorativa não substitui o avatar.

### Ciclo 4 — acervo e aceite

- ⬜ P19 Centralizar o caminho em Arquivos locais. Se caminhos antigos divergirem, preservar ambos até escolha explícita. Sem mover arquivos. Testar índice, histórico, playlists, duplicatas e pasta indisponível.
- ⬜ P20 Usar biblioteca como padrão da música ambiente, mantendo pasta personalizada. Tocar somente gravações completas. Backup continua restrito a pacotes preparados. Testar restauração em pasta nova sem sobrescrever nem trocar origem silenciosamente.
- ⬜ P21 Regressão integrada de fila, letras, pontuação, foto, controles, monitores, biblioteca e Drive. Registrar testes pendentes de interface e Windows limpo. Reconciliar itens históricos antes de propor retomada de análise vocal, gráfico, bolinha silábica, espectro e fundos.
  Validar perfis com e sem imagem, reconexão, privacidade dos votos nos dois modos, desempenho com vários avatares e limpeza ao encerrar a sessão.

### Diário de entregas

| Data | Etapa | Estado e evidência | Pendência e próximo passo |
|---|---|---|---|
| 19/12/2026 | P05D.2A | ✅ O responsável confirmou que My Sacrifice ficou perfeita após a correção do relógio. | Desenvolvimento pausado. Retomar pela P05D.3 somente após autorização. |
| 19/12/2026 | P05D.2A | ✅ playerStore.ts e stores.test.ts. Dois testes reproduziram avanço de 1 s antes da correção. Depois, 95 testes do desktop e tipos aprovados. Simulação de 313 atualizações de posição por fonte, fim, pausa, intervalo, busca e reinício. | Sem reprodução audiovisual no Electron. Verificar My Sacrifice com áudio. Reversão restrita ao tick do store. Biblioteca intacta. P05D.3 aguarda autorização. |
| 19/12/2026 | P05D.2 | ✅ 91 testes desktop e tipos aprovados. Renderização React em intervalos de 100 ms com dados reais de Evidências (201,7–220,8 s), My Sacrifice (77–79,8 e 143–145 s) e Como Um Anjo (142,5–150,3 s). Seis frases em ordem, duas transições curtas sem duplicação e revisão final preservada. | Sem audição ou reprodução gráfica no Electron. Regra conservadora depende de palavras correspondentes. Reversão em prepared-lyrics.cjs, lyricsTiming.ts e LyricsView.tsx sem alterar a biblioteca. P05D.3 aguarda autorização. |
| 19/12/2026 | P05D.1 | ✅ 74 testes Python aprovados, 1 ignorado e 9 do desktop aprovados. Cópias temporárias com vozes reais mantiveram My Sacrifice e Evidências e recuperaram 38 linhas em Como Um Anjo. Abertura e referências alternativas simuladas. My Sacrifice tem sobreposições em 78440 e 144020 ms com coral abaixo de 1% da amplitude RMS da voz principal. | Até 8 recortes, 32 pares já retornados e 1 inserção. Estimativa de coral não conclusiva. Alguns recortes sem transcrição. Cache antigo sem referências preservado. Reversão pela retirada da revisão opcional. P05D.2 deve reproduzir visualmente os sintomas antes de corrigir. Sem alteração no acervo. |
| 19/12/2026 | P05D.1 | 🟡 lyric_integrity.py, preparação silábica e leitor Electron. Até 8 recortes e uma recuperação por música. Como Um Anjo com revisao.json separado, 38 linhas confirmadas pelo leitor, última de 144700 a 150260 ms. My Sacrifice e Evidências sem alteração em cópias temporárias. 72 testes Python aprovados, 1 ignorado e 1 teste Vitest aprovado. | Sem reprodução gráfica. Sobreposição em 137372 ms preservada por dúvida sobre coral. Retomar P05D.1. Reversão pela retirada da revisão opcional, sem tocar nos originais. |
| 19/12/2026 | P05D | ✅ 69 testes Python aprovados e 1 ignorado. Em pastas temporárias, vozes e textos locais com troca de versão simulada. My Sacrifice gerou 36 linhas silábicas e Evidências 59. Conferência final por subsequência comum de palavras com cobertura do texto de 77,7% e 71,5% e maiores lacunas de 7 e 10 palavras. | Sem audição, teste de interface ou par real de gravações distintas. A transcrição extra custa CPU e pode errar. P05E aguarda autorização. |
| 19/12/2026 | P05D critérios | Alternativa com artista e título normalizados iguais e duração conhecida, 3 a 500 linhas e 12 a 1200 palavras. Exige cobertura de 65% nos dois sentidos, lacuna inferior a 12 palavras, sem repetição adjacente divergente de 4 ou mais palavras nem omissão distante repetida de 8 ou mais. Bloquear qualquer repetição distante de 4 palavras rejeitou ambas as referências. | Limites provisórios para medir em P05G. Cobertura não mede precisão temporal. Uma alternativa por vez. Reavaliar cache de candidatas recusadas em P05F. Reversão pela seleção direta da P05C, preservando a conferência das alternativas já armazenadas. |
| 19/12/2026 | P05C | ✅ recording.py, lyrics_pipeline.py e test_lyrics_pipeline.py. 63 testes Python aprovados e 1 ignorado após liberar acesso à pasta temporária. Simulações de DVD, remix, local, nomes semelhantes, duração e rejeição antes de gravar. Cache anterior preservado. | Tolerância inicial de 3 s em vez de 20 s. Local coincidente admite evento omitido. Metadados podem rejeitar versões válidas ou confundir gravações semelhantes. Sem consulta real ou audição. Medir em P05G. Reversão pela regra anterior de seleção e gravação, sem migração. P05D aguarda autorização. |
| 19/12/2026 | P05B | ✅ 59 testes Python aprovados e 1 ignorado. Consultas reais com títulos reconstruídos e durações de referência (231, 206, 200 e 187 s) encontraram candidatos para Duas Metades, Voa Beija Flor, Lá se foi o Boi com a Corda feat. DJ Kevin e 40 Graus de Amor. Foram 5 consultas, a segunda grafia com & resolveu DJ Kevin. | Falha de rede simulada. Sem verificar IDs, duração real ou sincronização dos vídeos do print. P05C aguarda autorização. |
| 19/12/2026 | P05A | ✅ P05 subdividida em sete etapas. recording.py e lyrics_pipeline.py ajustados. 56 testes Python aprovados, 1 ignorado. Consultas reais com títulos reconstruídos retornaram 9 resultados para Duas Metades, 14 para Voa Beija Flor, 0 com feat. DJ Kevin e 1 para 40 Graus de Amor. | Sem duração dos vídeos originais ou teste de reprodução. P05B aguarda autorização. |
| 19/12/2026 | P04 | ✅ Texto simples com identificação estrita, cache separado por formato na mesma estrutura e proteção contra palavras incompletas. 54 testes Python e 87 desktop aprovados, 1 ignorado, tipos aprovados. | Comparação local sem audição ou consulta real. Sobreposição em Evidências 3:21. P05 aguarda autorização. |
| 19/12/2026 | P03 | ✅ separate.py e lyrics_pipeline.py consultam antes da separação e, para vídeo novo, antes de baixar. Electron e fila distinguem três diagnósticos. 87 testes desktop e 51 Python passaram, 1 ignorado. Tipos aprovados. | Serviço simulado, sem teste online ou medição de tempo real. Texto sem tempos ainda fica pendente de P04. Sem migração. |
| 19/12/2026 | Planejamento | ✅ Aprovadas as referências clara e escura dos dois modelos de notificação. Incluídas P08A–P08C, total de 27 etapas. | Implementação pendente. P03 segue aguardando autorização. |
| 18/12/2026 | P02 | ✅ recording.py e lyrics_pipeline.py. Consulta pelo título limpo, comparação de versões, evento e local informados, chave antiga preservada. test_lyrics_pipeline.py cobre respostas simuladas, plateia, acentos, nomes locais e duração inválida. Suíte Python do Studio com 47 aprovações e 1 teste de link ignorado. | Sem consulta real ao LRCLIB. Metadados não comprovam identidade sonora. Sem migração. P03 aguarda autorização. |
| 18/12/2026 | Planejamento | ✅ Inclusão aprovada de P09A–P09C e avaliações identificadas ou anônimas. Critérios complementares em P10, P11, P16–P18 e P21. | 24 etapas de execução. P02 continua aguardando autorização. |
| 18/12/2026 | P01 | ✅ [Medições](p01-diagnostico.md). Duas separações em 40,43 s antes da ausência simulada. Alinhamento real reutilizado em 0,535 s. | Sem medir rede real. P02 aguarda autorização. |
| 18/12/2026 | P00 | ✅ Planejamento. Base local d68950f. RemoteBridge.tsx e RemoteSettings.tsx permitem troca opcional por aparelho. separate.py chama save_candidate após separar e lyrics_pipeline.py exige syncedLyrics. | P01 aguarda autorização. Nenhuma funcionalidade nova validada. |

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
