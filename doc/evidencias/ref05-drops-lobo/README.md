# REF05 — anexo de evidências: drops do lobo comum

**Revisão da integração:** valores do ACD.EXE referem-se exclusivamente à versão **ARENA CD-ROM V1.07**, SHA-256 `40dfed48a66154feeda2dc33b9549570b4392874750101f264e7de25ece98a7d`, imagem em memória `8999c88aef7a55c7d45b0da7383457b2d81e1824509036a8f9032be80ae981ca`. Foram reproduzidos os bytes e os controles registrados, com o mesmo método de leitura; [evidência e limites](../ref05-integracao-leitura/README.md). Percentuais e categorias da wiki/PDF continuam atribuições das fontes transcritas pelo autor, não novas observações de gameplay. O algoritmo completo, as condições efetivas e recompensas fora da tabela continuam não confirmados; zero num campo não prova ausência de qualquer recompensa. Os limiares de nível da reimplementação não podem ser transferidos automaticamente aos bytes corrigidos. [Síntese vigente e histórico superado](../../LOOT.md#ref05--pesquisa-de-drops-por-espécie). As tabelas do projeto permanecem intactas.

**Natureza:** anexo de evidências, não fonte normativa; as regras continuam em [LOOT.md](../../LOOT.md). Nenhuma recompensa, chance, item ou dado do jogo foi alterado, e nenhum número de balanceamento é proposto. Os testes manuais continuam adiados.

**Base:** `origin/develop` `60c7911b687d0ac71efc5f0fcbc2beee9f86708a`, branch `feature/qualidade-ref05-drops-lobo`, 20/12/2026.

**Recorte implementável:** somente o lobo comum, `Enemies` 6, `wolf.dfa`/ITEM35, índice 3 no original ([LOBO_M02.md](../../LOBO_M02.md)).

## Conclusão

**A tabela de loot do original tem quatro zeros gravados para o lobo comum:** ouro, item mágico ou poção, item comum e arma ou armadura mágica. A conclusão vem desses bytes, e não do fato de ser um animal nem do campo vazio da UESP.

Sob a interpretação dos campos como chances, os zeros não indicariam concessão nessa tabela. O caminho de execução não foi observado e isso não prova ausência de recompensa em outra parte do jogo.

| Categoria | UESP | Byte no ACD.EXE |
| --- | --- | --- |
| Ouro | "(?)", dado faltante | 0 |
| Item mágico ou poção | "(?)" | 0 |
| Arma ou armadura comum | "(?)" | 0 |
| Arma ou armadura mágica | "(?)" | 0 |

## Criaturas separadas nesta pesquisa

| Criatura | Índice, nome e animação no original | Loot: offset e bytes | Nível: offset e byte | Uso neste recorte |
| --- | --- | --- | --- | --- |
| **Lobo comum** | 3, `Wolf`, ITEM35 | `0x37615`: 00 00 00 00 | `0x3E66D`: 3 | **Sim** |
| Lobo da neve | 4, `Snow Wolf`, `swolf0@.cfa`, ITEM36 | `0x37619`: 00 00 00 00 | `0x3E66E`: 4 | Não. Criatura própria; só para distinguir |
| Hell hound | 10, `Hell Hound`, `HOUND@.CFA`, ITEM42 | Não usado | Não usado | Não. Aparência canina não a torna lobo |

Os dois lobos têm registros **próprios**, com os mesmos valores. O resultado do lobo comum foi lido no registro dele. Não há lobisomem ou outro lobo na lista de 23 criaturas do executável.

## Fontes e localização

| Fonte | O que sustenta |
| --- | --- |
| `doc/wiki/Arena_Monsters…pdf` (UESP), PDF 23–24, *Wolf* | Vida 10–25, dano 1–10, EXP Vida×10+100. *Loot* só com "(?)" |
| Mesmo arquivo, PDF 18–19, *Snow Wolf* | Vida 15–30, lança Ice Bolt. *Loot* também "(?)" |
| `ACD.EXE` 1.07 CD-ROM descompactado, somente leitura | Bytes da tabela acima. "Sem corpo" do lobo comum em `0x3E625`: 0 |
| `Player Guide.pdf` da instalação, PDF 84 e 87 | PDF 84: regra geral de revistar o corpo, com ouro e itens "if any". PDF 87: descreve o lobo e trata o da neve como versão maior e mais perigosa. Nada sobre drops |
| `Arena Codex Scientia.pdf` da instalação, PDF 24, 38 e 40 | Dados de combate, com linhas separadas para os dois lobos. Nada sobre drops |
| OpenTESArena `db340fc` (**reimplementação**) | Uso das quatro chances e fórmula de ouro |

SHA-256 do `ACD.EXE`: `40dfed48…8a7d`; descompactado: `8999c88a…81ca`. O alinhamento foi conferido com 15 espécies na tarefa 1, commit `f3cbe74`, `doc/evidencias/ref05-dados-originais/` na branch `feature/qualidade-ref05-dados-originais`. Este anexo não depende da integração dela.

As páginas individuais da UESP não foram consultadas: o site recusou o acesso automatizado (HTTP 403).

## Confirmado, interpretação e desconhecido

| Grau | Registro |
| --- | --- |
| **Confirmado nos bytes** | Quatro valores brutos 0 e byte de nível 3 para o lobo comum. |
| **Confirmado pela fonte** | A UESP não sabe o loot do lobo. O "(?)" dela é falta de dado e, sozinho, não significa zero. |
| **Interpretação** | Chance 0 não produziria ouro nem item pelas regras descritas no OpenTESArena. Não conferido no código do original nem observado em jogo. |
| **Interpretação** | O lobo não está marcado como "sem corpo". O mais provável é um corpo que pode ser revistado e está vazio, o que não foi observado. |
| **Não se aplica** | Quantidade de ouro: sem chance de ouro, o nível 3 não permite declarar um intervalo. |
| **Condições** | Nenhuma fonte liga o loot do lobo à masmorra, à dificuldade ou ao nível do jogador. |
| **Desconhecido** | Peles, carne, livros ou itens de missão: nenhuma fonte consultada os cita. Também é desconhecida qualquer recompensa fora desta tabela. |

## Comparação com a adaptação atual (somente registro)

| Item | `data/ArenaLoot.json`, inimigo 6 | Diferença |
| --- | --- | --- |
| Ouro, poções, equipamento e raros | Todos 0 | Nenhuma em relação aos bytes |
| Justificativa registrada | "drops unknown", vazio até haver evidência | Agora há evidência para as quatro categorias da tabela. O texto do JSON não foi alterado |

## Cuidados para integração

- Se for incorporado a `LOOT.md`, entra como subseção do lobo comum, depois do ghoul.
- Não aplicar este resultado ao lobo da neve (`Enemies` 12). Sua configuração de campanha continua pendente e fora deste recorte.
- Dizer "quatro chances zero na tabela de loot", e não "o lobo nunca dá nada".
