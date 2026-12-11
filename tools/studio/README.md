# Studio: validação de separação

Entrada: arquivo local MP3, WAV ou FLAC. Esta etapa prepara faixas para revisão
antes do editor de letras, sincronização silábica, extração de notas e avaliação
vocal por referência. O Studio possui uma área integrada ao aplicativo desktop,
acessível em **Configurações → AI Studio** mediante o PIN do operador.

Na tela **Nova música**, escolha um arquivo da biblioteca local configurada ou
selecione um arquivo no computador. Selecione **Karaokê** para gerar instrumental
e candidatos a voz principal e coral, ou **Instrumentos** para gerar voz, bateria,
baixo e outros instrumentos. Ao concluir, o aplicativo tenta abrir as faixas no
mixer. O processamento ocorre localmente e o arquivo original é preservado.

O mixer integrado oferece reprodução sincronizada, pausa, reinício, posição,
volume geral e por faixa, silenciar e solo. A opção **Abrir projeto processado**
permite abrir manualmente um projeto de instrumentos já concluído. A interface
independente descrita abaixo é uma ferramenta adicional de comparação, com
recursos próprios; não confundir as funcionalidades das duas telas.

O botão de cancelar solicita o encerramento do processo Python. O encerramento de
processos filhos e o tratamento de arquivos parciais ainda precisam ser validados
no Windows. O processamento completo pela interface integrada também aguarda
validação de ponta a ponta com áudio real.

Para continuar em outro computador pelo Codex Cloud, consulte [CLOUD.md](CLOUD.md).

## Reanálise de palavras atrasadas

### Sincronização silábica automática

Quando existe `.studio-data/syllable-runtime.json`, a preparação tenta produzir
`silabas.json` ao lado de `palavras.json`, sem substituir a letra original ou o
alinhamento por palavra. O player usa a versão silábica somente quando a voz e
a letra de origem conferem; em falha ou ausência do mecanismo, usa a versão por
palavra. Alguns tempos são estimados a partir de palavras; o resultado não é uma
medição vocal validada nem garante letras corretas em todas as gravações.

Neste computador, o mecanismo foi instalado em `.studio-venv-syllables` e seus
recursos em `.studio-data/syllable-runtime`. Ambos ficam fora do Git. A rotina
de empacotamento completo para Windows copia os recursos necessários para uma
pasta portátil, sem incluir a biblioteca pessoal ou tokens. O modelo usado é
Echora Kara 300M (pesos CC BY-NC 4.0; código AGPL-3.0); sua licença e as dos
demais componentes precisam ser analisadas antes de qualquer distribuição.

Na preparação automática da fila, o Studio busca no LRCLIB uma letra com artista,
título e duração compatíveis e a guarda como candidata em um diretório separado.
Quando o alinhador isolado está disponível, usa a faixa de vozes para gerar tempos
por palavra. A letra obtida e a versão alinhada são preservadas separadamente.
Ausência de letra ou falha do alinhador não invalida o áudio: a fila informa que a
letra ainda depende de preparação. O resultado é candidato, não sincronização
silábica verificada; a exibição no player ainda não está integrada.

Para preparar o alinhador no Windows com Python 3.12, na raiz do projeto:

```powershell
py -3.12 -m venv .studio-venv-lyrics
.\.studio-venv-lyrics\Scripts\python.exe -m pip install "torch==2.11.0+cpu" "torchaudio==2.11.0+cpu" --index-url https://download.pytorch.org/whl/cpu
.\.studio-venv-lyrics\Scripts\python.exe -m pip install -r tools/studio/requirements-lyrics.txt
```

O modelo Whisper `base` é guardado em `.studio-data/models/whisper`. Ele pode ser
baixado no primeiro uso. Esse ambiente é separado de `.studio-venv312` para evitar
alterar as dependências da separação. Uma instalação limpa ainda não foi validada.

O componente isolado `lyrics_repair.py` examina lacunas longas antes da última
palavra de cada frase e tenta reavaliar apenas os casos suspeitos. Ele mantém os
arquivos de entrada, grava a letra revisada e um relatório em arquivos novos, e
preserva a marcação original quando detecta uma possível pausa legítima ou uma
resposta inconsistente. A detecção por energia é uma heurística: não garante
que toda pausa ou voz de fundo seja interpretada corretamente. Revise o resultado
por escuta. O componente ainda não está ligado à interface do Studio.

Requer `stable-ts`, `librosa`, `soundfile`, NumPy, PyTorch e torchaudio compatíveis,
além do modelo Whisper `base`. Essas dependências adicionais não foram incluídas
automaticamente no ambiente do Studio. Com um ambiente preparado:

