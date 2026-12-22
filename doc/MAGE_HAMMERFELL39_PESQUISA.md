# Hammerfell · dungeon 39 — pesquisa do inimigo Mage

22/12/2026. Branch `claude/project-thread-ro3702`, origem `5664fde03cf5bf9334fd175becf820e4d3b22363` (origin/develop). Entrega **somente documental**: nenhuma imagem, animação, cadastro, encontro, mapa ou regra foi criado ou alterado. O Mage continua "pendente de asset" no piloto. Testes manuais seguem adiados; nada aqui é aprovação visual ou funcional.

**Conclusão:** o Mage do piloto usa a família de sprites **MAG** (manto e capuz). Isso está sustentado pelo próprio ACD.EXE, não só pelo OpenTESArena. A [ficha-base](arte/mage-v01/FICHA_BASE.md) e os [prompts](arte/mage-v01/prompts.json) estão prontos para uma primeira amostra de combate.

## Divisão de responsabilidades

| Quem | Faz |
| --- | --- |
| Codex | Imagens, variantes e animações; integração das entregas; consolidação desta divisão nas diretivas centrais |
| Claude | Lógica, pesquisa e documentação |
| Responsável | Avaliação visual e decisões de escopo |

Imagem gerada **não pode ser substituída por desenho procedural**. Foi esse o motivo da reprovação da v01 do Spellsword.

## Ocorrência no piloto

`data/ArenaHammerfellDungeon39.json`, `sample.rolls`, índice 8: id 24, "Mage (humano)", **um indivíduo, nível 2**, referência MIF (60,27), posição sorteada (59,28), estado "pendente de asset". É a única ocorrência entre os dez sorteios.

A linha 4 da tabela de encontros do executável contém os mesmos valores (1, 24, 2). A posição e o sorteio pertencem à **amostra do piloto** (`canonical: false`): o original não fixa um Mage neste lugar. O sorteio não foi refeito nesta pesquisa.

## O que está comprovado nos arquivos originais

Endereços, bytes e hashes em [sources.json](arte/mage-v01/sources.json). "Dado" é valor lido; "código" é leitura estática das instruções, sem executar o jogo.

| Ponto | Evidência no ACD.EXE | Tipo |
| --- | --- | --- |
| Id 24 = classe 0 = Mage | Id do humano = classe + 24 (`0x1A430`, `0x1A56D`); nome em `0x3E462` | Código e dado |
| Mage é conjurador | Byte de classe `0x20` em `0x3E450` | Dado |
| Não usa armadura | Valor 3 em `0x36404`; o gerador de armadura do inimigo pula a classe (`0x19097`, `0x252B3`) | Código e dado |
| Armas possíveis: adaga ou cajado | Lista `01 00` em `0x363A9` | Dado |
| Escudo possível: broquel | Lista `07` em `0x363F6` | Dado |
| Família MAG | Sem conjunto de armadura e com o sinal de conjurador, a rotina `0x26D19` devolve 4, que é `mag` na lista `0x4239A` | Código e dado |
| Arma e escudo não são camadas separadas em MAG | `0x26DA1` e `0x26D73` desligam as duas camadas | Código |
| Ataque com adaga usa `MAGSWD`; com cajado, `MAGSTF` | `0x26DFD` | Código |
| Dois gêneros; feminino em 25% dos sorteios | `0x152A5`; o arquivo feminino troca o primeiro caractere por `1` (`0x26E43`) | Código |
| Raça sorteada entre oito, sem efeito no nome do arquivo de sprite | `0x1522E`, `0x26E43` | Código |

## Família de sprites MAG

GLOBAL.BSA contém exatamente 18 arquivos, 84 quadros. O prefixo é gênero (0 masculino, 1 feminino) seguido da direção.

| Estado | Arquivos | Quadros | Conteúdo observado |
| --- | --- | --- | --- |
| Caminhada | `01–05MAGWLK`, `11–15MAGWLK` | 6 por direção | Frente, diagonal frontal, perfil, diagonal traseira e costas. **Mãos vazias** em todos |
| Ataque sem arma | `01MAGATT`, `11MAGATT` | 3 | Gesto de braços |
| Ataque com lâmina | `01MAGSWD`, `11MAGSWD` | 3 | Lâmina curta e fina, desenhada no próprio quadro |
| Ataque com cajado | `01MAGSTF`, `11MAGSTF` | 3 | Vara longa, reta, escura, sem ponteira ou gema |
| Conjuração | `01MAGSPL`, `11MAGSPL` | 3 | Brilho verde nas mãos, depois explosão amarela e laranja |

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

