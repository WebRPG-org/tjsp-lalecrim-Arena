# Stonekeep — cinco TABLE3 na campanha

Base develop `459ab1674a27c5eed96c5fc18fa26956954955f4`, feature `feature/m02-stonekeep-table3-campanha`. O responsável aprovou a imagem de `8a808481998227d85b3487c8d21c13049c77cfe3` e o contrato do protótipo `99f23ab100551def1f2425f07f930190f6756f8f`, autorizando esta distribuição. A avaliação manual integrada continua adiada; não é presumida a partir dessas aprovações.

[Fontes e conectividade](evidencias/stonekeep-table3-campanha/fontes.json) · [resultado focal](evidencias/stonekeep-table3-campanha/resultado.json) · [aprovação e hash](arte/stonekeep-table3-integracao/aprovacao.json) · [comparação N/S](evidencias/stonekeep-table3-campanha/comparacao-norte-sul.png) · [cadastro/consumidor](plugins/Arena_M02DungeonObjects.md).

## Origem e construção

As cinco TABLE3/flat47 foram conferidas individualmente no inventário e em MAP1/FLOR do original `39699021.MIF`, somente para leitura, com o decoder existente. SHA256 `4eb604e21b1b73c3fa85c1a544588d6a847a9cff496c4efab9f1b313b8b7d45b`. A leitura é igual ao cache de camadas; registro 47 de STKEEP1.INF é TABLE3.IMG. Não houve extração de pixels, execução do original ou nova investigação geométrica. Projeção existente, base zero: `Map015=(3+3×(89−MIFx),3+3×MIFy)`, X espelhado.

O PNG aprovado foi obtido diretamente do commit da amostra e copiado byte a byte para `img/characters/!Arena_Stonekeep_Table3_V01.png`, SHA256 `0e585fab732f80e7c857c193c40bfa95532f6570e8b8ab13310cd6c5545e4974`. Não há redimensionamento, corte, rotação, geração ou variantes. Importados somente imagem e contrato; nenhum merge da branch de protótipo, servidor, controles, bloqueios de save, adaptador RAM ou laboratório técnico.

Cadastro oficial `doc/mapas/M02_OBJETOS_DUNGEONS.json`, aplicado por `tools/m02-dungeon-objects.cjs` no gerador `tools/build-stonekeep-whole.cjs`. A reconstrução anterior à mudança reproduziu os dados versionados (normalizadas apenas as terminações de linha). Após a colocação, duas reconstruções foram iguais. Map015 gerado, sem edição manual: todos os seis planos e eventos 0–923 preservados. Somente 15 eventos estáticos acrescentados, IDs 924–938. Demais dados de campanha, tilesets, colisões do piso, portas e flags permanecem iguais à base.

## Contrato ativo e IDs

- Frame único 144×96, leste–oeste, âncora nativa (0,5;1) / local (72,96), apoio visível y94, offset (0,0).
- Evento visual no ponto lógico central (x,y). `baseAnchor="logical-center"`, `baseCells=[[0,0],[-1,0],[1,0]]`; IDs reservados na ordem **centro, oeste, leste**. `origin` é o ponto lógico, não o canto do retângulo físico.
- O evento principal continua `baseEventIds[0]`, em `origin`; os apoios oeste/leste não têm imagem. Deslocamentos negativos são explícitos; não se move a origem nem se copia a ordem oeste/centro/leste do protótipo. Validação localizada em gerador/runtime.
- Canvas no mundo `(48×(x−1),48×(y−1))`, apoio nativo `(48×(x+0,5),48×(y+1))`. Base declarada 144×48 na fileira y, separada da extensão visual. Profundidade pelo apoio: personagem ao norte atrás, ao sul à frente.
- Três eventos sólidos, prioridade normal, through=false, sem movimento, animação, interação ou comando além do terminador. Não são recipientes, fontes ou mesas funcionais.
- TABLE1 mantém seus 32 registros, pixels e contrato 96×96, origem oeste, base 2×1/offset(+24,0). Folhas nativas e objetos de Fang Lair delegam aos métodos anteriores.

| MIF | Centro Map015 / evento visual | Base oeste / ID | Base leste / ID | Conferência local | Estado |
| --- | --- | --- | --- | --- | --- |
| (46,13) | (132,42) / **924** | (131,42) / 925 | (133,42) / 926 | Parede oeste preservada; contorno pelo extremo leste | Implementada |
| (72,21) | (54,66) / **927** | (53,66) / 928 | (55,66) / 929 | Parede leste; tesouros 822(51,63) e 824(54,69) fora da base | Implementada |
| (23,37) | (201,114) / **930** | (200,114) / 931 | (202,114) / 932 | Parede leste e água próxima inalteradas | Implementada |
| (32,50) | (174,153) / **933** | (173,153) / 934 | (175,153) / 935 | Parede leste; porta MIF(32,49), centro(174,150), aproximação Y152 livre | Implementada |
| (43,65) | (141,198) / **936** | (140,198) / 937 | (142,198) / 938 | Parede oeste; encontro 509(144,198) e aproximação(143,198) preservados | Implementada |

