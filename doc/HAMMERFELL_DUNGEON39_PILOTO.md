# Hammerfell · dungeon 39 — piloto opcional

20/12/2026. Branch `feature/opcional-hammerfell-dungeon-39`, origem `60005bb50e265cf75553690e599da500e2b4b25c` (origin/develop). Conteúdo **opcional e isolado**: não é requisito do M02, não está na campanha, no mapa mundial ou na versão pública. Avaliação visual, de navegação e de balanceamento **pendente do responsável**.

## Seleção

| Candidata | Planta no original | Decisão |
| --- | --- | --- |
| Dungeon do mapa mundial, posição 39 | Procedural e determinística: dois blocos 32×32 de RANDOM1.MIF escolhidos por uma semente derivada das coordenadas. Um nível, sem fechadura, gatilho, volume elevado, diagonal ou poço seco | **Escolhida**: menor complexidade e maior reaproveitamento |
| Criptas WCRYPT1–8.MIF | Plantas fixas, mas o lugar na natureza é procedural; 2–9 fechaduras, gatilhos de texto, caixões, estátuas e cerca de cem volumes elevados | Não: mais lacunas de arte e de evidência de altura |
| Torres TOWER1–8.MIF | Plantas fixas de 3–4 níveis, com lugar procedural | Não: vários níveis e material de castelo. Dimensões e materiais conferidos; objetos não inventariados |

Hammerfell tem 14 dungeons sem quest principal no mapa mundial (posições 34–47 de CITYDATA). Todas são procedurais. Semente, blocos e níveis de cada uma estão em [HAMMERFELL_DUNGEON39_SOURCE.json](mapas/HAMMERFELL_DUNGEON39_SOURCE.json), campo `hammerfellWorldDungeons`.

**Nome:** o original deixa o nome vazio em CITYDATA; só uma missão sorteada lhe dá um. "Dungeon 39" é rótulo técnico, não nome original.
**Local:** coordenadas (275,80) do mapa da província, entre Nimbel Moor (291,73) e Elinhir (304,81).
**Composição:** semente `0xF5FFDD7F`; `brush8b` no oeste original e `brush7b` no leste original; escada de subida em MIF (42,10). A posição 44 (275,139) resulta nos mesmos dois blocos: a planta não é exclusiva deste lugar.

## Fontes e grau de certeza

- **Dados originais lidos:** CITYDATA.65, RANDOM1.MIF, RD1.INF, ACD.EXE. Hashes no snapshot. A instalação possui **duas versões de RANDOM1.MIF**: a avulsa difere da contida em GLOBAL.BSA nos dois blocos usados. Foi usada a avulsa, que tem precedência.
- **Interpretação técnica:** escolha dos blocos, perímetro sólido, posição da escada e sorteio de encontros seguem o código do OpenTESArena (MIT). **Não houve observação da dungeon no jogo em DOS.**
- **Conferência da semente:** a mesma fórmula reproduz os nomes dos 16 arquivos MIF das dungeons principais nomeadas (Fang Lair 42068779, Stonekeep 39699021). Isso sustenta a semente, não prova sozinho cada etapa da composição.
- **UESP local (Arena:Hints e Random Quests):** dungeons aleatórias formadas por dois ou quatro blocos, escada em ponto fixo no nordeste do bloco, um ou dois níveis.

Reextrair só é necessário para atualizar o snapshot: `node tools/extract-hammerfell-dungeon39.cjs` (variáveis `ARENA_ORIGINAL` e `ARENA_EXE_UNPACKER`). O gerador usa apenas arquivos versionados.

## Matriz de cobertura

