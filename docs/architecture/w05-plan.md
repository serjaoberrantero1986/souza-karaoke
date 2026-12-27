# W05 · Rascunho de arquitetura e custos

27/12/2026 · Planejamento condicional aceito pelo responsável ·
[Evidências e limites W04](w04.md#pendências-antes-da-w05) ·
[Cronograma](web-checklist.md) · [Matriz](web-parity.md)

## Alcance desta decisão

Este documento organiza alternativas para a versão web do DoRéMiFode.
Não seleciona fornecedor, valor de contrato, implantação ou migração
de dados. A W04 permanece parcial. O planejamento pode prosseguir
com os limites aceitos, mas a implementação e o aceite de equivalência
exigem decisões próprias.

## Arquitetura recomendada para validar

1. Extrair gradualmente regras de fila, prontidão, letras, permissões
   e contratos para pacotes compartilhados. Preservar o Electron como
   cliente da mesma lógica, mantendo suas integrações nativas.
2. Criar adaptadores por ambiente. O desktop mantém acesso autorizado
   ao sistema de arquivos, processamento Python e controle da tela
   externa. O navegador usa APIs próprias e um serviço para recursos
   que não podem executar no cliente.
3. Isolar o motor de reprodução preparada atrás de contrato comum de
   estado, relógio, pausa, busca e mixagem. Os ensaios W04 sustentam
   testes de destaque de palavras no Edge e Electron, mas não validam
   atraso físico nem todas as fontes de áudio.
4. Manter o processamento de mídia local onde ele já funciona. Avaliar
   processamento remoto apenas para arquivos que o usuário tenha
   direito de enviar. Separar catálogo e reprodução oficial do
   YouTube de qualquer processamento de arquivos autorizados.
5. Planejar autenticação, isolamento de biblioteca, persistência e
   armazenamento privado antes de disponibilizar acervo pela web.
   Chaves, PINs e tokens locais do Windows não migram como dados web.

## Alternativas a medir

| Tema | Alternativa inicial | Outra alternativa | Critério de decisão |
| --- | --- | --- | --- |
| Processamento | Continuar no PC para quem usa Electron | Trabalhador remoto por tarefa autorizada | Tempo de fila, custo por minuto, privacidade e taxa de erro |
| Biblioteca | Arquivos locais no Windows | Armazenamento privado para uso web | Volume, tráfego, recuperação e permissões |
| Participação | Controle local existente | Sessão autenticada via serviço | Reconexão, papéis, revogação e latência |
| Áudio | Motor compartilhado com adaptadores | Motores separados por plataforma | Relógio, mixagem, memória e regressão |

## Modelo de custos sem fornecedor escolhido

Medir por mês, separando preço fixo e variável:

- Armazenamento em GB-mês = tamanho médio de uma música preparada ×
  músicas retidas × usuários ativos × cópias e versões.
- Tráfego em GB = bytes transmitidos por reprodução × reproduções,
  mais uploads, backups e restaurações.
- Processamento remoto = minutos efetivos por preparação × tarefas,
  somados a espera, falhas e tentativas repetidas.
- Serviço e banco = capacidade base, retenção de logs, backups,
  autenticação e picos de sessões simultâneas.
- Operação = monitoramento, recuperação, suporte e tempo de manutenção.

Sem tamanho médio representativo da biblioteca por usuário, volume de
reproduções, concorrência e cota de processamento, não há orçamento
defensável para o produto. Os cenários abaixo apenas dimensionam partes
do custo. Antes de escolher hospedagem, medir o uso real e definir limites
de gasto por usuário, inclusive um cenário sem processamento remoto.

Nas três amostras W04, as três faixas WAV preparadas ocupam,
respectivamente, 135,9, 233,5 e 138,4 MB decimais. Média 169,2 MB.
Os WAVs originais ocupam 45,3, 77,8 e 46,1 MB. Somente como escala
ilustrativa, 100 músicas com a média observada exigiriam cerca de
16,9 GB para as três faixas, antes de original, letra, miniaturas,
versões e backups. Se as três faixas forem transmitidas integralmente,
o tráfego de uma reprodução também pode ser dessa ordem. Esta
amostra pequena não descreve a biblioteca inteira. Avaliar formato
de entrega, cache e política de retenção antes de estimar custo web.

### Cenários de preço público em 27/12/2026

Valores em USD, sem impostos, câmbio, descontos contratuais ou previsão de
consumo. Para arquivos, usar como hipótese **uma cópia das três faixas WAV
por música**, média de 169,2 MB decimais das três amostras W04, armazenada
um mês inteiro. A [tabela oficial do Cloudflare R2](https://developers.cloudflare.com/r2/pricing/)
anuncia US$ 0,0185/GB-mês para novas assinaturas Standard a partir de
01/01/2027, 10 GB-mês gratuitos, até 1 milhão de operações de classe A e
10 milhões de classe B gratuitas por mês, e saída para a internet sem
cobrança. Assinaturas anteriores têm regra transitória. A cobrança
arredonda unidades de uso; os valores abaixo são aproximações com a
franquia de 10 GB aplicada uma vez à conta.

| Biblioteca hipotética | Três WAVs armazenados | R2 Standard por mês, só armazenamento | Tráfego de 1.000 reproduções completas do conjunto |
| --- | ---: | ---: | ---: |
| 100 músicas | 16,9 GB | ~US$ 0,13 | ~169 GB |
| 1.000 músicas | 169,2 GB | ~US$ 2,96 | ~169 GB |
| 10.000 músicas | 1.692 GB | ~US$ 31,12 | ~169 GB |

O tráfego é igual nas três linhas porque o exemplo fixa 1.000 reproduções.
Para 10.000 reproduções completas, seriam cerca de 1,69 TB. A saída do R2
Standard tem preço zero, mas leituras, hospedagem da aplicação, upload,
originais, versões, backups e cache não estão orçados. O tamanho real
transmitido depende da mixagem, codificação e distribuição dos arquivos.

Para um banco separado, a [tabela oficial do Neon](https://neon.com/pricing)
informa no plano Launch US$ 0,106 por CU-hora e US$ 0,35 por GB-mês de
Postgres. Um cenário **hipotético** de 0,25 CU ativas por 8 horas diárias,
30 dias e 1 GB de dados custaria aproximadamente US$ 6,71/mês em computação
e armazenamento do banco. Com 0,25 CU ativas continuamente, seriam cerca
de US$ 19,43/mês. O plano Free anuncia 100 CU-horas, 1 GB de banco e 5 GB
de saída por projeto; sua adequação depende dos limites operacionais. As
contas não incluem autenticação, funções, logs, rede ou outros serviços.

O processamento remoto permanece **sem valor monetário estimado**. A
[documentação de cobrança do Runpod Serverless](https://docs.runpod.io/serverless/pricing)
inclui o tempo de inicialização e ocioso do trabalhador na cobrança. O
tempo medido no PC com as três amostras não determina o tempo ou o preço
de uma GPU remota. Antes de cotar essa parcela, medir por arquivo autorizado
o tempo faturável, GPU escolhida, concorrência, taxa de falha, reprocessamento
e armazenamento temporário. Manter o processamento no Windows como cenário
de custo remoto zero, preservando seu custo local de equipamento e energia.

### Prova isolada na VPS Oracle · 27/12/2026

O responsável escolheu a VPS Oracle como cenário principal a investigar e
autorizou uma prova isolada com limite de 1 CPU e 4 GiB, sem alterar os
serviços existentes. A máquina observada usa Ubuntu 22.04 ARM64, 4 OCPUs,
24 GB de RAM e cerca de 176 GB livres. Já hospeda aplicações e serviços
em Docker Swarm. O plano exibido é Pay As You Go; a análise de custos
apresentou R$ 0,00 entre junho e dezembro de 2026. Em novembro, a Oracle
registrou 2.880 OCPU-horas e 17.280 GB-horas para A1, também com custo
R$ 0,00. Esse histórico não garante gratuidade futura da configuração:
a [cota Always Free publicada](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)
é de 1.500 OCPU-horas e 9.000 GB-horas por mês. Confirmar com a Oracle
antes de depender de 4 OCPUs e 24 GB sem cobrança. Não reduzir a instância
enquanto os serviços existentes não tiverem avaliação de capacidade e backup.

O laboratório usou um contêiner local ARM64 com PyTorch 2.10.0+cpu,
audio-separator 0.47.1, ONNX Runtime 1.23.2 e FFmpeg 5.1.9. `diffq` foi
compilado em ARM64; os dois modelos ONNX do projeto foram baixados para
um volume Docker separado, conferidos por SHA-256 com os arquivos do PC
e carregados em cerca de 2 segundos cada. Em sinal técnico estéreo de
12 segundos, o primeiro modelo produziu duas faixas em 2min02s e o
segundo em 1min28s, cada um com 1 CPU e 4 GiB. O segundo contêiner
registrou pico de 2,14 GB; o pico do primeiro não foi coletado. O total
isolado dos dois tempos é 3min30s para 12 segundos de sinal, mas não é
medição de um trabalho encadeado nem previsão para uma música completa.
Até esse ponto não houve escuta de qualidade, carga simultânea, alinhamento
de letra, processamento do projeto completo ou acesso a mídia pessoal na VPS.

Uma execução posterior encadeou os dois modelos no mesmo contêiner: a faixa
`Vocals` da primeira separação serviu como entrada da segunda. O sinal
técnico de 12 segundos gerou as quatro saídas esperadas em 195 segundos
totais, com pico de 2.587.607.040 bytes (2,59 GB decimais). A execução
terminou e seus logs foram preservados em `doremifode-w05-chain` após
uma queda da conexão SSH. O contêiner permanece parado; a imagem e o
volume de modelos continuam disponíveis para a próxima prova. O resultado
comprova o encadeamento técnico nesse ambiente, sem avaliar qualidade
vocal, letra ou tempo de uma gravação musical.

Em seguida, o responsável autorizou transferir somente um recorte musical
de 30 segundos de um projeto local concluído. O original permaneceu no PC;
o WAV temporário de 7.938.102 bytes foi conferido por SHA-256 após chegar
à VPS pelo SFTP. A entrada foi montada somente para leitura no contêiner
`doremifode-w05-music`, sem acesso à rede e com 1 CPU, 4 GiB e limite de
128 processos. A primeira separação levou 3min32s e produziu instrumental
e vozes; a segunda recebeu a faixa vocal e levou 2min05s, produzindo as
faixas candidatas de voz principal e coral. O trabalho encadeado terminou
em 350 segundos (5min50s) e registrou pico de 2.638.540.800 bytes
(2,64 GB decimais). As quatro saídas têm 30 segundos segundo os logs.
É uma medição de uma única amostra curta, sem escuta de qualidade, letras,
concorrência, tempo de música completa nem comparação com Windows. Os
arquivos e logs continuam no contêiner parado para revisão; o recorte de
entrada está na pasta temporária da VPS, a remover após a prova.

Recomendação provisória: hospedar aplicação e banco na VPS como hipótese;
tratar a preparação de áudio como tarefa assíncrona com fila, limites de
recursos e progresso visível. Revisar auditivamente as faixas da amostra,
medir um trabalho completo e a ocupação com os serviços existentes antes
de decidir se a CPU da VPS serve para conversões sob demanda ou se o
Windows continua sendo o processador principal.
O navegador receberia faixas já preparadas e faria a reprodução e
mixagem. A imagem e o volume `doremifode-w05-*` permanecem locais na
VPS para a próxima prova; são recursos isolados que podem ser removidos
após o laboratório. Nenhum serviço web do DoRéMiFode foi implantado.

## Provas necessárias antes da implementação

- Regressão do Windows e equivalência funcional por fluxo da matriz.
- Protótipo web para uma biblioteca de teste autorizada, com fila,
  player, notificações e controle, sem migração do acervo real.
- Medição de uso de armazenamento, tráfego e processamento com dados
  consentidos, para preencher o modelo de custos.
- Revalidar apresentação em segundo monitor quando disponível e
  latência física precisa com equipamento adequado antes de declarar
  equivalência final.

**Estado:** rascunho local da W05. Nenhuma escolha de fornecedor,
implantação, migração ou implementação foi aprovada.
