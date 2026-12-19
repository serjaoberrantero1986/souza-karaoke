# P01 — Onde a fila gasta tempo

18/12/2026 · Windows, CPU, base d68950f. Medições de tempo decorrido, sem
alterar o aplicativo. Não somar resultados de gravações diferentes.

## Preparação local

Executei separate.main com WAV estéreo de 4 s (440 Hz gerado por FFmpeg),
biblioteca temporária e os dois modelos UVR reais. Medi com perf_counter.
Substituí apenas a resposta HTTP em memória por lista vazia, TimeoutError
imediato ou candidato LRC válido de duas linhas. Desativei o alinhador nesse
ensaio para isolar a obtenção da letra. Mesma fonte e biblioteca nas quatro
execuções consecutivas. Tempos excluem inicialização do interpretador externo.

| Cenário | Chamadas ao serviço simulado | Separações | Total | Resultado |
|---|---:|---:|---:|---|
| Sem letra, projeto novo | 1 | 2 | 40,9968 s | lyrics-not-found |
| Falha de rede, faixas em disco | 1 | 0 | 35,4 ms | lyrics-error |
| Letra encontrada, faixas em disco | 1 | 0 | 36,2 ms | line |
| Letra e faixas em disco | 0 | 0 | 27,2 ms | line |

Na primeira passagem, procura na biblioteca e dados locais em 3,9 e 0,2 ms.
Processamento total de áudio em 40,909 s, dos quais 23,3106 s para isolar
instrumental e vozes e 17,1171 s para separar voz e coral. Publicação em
73,9 ms. Busca vazia em 1,4 ms. A diferença inclui conversão, validação,
manifesto e outras operações. Não é uma medição de download nem de latência
real do LRCLIB. O limite configurado no urlopen é de 12 s.
Uma ausência confiável antecipada teria evitado as duas separações (40,43 s
nesta execução). Inclui inicialização dos modelos. Não extrapolar por minuto.

## Contratos observados

- apps/desktop/src/services/preparationQueue.ts mantém uma tarefa ativa,
  escolhe a primeira em espera e permite nova tentativa. Um item pronto
  na sessão não volta à espera por simples repetição da chave.
- tools/studio/separate.py procura primeiro pelo ID do YouTube, se aplicável,
  depois pela identidade do áudio. project_reuse.py verifica fonte ou original
  portátil, seleção integral, modelos e arquivos. A publicação do áudio precede
  a busca da letra. Esse projeto pode ser reutilizado mesmo sem letra.
- lyrics_pipeline.py consulta por artista e título. Exige tempos LRC,
  similaridade mínima de 0,72 para título e 0,65 para artista, diferença
  máxima de 20 s e verifica variantes. Ausência de resultado aceito também
  pode indicar texto sem tempos ou metadados insuficientes. Exceções distintas
  podem virar lyrics-error. O cache depende do hash do áudio e nomes normalizados.
- apps/desktop/electron/studio-process.cjs registra três faixas com letra
  por palavra para karaokê. Linha sozinha não libera o player. Sílabas válidas
  têm preferência. O índice em prepared-library.cjs exige manifesto compatível,
  faixas, identidade recuperável e palavras não vazias vinculadas pelo hash.
- Leitura real da pasta musicas com listPreparedLibrary em três passagens
  retornou 10 músicas prontas em 138,9 / 66,6 / 74,5 ms, sem conversão ou rede.
  A leitura restrita inicial retornou zero por falta de acesso (EPERM).
  Isso mede indexação, não tempo até começar a tocar. Os demais diretórios
  não foram classificados como falhas.

## Alinhamento real e reaproveitamento

Usei a voz de avaliação de My Sacrifice (279,081 s) e cópia temporária
de linhas.json do ensaio de integração. Executei lyrics_align.py com Whisper
base e syllable_prepare.py com a configuração local, em processos separados,
duas vezes na mesma pasta. Ambos produziram 36 linhas. Primeira execução
em 23,640 s e 123,052 s, respectivamente. Segunda em 0,250 s e 0,285 s.
O cache silábico confere os hashes da voz e das linhas. Não houve consulta
externa de letra nesse ensaio. Não avaliei a precisão auditiva, o uso de
memória ou a fila visual. A busca e o alinhamento têm custos muito diferentes.

## Decisão recomendada

Manter a leitura da biblioteca antes de qualquer consulta. Antes da separação,
avaliar metadados, letra com tempos e texto simples. Evitar veto automático
por falha transitória ou versão incerta. Guardar o candidato provisoriamente
por gravação e confirmar o vínculo após obter duração e hash reais.
Não reutilizar tempos de outra versão. Preservar a retomada de áudio existente.
Medir novamente com a mesma entrada após P03. Sem P02 implementada nesta etapa.