Todas: três células secas/região 4, flags compatíveis, nenhum evento anterior sobre a base, sete aproximações acessíveis bloqueadas e contorno em U de nove pontos com retorno. Sem conflito que exija posição pendente, modificação de imagem, redução da base ou mudança de geometria.

## Verificações reproduzíveis e limites

- `python tools/check-stonekeep-table3-source.py` consulta apenas; `--write` grava `fontes.json`. Reutiliza os leitores/caches canônicos em Arena/tmp/original-review e Arena/tmp/stonekeep-review, sem cópia por caso. A raiz canônica é resolvida por git-common-dir, sem depender da worktree; `ARENA_REFERENCE_ROOT` permite raiz explícita. Originais e caches somente lidos.
- Grafo suplementar com portas abertas e as mesmas exclusões documentadas de água incerta: 32.573→32.558 células; diferença exata das 15 bases, **nenhuma outra célula perdida**. Bloqueia todas as células dos objetos anteriores, incluindo TABLE1. Isso preserva os acessos anteriormente demonstrados a portas, tesouros, chave, pergaminho e refúgios; não é nova observação da física original ou percurso de campanha.
- `node tools/test-stonekeep-table3.cjs`: servidor loopback próprio em porta livre, Chrome/perfil descartável, **campanha normal, sem lab ativo**. Verifica planos/eventos anteriores, cadastro/Fang inalterados, PNG aprovado, três bases por mesa, aproximações/contorno/retorno, frame/âncora/offset/profundidade N/S, ausência de mensagem ou concessões e dez capturas nativas 816×624. Prancha 1:1 por `python tools/review-stonekeep-table-captures.py --table3`, sem resampling ou alteração dos pixels.
- 15 fixtures serializadas anteriores à funcionalidade, uma por célula, com somente os eventos novos ausentes: hidratação recria 15 e retoma o jogador em piso adjacente por passo legal, preservando inventário, recursos, quest, recibos e estados. Não são saves históricos reais.
- 15 pares de salvar/carregar **normais no navegador**, antes/depois da hidratação e reparo; slots18/19 somente no perfil descartável. Reload da página antes do carregamento, novo salvamento após a recuperação e reentrada sem duplicação. Nenhuma flag, namespace, migração ou formato novo de save.
- Verificação dos 50 adereços anteriores, incluindo 32 TABLE1, e objetos representativos de Fang Lair com os frames/offsets anteriores. Não repete a campanha ou a suíte inteira; patrulhas pausadas nas fixtures para a inspeção local. Não valida balanceamento, variedade de loot ou saves pessoais.

As contagens permanecem 180 encontros, 70 portas, 22 tesouros, seis refúgios, sete tochas, oito barris, três bagagens e 32 TABLE1; adicionadas somente cinco TABLE3/15 eventos. Chave opcional/cinco fechaduras/Forçar, MQ02, pergaminho, persistência, recompensas, proteção de lava e diagnósticos bloqueados preservados. Cobertura de adereços: **50→55 de 194**, restante **139**. A revisão residual mantém histórico e outras dependências, sem iniciar a próxima família.

## Armazenamento, publicação e preservação

Uma única worktree da entrega e um servidor para todos os casos. Saídas selecionadas em `doc/evidencias/stonekeep-table3-campanha`, versionadas; nenhum perfil persistente ou cópia completa por captura. Servidor/contextos de teste encerrados em finally. Referências e caches canônicos não são retirados. As branches/worktrees aprovadas da amostra e do protótipo continuam como referência, sem remoção automática.

Após integração/publicação, conferir status rastreado/não rastreado/ignorado, configuração, referências/reflogs/ORIG_HEAD, consumidores e conteúdo único antes de retirar somente a worktree limpa desta entrega. Registrar a retirada em manifesto externo sob Arena/tmp/stonekeep-table3-entrega, preservando branches e evidências. Os scripts usam raiz relativa ao repositório e não dependem do caminho da worktree retirada.

Pages permanece congelado em `mq02-test-42bd59e`, fonte `42bd59eeae94b13a634d9976557a75d0b357252f`; sem publicação, tag/release ou encerramento de Stonekeep/M02. Propostas visuais e seleção mundial separadas, Claude pausado, testes manuais/M02-BAL adiados sem aprovação presumida. Nenhuma outra tarefa iniciada.
