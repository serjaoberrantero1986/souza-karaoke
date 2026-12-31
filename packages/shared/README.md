# Regras compartilhadas

O pacote privado `@karaoke/shared` contém regras puras reutilizáveis pelo Windows e pela futura aplicação web:

- `displayTrack` formata artista e título para exibição sem alterar os dados originais da música.
- `lyricLineIndex`, `lyricWordProgress` e `lyricActiveLines` calculam a posição da letra, o preenchimento da palavra e as linhas simultâneas. Seus tipos estruturais preservam os campos extras das linhas do projeto.

As regras não dependem de Electron, React, navegador ou armazenamento.
