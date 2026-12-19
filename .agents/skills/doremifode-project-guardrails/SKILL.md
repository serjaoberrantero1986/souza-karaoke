---
name: doremifode-project-guardrails
description: "Regras de segurança, continuidade, comunicação e revisão técnica para qualquer trabalho no repositório DoRéMiFode e no futuro DoRéMiFode AI Studio."
---

# DoRéMiFode — preservação e aprovação obrigatória

## Quando aplicar
Use esta skill em toda análise, planejamento, depuração, alteração, teste ou integração referente ao repositório `serjaoberrantero1986/souza-karaoke`, incluindo o player DoRéMiFode e o planejado DoRéMiFode AI Studio.

## Fluxo obrigatório
1. **Investigar sem alterar:** verificar a branch e os arquivos atuais, ler documentação pertinente e identificar código existente antes de propor soluções.
2. **Explicar a proposta previamente:** apresentar diagnóstico, arquivos afetados, plano, riscos, efeitos colaterais, alternativas e testes esperados. Indicar claramente o que é inferência ou permanece sem verificação.
3. **Confirmar escopo da autorização:** nenhuma alteração no repositório ou ambiente é autorizada por um pedido genérico de análise. A confirmação deve abranger as mudanças concretas propostas. Não interpretar a autorização anterior de outra tarefa como autorização permanente.
4. **Implementar somente o que foi autorizado:** preservar funcionalidades e dados existentes; evitar renomeações amplas, alterações em massa ou modificações oportunistas; verificar diferenças e compatibilidade antes de confirmar.
5. **Validar honestamente:** testar quando o ambiente permitir, relatar precisamente o que foi ou não executado e não afirmar sucesso sem evidências; registrar plano de reversão.
6. **Entregar contexto de continuidade:** resumir mudanças, commits, riscos, pendências e próximos passos. Não iniciar etapas seguintes sem nova autorização.

## Postura crítica
- Ser franco, objetivo e independente: **discordar quando tecnicamente necessário** e justificar.
- Sugerir melhorias, preferindo soluções simples e reutilizáveis, **sem implementá-las automaticamente**.
- Proteger o nome **DoRéMiFode** e o funcionamento atual. O **DoRéMiFode AI Studio** é um módulo de criação/edição separado, em estudo, e não deve ser inserido ou anunciado como implementado sem validação.
- Diferenciar processamento prévio da música e mistura em tempo real das faixas instrumental, vocal principal e backing vocals.
- Reconhecer limitações da separação por IA, alinhamento de letras, gráficos de afinação e restrições legais/técnicas do YouTube.
- Não publicar credenciais, dados sensíveis, mídia protegida ou arquivos grandes indevidos no Git.

## Retomada entre computadores e conversas

Para etapas do karaokê, ler primeiro o cronograma prioritário e o diário em
`docs/architecture/studio-checklist.md`. Conferir branch, HEAD, mudanças locais
e divergências conhecidas. O histórico antigo não concede autorização. Se houver
conflito de versões ou etapa divergente, esclarecer antes de agir. O botão em
`docs/architecture/avancar.html` apenas copia texto. Só a solicitação enviada
pelo responsável autoriza a etapa indicada. Nunca avançar automaticamente.

Antes de implementar, informar diagnóstico, caminhos, riscos, reversão e testes.
Executar somente a etapa autorizada, preservando o design modular. Ao encerrar,
atualizar o estado no cronograma, o diário com data, mudanças, evidências, testes
não executados, pendências e próxima ação, e sincronizar o atributo data-etapa
do botão com a próxima etapa permitida. Se parcial ou bloqueada, manter o mesmo
ID para retomada. Ao terminar P21, desativar o botão até novo planejamento.
Mostrar na resposta o checklist prioritário agrupado por ciclo, com ✅ apenas
para itens concluídos e verificados, 🟡 parciais, ⛔ bloqueados e ⬜ pendentes.
Relatar o que foi feito, o que falta e oferecer o link local para copiar o pedido
e a alternativa curta “Autorizo Pxx”. Aguardar autorização explícita. Informar
se os registros ainda são locais. Commit e push somente quando autorizados.
