# Loot por slots

## Direção solicitada para a próxima revisão

**Aplicação na feature:** fallback de tesouros vazios2–8 preservado; [quatro variantes genéricas retiradas do loot futuro](RETIRADA_VARIANTES_RARAS_M01_20.md), mantendo banco e saves antigos. Chances/intervalos de ouro, livros e demais categorias preservados. Novos encantamentos/poções/catálogo continuam futuros, sem implementação autorizada por associação.

Evitar prêmios positivos de ouro fixos em batalhas/tesouros, mantendo ocorrência separada do intervalo de quantidade e a garantia de ao menos uma recompensa positiva nos tesouros. Raridade deve qualificar conteúdo/efeito concreto, não apenas sufixo com bônus genérico. Recibos e reservas já concedidos permanecem estáveis, inclusive em saves antigos; não renomear variantes como encantadas sem definir efeito e compatibilidade. Estado real e propostas **ainda não aplicadas** em [REVISAO_OURO_RARIDADE_M01_20.md](REVISAO_OURO_RARIDADE_M01_20.md). Ausência de loot não é prêmio fixo0 a substituir. Sem ampliação automática do catálogo.

## Requisitos confirmados

O loot seguirá um modelo de slots semelhante ao de MMORPGs. Cada inimigo terá regras de recompensa organizadas em seis slots lógicos, calculados separadamente.

| Slot | Categoria | Condições |
| --- | --- | --- |
| 1 | Moedas de ouro | Pode retornar ouro; quantidade e regras de ocorrência variam conforme o inimigo |
| 2 | Poções | Pode retornar ou não poções, conforme o inimigo |
| 3 | Equipamentos | Pode retornar ou não equipamentos, conforme o inimigo |
| 4 | Armas | Pode retornar ou não armas, conforme o inimigo |
| 5 | Itens de quest | Pode retornar itens conforme o inimigo e a quest |
| 6 | Item raro | Pode retornar item raro, conforme o inimigo |

A regra mais recente limita cada loot a no máximo um equipamento, contando armas, armaduras e demais itens equipáveis, inclusive raros. Os seis slots permanecem como categorias lógicas, mas a independência irrestrita anterior foi refinada: resultados candidatos dos slots 3, 4 e 6 não podem conceder equipamentos adicionais acima do limite. Ouro, poções e itens de quest mantêm suas próprias condições.

Há no máximo um equipamento por loot; ele tem pequena chance de ser raro. O percentual exato será balanceado nos testes. Os valores deverão ser especificados por inimigo e, quando aplicável, por quest.

O slot 5 integra o sistema descrito em QUESTS.md. As condições de elegibilidade devem consultar o progresso da quest correspondente.

## Itens importantes e respawn

Itens obrigatórios para progressão devem ser classificados como itens importantes e protegidos contra descarte acidental. Impedir descarte e venda por ações comuns de inventário; o simples rótulo de categoria não comprova essa proteção nos menus próprios. Entrega, consumo ou remoção por uma etapa de quest devem ser ações explícitas e validadas pela quest, não tratadas como descarte comum.

O slot 5 deve manter essa classificação quando gerar um item obrigatório. Nem todo item de quest precisa ser obrigatório; registrar a distinção nos dados. A proteção após a obtenção não resolve sozinha a obtenção inicial: quests que exigem um drop ainda precisam ter uma fonte alcançável antes da conclusão.

Inimigos comuns são reativados ao sair da dungeon concluída ou do cenário onde a quest foi concluída. Todos retornam exceto os incluídos especificamente pela quest. O respawn permite novas recompensas conforme suas regras, sem duplicar itens importantes únicos ou repetir automaticamente recompensas de conclusão. Não confundir uma nova ocorrência legítima de inimigo com a reabertura da interface de um loot já concedido.

Como o respawn depende da conclusão, ele não resolve o caso de uma quest que só pode ser concluída após obter um item aleatório de um inimigo já derrotado. Validar essa dependência ao especificar a quest e estabelecer uma forma de obtenção que não bloqueie a progressão, sem presumir automaticamente uma chance de drop.