```powershell
python tools/studio/lyrics_repair.py "CAMINHO\lyrics.json" "CAMINHO\voz-principal.wav" --language en --output "CAMINHO\lyrics-revisado.json" --report "CAMINHO\relatorio.json"
```

Informe `pt` para letras em português ou `en` para inglês. As duas saídas devem
ser arquivos novos; o alinhamento original e o áudio nunca são sobrescritos.
O campo `raw_lrc`, quando presente, continua com o texto e tempos originais;
somente a estrutura `lines` contém a revisão, conforme indicado no relatório.

Na primeira validação local com “My Sacrifice”, o componente identificou três
lacunas, corrigiu duas e preservou uma por detectar áudio no tempo antigo, embora
essa marcação tivesse sido identificada como incorreta na escuta. A revisão passou
a verificar colisões com o início da frase seguinte: na nova execução, os três
casos foram corrigidos com os mesmos tempos da prévia aprovada. A energia vocal e
a colisão são indícios, não garantias. Em “Farra Pinga e Foguete”, nenhuma frase
atingiu o limite de suspeita nas duas execuções. Esses dois casos não
demonstram precisão geral nem provam que todas as pausas legítimas serão preservadas.

## Preparar e executar no Windows

O fluxo de desenvolvimento procura por padrão `.studio-venv312\Scripts\python.exe`
na raiz do checkout. Para desenvolvimento local, na raiz do repositório:

```powershell
py -3.12 -m venv .studio-venv312
.\.studio-venv312\Scripts\python.exe -m pip install -r tools/studio/requirements.txt
.\.studio-venv312\Scripts\python.exe tools/studio/prepare_metadata.py
pnpm dev
```

Para gerar o pacote completo Windows x64 nesta máquina, `pnpm package:win` monta
três interpretadores Python isolados, os modelos locais, FFmpeg, Deno e o código
de preparação em uma área temporária ignorada pelo Git. Requer os três ambientes
`.studio-venv312`, `.studio-venv-lyrics` e `.studio-venv-syllables` já preparados,
os modelos em `.studio-data/models` e `.studio-data/syllable-runtime`, além dos
pacotes Python incorporável, Deno verificado e `yt-dlp-ejs` em
`.studio-data/release-inputs`. A montagem inclui somente o identificador público
do cliente Google, sem chave secreta, tokens, músicas ou biblioteca pessoal.
Cada geração usa uma pasta própria em `apps/desktop/release`, sem substituir
versões anteriores. Para transportar o aplicativo, copie toda a pasta
`win-unpacked`, mantendo seus arquivos juntos. O instalador monolítico não foi
concluído e não deve ser usado. Serviços online ainda exigem acesso, credenciais
e autorização; a execução e a restauração precisam ser testadas em um Windows limpo.

Configure o PIN em **Configurações → Operador remoto**, abra **AI Studio** e
escolha a música. Para diagnóstico pelo terminal, o processamento também pode ser
iniciado com:

```powershell
.\.studio-venv312\Scripts\python.exe tools/studio/separate.py "musicas\ARQUIVO.mp3"
```

O processo Electron também aceita `KARAOKE_STUDIO_PYTHON` com o caminho completo
de outro executável Python preparado com as dependências. Esta opção não elimina
a necessidade de disponibilizar os scripts e modelos no local esperado.

Os modelos são baixados no primeiro processamento. O arquivo original não é alterado.
`requirements-windows.lock.txt` registra as versões instaladas na validação em Windows/Python 3.12.
O preparo de metadados usa a API oficial do GitHub; evita depender do domínio raw,
que apresentou falha de conexão neste computador. O FFmpeg fica na pasta local do Studio.
Para validar somente um trecho, acrescente `--start 45 --duration 30` ao comando.
Cada execução cria uma pasta exclusiva em `.studio-data/jobs`, com manifesto,
faixas WAV e `comparar.html`. Modelos, músicas e resultados ficam fora do Git.
No terminal, Ctrl+C solicita o cancelamento; arquivos parciais podem permanecer na
pasta da execução. O tratamento de cancelamento pela interface deve ser validado.

## Critério da etapa

O primeiro modelo separa vozes e instrumental. O segundo recebe somente as vozes
e tenta separar solista de coral. Os nomes destas duas últimas faixas são hipóteses
a conferir por escuta; não constituem garantia de isolamento.
Os modelos podem ser substituídos pelos argumentos `--vocal-model` e `--choir-model`.
A qualidade desta combinação ainda precisa ser aprovada com músicas reais.

