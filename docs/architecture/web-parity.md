# DoRéMiFode — matriz inicial de equivalência Windows × Web

[Prioridade e diário](web-checklist.md) · [Histórico Windows](studio-checklist.md)

Referência congelada para comparação: Windows 0.4.1, main 445ddf8, P05D.2A. Esta é a matriz inicial de W00. **Todas as linhas aguardam validação.** W01 inventaria o comportamento real, W02 rastreia dependências e W03 detalha casos e critérios. Nenhum item abaixo declara suporte já implementado na web.

## Destinos das funções do AI Studio

A experiência final reúne todas as funções nos fluxos principais. Nenhuma seção, rota ou entrada de menu exclusiva do AI Studio será necessária. Assegurar acesso equivalente ao administrador, inclusive a recursos avançados. Manter os nomes técnicos e caminhos legados quando necessários à compatibilidade. Retirar o acesso antigo somente após validar cada substituição em etapa autorizada.

| Função a preservar | Destino proposto | Evidência de aceite esperada |
|---|---|---|
| Pesquisa local, online e de projetos prontos | Escolher música | Identificar gravação e versão e distinguir projeto incompleto |
| Preparação pela fila e antecipada fora da fila | Fila e opções da música | Preparar sem iniciar apresentação ou alterar a ordem indevidamente |
| Escolher áudio e modos karaokê ou instrumentos | Opções avançadas da música | Preservar seleção local e ambos os modos para material autorizado |
| Acompanhar, cancelar e tentar novamente | Fila, notificações e opções da música | Erro compreensível, liberação da fila e preservação dos dados válidos |
| Buscar, validar e sincronizar letras | Preparação automática e player | Conferir palavras, sílabas, pausas, transições e versão da gravação |
| Abrir, importar e reutilizar projeto processado | Arquivos locais e biblioteca | Abrir acervo Windows sem mover originais ou exigir nova conversão compatível |
| Selecionar pasta da biblioteca preparada | Configurações → Arquivos locais | Preservar caminhos distintos e tratar pasta desconectada sem migração silenciosa |
| Revisar e misturar faixas | Controles avançados do player | Volume geral e individual, solo, mudo, restaurar mixagem, posição, pausa e reinício |
| Bloquear acesso e diagnosticar falhas | Permissões e diagnóstico nas configurações | Proteger ações administrativas e ocultar dados sensíveis dos convidados |

Conferir no inventário os dois caminhos atuais. Em Windows, a fila envia dados de letra em segundo plano. A preparação manual da tela antiga não aciona necessariamente essa mesma busca. Preservar as diferenças intencionais e registrar mudanças propostas antes de implementá-las. Referências em apps/desktop: src/services/preparationQueue.ts, src/pages/studio/Studio.tsx, electron/studio-process.cjs e src/components/PreparedPlayer.tsx.

## Demais fluxos de aceite

| Área | Comparação mínima |
|---|---|
| Identidade e navegação | Mesmas configurações, telas, temas, atalhos, animações e fluxos na resolução de referência. Validar toque e telas menores separadamente |
| Acervo | Fila, playlists, histórico, estatísticas, importação, persistência, Google Drive e restauração sem perda |
| Reprodução | Arquivos autorizados, player oficial do YouTube, música ambiente, controles compatíveis e relógio sem avanço indevido de um segundo |
| Apresentação | Contagem, microfone, pontuação, votos, reações, câmera, galeria e tela externa |
| Sessão | QR, pedidos, operador, privilégios, reconexão, isolamento entre sessões e recuperação de acesso |
| Operação | Rede instável, offline, permissões negadas, cache, memória, falhas de serviço e regressão Windows |

## Evidências e decisão W49

- Para cada caso registrar ID, origem Windows, pré-condições, passos, resultado esperado e observado em ambas as plataformas, commits, dispositivo, navegador, data, evidência e pendências. Usar mídia autorizada e anonimizar registros.
- Separar equivalência funcional de coincidência visual. A redistribuição aprovada do Studio dispensa reproduzir a tela antiga. Uma simulação ou botão sem operação real não comprova equivalência.
- Registrar limitações do navegador, permissões, custos e regras dos provedores. Testar alternativas e exigir aceite explícito das diferenças inevitáveis. Não usar integrações não permitidas para atingir paridade.
- Realizar apresentação completa, validar recuperação e ausência de regressões críticas. Se faltar evidência ou houver função perdida, manter W49 aberta e informar o impedimento.
- Com aceite documentado, comunicar ao responsável que a web alcançou o estado acordado de P05D.2A, listar eventuais diferenças aceitas e aguardar autorização para P05D.3. Não avançar automaticamente.
