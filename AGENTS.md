# Instruções para agentes — DoRéMiFode

Este repositório contém o aplicativo principal de karaokê **DoRéMiFode**. A prioridade é a versão web com núcleo compartilhado e preservação do Windows. Todas as funções do antigo AI Studio devem integrar o fluxo principal, sem seção dedicada. Preservar o processamento interno, o acervo e as ferramentas avançadas.

## Retomada em qualquer dispositivo

Ler primeiro o [cronograma web e diário](docs/architecture/web-checklist.md) e a [matriz de equivalência](docs/architecture/web-parity.md). Consultar a versão atual da branch de trabalho no GitHub e conferir divergências locais. O [cronograma P](docs/architecture/studio-checklist.md) está pausado na P05D.3 após P05D.2A. Somente após o aceite W49, comunicar o marco e aguardar autorização para retomar P. Android, iOS e TVs ficam para avaliação futura.

O diário define a etapa atual. Ler o contexto no repositório antes de pedir informações ao responsável. Registrar ajustes aprovados, evidências e pendências a cada entrega. Distinguir trabalho local de alterações publicadas. Commit e push exigem autorização para a entrega correspondente.

## Regras obrigatórias de trabalho
1. **Nunca alterar** arquivos, código, dependências, banco, configuração, nome, branch, testes, release ou ambiente sem autorização explícita do responsável para o conjunto concreto de mudanças. Pedidos de análise, auditoria, diagnóstico ou planejamento não autorizam implementação.
2. **Antes de qualquer alteração**, ler o estado atual dos arquivos pertinentes e informar o que será feito, por quê, os caminhos afetados, os riscos e como será verificado. Se a autorização não cobrir essa proposta, solicitar confirmação específica.
3. Preservar comportamento, funcionalidades, configurações, dados, compatibilidade, fluxos de usuário, identidade visual e nome **DoRéMiFode**. O nome comercial do produto não deve ser substituído por "Meu Karaokê" em novos trabalhos. Investigar referências históricas antes de renomear qualquer elemento.
4. Ser franco e tecnicamente crítico: discordar de propostas quando houver razões concretas; apresentar evidências, limitações, custos, riscos, alternativas e recomendações. Não concordar automaticamente com o solicitante.
5. Propor melhorias proativamente, mas **não executá-las** por iniciativa própria. Separar fatos comprovados, hipóteses, trabalho futuro e itens não testados. Nunca declarar testes aprovados sem executá-los.
6. Priorizar reutilização da arquitetura e componentes existentes; evitar alterações destrutivas, regressões e migrações não solicitadas. Documentar impacto em Windows/Electron, celular, YouTube, mídia local, fila, playlists, microfones, pontuação e segundo monitor quando pertinente.
7. Não presumir autorização para baixar, extrair, separar ou modificar conteúdo protegido de plataformas. Respeitar licenças, direitos sobre mídia e políticas dos provedores.
8. Antes de registrar mudanças, conferir a branch/HEAD atual e quaisquer diferenças concorrentes. Preferir revisão e validação antes de um único commit/push para cada implementação autorizada; nunca sobrescrever alterações de outros ambientes.
9. Documentar decisões aprovadas para continuidade entre VS Code/Codex, ChatGPT e Work. Esta documentação não substitui a confirmação para mudanças futuras.
10. Ao concluir uma análise ou etapa, apresentar o próximo passo recomendado, seu objetivo e suas limitações. Quando exigir uma nova alteração ou ampliação de escopo ainda não autorizada, solicitar autorização de forma objetiva.

Consulte também `.agents/skills/doremifode-project-guardrails/SKILL.md`.
