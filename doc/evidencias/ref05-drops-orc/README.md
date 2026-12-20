# REF05 — anexo de evidências: drops do orc comum

**Revisão da integração:** valores do ACD.EXE referem-se exclusivamente à versão **ARENA CD-ROM V1.07**, SHA-256 `40dfed48a66154feeda2dc33b9549570b4392874750101f264e7de25ece98a7d`, imagem em memória `8999c88aef7a55c7d45b0da7383457b2d81e1824509036a8f9032be80ae981ca`. Foram reproduzidos os bytes e os controles registrados, com o mesmo método de leitura; [evidência e limites](../ref05-integracao-leitura/README.md). Percentuais e categorias da wiki/PDF continuam atribuições das fontes transcritas pelo autor, não novas observações de gameplay. O algoritmo completo, as condições efetivas e recompensas fora da tabela continuam não confirmados; zero num campo não prova ausência de qualquer recompensa. Os limiares de nível da reimplementação não podem ser transferidos automaticamente aos bytes corrigidos. [Síntese vigente e histórico superado](../../LOOT.md#ref05--pesquisa-de-drops-por-espécie). As tabelas do projeto permanecem intactas.

**Natureza:** anexo de evidências, não fonte normativa; as regras continuam em [LOOT.md](../../LOOT.md). Nenhuma recompensa, chance, item ou dado do jogo foi alterado, e nenhum número de balanceamento é proposto. Os testes manuais continuam adiados.

**Base:** `origin/develop` `60c7911b687d0ac71efc5f0fcbc2beee9f86708a`, branch `feature/qualidade-ref05-drops-orc`, 20/12/2026.

**Recorte:** somente o orc comum, `Enemies` 7, índice 5 no original ([ORC_M02.md](../../ORC_M02.md)).

## Conclusão

**O orc original tem chance nas quatro categorias de loot.** A campanha atual usa só o ouro, com os números da UESP. As outras três já estavam registradas como adiadas, e não como ausentes no original.

| Categoria | UESP | Byte no ACD.EXE | Situação |
| --- | --- | --- | --- |
| Ouro | 25%, 4–40 | 50 | Publicado na UESP e registrado nos bytes; ver a relação entre 50 e 25% abaixo |
| Item mágico ou poção | 15% | 15 | Percentual publicado e valor bruto coincidem; ocorrência não observada |
| Arma ou armadura comum | 50%, "low-quality item" | 50 | Chance confirmada nas duas fontes |
| Arma ou armadura mágica | 5% | 5 | Valor gravado; há dúvida se chega a ocorrer (ver abaixo) |

## Fontes e localização

| Fonte | O que sustenta |
| --- | --- |
| `doc/wiki/Arena_Monsters…pdf` (UESP), PDF 15–16, *Orc* | As quatro linhas de *Loot* acima; Vida 15–40, dano 2–12. Não informa nível |
| Mesmo arquivo, PDF 27, *Notes* | Chances independentes por categoria; "low-quality items" têm durabilidade reduzida |
| `ACD.EXE` 1.07 CD-ROM descompactado, somente leitura | Loot em `0x3761D`: `32 0F 32 05` (50, 15, 50, 5). Nível em `0x3E66F`: 4. "Sem corpo" em `0x3E627`: 0 |
| `Player Guide.pdf` da instalação, PDF 84 e 87 | PDF 84: regra geral de revistar o corpo, com ouro e itens "if any". PDF 87: orcs costumam usar armas encontradas com seus oponentes. É descrição, sem chance nem lista de itens |
| `Arena Codex Scientia.pdf` da instalação | A busca no texto reconhecido do PDF não localizou loot do orc. O reconhecimento é ruim, então isso não prova que não exista |
| OpenTESArena `db340fc`, `ArenaEntityUtils.cpp` (**reimplementação**) | Dupla rolagem de ouro, quantidade, limites de nível e escolha de item |

SHA-256 do `ACD.EXE`: `40dfed48…8a7d`; descompactado: `8999c88a…81ca`. O alinhamento foi conferido com 15 espécies na tarefa 1, commit `f3cbe74`, `doc/evidencias/ref05-dados-originais/` na branch `feature/qualidade-ref05-dados-originais`. O próprio orc é um dos controles. Este anexo não depende da integração dela.

As páginas individuais da UESP não foram consultadas: o site recusou o acesso automatizado (HTTP 403).

## Ouro e relação com o nível

| Grau | Registro |
| --- | --- |
| **Confirmado pela fonte** | 25% e 4–40 (UESP). A distribuição dentro do intervalo não é informada. |
| **Confirmado nos bytes** | Valor bruto 50 e nível 4. |
| **Interpretação** | 50 × (100 − 50) / 100 = 25. É coerente com a dupla rolagem descrita pelo OpenTESArena. Não conferido no código do original. |
| **Interpretação** | 4–40 equivale a nível 4 × (1 a 10). Se for assim, o ouro original sairia em múltiplos de 4. |
| **Divergência da reimplementação** | O OpenTESArena lê os níveis um byte antes e calcula `nível + 1`. Para o orc isso daria 5–50, contra 4–40 da UESP. A leitura correta da tabela reproduz a UESP. |
| **Condições** | Nenhuma fonte liga o drop à masmorra, à dificuldade ou ao nível do jogador. |

## Equipamentos, poções e itens mágicos

| Tema | Registro |
| --- | --- |
| Item mágico ou poção | A fonte dá 15% para a categoria conjunta. **Não informa** a divisão entre poção e item mágico, nem quais. No OpenTESArena a escolha entre os dois é de 50%, dado só da reimplementação. |
| Item comum | Categoria confirmada em 50%. Tipo, peça e material **não informados**. Comentário no OpenTESArena limita criaturas sem magia a adaga, cajado ou broquel; não confirmado. |
| Arma ou armadura mágica | 5% na UESP e no byte. **Conflito:** o OpenTESArena só sorteia essa categoria acima do nível 6, e o orc tem 4. Se esse limite existir no original, os 5% nunca ocorreriam. **Não resolvido.** |
| Livros | Nenhuma fonte os cita e a tabela não tem coluna própria. **Desconhecido**, não zero. |

## Variantes

A lista de 23 criaturas do executável tem um único `Orc`, e a UESP descreve um único orc. Nenhuma fonte consultada documenta chefe, xamã, guerreiro ou outra variante com loot próprio. Inimigos humanos têm regras separadas e não foram usados.

## Equipamento do sprite e recompensa

Os quadros originais `ORC1`, `ORC3` e `ORC6.CFA` mostram elmo, proteções, **maça com pontas e escudo redondo** ([ORC_M02.md](../../ORC_M02.md)). Isso é aparência.

- Nenhuma fonte liga a maça, o escudo ou o elmo do desenho ao loot.
- O trecho do Player's Guide sobre armas tomadas de oponentes também não é regra de drop.
- Logo, o sprite **não** sustenta incluir essas peças como recompensa.

## Comparação com a adaptação atual (somente registro)

| Item | `data/ArenaLoot.json`, inimigo 7 | Diferença |
| --- | --- | --- |
| Ouro | 25%, 4–40, sorteio único, qualquer inteiro | Chance e limites iguais à UESP. Possível diferença na distribuição, só por interpretação |
| Poção ou item mágico | 0 | UESP publica 15%; byte 15 |
| Equipamento comum | 0 | UESP publica 50%; byte 50 |
| Equipamento mágico ou raro | 0 | UESP publica 5%; byte 5 gravado, com a dúvida acima |

A própria configuração declara essas categorias "deferred, not absence in original". É adiamento conhecido, não erro. O projeto também limita cada loot a um equipamento, enquanto a UESP descreve categorias independentes.

## Desconhecido

Algoritmo completo do sorteio, existência do limite de nível no original, listas de itens, divisão entre poção e item mágico, livros e recompensas fora desta tabela.

## Cuidados para integração

- Se for incorporado a `LOOT.md`, entra como subseção do orc comum, depois do lobo.
- O texto anterior de `LOOT.md` que cita "orc 4–40 = nível 3" está superado: o byte é 4.
- O byte 50 do ouro **não** deve substituir os 25% na configuração atual, que faz sorteio único.
- Confirmar as chances não autoriza habilitar as três categorias adiadas.
