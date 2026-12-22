# Hammerfell · dungeon 39 — pesquisa do inimigo Mage

22/12/2026. Branch `feature/opcional-hammerfell39-mage-pesquisa`, continuação de `claude/project-thread-ro3702` (preservada em `7ec8aa6`), origem `5664fde03cf5bf9334fd175becf820e4d3b22363` (origin/develop). Entrega **somente documental**: nenhuma imagem, animação, cadastro, encontro, mapa ou regra foi criado ou alterado. O Mage continua "pendente de asset" no piloto. Testes manuais seguem adiados; nada aqui é aprovação visual ou funcional.

**Conclusão:** o Mage do piloto usa a família de sprites **MAG** (manto e capuz). A conclusão vem dos dados e da leitura estática do código do ACD.EXE, não só do OpenTESArena. Não houve observação no jogo original. A [ficha-base](arte/mage-v01/FICHA_BASE.md) e os [prompts](arte/mage-v01/prompts.json) estão prontos para uma primeira amostra de combate.

**Consolidação documental:** esta pesquisa e os complementos de [ataque/conjuração](MAGE_ESTADOS_ATAQUE_CONJURACAO.md), [dano/derrota](HUMANOS_DANO_DERROTA_ORIGINAL.md) e [LTR/CHN](SPELLSWORD_FAMILIA_LTR_CHN.md) foram reunidos sem implementar adaptações. Os registros são resultados do autor sobre o ACD.EXE descompactado de hash `8999c88aef7a55c7d45b0da7383457b2d81e1824509036a8f9032be80ae981ca`; a revisão de integração conferiu consistência entre documentos/anexos, sem reproduzir a leitura do executável nem observar gameplay. A associação MAG, a escolha de ataque por arma e a ligação do corpo pelos INF são interpretações estáticas sustentadas pelos dados registrados, não observações em DOS. A preparação da amostra não constitui autorização de geração nesta entrega.

## Divisão de responsabilidades

| Quem | Faz |
| --- | --- |
| Codex | Produção de imagens, variantes, animações e integração |
| Claude | Lógica, pesquisa e documentação em tarefas isoladas |
| Responsável | Aprovação visual, validação manual e decisões de escopo |

