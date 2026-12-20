# REF05 — anexo de evidências: dados originais de rato, goblin e esqueleto

**Natureza:** anexo de evidências, não fonte normativa. As regras do projeto continuam em [LOOT.md](../../LOOT.md). Nenhuma recompensa, chance, tabela, item ou dado do jogo foi alterado. Os testes manuais continuam adiados.

**Base:** `origin/develop` `60c7911b687d0ac71efc5f0fcbc2beee9f86708a`, branch `feature/qualidade-ref05-dados-originais`, 20/12/2026. A integração das pesquisas de rato, goblin e esqueleto em `LOOT.md` ainda não estava em `origin/develop`, por isso este registro fica separado.

## Revisão da integração

A síntese vigente está em [LOOT.md](../../LOOT.md#ref05--pesquisa-de-drops-por-espécie). A base e a ausência da integração anterior citadas acima descrevem o momento autoral, não o estado atual. A leitura foi reproduzida nesta integração para o **ACD.EXE 1.07 CD-ROM e os hashes abaixo**, sem executar ou alterar o original: todos os campos de `tabelas.json` coincidiram, incluindo os controles de alinhamento. Registro e limites em [reprodução](../ref05-integracao-leitura/README.md).

A comparação com A.EXE 1.06/UESP e as transcrições dos PDFs permanecem **resultados registrados pelo autor**, não reconsultados nesta integração. O auxiliar `aExeStrings.txt` não estava disponível no cache usado. Os controles de coincidência usam a transcrição da wiki embutida na ferramenta; não são observação independente de gameplay nem confirmação do algoritmo completo. A conciliação dos endereços vale para os bytes e a versão consultados, sem generalização automática.

## Resultado

1. **A divergência de índice entre UESP e OpenTESArena é só aparente.** As duas fontes apontam para os mesmos bytes: há um registro zerado antes do rato. O OpenTESArena cita o início desse registro e soma 1; a UESP cita diretamente o rato.
2. **O offset de nível do OpenTESArena para o ACD.EXE (`0x3E669`) está um byte antes do início correto.** A tabela começa em `0x3E66A`. Isso corrige os níveis deduzidos na rodada anterior.
3. **O percentual de ouro da UESP não é o byte bruto.** O byte do goblin é 25, não 19.

| Espécie (índice) | Loot: offset e bytes (hex) | Ouro / mágico ou poção / comum / arma ou armadura mágica | Nível: offset e byte | Sem corpo: offset e byte |
| --- | --- | --- | --- | --- |
| Rato (0) | `0x37609`: 00 00 00 00 | 0 / 0 / 0 / 0 | `0x3E66A`: 1 | `0x3E622`: 0 |
| Goblin (1) | `0x3760D`: 19 00 19 00 | 25 / 0 / 25 / 0 | `0x3E66B`: 2 | `0x3E623`: 0 |
| Esqueleto (6) | `0x37621`: 0A 00 19 00 | 10 / 0 / 25 / 0 | `0x3E670`: 5 | `0x3E628`: 0 |

As 23 espécies, os dois alinhamentos e todas as diferenças estão em [tabelas.json](tabelas.json).

## Arquivo consultado

| Item | Valor |
| --- | --- |
| Arquivo | `ACD.EXE` da instalação Steam, 174.429 bytes, somente leitura e nunca executado |
| Versão | 1.07 CD-ROM: `README.TXT` da instalação e texto interno `ARENA CD-ROM V1.07` |
| SHA-256 compactado (PKLITE) | `40dfed48a66154feeda2dc33b9549570b4392874750101f264e7de25ece98a7d` |
| SHA-256 descompactado | `8999c88aef7a55c7d45b0da7383457b2d81e1824509036a8f9032be80ae981ca`, 305.520 bytes; igual ao já registrado em [minotaur-v01/sources.json](../../arte/minotaur-v01/sources.json) e à extração local anterior |
| Referência dos offsets | Imagem **descompactada, sem cabeçalho MZ**. Não valem para o arquivo compactado nem para o `A.EXE` |

Reprodução, com o leitor PKLITE já existente transcrito para Node (o `ExeUnpacker.cpp` de referência fica em `tmp/`, fora do Git):

`node tools/check-ref05-creature-loot-source.cjs <ACD.EXE> <ExeUnpacker.cpp> [saida.json]`

## Evidência do alinhamento

**Loot.** Controle: todos os valores de loot preenchidos em `doc/wiki/Arena_Monsters…pdf` (UESP), 15 espécies. As colunas de itens são comparação direta de byte, sem fórmula.

| Registro do rato em | Itens, byte direto | Ouro, por `c × (100 − c) / 100` |
| --- | --- | --- |
| `0x37605` | 2 de 20 | 2 de 15 |
| **`0x37609`** | **20 de 20** | **14 de 15** |

**Reconciliação das fontes.** `doc/wiki/Arena Mod_Technical Reference…pdf`, p.6, informa que seus offsets são do **A.EXE 1.06** descompactado com UNP. Comparados aos offsets do mesmo A.EXE no OpenTESArena (`data/exe/aExeStrings.txt`, commit `db340fc`):

| Tabela | UESP | OpenTESArena | Diferença |
| --- | --- | --- | --- |
| Atributos | `0x39DBB` | `0x3608B` | `0x3D30` |
| Sem corpo | `0x4204E` | `0x3E31E` | `0x3D30` |
| Nível | `0x42096` | `0x3E366` | `0x3D30` |
| Vida | `0x420DE` | `0x3E3AE` | `0x3D30` |
| Experiência base | `0x4213E` | `0x3E40E` | `0x3D30` |
| Multiplicador de EXP | `0x4219E` | `0x3E46E` | `0x3D30` |
| Dano | `0x421B6` | `0x3E486` | `0x3D30` |
| **Loot** | `0x3B139` | `0x37405` | **`0x3D34`** |

Seis tabelas vizinhas e a de atributos têm deslocamento constante. Só a de loot tem quatro bytes a mais, exatamente um registro. Nos dois casos o rato fica em `início do OpenTESArena + 4`.

**Nível.** Duas evidências que não dependem uma da outra:

- *Estrutura:* a tabela de escala começa em `0x3E63A` e tem 24 valores de 2 bytes, portanto termina em `0x3E66A`. De `0x3E66A`, 24 bytes levam exatamente à tabela seguinte, `0x3E682`. Em `0x3E669` está o byte alto da última escala (270 = `0E 01`). No A.EXE o próprio OpenTESArena cita `0x3E366`, contíguo à escala; entre os dois executáveis as tabelas vizinhas andam `0x304`, e só o nível anda `0x303`.
- *Valores:* o menor ouro publicado pela UESP é igual ao byte de nível em **15 de 15** espécies a partir de `0x3E66A`. Com `0x3E669` e a fórmula `nível + 1` do OpenTESArena, são 11 de 15; erram homem-lagarto, orc, aranha e zumbi.

**Vida (controle independente).** `0x3E6B2`: 13 de 13 intervalos iguais à UESP, o que confirma a ordem das espécies. **Corpo.** `0x3E622`, 24 bytes contíguos entre `0x3E60A` e `0x3E63A`. Marcadas como sem corpo: fantasma, wraith, homúnculo, fire daemon e lich. O Codex Scientia (PDF 25) lista os mesmos cinco e também o vampiro, cujo byte é 0.

## Confirmado, interpretação e desconhecido

| Grau | Registro |
| --- | --- |
| **Confirmado nos bytes** | Valores e alinhamento da tabela acima, para esta versão e este hash. |
| **Confirmado por fonte** | Ordem das quatro colunas (UESP, Technical Reference p.5) e 25% de item comum no goblin (Monsters p.6). |
| **Interpretação** | `c × (100 − c) / 100` reproduz 14 dos 15 percentuais de ouro da UESP. Isso é coerente com a dupla rolagem descrita pelo OpenTESArena, uma **reimplementação**; não foi conferido no código do original. |
| **Interpretação** | Pela mesma conta, o ouro do esqueleto teria ocorrência próxima de 9%, e a quantidade iria de 5 a 50 se seguir o padrão das 15 espécies com fonte. Nenhuma fonte publica esses dois números para o esqueleto. |
| **Interpretação** | Rato e esqueleto não estão marcados como "sem corpo". Byte 0 não prova, sozinho, como o corpo se comporta em jogo. |
| **Não resolvido** | Fire daemon: byte 70 daria 21%, a UESP informa 19%. Vampiro: diverge do Codex sobre corpo. Nenhum afeta as três espécies. |
| **Desconhecido** | Algoritmo completo do sorteio, itens que a categoria comum pode gerar, limites de nível no código e qualquer recompensa fora desta tabela. |

**Limite de independência:** a UESP provavelmente extraiu seus números do próprio executável. A concordância valida a leitura e o alinhamento, não é medição de drops em jogo.

## Comparação com a adaptação atual (somente registro)

| Espécie | `ArenaLoot.json` na base | Diferença |
| --- | --- | --- |
| Rato (1) | Tudo 0, marcado como provisório por falta de fonte | Nenhuma. Os quatro bytes são zero gravado na tabela, não informação ausente |
| Goblin (2) | Ouro 19%/2–20; equipamento 25%; poção 8%; livro 1% | Ouro e item comum batem com a UESP. O byte de mágico ou poção é 0; a poção já estava registrada como adaptação do projeto. Livro não tem coluna na tabela |
| Esqueleto (4) | Tudo 0, marcado como desconhecido | O original tem ouro 10 e item comum 25. O vazio atual é decisão provisória, não ausência no original |

## Cuidados para a integração de `LOOT.md`

Trechos da rodada anterior (`e3d5d51`, `4359d30`, `15911f4`) superados por este anexo. Não foram editados aqui:

- Divergência "First 4 bytes are for Rat" × índice + 1: **resolvida**.
- "Goblin = nível 1; ghoul = nível 6; orc = nível 3": os bytes são **2, 7 e 4**.
- "O percentual publicado pela UESP é o byte bruto" e "O 19% é o byte bruto": **incorreto para o ouro**. Nos controles com valor publicado, há coincidência numérica nas três colunas de itens; isso não comprova condições nem probabilidades efetivas.
- Offset `0x3E669` para ler o nível: usar `0x3E66A` no ACD.EXE.
- "Valores brutos desconhecidos" de rato e esqueleto e marcação de ausência de corpo do esqueleto: agora lidos, sem observar o corpo em gameplay.
- Os limites "nível > 2" e "nível > 6" e a fórmula `nível + 1` vêm do OpenTESArena, que lê os níveis um byte antes. Não aplicá-los aos níveis deste anexo sem nova conferência.