Verificar os itens de missão ao concluir uma etapa e ao iniciar a próxima, conforme QUESTS.md. A recuperação de inconsistências deve respeitar entregas e consumos legítimos, sem duplicar drops ou recompensas.

Usar configurações iniciais de referência da wiki quando houver dados aplicáveis, documentando conversões para os seis slots. Valores ausentes devem ser provisórios e identificados. Refinar o balanceamento com testes do jogo, sem inventar que a wiki define este modelo de slots.

A recuperação de item obrigatório ausente deve reativar seu evento-fonte enquanto a obrigação estiver ativa, conforme QUESTS.md; isso independe do respawn comum posterior à conclusão. Não duplicar recompensas já concedidas.

A sobreposição foi resolvida pela regra de no máximo um equipamento: a raridade qualifica o equipamento concedido, em vez de criar automaticamente um segundo equipamento pelo slot raro. Documentar o sorteio e a conciliação das categorias na feature. O limite se aplica ao loot individual de origem; uma apresentação agregada deve preservar a origem de cada resultado.

## Configuração e cálculo

Registrar para cada inimigo as regras de cada slot: recompensas elegíveis, chance de ocorrência, quantidade ou faixa de quantidades e condições aplicáveis. No slot de quest, registrar também o vínculo com a quest e a condição necessária para o item ficar elegível.

O cálculo das categorias deve respeitar suas condições próprias e o limite global de equipamento. A ausência de uma quest elegível deve afetar o respectivo slot, sem cancelar o cálculo dos demais.

Montar listas de equipamentos e itens possíveis por faixa de dificuldade do inimigo. Armas podem manter categoria própria para configuração, mas contam no mesmo limite de um equipamento. A lista concreta e o peso de cada entrada serão derivados das fontes e ajustados nos testes. Livros de magia podem cair de inimigos ou baús; sua disponibilidade deve observar a dificuldade do inimigo ou da dungeon.

A pequena chance de raridade e o limite de equipamento estão confirmados. Não criar outros limites ou novas categorias por associação. Registrar se haverá item raro não equipável e como será apresentado, sem permitir que essa classificação burle o limite de equipamentos.

## Exibição e coleta

Ocultar slots vazios na interface de loot, exibindo apenas recompensas efetivamente geradas. Manter internamente a categoria e a origem de cada resultado, mesmo quando a apresentação não mostrar posições vazias.

Aplicar a linguagem visual de INTERFACE.md: ícones, descrições e quantidades cabíveis. Ouro deve apresentar a quantidade obtida; itens devem apresentar suas quantidades quando aplicável. Não exibir uma recompensa de quantidade zero como loot disponível.

A coleta é automática. Conceder os resultados uma única vez e informar o conteúdo recebido, ocultando slots vazios. O momento exato do cálculo, a apresentação por inimigo ou consolidada por batalha e o tratamento de eventual limite de inventário serão detalhados na feature. A interface deve respeitar as regras de acesso rápido sem presumir uma modalidade de coleta.

Ao implementar, garantir que reabrir a interface ou repetir uma interação não recalcule indevidamente o mesmo loot nem conceda a mesma recompensa mais de uma vez.

## Critérios de aceitação

- As categorias são configuráveis por inimigo, com condições próprias e conciliação que garante no máximo um equipamento por loot.
- Configurações controladas demonstram ouro, consumíveis e item de quest coexistindo quando elegíveis, sem conceder mais de um equipamento mesmo quando vários candidatos equipáveis são sorteados.
- Um slot vazio não interfere nas recompensas dos demais.
- O slot de quest respeita as condições do inimigo e da quest especificadas para o teste.
- A interface oculta slots vazios e mostra ícones, descrições e quantidades correspondentes aos resultados.
- O cálculo e a concessão não são repetidos indevidamente ao reabrir ou atualizar a interface.
- Os cenários com nenhum resultado e com vários resultados são tratados sem erros.

Implementação M01-13 e testes técnicos em LOOT_M01_13.md e evidencias/m01-13; balanceamento definitivo e testes físicos pendentes. A configuração inicial adapta fontes de maneira identificada; seguir PLUGINS.md.


