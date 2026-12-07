# Biblioteca de músicas preparadas — contrato proposto v1

Estado: **especificação inicial com leitor isolado parcial** em
`tools/studio/library_reader.py`. Ainda não está integrado ao aplicativo e não
altera automaticamente a biblioteca existente, os protótipos ou o instalador.
O leitor verifica estrutura, caminhos, existência, tamanho e hashes declarados;
decodificação, duração real e validação de conteúdo permanecem pendentes.

O Studio reconhece projetos antigos concluídos em `.studio-data/jobs` e permite
escolher uma pasta portátil. Quando um projeto é processado ou reutilizado, uma
cópia é gravada em `DoReMiFode Studio/projetos/` com hashes das faixas. Projetos
antigos não são copiados automaticamente: precisam ser selecionados novamente.
É possível apontar para a pasta preservada e localizar por arquivo ou ID do vídeo;
restauração em uma instalação limpa ainda precisa de teste real. Essa estrutura usa
manifestos antigos e não implementa os pacotes v1 descritos abaixo.

## Localização e restauração

O usuário escolherá uma pasta de biblioteca persistente fora da instalação do
aplicativo. Ela poderá ser preservada ou copiada para outro computador. Após
reinstalar o programa, o usuário apontará novamente para a pasta e o sistema
reconstruirá o índice a partir dos manifestos, sem exigir novo processamento.
O índice, se criado, será descartável e reconstruível; a biblioteca dos pacotes
será a fonte de verdade. O processo não deverá apagar nem modificar dados antigos.

```text
Biblioteca escolhida/
  musicas/
    <id-do-pacote>/
      manifesto.json
      audio/
        instrumental.wav
        voz-principal.wav
        backing-vocal.wav
      letras/
        original.json
        revisada.json
        relatorio-reanalise.json
      notas/
        referencia.json
```

Os nomes acima ilustram um pacote completo. Os caminhos reais são declarados no
manifesto; um pacote parcial não deve fingir que possui arquivos ausentes. Pastas
de processamento temporário ficam separadas dos pacotes concluídos. Não é necessário
armazenar uma cópia do arquivo original para cada música, mas sua disponibilidade
deve ser indicada quando houver referência externa ou cópia autorizada.

## Identidade e versionamento

- `schemaVersion` é o inteiro `1`. Versões futuras não reconhecidas não serão
  alteradas: o leitor informará que é preciso uma versão compatível do programa.
- `id` identifica o pacote, gerado de forma única e independente do título.
- `source` identifica a origem (`local` ou `youtube`) e pode registrar o ID do
  vídeo ou o hash SHA-256 do arquivo de entrada. A origem é metadado: por si só,
  não comprova disponibilidade, autorização ou igualdade entre versões da música.
- Duplicatas usam identidade da origem e hash quando disponíveis. Vídeos ou arquivos
  distintos com mesmo título não devem ser fundidos automaticamente.
- `createdAt` e `updatedAt` usam data/hora UTC em ISO 8601. `durationMs` refere-se
  à linha do tempo comum. Versões dos motores, modelos e hashes, quando conhecidos,
  permitem identificar quando uma nova análise pode ser necessária.

## Exemplo de manifesto

O exemplo é ilustrativo; não inclui conteúdo musical nem credenciais.

```json
{
  "schemaVersion": 1,
  "id": "9d62f510-4d3c-43e7-b7ec-7b4703ad9b61",
  "title": "Título da música",
  "artist": "Artista",
  "durationMs": 180000,
  "createdAt": "2026-12-07T12:00:00Z",
  "updatedAt": "2026-12-07T12:00:00Z",
  "source": { "type": "local", "sha256": "HASH_SHA256_QUANDO_CONHECIDO" },
  "status": "ready",
  "assets": {
    "instrumental": { "path": "audio/instrumental.wav", "status": "ready" },
    "leadVocal": { "path": "audio/voz-principal.wav", "status": "candidate" },
    "backingVocal": { "path": "audio/backing-vocal.wav", "status": "candidate" },
    "lyricsOriginal": { "path": "letras/original.json", "status": "ready" },
    "lyricsRevised": { "path": "letras/revisada.json", "status": "candidate" },
    "lyricsRepairReport": { "path": "letras/relatorio-reanalise.json", "status": "ready" },
    "pitchReference": { "path": "notas/referencia.json", "status": "candidate" }
  },
  "processing": { "engineVersion": "VERSAO", "models": [] }
}
```

`HASH_SHA256_QUANDO_CONHECIDO` e `VERSAO` representam valores a preencher, não
valores válidos de produção. Campos opcionais ausentes devem ser omitidos; não
guardar nomes de arquivos inexistentes como se estivessem disponíveis.

## Estados e validação

- Estado do pacote: `processing`, `ready`, `partial`, `failed` ou `cancelled`.
  Um pacote `ready` deve passar pela validação de todos os recursos que declara
  como prontos; isso não afirma qualidade auditiva ou precisão da separação.
- Cada recurso declarado tem `path` e `status`: `ready` para tecnicamente
  disponível, `candidate` para resultado pendente de revisão ou `unavailable`
  quando explicitamente ausente. Recursos `candidate` só podem ser usados com
  indicação apropriada; sua existência não é comprovação de qualidade.
- Caminhos devem ser relativos à pasta do pacote, sem caminhos absolutos, `..`,
  unidades ou acesso fora da biblioteca. Validar também links simbólicos/reparse
  points, existência, tamanho, tipo e integridade antes do uso.
- Registrar hashes e durações de recursos quando produzidos. Conferir compatibilidade
  temporal das faixas, formato e possibilidade de leitura antes de reproduzir.
- O texto e os tempos originais da letra permanecem separados das revisões. Registrar
  se a precisão é `line`, `word`, `syllable_estimated` ou `syllable_verified`; o
  preenchimento visual não transforma tempos de palavras em sílabas verificadas.
- O relatório de reanálise preserva cada decisão, motivo, tempos anteriores e novos.
  O campo LRC original não deve ser confundido com o JSON revisado.
- Uma falha ou cancelamento deixa estado `failed` ou `cancelled`, sem apresentar
  o pacote como pronto. Publicação deve ocorrer somente após escrita e validação
  completas; gravações temporárias e retomada precisam de projeto e testes próprios.

## Compatibilidade com o que já existe

O Studio atual usa `manifest.json`, `schemaVersion: 1`, nomes de faixas em
`stems` e, em outro modo, `instrumentStems`. O projeto compartilhado usa
`metadata.json`, `instrumental.mp3`, `vocal.wav`, `lyrics.json` e `pitch_map.json`.
Eles **não são automaticamente compatíveis** com este contrato, apesar de alguns
usarem o número 1. Um importador futuro deverá detectar o formato pela estrutura,
validar os arquivos e criar um pacote novo ou uma referência segura, sem sobrescrever
os originais. O compartilhado pode não ter voz principal e backing separados.

Um MP3, WAV ou FLAC isolado é **música bruta**: pode ser selecionado para novo
processamento, mas não prova que o karaokê completo foi preservado. Para evitar
reprocessamento após reinstalação, é necessário manter o pacote preparado completo
ou importar explicitamente um formato antigo reconhecido.

## Segurança e continuidade

Não armazenar PINs, chaves de API, cookies, senhas ou tokens no manifesto. Acesso
à pasta não equivale a autorização para reutilizar qualquer origem. Dados de áudio,
letras, modelos e resultados locais não devem ser enviados ao Git por padrão.
Antes de implementar, testar restauração, biblioteca ausente, gravações incompletas,
duplicatas, caminhos inválidos, falhas de integridade e preservação dos dados.
