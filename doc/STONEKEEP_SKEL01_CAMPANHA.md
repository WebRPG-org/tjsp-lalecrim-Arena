# Stonekeep — dez SKEL01 de cenário

Imagem aprovada: `feature/m02-stonekeep-skel01-amostra`, `6ec03361059e49d76de9ebedacd00bd1cd46be6c`. Contrato aprovado posteriormente pelo responsável: protótipo `d1bf103869028447c23f69f318f179cfb5e16a58`. Esta distribuição parte de develop `33c879cb15ff7067d4a27d202137baa0ae936efb`, na feature `feature/m02-stonekeep-skel01`.

Somente o PNG e o contrato aprovados foram aproveitados: **nenhum servidor, controle, bloqueio de save ou adaptador RAM do protótipo foi incorporado**. A imagem ativa `img/characters/!Arena_Stonekeep_Skel01_V01.png` é byte a byte a candidata aprovada, SHA-256 `56b43ae4109246a45fb1867d4b9fb8d7b43bf21e6748d835208a12678c4e75bb`. Não houve nova geração, recorte, escala, espelhamento ou variante.

## Contrato ativo

PNG 96×96, crânio a leste, âncora local (48,96), limite inferior do alfa y94. Ponto lógico no tile oeste `(x,y)`, offset visual (+24,0). Origem do canvas no mundo `(48×x,48×(y−1))`; alfa `[8,55,88,94]` dentro dos dois tiles visuais `(x,y),(x+1,y)`, com 8 px de margem lateral e 2 px inferiores.

Cada registro cria **um único evento**: `collision="flat"`, prioridade 0 abaixo dos personagens, through=true, sem células sólidas, eventos auxiliares ou collider na segunda célula. Lista nativa somente com terminador 0, sem interação, mensagem, animação, loot ou recompensa. Trata-se de adereço, separado de SKEL03, do inimigo Esqueleto e dos DEADBODY coletáveis. A transitabilidade é adaptação aprovada, não observação da física original.

O cadastro/gerador M02 valida esse contrato; o consumidor de frame único aceita explicitamente apenas SKEL01 96×96/offset(+24,0)/flat/um evento. TABLE1 continua 96×96 / +24 e sólido 2×1; TABLE3 continua 144×96/offset0 e sólido 3×1. Nenhum contrato de mesa foi convertido em transitável.

## Conferência individual e IDs estáveis

Fontes e vizinhanças: [fontes.json](evidencias/stonekeep-skel01-campanha/fontes.json). Leitura somente leitura de `39699021.MIF`, SHA-256 `4eb604e21b1b73c3fa85c1a544588d6a847a9cff496c4efab9f1b313b8b7d45b`, com o leitor existente, conferida contra cache canônico e inventário. Todas são STKEEP1 flat44, MAP1 `0x802c`; FLOR registrado por ocorrência. Projeção `Map015=(3+3×(89−MIF.X),3+3×MIF.Y)`, X espelhado.

As duas células visuais de cada posição têm piso seco/região4 e flags de passagem compatíveis, sem evento anterior sobre elas. Foram examinados entorno de paredes, portas, móveis e fontes próximas. Nenhuma origem foi movida.

| MIF | Map015 oeste / leste visual | Evento | Conferência local | Estado técnico |
|---|---|---:|---|---|
| (12,6) | (234,21)/(235,21) | 939 | Tesouro838 em(234,18), bagagem857 em(231,18), fora do desenho/aproximação imediata | Implementado |
| (39,18) | (153,57)/(154,57) | 940 | Piso amplo/tapete, margens e apoio preservados | Implementado |
| (6,22) | (252,69)/(253,69) | 941 | Parede leste em x254, sem invasão; limite do cenário preservado | Implementado |
| (21,30) | (207,93)/(208,93) | 942 | Porta MIF(20,31) ao sudeste, fora do desenho e sem mudança de comandos | Implementado |
| (20,33) | (210,102)/(211,102) | 943 | Encontro743 próximo em(213,105), sem mover origem/rota do encontro | Implementado |
| (26,43) | (192,132)/(193,132) | 944 | Piso local disponível, sem evento sobre as duas células | Implementado |
| (15,49) | (225,150)/(226,150) | 945 | Piso local disponível, sem evento sobre as duas células | Implementado |
| (21,51) | (207,156)/(208,156) | 946 | Parede leste em x209; desenho e margens contidos no piso | Implementado |
| (70,85) | (60,258)/(61,258) | 947 | Piso local disponível, sem evento sobre as duas células | Implementado |
| (68,87) | (66,264)/(67,264) | 948 | Parede leste em x68; sem abertura ou mudança de passagem | Implementado |

Os IDs939–948 foram reservados na base vigente, depois de todos os eventos anteriores0–938; **não copiam a ordem do protótipo**. Dez objetos/dez eventos novos. Todas as dez posições comportaram o contrato; nenhuma foi deixada pendente por encaixe. Capturas por ocorrência em [resultado.json](evidencias/stonekeep-skel01-campanha/resultado.json), com sufixos `-jogador` e `-inimigo-tecnico`; [prancha 1:1](evidencias/stonekeep-skel01-campanha/prancha-1x.png).

## Verificações focais

`python tools/check-stonekeep-skel01-source.py --write` consulta somente os registros originais pertinentes e grava a evidência acima. Sem `--write`, somente imprime o resumo. Originais/cache são lidos, sem extrações de pixels ou duplicação de cache.

`node tools/test-stonekeep-skel01.cjs`, servidor próprio/porta livre e contexto Chrome descartável, executa o consumidor real da campanha, sem laboratório ou scripts injetados:

- Travessias nativas locais nas duas células visuais E/O e N/S, com retorno, respeitando os lados acessíveis e as paredes existentes. Passos acelerados para verificação, sem through no jogador ou atalhos por paredes.
- Enquadramento integral96×96, escala1, offset24/0, âncora0,5/1, prioridade inferior e ordenação sob o jogador em norte/sul e nas duas células. Fixture visual de inimigo com Game_Character separado, sem encontro/contato/recompensa, confere a mesma ordenação; não exige combate nem altera patrulhas da campanha.
- Ação sobre ambas as células não produz mensagens ou concessões; recursos, EXP, inventário, quests, recibos, switches e ouro preservados. Os eventos anteriores são integralmente iguais à base; portas, tesouros, chave, pergaminho e refúgios conservam comandos e aproximações, sem novo bloqueio.
- Vinte fixtures sintéticas de mapas serializados anteriores à funcionalidade, removendo somente os novos eventos: hidratação recria exatamente dez, sem duplicação nem reposicionamento em qualquer uma das vinte células visuais. `lastRepair=null` porque SKEL01 não é sólido. Não são saves históricos/pessoais.
- Dez casos de save/load normal no armazenamento do navegador descartável, antes/depois da hidratação; slots 18/19 controlados. Recarregamento de página em um caso para conferir leitura persistida; reentrada de mapa sem duplicação. Nenhum formato/namespace de save foi modificado.
- Cinquenta e cinco props anteriores, incluindo32 TABLE1/cinco TABLE3, mantêm frames/offsets; amostra focal dos props ativos de Fang Lair mantém comportamento nativo. A configuração Fang é integralmente igual à base.
- Reconstrução oficial `node tools/build-stonekeep-whole.cjs` reproduziu a base antes da alteração. Depois, duas reconstruções idênticas. Map015 mantém dimensões, seis camadas/regiões e todos os eventos anteriores; nenhum novo tile sólido/flag/colisão ou perda de conectividade. Diferença gerada restrita a dez eventos e seus registros de objetos. Demais dados de campanha são comparados à base.

Os resultados são consolidados em [resultado.json](evidencias/stonekeep-skel01-campanha/resultado.json), distinguindo fases efetivamente concluídas e a falha de expectativa do runner. A primeira execução passou pelas dez travessias/ordenações, vinte hidratações, dez pares de save/load e preservação de 55 props/oito props de Fang, mas parou na comparação final do estado inteiro após a visita a Fang. As arrays detalhadas ainda estavam em memória e não chegaram ao JSON; [primeira-execucao.json](evidencias/stonekeep-skel01-campanha/primeira-execucao.json) registra as fases concluídas pelos asserts/logs, essa limitação e os hashes das capturas, sem reconstruir observações perdidas.

A comparação com o estado anterior à visita era inadequada: a própria base registra 76 encontros de Fang e avança exitRevision das áreas ao sair. Foram reexecutadas **somente** a visita/retorno e preservação dos objetos, em dois contextos descartáveis: [base](evidencias/stonekeep-skel01-campanha/resultado-foco-base.json) servindo Map015, cadastro e consumidor originais por `git show`, e [integrado](evidencias/stonekeep-skel01-campanha/resultado-foco-integrado.json). O restante do runtime é igual à base. Os estados antes/depois das duas versões são comparados integralmente; nenhum campo é removido para obter aprovação. A correção é no teste, não na campanha, e não se declara a primeira execução integralmente aprovada.

Para reprodução focal, usar `SKEL01_FOCUS=fang-reentry`, primeiro `SKEL01_BASELINE=1`, depois `SKEL01_BASELINE=0`. Para uma futura execução completa, limpar essas duas variáveis; o runner utiliza a referência controlada da base na comparação pós-visita. As fases já aprovadas não foram repetidas nesta entrega porque a mudança afetou somente a expectativa após a transição. Nenhuma regra foi enfraquecida ou código do jogo alterado para acomodar o teste. As evidências automatizadas não representam avaliação manual integrada ou de balanceamento; não se executou campanha completa, não se acessaram saves pessoais ou emulador e não se reabriram diagnósticos bloqueados.

## Preservação e retenção

Cobertura residual passa de **55/194 para 65/194**, restando 129 adereços sem representação específica. Permanecem180 encontros/70 portas/22 tesouros/seis refúgios/sete tochas/oito barris/três bagagens/32 TABLE1/cinco TABLE3, chave opcional/cinco fechaduras/Forçar, pergaminho, MQ02, DEADBODY coletáveis e recompensas existentes. Nada novo foi atribuído ao adereço pela aparência.

Uma única worktree atende à implementação e a todas as verificações, sem cópia por caso, cache duplicado ou limpeza geral. Evidências selecionadas são versionadas; contextos e servidor de teste encerram em finally. A retirada da worktree integrada depende de publicação, estado limpo, inspeção de conteúdo único/ignorado, referências e consumidores; o manifesto local de retenção registra a decisão fora do checkout. Amostra/protótipo e WARDROBE permanecem preservados como referências, sem remoção automática.

WARDROBE continua sem distribuição: imagem e transparência aprovadas, contrato físico dos nichos pendente. Demais propostas visuais/seleção mundial separadas; Claude pausado. Pages permanece congelado em `mq02-test-42bd59e`, fonte `42bd59eeae94b13a634d9976557a75d0b357252f`. Sem geração de assets, Pages, tag, release ou fechamento de Stonekeep/M02. Testes manuais e M02-BAL continuam pendentes, sem aprovação presumida. Esta entrega não altera motor/arquitetura nem inicia outra tarefa.