## O que depende de outra implementação

Consulta ao OpenTESArena, commit `db340fcd27dd`.

- **Escolha da família:** o OpenTESArena usa a armadura **permitida** à classe. O executável usa a armadura **equipada**. Para o Mage o resultado é o mesmo, porque ele nunca recebe armadura.
- **Espera:** usa o quadro 0 da caminhada.
- **Morte:** usa `DEADBODY.IMG`, corpo único para todos os humanos. O arquivo existe no GLOBAL.BSA; o vínculo não foi localizado no executável.
- **Direções restantes:** espelhamento das cinco existentes.
- **Sorteio da arma:** uniforme entre as permitidas, o que daria metade cajado e metade adaga. O executável contém a lista; a probabilidade não foi reconferida passo a passo.

Da wiki local: humanos inimigos podem ter qualquer raça e aparecem sempre como humanos de pele clara (`Arena_Monsters`, p.26); cajado, adaga, broquel e nenhuma armadura para o Mage (`Arena_Classes`, p.3 e p.12–13).

## O que permanece desconhecido

1. **Quando o original usa `MAGSPL`.** O nome está no executável, mas a rotina de ataque só alcança `MAGSWD` e `MAGSTF`. Não foi localizada referência direta ao terceiro.
2. Aparência em jogo: não houve observação de um Mage inimigo no DOS.
3. Quais magias este Mage de nível 2 lança. Fora do escopo.
4. Pequenas marcas na gola masculina: podem ser fecho ou ruído de compressão.
5. Como o gênero será sorteado no jogo, quando a variante feminina existir.

## Achado que afeta o Spellsword

A mesma rotina `0x26D19` mostra que a família depende da armadura **equipada**. No gerador, o Spellsword parte do couro e só às vezes recebe malha. Assim, a família **CHN não é garantida**: em nível 2, a leitura do código indica couro (**LTR**) na maioria dos casos. O nível parece ser contado a partir de zero, o que deixa a chance de malha entre cerca de 11% e 21%.

É leitura estática e lateral a esta tarefa. **Nada do Spellsword foi alterado**; cabe ao responsável decidir se quer uma conferência própria antes de avaliar a v02.

## Reaproveitamento

Nenhum asset ativo representa este inimigo. Thelen Kaarn é um NPC individual, de roupa verde-azulada e chapéu, com identidade própria: não reutilizar nem aproximar o Mage dele. Os demais NPCs de Winterhold também não são referência deste inimigo.

## Amostra proposta

**Uma única imagem inicial:** Mage masculino (0MAG), espera de combate voltada à esquerda, com cajado. A pose de mapa está preparada, mas só deve ser gerada depois da avaliação da primeira.

- **Variante feminina (decisão do responsável, 22/12/2026):** entra depois, em entrega própria. A primeira amostra continua só com o homem.
- Masculino: é a variante de 75% dos sorteios e a mais reconhecível.
- Cajado: arma permitida e desenhada na própria família. Mostrá-lo em repouso é interpretação, pois a caminhada original tem mãos vazias.
- Formato, critérios e referências por papel: [ficha-base](arte/mage-v01/FICHA_BASE.md). Prompts: [prompts.json](arte/mage-v01/prompts.json).

## Reprodução e verificação

`python tools/check-mage-hammerfell39-sources.py --exe <ACD.EXE descompactado>` reconfere hashes, bytes e a lista de arquivos MAG, e recria as pranchas de consulta em `tmp/mage-amostra/`. O ACD.EXE descompactado usado está em `tmp/warrior/exe-unpacked.bin` do repositório principal. Requer Pillow e a instalação original, que é apenas lida.

Conferidos: vínculos dos documentos, JSON, bytes e hashes. Nenhum teste do jogo foi executado, porque nada do jogo mudou.

## Integração

Só arquivos novos: este documento, `doc/arte/mage-v01/` e o verificador em `tools/`. Sem conflito esperado com as branches do piloto. Diretivas, pendências e o documento do piloto não foram tocados; a consolidação fica com o Codex.
