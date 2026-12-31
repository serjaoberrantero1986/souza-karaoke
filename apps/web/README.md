# DoRéMiFode Web

Primeira aplicação web funcional da W10. Usa `@karaoke/ui` para controles e identidade visual e `@karaoke/shared` para apresentar artista e título. O aplicativo Windows permanece em `apps/desktop`.

## Execução local

Na raiz do repositório, execute `pnpm install` e `pnpm dev:player-web`. Abra `http://127.0.0.1:5190/` no computador. Para compilar, use `pnpm build:player-web`; para conferir o build local, use `pnpm preview:player-web` e abra `http://127.0.0.1:5191/`.

O navegador pode selecionar arquivos de áudio locais, listá-los, reproduzi-los e removê-los da sessão. Os arquivos são representados por URLs temporárias do próprio navegador e não são enviados a um servidor nem salvos na biblioteca. Ao fechar ou recarregar a página, a lista é perdida. Formatos dependem do navegador e dos codecs disponíveis.

Esta base ainda não contém YouTube, biblioteca persistente, conversão, letras, fila, sessão remota, personalização completa nem os controles do player Windows. Essas funções permanecem nas etapas posteriores do [cronograma web](../../docs/architecture/web-checklist.md). A W11 cuidará de toque, resoluções e PWA.

## Prévia privada no celular

O servidor de desenvolvimento e a prévia compilada escutam apenas `127.0.0.1` e não podem ser abertos diretamente no celular. A revisão privada por celular deverá usar uma implantação de homologação com acesso restrito, HTTPS e reversão definidos na W41, após autenticação na W14. Não publicar o servidor Vite ou expor arquivos pessoais como atalho. Nenhuma implantação foi feita na W10.
