# Arena_M02DungeonObjects

## Bases de props e retomada — 01/12/2026

`M02_OBJETOS_DUNGEONS.json` declara `collision`: `solid` para base nativa de um tile, `flat` para peça plana sob o personagem, `passable` para suporte/elemento suspenso. Ausência mantém o contrato visual anterior. Gerador cria eventos estáticos; sprite e extensão visual não decidem colisão. O consumidor sincroniza eventos ausentes antes dos sprites e repara uma posição antiga sobre base nova apenas por passo nativo ao piso adjacente. Falta de piso seguro produz diagnóstico, sem gravar sobre a partida. Não concede loot/quest, não reabre portas nem muda namespace.

[Ocorrências, fontes e limites](../FANG_CELAS_M02_06A.md#objetos-das-salas-centrosul--01122026). Três BRACE confirmados ainda aguardam geometria, sem pisos/apoios inventados. [Regressão focal](../../tools/test-fang-props.cjs), apenas objetos/retomada; evidências de enigmas e MQ02 reutilizadas.

## Frames únicos e origem multicélula — TABLE1 / TABLE3

Fonte de colocação: `doc/mapas/M02_OBJETOS_DUNGEONS.json`, compilada por `tools/m02-dungeon-objects.cjs` no gerador oficial. `baseEventIds[0]` é o evento visual em `origin`, e `baseCells` são deslocamentos **relativos ao ponto lógico**, não ao canto de um retângulo. Sem campos opcionais, preserva uma célula e a folha nativa anterior.

- TABLE1: `singleFrame=[96,96]`, `renderOffset=[24,0]`, células `[[0,0],[1,0]]`; ponto lógico no tile oeste. Os 32 registros e pixels permanecem iguais.
- TABLE3: `singleFrame=[144,96]`, `renderOffset=[0,0]`, `baseAnchor="logical-center"`, células `[[0,0],[-1,0],[1,0]]`. O evento principal fica no centro; apoios oeste/leste têm imagem vazia. Gerador e runtime validam explicitamente esse contrato; IDs não copiam a ordem do protótipo.

Arena_M02DungeonObjects valida configuração no boot, indexa apenas consumidores declarados de frame único e delega folhas/portas/eventos comuns aos métodos anteriores. Âncora nativa (0,5;1), profundidade pelo apoio Y. Hidratação valida coordenadas/notas de todas as células e cria eventos ausentes; reparo considera qualquer célula sólida e usa somente passo legal ao piso adjacente. Sem flags persistentes, mudança de formato/namespace ou dependência de laboratório. Ordem de carregamento e plugins.js inalterados.

[Entrega TABLE3, aprovações, fixtures e limites](../STONEKEEP_TABLE3_CAMPANHA.md). Não concede interações, luz, loot, recompensas ou novas funções às mesas.

## SKEL01 — frame único transitável

[Distribuição aprovada e teste focal](../STONEKEEP_SKEL01_CAMPANHA.md). Dez SKEL01 usam o cadastro/gerador oficial, `singleFrame=[96,96]`, `renderOffset=[24,0]`, `collision="flat"`, um evento no tile oeste e nenhuma célula sólida. Prioridade0/through=true, sem collider na segunda célula visual. O consumidor admite esse contrato explicitamente, preservando TABLE1/TABLE3. A hidratação existente cria eventos ausentes; o reparo de posição considera somente objetos sólidos e não desloca personagem salvo sobre SKEL01. Nenhuma regra de corpo/loot, flag de campanha, formato de save ou adaptador técnico é acrescentado.

## SKEL03 — identidade explícita no plano transitável

[Distribuição aprovada e verificação focal](../STONEKEEP_SKEL03_CAMPANHA.md). Nove registros `kind="skel03"`, `singleFrame=[96,96]`, `renderOffset=[24,0]`, `collision="flat"`, um evento no tile oeste e nenhuma célula sólida. A validação aceita explicitamente SKEL03 além de SKEL01; o comportamento anterior e contratos TABLE1/TABLE3 continuam iguais. Hidratação usa o componente existente, sem reparo de posição para adereços planos, nova flag/migração, formato de save ou dependência do protótipo. Desenhos permanecem abaixo de personagens; DEADBODY e loot não são alterados.