| Elemento | Situação | Detalhe |
| --- | --- | --- |
| Planta 64×32, um nível | Confirmado e implementado | 1008 células abertas, todas conectadas; cada célula vira 3×3 tiles. X espelhado, como em Stonekeep |
| 14 portas | Confirmado e implementado | 9 DOOR5 giratórias e 5 corrediças com textura de parede; nenhuma trancada na fonte |
| Entrada/saída | Confirmado e implementado | Único voxel de subida; sai para o título, pois não há destino no mapa mundial |
| 6 braseiros | Confirmado e implementado | Base sólida de um tile, contrato já usado em Fang Lair |
| Água | Adaptado | 115 células abertas com a natação atual; desnível e margem originais não representados |
| Paredes e piso | Adaptado | Pedra do M01 e cascalho de Fang Lair, sem arte nova. As duas variações de DWR01 usam um só material |
| Portas DOOR5 | Adaptado | Porta metálica de Fang Lair |
| Portas corrediças | Adaptado | Fechadas mostram a alvenaria; abertas liberam o vão. Sem quadros de deslizamento. A junção com a parede ao norte fica perceptível |
| Encontros | Adaptado | Amostra finita, descrita abaixo |
| 23 células de parede sobre água | Pendente de evidência | Possíveis passagens inferiores, mantidas sólidas. Nenhuma área depende delas. Coordenadas em `pending.coveredWater` |
| Escada STAIRUP | Pendente de asset | Usa provisoriamente a escada de madeira de Fang Lair, que diverge do arco de pedra |
| Coluna NCOLUMN1 (1) e raízes ROOTS1/2 (4) | Pendente de asset | Etiqueta "sem arte" no lugar exato; coluna bloqueia, raízes não |
| Piso com alçapão RFLOORC#2 (31 células) | Pendente de asset | Trecho de piso mais claro como marcador; desenho do alçapão ausente e sem função inferida |
| Spellsword (5 sorteios) e Mage (1) | Pendente de asset | Não substituídos por outra criatura; posições guardadas em `sample.rolls` |
| Tesouros | Não há fonte | Nenhum tesouro fixo nos dois blocos. Nada foi criado |
| Descanso | Não há fonte | Nenhuma plataforma elevada na planta. Nada foi cadastrado |
| Visual, ritmo, legibilidade e dificuldade | Pendente de avaliação manual | Testes do responsável continuam adiados |

## Encontros: amostra, não distribuição canônica

Os blocos não têm criaturas fixas. No original, encontros surgem ao acaso perto do jogador: chance de 15 em 100 por tentativa explorando e 20 em 100 descansando, pela tabela 7 de ACD.EXE.

O piloto faz **um sorteio para cada um dos dez pontos TARG** dos blocos, com a semente da dungeon e personagem de nível 1. Usar esses pontos como posição do jogador é escolha do piloto; TARG é destino de missão no original. Resultado: dois sorteios de ratos e dois de goblins, dois indivíduos cada, totalizando **8 inimigos**. Seis sorteios humanos ficaram pendentes.

Patrulha, perseguição, agrupamento, combate e loot de inimigos são os existentes. Derrotas e itens obtidos ficam na sessão descartável. Não há respawn.

## Acesso técnico e exploração

1. Título → **Testes / Debug → Campanha e mapas → Hammerfell · dungeon 39 opcional (RAM)**.
2. Setas ou clique movem; Enter abre e fecha portas, parado ao lado do vão.
3. **Esc → Dungeon 39: pontos e RAM** leva a oito pontos, guarda/carrega em RAM e sai.
4. A passagem corrediça do ponto "Passagem corrediça, sul" está na parede à esquerda do personagem.

Salvamento normal bloqueado durante toda a sessão. F5 ou sair descarta tudo.

## Manutenção e verificação

- `node tools/build-hammerfell-dungeon39.cjs` gera Map026, ArenaHammerfellDungeon39.json e a entrada de MapInfos. Interrompe se o ID estiver ocupado, se um voxel não for previsto ou se alguma área ficar desconectada.
- `node tools/test-hammerfell-dungeon39.cjs` usa servidor próprio em porta livre e perfil descartável. [Resultado](evidencias/hammerfell-dungeon39/resultado.json).

![Visão geral](evidencias/hammerfell-dungeon39/00-visao-geral.png)

## Integração pelo Codex principal

| Reserva/arquivo compartilhado | Uso |
| --- | --- |
| **Map026** | Novo. Reconferir se outra branch ocupou o ID; mudar a constante `MAP` do gerador e reconstruir |
| `data/MapInfos.json` | Uma linha acrescentada |
| `js/plugins.js` | Uma entrada no fim, após Arena_FangLavaStudy |
| Tileset 7 | Somente leitura, sem novo tileset. Mudança visual na mina também altera o piloto |
| `areaId optional.hammerfell39` | Só responde no Map026 durante a sessão RAM; ArenaCampaign.json intacto |

O gerador lê modelos de eventos de Map013 e Map015. Se eles mudarem, reconstruir e repetir o teste. Testes antigos que fixam o registro de plugins em um commit podem acusar a nova entrada.

Levar o local à campanha exige decisões próprias: destino e nome no mapa mundial, saída, persistência, encontros, recompensas e assets pendentes.