Comparar voz residual, perda de instrumentos, integridade do coral, reverberação,
artefatos e alinhamento. A checagem automática de duração não mede qualidade musical
nem garante alinhamento de fase. Não somar as faixas sem revisar ganhos e clipping.
As saídas do separador podem sofrer normalização independente.

Próximas etapas: editor de faixas; letra revisável e tempos silábicos; notas de
referência editáveis; pacote interativo para o Karaokê; calibração do microfone e
pontuação comparada à melodia. Não confundir atividade do microfone com afinação.

## Verificação

```powershell
python -m unittest discover -s tools/studio -p "test_*.py"
```

Esses testes verificam contratos de saída e duração, não fazem inferência de IA.

Referência: https://github.com/nomadkaraoke/python-audio-separator
Revisar licenças dos pesos separadamente antes de distribuição.

## Quatro instrumentos e mixer

```powershell
.\.studio-venv312\Scripts\python.exe tools/studio/separate.py "musicas\Bruno e Barreto - Farra Pinga e Foguete.mp3" --start 45 --duration 30 --instruments --references musicas
```

O modo de instrumentos usa HTDemucs, com pesos oficiais e verificação do checksum
publicado no nome do arquivo. Produz voz, bateria, baixo e outros instrumentos.
Não separa coral nesta passagem; a separação vocal anterior continua disponível.
As quatro faixas são salvas em WAV float com ganhos relativos preservados. A CPU
é usada nesta etapa. A qualidade exige revisão auditiva.

O comando informa a pasta do projeto. Para abrir a ferramenta independente de
comparação, substitua `IDENTIFICADOR` pelo projeto disponível neste computador:

```powershell
.\.studio-venv312\Scripts\python.exe tools/studio/serve_mixer.py .studio-data/jobs/IDENTIFICADOR
```

Abra `http://127.0.0.1:17845/mixer.html`. O servidor atende apenas neste computador
e serve somente a pasta do projeto escolhido; Ctrl+C encerra. Esta tela de
comparação é independente do mixer integrado ao Electron.

O mixer tem reprodução/pausa, reiniciar, busca, volume geral e individual, silenciar,
ouvir só e restaurar controles. As faixas compartilham um AudioContext e o mesmo
instante de início. Trocar entre Studio, Moises e original pausa e volta ao início.
Na ferramenta independente há atenuação comum para limitar clipping, preservando
o equilíbrio entre faixas. Não há registro de validação equivalente do mixer
integrado; revise os níveis e o áudio antes de usar o resultado.
Não exporta mixagens nem persiste ajustes de volume nesta etapa.

Para reconstruir só a tela de um projeto existente:

```powershell
.\.studio-venv312\Scripts\python.exe tools/studio/build_mixer.py .studio-data/jobs/IDENTIFICADOR --references musicas
```

Testes adicionais (o teste de navegador requer o servidor ativo):

```powershell
.\.studio-venv312\Scripts\python.exe -m unittest discover -s tools/studio -p "test_*.py"
node --test --test-isolation=none tools/studio/test-mixer.mjs
node tools/studio/check-mixer.cjs
```

Modelo: https://github.com/facebookresearch/demucs
# Busca e preparação de áudio online

O Studio permite buscar gravações pelo nome e selecioná-las para processamento.
O mecanismo é adaptado do projeto compartilhado e usa `yt-dlp`; instale as
dependências com `.\.studio-venv312\Scripts\python.exe -m pip install -r tools\studio\requirements.txt`.
O áudio convertido é guardado em `.studio-data/youtube-sources` e reaproveitado
em buscas futuras. Essa pasta ainda não é a biblioteca portátil e não garante
preservação após desinstalação. O processamento das faixas é executado novamente.
A busca prioriza resultados prováveis de estúdio, mas não garante a versão correta.
Verifique as permissões aplicáveis à fonte antes de baixar ou modificar mídias.

## Pasta da biblioteca do Studio

No Studio, use **Escolher pasta da biblioteca** e selecione uma pasta que deseja
preservar. Ao processar ou selecionar novamente uma música já preparada, o Studio
cria uma cópia em `DoReMiFode Studio/projetos` dentro dessa pasta. Projetos antigos
não são copiados todos automaticamente. A cópia é conferida e não substitui uma
pasta existente. Para reutilizar depois de reinstalar, escolha novamente a mesma
pasta e selecione a música; a restauração em uma instalação limpa ainda precisa
ser testada. Mantenha a pasta inteira: um MP3 sozinho não contém as faixas separadas.

