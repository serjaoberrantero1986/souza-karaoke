# P04 — Alinhamento sem tempos de entrada

19/12/2026. O motor aceita plainLyrics com artista e título normalizados iguais,
versão compatível e duração dentro da tolerância de 20 s. Em igualdade de
identificação, prioriza o LRC válido. Guarda original.txt e linhas.json sem
inventar tempos. Mantém a chave anterior e não migra projetos. A voz alimenta
os mesmos alinhadores de palavras e sílabas. Se as palavras não recompõem o
texto simples, a publicação exige sílabas válidas, inclusive no índice da biblioteca.

## Ensaio local

Extraí apenas o texto das linhas de referência e simulei candidatos de mesma
duração. Usei a voz e os modelos reais em diretórios temporários. O ensaio
mediu geração e comparação, sem busca online nem audição. A proteção contra
palavras incompletas foi verificada separadamente em testes automatizados.

| Gravação | Linhas / distintas | Palavras temporizadas | Unidades silábicas | Pausas acima de 3 s na saída silábica |
|---|---:|---:|---:|---:|
| My Sacrifice | 36 / 20 | 189 | 254 | 5 |
| Evidências | 59 / 42 | 362 | 490 | 2 |

As duas saídas silábicas preservaram a sequência textual completa. A mediana
da diferença absoluta de início de linha em relação aos tempos de origem foi
298 ms e 12.808 ms, respectivamente. Esses valores medem divergência entre
fontes, não erro contra uma marcação humana da gravação. Ambas as rotas usam
o texto para realinhar, sem impor os tempos originais ao áudio.

Nos trechos revisados de My Sacrifice, as entradas em 108.260 e 150.852 ms
coincidiram com o alinhamento revisado anterior. Em Evidências, seis linhas
da primeira passagem tinham divergências nas palavras. A saída silábica
preservou o conteúdo, mas há entradas sobrepostas em 201.692, 201.912 e
204.192 ms, também presentes na referência revisada. Não há confirmação
auditiva de que as vozes simultâneas da plateia estejam corretas.

Para reverter o recurso, restaurar apenas as mudanças P04 nos módulos de
seleção, alinhamento e leitura. Preservar os arquivos locais e não tratar
original.txt como LRC em versões anteriores.
