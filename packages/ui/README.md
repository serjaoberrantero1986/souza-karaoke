# UI compartilhada

`@karaoke/ui` contém `Button`, `IconButton` e `EmptyState`, sem acesso ao Electron ou ao estado do desktop. O pacote exporta `styles.css` com os tokens visuais atuais do DoRéMiFode e os estilos desses três componentes. O desktop importa o CSS antes dos seus estilos específicos e mantém o módulo `components/ui.tsx` como ponto de acesso para todas as telas existentes.

Outros componentes e fluxos continuam no desktop até haver um consumidor web e testes de equivalência. A cor de destaque continua a ser definida pela personalização da aplicação via variável `--accent`.