## Resolução M01-13

Mantida a definição existente de loot individual de origem: limite de uma peça por inimigo, não por batalha. Resumo agregado não perde origem no recibo. Gate low-quality item, candidatos arma/armadura e raridade substitutiva explicitados em LOOT_M01_13.md. Coleta automática após vitória, sem pagamento paralelo nativo; EXP preservada uma vez. Reserva persistente para excedentes, sem perda silenciosa no limite. Chave de MQ01 mantém evento-fonte na cela, sem drop aleatório obrigatório; integração de fonte em tabela validada somente no laboratório. Raridade2% e4 variantes +1 são balanceamento provisório, não dados do original. Esta seção substitui indefinições históricas sobre momento/resolução/apresentação/capacidade.

## REF05 — pesquisa de drops por espécie

Registro único da pesquisa documental REF05, uma subseção por espécie. **Nenhuma tabela, chance, valor, item ou recompensa foi alterado por esta pesquisa**; `data/` e `js/` permanecem como estavam na base indicada em cada subseção. Ausência de evidência não prova ausência de drop. Percentuais atribuídos ao original são apresentados como dados publicados pelas fontes; os valores vigentes do projeto são identificados separadamente como adaptações.

**Integração documental:** as três entregas identificadas nas subseções foram reunidas em `feature/m02-integracao-pesquisas-drops`, baseada em `origin/develop 60c7911b687d0ac71efc5f0fcbc2beee9f86708a`. Um único cabeçalho REF05 e uma base comum foram preservados; as subseções seguem rato → goblin → esqueleto. Esta integração revisa redação/atribuições e referências, sem executar as verificações de dados propostas. **REF05, REF05-C e M02-BAL continuam abertos; testes manuais adiados e nenhuma aprovação de mudanças futuras nas recompensas é inferida.**

### Mecânica genérica de criaturas — base comum às subseções

Fontes registradas pelos autores como consultadas em 20/12/2026. **Não reconsultadas nesta integração**, sem nova pesquisa, leitura ou descompactação do executável:

