# REF05 — anexo de evidências: drops do ghoul

**Revisão da integração:** valores do ACD.EXE referem-se exclusivamente à versão **ARENA CD-ROM V1.07**, SHA-256 `40dfed48a66154feeda2dc33b9549570b4392874750101f264e7de25ece98a7d`, imagem em memória `8999c88aef7a55c7d45b0da7383457b2d81e1824509036a8f9032be80ae981ca`. Foram reproduzidos os bytes e os controles registrados, com o mesmo método de leitura; [evidência e limites](../ref05-integracao-leitura/README.md). Percentuais e categorias da wiki/PDF continuam atribuições das fontes transcritas pelo autor, não novas observações de gameplay. O algoritmo completo, as condições efetivas e recompensas fora da tabela continuam não confirmados; zero num campo não prova ausência de qualquer recompensa. Os limiares de nível da reimplementação não podem ser transferidos automaticamente aos bytes corrigidos. [Síntese vigente e histórico superado](../../LOOT.md#ref05--pesquisa-de-drops-por-espécie). As tabelas do projeto permanecem intactas.

**Natureza:** anexo de evidências, não fonte normativa; as regras continuam em [LOOT.md](../../LOOT.md). Nenhuma recompensa, chance, item ou dado do jogo foi alterado, e nenhum número de balanceamento é proposto. Os testes manuais continuam adiados.

**Base:** `origin/develop` `60c7911b687d0ac71efc5f0fcbc2beee9f86708a`, branch `feature/qualidade-ref05-drops-ghoul`, 20/12/2026.

**Recorte:** ghoul de Stonekeep, `Enemies` 5, `ghoul.dfa`/ITEM41, índice 9 no original ([GHOUL_M02.md](../../GHOUL_M02.md)). Zumbi e esqueleto são outras espécies e não serviram de fonte.

## Conclusão

**O ghoul original pode deixar ouro e item comum.** Na tabela de loot do executável, as chances de item mágico ou poção e de arma ou armadura mágica são **zero gravado**, não informação ausente. A adaptação atual coincide com os números da UESP.

| Categoria | UESP | Byte no ACD.EXE | Situação |
| --- | --- | --- | --- |
| Ouro | 24%, 7–70 | 60 | Publicado na UESP e registrado nos bytes; ver a relação entre 60 e 24% abaixo |
| Item mágico ou poção | Não cita | 0 | Zero na tabela |
| Arma ou armadura comum | 5%, "low-quality item" | 5 | Valor numérico coincidente; ocorrência não observada |
| Arma ou armadura mágica | Não cita | 0 | Zero na tabela |

## Fontes e localização

| Fonte | O que sustenta |
| --- | --- |
| `doc/wiki/Arena_Monsters…pdf` (UESP), PDF 5 | Linha *Loot* com os dois valores acima; Vida 45–75; transmite doença. Não informa nível nem condição de drop |
| Mesmo arquivo, PDF 27, *Notes* | Chances independentes por categoria; "low-quality items" têm durabilidade reduzida |
| `ACD.EXE` 1.07 CD-ROM descompactado, somente leitura | Loot em `0x3762D`: `3C 00 05 00` (60, 0, 5, 0). Nível em `0x3E673`: 7. "Sem corpo" em `0x3E62B`: 0 |
| `Player Guide.pdf` da instalação, PDF 84 e 88 | PDF 84: regra geral de revistar o corpo, com ouro e itens "if any". PDF 88: descrição do ghoul, sem loot |
| `Arena Codex Scientia.pdf` da instalação, PDF 25, 38 e 40 | Doença, atributos e vida. Nada sobre drops. Não lista o ghoul entre as criaturas que evaporam |
| OpenTESArena `db340fc`, `ArenaEntityUtils.cpp` (**reimplementação**) | Dupla rolagem de ouro, quantidade, limites de nível e escolha de item |

SHA-256 do `ACD.EXE`: `40dfed48…8a7d`; descompactado: `8999c88a…81ca`. O alinhamento dos offsets foi conferido com 15 espécies na tarefa anterior, commit `f3cbe74`, `doc/evidencias/ref05-dados-originais/` na branch `feature/qualidade-ref05-dados-originais`. Este anexo não depende da integração dela.

As páginas individuais da UESP não foram consultadas: o site recusou o acesso automatizado (HTTP 403).

## Ouro e relação com o nível

| Grau | Registro |
| --- | --- |
| **Confirmado pela fonte** | 24% e 7–70 (UESP). A distribuição dentro do intervalo não é informada. |
| **Confirmado nos bytes** | Valor bruto 60 e nível 7. |
| **Interpretação** | 60 × (100 − 60) / 100 = 24. É coerente com a dupla rolagem descrita pelo OpenTESArena: os 24% seriam o resultado final, e 60, o valor gravado. Não conferido no código do original. |
| **Interpretação** | 7–70 equivale a nível 7 × (1 a 10). Se for assim, o ouro original sairia em múltiplos de 7. O padrão repete nas 15 espécies com fonte, mas não foi observado em jogo. |
| **Condições** | Nenhuma fonte consultada liga o drop à masmorra, à dificuldade ou ao nível do jogador. O nível usado seria o fixo da espécie. |

## Equipamentos, poções e itens mágicos

- **Equipamento comum:** só a categoria está documentada. Nenhuma fonte do projeto nomeia peça ou material.
- **Segundo comentário no OpenTESArena**, criaturas que não lançam magia receberiam apenas equipamento permitido ao Mago: adaga, cajado ou broquel. É afirmação da reimplementação, não confirmada.
- **Poções e itens mágicos:** nenhum sustentado; byte 0.
- **Livros:** nenhuma fonte os cita e a tabela não tem coluna própria. **Desconhecido**, não zero.

## Comparação com a adaptação atual (somente registro)

| Item | `data/ArenaLoot.json`, inimigo 5 | Diferença |
| --- | --- | --- |
| Ouro | 24%, 7–70, sorteio único, qualquer inteiro | Chance e limites iguais à UESP. Possível diferença na distribuição, só por interpretação |
| Equipamento | 5%: Adaga (`Weapons` 1) ou Couraça de couro (`Armors` 1) | Chance igual. As peças já estão registradas como adaptação; a couraça não está entre as citadas no comentário do OpenTESArena |
| Poções, livros e raros | 0 | Poções e mágicos coerentes com os bytes; livros sem fonte |

Nenhuma divergência comprovada de chance ou intervalo.

## Desconhecido

Algoritmo completo do sorteio, lista de itens comuns possíveis, desgaste inicial, livros e recompensas fora desta tabela.

## Cuidados para integração

- Se for incorporado a `LOOT.md`, entra como subseção do ghoul, depois do esqueleto.
- O texto anterior de `LOOT.md` que cita "ghoul 7–70 = nível 6" está superado: o byte é 7.
- O byte 60 **não** deve substituir os 24% na configuração atual, que faz sorteio único.