Divisão consolidada na [diretiva operacional](DESENVOLVIMENTO_E_VERSIONAMENTO.md#divisão-de-responsabilidades--diretriz-confirmada). As decisões dadas diretamente ao Claude foram confirmadas pelo responsável como suas; são direcionamento válido, não autorização de implementar nesta integração documental.

Imagem gerada **não pode ser substituída por desenho procedural**. Foi esse o motivo da reprovação da v01 do Spellsword.

## Ocorrência no piloto

Em `data/ArenaHammerfellDungeon39.json`, é o registro com `index: 8`, situado na posição 7 do array `sample.rolls` (o array conta de 0; o campo `index`, de 1): id 24, "Mage (humano)", **um indivíduo, nível 2** (valor bruto da tabela), referência MIF (60,27), posição sorteada (59,28), estado "pendente de asset". É a única ocorrência entre os dez sorteios.

A linha 4 da tabela de encontros do executável contém os mesmos valores (1, 24, 2). A posição e o sorteio pertencem à **amostra do piloto** (`canonical: false`): o original não fixa um Mage neste lugar. O sorteio não foi refeito nesta pesquisa.

## Evidências dos arquivos originais

Valores lidos diretamente. Endereços, bytes e hashes em [sources.json](arte/mage-v01/sources.json), tipo "dado".

| Ponto | Valor no ACD.EXE |
| --- | --- |
| Linha 4 da tabela de encontros: 1, 24, 2 | `0x36CCA` |
| Primeira classe da lista: Mage | `0x3E462` |
| Byte da classe: `0x20` | `0x3E450` |
| Armadura permitida: valor 3 | `0x36404` |
| Armas permitidas: `01 00`; nomes 0 Staff e 1 Dagger | `0x363A9`, `0x3DC04` |
| Escudos permitidos: `07` | `0x363F6` |
| Famílias: `plt chn ltr una mag mnk bar` | `0x4239A` |
| Modelos de nome, incluindo `0@magswd`, `0@magstf` e `0@magspl` | `0x423B6`, `0x423DD` |

O conteúdo do GLOBAL.BSA, também lido diretamente, está em [Família de sprites MAG](#família-de-sprites-mag).

## Interpretação estática do código

Leitura das instruções do ACD.EXE, sem executá-lo. O significado de cada rotina é interpretação técnica; os bytes lidos estão em [sources.json](arte/mage-v01/sources.json), tipo "código".

| Ponto | Rotina |
| --- | --- |
| Id 24 = classe 0 = Mage, porque o id do humano é a classe mais 24 | `0x1A430`, `0x1A56D` |
| Valor 3 significa sem armadura; o gerador de armadura do inimigo pula a classe | `0x19097`, `0x252B3` |
| Sem conjunto de armadura e com o sinal de conjurador `0x20`, a família é 4, `mag` | `0x26D19` |
| Arma e escudo não são camadas separadas em MAG | `0x26DA1`, `0x26D73` |
| Ataque com adaga usa `MAGSWD`; com cajado, `MAGSTF` | `0x26DFD` |
| Gênero feminino quando `rand % 100 < 25`. É a condição do código, não uma frequência observada | `0x152A5` |
| O arquivo feminino troca o primeiro caractere por `1` | `0x26E43` |
| Raça sorteada entre oito, sem efeito no nome do arquivo de sprite | `0x1522E`, `0x26E43` |

## Família de sprites MAG

GLOBAL.BSA contém exatamente 18 arquivos, 84 quadros. O prefixo é gênero (0 masculino, 1 feminino) seguido da direção.

| Recurso visual (não comportamento observado em jogo) | Arquivos | Quadros | Conteúdo decodificado registrado pelo autor |
| --- | --- | --- | --- |
| Caminhada | `01–05MAGWLK`, `11–15MAGWLK` | 6 por direção | Frente, diagonal frontal, perfil, diagonal traseira e costas. **Mãos vazias** em todos |
| Ataque sem arma | `01MAGATT`, `11MAGATT` | 3 | Gesto de braços |
| Ataque com lâmina | `01MAGSWD`, `11MAGSWD` | 3 | Lâmina curta e fina, desenhada no próprio quadro |
| Ataque com cajado | `01MAGSTF`, `11MAGSTF` | 3 | Vara longa, reta, escura, sem ponteira ou gema |
| Recurso denominado SPL, uso em jogo não encontrado | `01MAGSPL`, `11MAGSPL` | 3 | Brilho verde nas mãos, depois explosão amarela e laranja; presença do arquivo não comprova sua execução |

Não há em MAG arquivo de espera, dano, morte, arco ou ataque visto de outras direções.

### Vestuário por variante

| Item | Masculina (0MAG) | Feminina (1MAG) |
| --- | --- | --- |
| Cabeça | Capuz azul-petróleo; cabelo branco ao redor do rosto | Sem capuz; cabelo branco longo e liso |
| Rosto | Homem idoso, barba branca curta e cheia, bigode | Adulta, sem idade definida |
| Corpo | Manto vermelho-escuro até os pés, mangas largas com ponta caída | Vestido vermelho-escuro longo, decote profundo, mangas justas |
| Sobreposição | Capa azul-petróleo longa, presa ao capuz; faixas azuis cruzadas em V no peito e duas tiras verticais até a barra | Sem capa |
| Cintura | Faixa escura e estreita | Cinto preto com fivela dourada quadrada |
| Adornos | Nenhum legível | Pequenas marcas douradas nas mangas e no quadril |
| Pés | Calçado marrom-avermelhado, visível só na passada | Calçado escuro |

## Comportamento de outra implementação

Consulta ao OpenTESArena, commit `db340fcd27dd`.

- **Escolha da família:** o OpenTESArena usa a armadura **permitida** à classe. A leitura do executável indica a armadura **equipada**. Para o Mage o resultado é o mesmo, porque ele não recebe armadura.
- **Espera:** usa o quadro 0 da caminhada.
- **Morte:** usa `DEADBODY.IMG`, corpo único para todos os humanos. **Atualização pelo complemento:** a ligação no original foi localizada pelo `*ITEM 2` dos INF e pelo caminho DS:C936, não por uma ocorrência do nome no executável. A limitação anterior de vínculo não localizado fica preservada no histórico `5d7a847`; deixou de ser a conclusão vigente. [Dados e leitura estática](HUMANOS_DANO_DERROTA_ORIGINAL.md#como-dsc936-chega-a-deadbodyimg).
- **Direções restantes:** espelhamento das cinco existentes.
- **Sorteio da arma:** uniforme entre as permitidas, o que daria metade cajado e metade adaga. O executável contém a lista; a probabilidade não foi reconferida passo a passo.

Da wiki local: humanos inimigos podem ter qualquer raça e aparecem sempre como humanos de pele clara (`Arena_Monsters`, p.26); cajado, adaga, broquel e nenhuma armadura para o Mage (`Arena_Classes`, p.3 e p.12–13).

## Sem observação no jogo original e dúvidas

Nenhum ponto deste documento foi observado em uma partida no DOS.

1. **Quando o original usa `MAGSPL`.** [Complemento vigente](MAGE_ESTADOS_ATAQUE_CONJURACAO.md): nenhum uso encontrado no caminho analisado. A arma escolhe `MAGSWD` (adaga), `MAGSTF` (cajado) ou o genérico `MAGATT` (sem arma); a conjuração foi interpretada no quadro 0 com efeito separado. Isso não prova impossibilidade de outro uso de `MAGSPL`; endereçamento indireto e ausência de observação em DOS continuam como limites.
2. Aparência, frequência das variantes e comportamento de um Mage inimigo em jogo.
3. Quais magias este Mage de nível 2 lança. Fora do escopo.
4. Pequenas marcas na gola masculina: podem ser fecho ou ruído de compressão.
5. Se a variante feminina será produzida. É possibilidade futura, dependente de decisão do responsável.

## Achado sobre o Spellsword

A [conferência LTR/CHN](SPELLSWORD_FAMILIA_LTR_CHN.md) atualiza a identificação inicial: a rotina `0x26D19` usa armadura **equipada**; couro é o ponto de partida e malha é uma variante possível, sem exclusividade CHN. No caminho do piloto, o valor bruto 2 leva à condição `rand % 100 <= 20`, não à hipótese antiga de nível 1. As estimativas 11–21%/79–89% foram superadas pela descrição dessa condição, sem medir frequência no jogo. A v02 permanece intacta, fora do runtime e aguardando avaliação visual; nenhuma LTR foi produzida ou autorizada nesta tarefa.

## Reaproveitamento

Nenhum asset ativo representa este inimigo. Thelen Kaarn é um NPC individual, de roupa verde-azulada e chapéu, com identidade própria: não reutilizar nem aproximar o Mage dele. Os demais NPCs de Winterhold também não são referência deste inimigo.

## Amostra proposta

**Uma única imagem inicial:** Mage masculino (0MAG), espera de combate voltada à esquerda, com cajado. A pose de mapa está preparada, mas só deve ser gerada depois da avaliação da primeira.

- **Variante feminina:** possibilidade futura, dependente de decisão do responsável. Não está autorizada nem planejada.
- Masculino: escolhido pela silhueta da referência. A condição registrada é `rand % 100 < 25` para feminino; não foi medida a frequência real de nenhuma variante. A escolha da amostra é interpretação artística.
- Cajado: arma permitida e desenhada na própria família. Mostrá-lo em repouso é interpretação, pois a caminhada original tem mãos vazias.
- Formato, critérios e referências por papel: [ficha-base](arte/mage-v01/FICHA_BASE.md). Prompts: [prompts.json](arte/mage-v01/prompts.json).

## Reprodução e verificação

`python tools/check-mage-hammerfell39-sources.py --exe <ACD.EXE descompactado>` reconfere hashes, bytes e a lista de arquivos MAG, e recria as pranchas de consulta em `tmp/mage-amostra/`. O ACD.EXE descompactado usado está em `tmp/warrior/exe-unpacked.bin` do repositório principal. Requer Pillow e a instalação original, que é apenas lida.

Na autoria foram registrados como conferidos vínculos dos documentos, JSON, bytes e hashes. Nesta integração, conferiram-se documentos e consistência dos anexos; não se repetiu a leitura dos insumos originais. Nenhum teste do jogo foi executado, porque nada do jogo mudou.

## Integração autoral — histórico e consolidação

Na entrega autoral, só arquivos novos: este documento, `doc/arte/mage-v01/` e o verificador em `tools/`. A integração acrescenta os complementos e consolida a divisão operacional e o [backlog futuro](HUMANOS_DANO_DERROTA_ORIGINAL.md#backlog-futuro-das-adaptações--sem-marco-atribuído), preservando a pesquisa original em seu histórico. O verificador foi revisado como ferramenta de pesquisa; **não foi executado**, pois também recria pranchas de consulta, fora desta entrega. Dados, mapas, assets ativos, parâmetros, recompensas, coleta e saves não mudaram. Testes manuais, M02-BAL e fechamento do M02 continuam pendentes.