- **UESP, [Arena:Monsters](https://en.uesp.net/wiki/Arena:Monsters)** (cópia no acervo local: `doc/wiki/Arena_Monsters - UESP Wiki - The Unofficial Elder Scrolls Pages.pdf`, não versionado): cada criatura tem linha *Loot*. Não há legenda explicando a origem dos percentuais nem dependência de nível.
- **UESP, [Arena Mod:Technical Reference](https://en.uesp.net/wiki/Arena_Mod:Technical_Reference)**, seções *Sort Order* e *Game Code*: "MONSTER LOOT TYPE: Gold, Magic Item or Potion, Base Weapon or Armor, Magic Weapon or Armor"; "Monster Loot Chance | 0x3B139 | BYTE (array) First 4 bytes are for Rat". O executável a que o offset se refere não é identificado na página.
- **UESP, [Arena talk:Monsters](https://en.uesp.net/wiki/Arena_talk:Monsters)**, seção *Monster Loot Chance and no corpse* (Satribe, 05/03/2021): "In the game code there are four bytes for each monster", na ordem acima; os valores de ouro "peaking at 25%". Discussão de usuário, não documentação oficial.
- **OpenTESArena** (reimplementação de código aberto baseada no executável), `main` em `db340fcd27dd3725d924606015a5923f7391a94b`: `data/exe/acdExeStrings.txt` (`CreatureLevels=0x3E669`, `CreatureLootChances=0x37605` no ACD.EXE descompactado); `src/Assets/ExeData.h` (`creatureLevels[24]`, `creatureLootChances[24] // Accessed by 1-based races`); `src/Entities/CreatureDefinitionLibrary.cpp` (`lootChancesIndex = creatureIndex + 1`); `src/Entities/ArenaEntityUtils.cpp` (`getCreatureGold`, `getCreatureHasMagicItem`, `getCreatureHasNonMagicWeaponOrArmor`, `getCreatureHasMagicWeaponOrArmor`, `getCreatureNonMagicWeaponOrArmor`, `getCreatureItemQualityThreshold`); `src/Entities/EntityChunkManager.cpp` e `src/Interface/GameWorldUiMVC.cpp` (itens gerados no inventário da criatura; ouro ao interagir pela primeira vez com o corpo).

| Tipo | Conteúdo |
| --- | --- |
| **Estrutura descrita pelas fontes** | A referência técnica e a discussão da UESP descrevem quatro chances em bytes por criatura: ouro; item mágico ou poção; arma/armadura comum; arma/armadura mágica. O OpenTESArena também modela **tabela por espécie** e **algoritmo genérico**. Essa convergência orienta a pesquisa; não constitui verificação própria dos registros ou do comportamento da instalação original. |
| **Comportamento descrito no OpenTESArena** (reimplementação; não confirmado no original pelo projeto) | Ouro: `1+rand(100) <= chance` e depois uma segunda rolagem `rand(101) >= chance`; quantidade `(1 + rand(10)) × (nível da espécie + 1)`, entregue ao revistar o corpo. Item mágico/poção só se nível > 2; arma/armadura mágica só se nível > 6; arma/armadura comum sem exigência de nível, com qualidade limitada por `nível + 1`, e comentário de que criaturas sem magia recebem apenas equipamento permitido ao Mago (adaga, cajado ou broquel). O nível usado é o da própria espécie (`CreatureLevels`), não da masmorra ou do jogador. |
| **Interpretação** | Sob a fórmula registrada do OpenTESArena, os intervalos publicados pela UESP seriam compatíveis com goblin de nível 1, ghoul de nível 6 e orc de nível 3; esses níveis são **inferências**, não leituras confirmadas da instalação. A associação de "low-quality item" ao terceiro byte (arma/armadura comum) também é interpretação. Se o percentual publicado corresponder ao byte usado nessa leitura, a dupla rolagem da reimplementação produziria ocorrência efetiva menor. A relação entre percentual publicado, byte e probabilidade efetiva **não foi confirmada** no original nem medida. |
| **Divergência entre fontes** | UESP: "First 4 bytes are for Rat". OpenTESArena: índice da espécie **+ 1** ("1-based"). As convenções de início/índice parecem divergir. Falta conferir versão, endereço-base e eventual registro reservado antes de concluir que há deslocamento de uma espécie ou escolher uma leitura. **Não resolvido.** |
| **Desconhecido** | Valores brutos dos 24 registros no ACD.EXE da instalação do projeto (identificada na pesquisa como versão 1.07 CD, sem nova conferência nesta integração); nível de cada espécie; ausência de corpo por espécie (`CreatureHasNoCorpse`) para as espécies desta pesquisa. |
| **Verificação futura proposta pelos autores — não executada nesta integração** | Com o leitor/descompactador já usado nas pesquisas de ACD.EXE (somente leitura), extrair 24×4 bytes em 0x37605 e 24 bytes em 0x3E669 e alinhar o índice pelos valores já publicados de goblin (19/25, 2–20), orc (25%, 4–40), ghoul (24%/5%, 7–70) e minotauro (25%, 6–60). Comparar os resultados com as duas convenções de índice, a versão/endereço do executável e possíveis registros reservados; só então avaliar se o alinhamento é inequívoco e permite identificar as espécies sem dados. Trata-se de uma proposta de verificação dos dados, não de um resultado já obtido ou de autorização para mudar recompensas. |

**Adaptação do projeto, para comparação:** `ArenaLoot.json` usa seis slots configurados por inimigo (LOOT.md) e sorteio único por categoria; não reproduz a dupla rolagem de ouro, a dependência de nível nem o corpo revistável. Essa é decisão de projeto já registrada, não divergência a corrigir nesta pesquisa.

### Rato (`Enemies` 1)

Base autoral da pesquisa: `origin/develop` `8b76f85ecff0e09f7994e797b02268d8829c96f1`, branch `feature/qualidade-ref05-drops-rato`, entrega `e3d5d51d4256a8a5b71dc7ad7bd4fa0dfb55355b`.

| Tipo | Registro |
| --- | --- |
| **Fontes e localização** | `Arena_Monsters - UESP Wiki - The Unofficial Elder Scrolls Pages.pdf` (acervo local `doc/wiki/`, não versionado) p.17 (já citada em [LOOT_M01_13.md](LOOT_M01_13.md)); [Arena:Monsters](https://en.uesp.net/wiki/Arena:Monsters), entrada *Rat*; [Arena:Rat](https://en.uesp.net/wiki/Arena:Rat); seção comum acima. |
| **Dados publicados pela UESP** | Vida 1–6, dano 1–4, EXP Vida×5+35 (40–65), transmite doença. Linha *Loot* **vazia**, apenas com "(?)" que leva à categoria *Pages Missing Data*. A página individual tem o mesmo campo vazio. Sem nível informado. |
| **Pode deixar loot?** | **Não confirmado.** Nenhuma fonte consultada afirma que pode nem que não pode. O "(?)" indica dado faltante, não zero. |
| **Categorias confirmadas** | Nenhuma. Como toda criatura, o rato teria um registro de quatro bytes na tabela genérica, mas seus valores não estão publicados. |
| **Ouro e quantidade** | Não confirmado. Se houver chance de ouro, a quantidade dependeria do nível da espécie pela fórmula do OpenTESArena; nível do rato desconhecido. |
| **Equipamentos, materiais, livros, poções** | Não confirmados. Item mágico/poção exigiria nível > 2 e arma/armadura mágica nível > 6 (OpenTESArena); não se pode concluir sem o nível. |
| **Condições** | Segundo OpenTESArena, dependem apenas do nível da espécie, não da masmorra, dificuldade ou localização. Não verificado para o rato. |
| **Específica ou genérica** | Valores específicos da espécie dentro de tabela/algoritmo genéricos. |
| **Interpretação** | A referência técnica da UESP atribui os primeiros quatro bytes ao rato; essa atribuição é justamente uma das leituras em divergência, não um alinhamento já confirmado. Ela pode servir à verificação futura. Nenhuma probabilidade é inferida. |
| **Adaptação atual do Arena** | `data/ArenaLoot.json`, inimigo 1: todas as chances 0 (ouro 0, poções 0, `gearChance` 0, raros 0), `difficulty: lowest`, `source: "Monsters p.17: loot unknown (?). Zero rewards is provisional."`; `Enemies.json` 1: `gold` 0, EXP 15. Já documentado em [LOOT_M01_13.md](LOOT_M01_13.md) e [REVISAO_OURO_RARIDADE_M01_20.md](REVISAO_OURO_RARIDADE_M01_20.md) como conservador, **não como prova de ausência**. |
| **Divergência de loot demonstrada** | Não estabelecida para loot: faltam dados para demonstrar divergência ou equivalência. A configuração vazia continua provisória; não comprova ausência de recompensa. |
| **Ponto para revisão futura** | Ler os bytes do rato no ACD.EXE (procedimento da seção comum). Se o alinhamento estiver confirmado e os quatro bytes de loot forem zero, o vazio atual passa a ter suporte nesse registro; se houver ouro/arma comum, a decisão de adaptar fica para REF04/REF05-C, sem alteração automática. |

### Goblin (`Enemies` 2)

Base autoral da pesquisa: `origin/develop` `8b76f85ecff0e09f7994e797b02268d8829c96f1`, branch `feature/qualidade-ref05-drops-goblin`, entrega `4359d30d4c903b3763a78af9d7b167f0a5ea8fe0`. Consultas em 20/12/2026.

| Tipo | Registro |
| --- | --- |
| **Fontes e localização** | `Arena_Monsters - UESP Wiki - The Unofficial Elder Scrolls Pages.pdf` (acervo local `doc/wiki/`, não versionado) p.6 (já citada em [LOOT_M01_13.md](LOOT_M01_13.md)); [Arena:Monsters](https://en.uesp.net/wiki/Arena:Monsters), entrada *Goblin*; [Arena:Goblin](https://en.uesp.net/wiki/Arena:Goblin), campo *Loot*; OpenTESArena `db340fc`, `ArenaEntityUtils.cpp` (`getCreatureGold`, `getCreatureHasMagicItem`, `getCreatureNonMagicWeaponOrArmor`, `getCreatureItemQualityThreshold`) e `EntityChunkManager.cpp`. |
| **Dados publicados pela UESP** | Vida 1–8, dano 1–5, EXP Vida×5+60 (65–100). *Loot*: "19% chance of 2 - 20 gold" e "25% chance of a low-quality item". Sem dependência de nível, local ou dificuldade mencionada; sem livros, poções, materiais ou item específico citados. |
| **Pode deixar loot?** | **Sim**, segundo a UESP. |
| **Categorias confirmadas** | Ouro; "low-quality item". Item mágico/poção e arma/armadura mágica: **não informados** pela UESP (não equivale a zero). |
| **Ouro e quantidade** | 19% e 2–20 conforme UESP. Distribuição dentro do intervalo não informada pela UESP. |
| **Equipamentos, materiais, livros, poções** | Apenas "low-quality item", sem tipo. Nenhum livro, poção ou material sustentado. |
| **Interpretação** (apoiada no OpenTESArena, não conferida no executável pelo projeto) | 2–20 seria compatível com `(1..10) × (nível+1)` se o nível da espécie fosse **1**, valor inferido e ainda não confirmado na instalação: nessa hipótese, ouro em múltiplos de 2. "Low-quality item" corresponde ao byte de arma/armadura comum (25), com qualidade limitada a `nível+1 = 2`; segundo comentário do código, criaturas sem magia só recebem itens permitidos ao Mago (adaga, cajado ou broquel). Sob essa hipótese de nível 1 e as regras da reimplementação, item mágico/poção (nível > 2) e arma/armadura mágica (nível > 6) **não seriam sorteados**, qualquer que fosse o byte. Isso não confirma uma restrição do goblin original. Se o 19% publicado for o byte utilizado nessa leitura, a dupla rolagem do OpenTESArena produziria ocorrência efetiva menor; essa associação permanece não verificada. Nada disso foi medido. |
| **Condições** | Valores da espécie em tabela/algoritmo genéricos; segundo OpenTESArena dependem só do nível fixo da espécie, não da masmorra. |
| **Específica ou genérica** | Chances específicas do goblin; geração dos itens por algoritmo genérico de criaturas. |
| **Adaptação atual do Arena** | `data/ArenaLoot.json`, inimigo 2: ouro 19%/2–20 (sorteio único, qualquer inteiro); `gearChance` 25% → Adaga (`Weapons` 1) ou Couraça de couro (`Armors` 1); poções 8% (Cura/Restaurar poder/Vigor, pesos 3/1/2); livro 1% (Cura ou Dardo de fogo); variantes raras retiradas; `source: "Monsters p.6: gold19%/2-20, low-quality item25%; remaining conversions provisional."`. `ArenaQuests.json` usa `treasureTableEnemyId: 2`: os tesouros reutilizam esta tabela. |
| **Divergência de loot demonstrada** | Os números configurados de ouro (19%/2–20) e item (25%) coincidem com os publicados pela UESP; isso não demonstra equivalência do algoritmo ou da probabilidade efetiva no original. Poções 8% e livro 1% são adaptações do projeto, não dados originais confirmados. |
| **Pontos para revisão futura** | (1) Poção e livro não têm sustentação na fonte e, sob a regra do OpenTESArena e a hipótese de nível 1, não ocorreriam nessa reimplementação; falta confirmar a relação com o goblin original; decidir em REF04/REF05-C se continuam como adaptação. (2) Couraça de couro não está entre adaga/cajado/broquel do comentário do OpenTESArena; não confirmado no original. (3) Ouro em qualquer inteiro versus múltiplos de 2: diferença de distribuição a verificar no original, sem classificação de impacto no balanceamento nesta pesquisa. (4) Qualquer ajuste nesta tabela também muda os tesouros que a usam por referência. Nenhuma mudança proposta sem confirmação dos bytes (verificação no ACD.EXE descrita na seção comum). |

### Esqueleto (`Enemies` 4)

Base autoral da pesquisa: `origin/develop` `8b76f85ecff0e09f7994e797b02268d8829c96f1`, branch `feature/qualidade-ref05-drops-esqueleto`, entrega `15911f42919275f092506b421710e02baf4079e6`. Consultas em 20/12/2026.

| Tipo | Registro |
| --- | --- |
| **Fontes e localização** | `Arena_Monsters - UESP Wiki - The Unofficial Elder Scrolls Pages.pdf` (acervo local `doc/wiki/`, não versionado) pp.17–18 (já citada em [SKELETON_M02.md](SKELETON_M02.md)); [Arena:Monsters](https://en.uesp.net/wiki/Arena:Monsters), entrada *Skeleton*; [Arena:Skeleton](https://en.uesp.net/wiki/Arena:Skeleton); [Arena talk:Monsters](https://en.uesp.net/wiki/Arena_talk:Monsters), seções *Skeleton*, *Conflicting In Game Data* e *Monster Loot Chance and no corpse*; Player's Guide PDF88/impresso 80 já citado em [SKELETON_M02.md](SKELETON_M02.md); [seção comum acima](#mecânica-genérica-de-criaturas--base-comum-às-subseções). |
| **Dados publicados pela UESP** | Vida 25–45, dano 2–16, EXP Vida×15+250 (625–925), metade do dano de adagas, espadas, machados e arcos. Linha *Loot* **vazia**, apenas "(?)" para *Pages Missing Data*; página individual idêntica. A discussão específica de Skeleton citada pelo autor relata EXP (média de 856,5 em 23 vitórias, atribuída ao usuário Kalevala em 2011), sem tabela de loot; a discussão genérica de chances está separada na seção comum. Sem nível informado. |
| **Pode deixar loot?** | **Não confirmado.** Nenhuma fonte consultada afirma nem nega. |
| **Corpo** | A nota do Codex Scientia citada na discussão lista quem "vaporize after being killed" (fantasmas, wraith, homunculus, firedaemon, vampiro, lich); **o esqueleto não aparece**. Interpretação do autor: provavelmente deixa corpo revistável; a ausência nessa lista, porém, não confirma isso nem prova existência/ausência de loot. A tabela `CreatureHasNoCorpse` não foi verificada. |
| **Categorias, ouro e quantidade** | Não confirmados. Haveria um registro de quatro bytes na tabela genérica, de valor não publicado. A quantidade de ouro dependeria do nível da espécie, desconhecido. |
| **Equipamentos, materiais, livros, poções** | Não confirmados. A espada do sprite **não** foi usada como evidência de drop. |
| **Condições** | Segundo OpenTESArena, só o nível fixo da espécie (item mágico/poção > 2; arma/armadura mágica > 6). EXP alta não permite deduzir o nível. |
| **Específica ou genérica** | Valores específicos da espécie em tabela/algoritmo genéricos. |
| **Adaptação atual do Arena** | `data/ArenaLoot.json`, inimigo 4: todas as chances 0, `difficulty: "campaign exemplar; item/gold loot unknown, deliberately empty"`; `Enemies.json` 4: `gold` 0, EXP 50 (adaptação, não a fórmula original). [SKELETON_M02.md](SKELETON_M02.md) já registra o vazio como decisão provisória por loot desconhecido. Esqueletos aparecem em vários encontros de Stonekeep, então uma mudança futura afetaria a economia da dungeon. |
| **Divergência de loot demonstrada** | Não estabelecida para loot; valores e corpo revistável continuam sem confirmação, e o vazio atual permanece provisório. |
| **Ponto para revisão futura** | Ler o registro do esqueleto em 0x37605, seu nível em 0x3E669 e `CreatureHasNoCorpse` no ACD.EXE, com o alinhamento de índice descrito na seção comum. Até lá, manter o vazio como provisório e não como ausência comprovada. |
