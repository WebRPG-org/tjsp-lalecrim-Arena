# Spellsword no piloto Hammerfell39 — integração técnica

Conjunto visual aprovado e cadastro funcional concluídos para **piloto opcional exclusivamente debug/RAM**. Não é fidelidade ao Spellsword original, balanceamento aprovado ou perfil definitivo da campanha. Testes manuais integrados e M02-BAL permanecem adiados.

## Base, autorização e histórico

Feature `feature/integracao-hammerfell39-spellsword`, base develop `4a81915f96eac6f88f3a949152117edd51d11475`, preparação publicada em `61ffbe0`. O responsável resolveu explicitamente o bloqueio: reutilizar exatamente o perfil técnico do Mage, atributos e repertório Atacar+Dardo de fogo, somente para teste. Autorização e contagens fixadas no contrato antes do cadastro, commit `2b3f1a2`. Não foi necessário mudar regras ou inventar habilidade.

Aprovados: poses combate/mapa `c653c9d`, caminhada `03f1d76`, espada `f52b23d`, conjuração `0dde536`, dano `56f1d51` e queda **v02 `bb046de`**. Queda v01 `e490b90` reprovada e excluída do runtime. Aprovações artísticas não equivalem à avaliação manual integrada.

## Cadastro e ocorrências

| Contrato | Configuração técnica |
|---|---|
| Identidade | Enemy20, Troop21, nome Spellsword; membro próprio, arrays/objetos independentes do Mage19/Troop20 |
| Parâmetros MV | Vida40, Mana24, ATQ10, DEF5, MAG4, MDF3, AGI8, SOR5; mesmos traits e90% de acerto físico do Mage técnico |
| Ações | Skill1 Atacar e skill10 Dardo de fogo, condições/rating nativos copiados; custo físico0, magia6 de Mana; sem novo repertório/IA |
| Recompensas | Mesma configuração técnica vazia do Mage: EXP0/ouro0; coleta automática e recibos por origem preservados |
| Perseguição | Cópia independente do Mage: habilitada,5/10tiles, velocidade4; regras compartilhadas e200ms/4tiles de agrupamento intactos |
| Renderização | Célula192×160, apoio152, orientação esquerda sem espelhamento; caminhada64×80/apoio76/S-O-L-N |
| Motions | Espera1, espada4, conjuração4, dano4, queda v02 com6 quadros; `skillMotions[10]=cast` |
| Efeito nativo | Espada gate quadro2/tick24; magia quadro2/tick22. Uma chamada de custo e uma aplicação por alvo; nenhum efeito/custo aplicado pelo exportador |
| Derrota | Não repetida, último frame5/tick86 permanece caído; remoção/coleta automática continuam no fluxo existente, sem cadáver de mapa |

| Origem | MIF de spawn | Map026 | Evento |
|---|---|---|---:|
| `hammerfell39.sample.1.1` | (8,24) | (168,75) |150|
| `hammerfell39.sample.3.1` | (26,6) | (114,21) |151|
| `hammerfell39.sample.4.1` | (26,14) | (114,45) |152|
| `hammerfell39.sample.5.1` | (28,25) | (108,78) |153|
| `hammerfell39.sample.6.1` | (34,25) | (90,78) |154|

Total14 exemplares: quatro ratos, quatro goblins, Mage e cinco Spellswords. Dez sorteios/spawns preservados; os cinco novos eventos foram acrescentados após os nove anteriores, sem renumerar. Mage continua evento149/MIF(59,28)/Map026(15,87). Geometria, camadas/regiões,14portas,11objetos,água e posições anteriores intactas. Nenhuma ligação com campanha ou mundo.

## Pixels e reconstrução

Sete PNGs conferidos por SHA/dimensões antes de copiar dos commits fixos. Entradas em `art/approved/spellsword-runtime-v01`, manifesto [approved-sources.json](arte/spellsword-runtime-v01/approved-sources.json). Atlas `img/enemies/Arena_Combat_spellsword_v01.png`1152×800: cinco linhas de espera/espada/conjuração/dano/queda v02; cada região coincide exatamente com RGBA aprovado. Caminhada `img/characters/$Arena_spellsword_walk_v01.png` é cópia binária da aprovada. Nenhuma geração, redimensionamento, máscara ou espelhamento. Nenhum mestre, GIF, prancha ou servidor copiado ao runtime.

Builder usa deepcopy do Mage; novo ID/nome/notas próprios e anotações de origem provisória nos dados/documentação, sem texto técnico no fluxo normal do jogador. Dados do Mage e anteriores são comparados integralmente com a base. [Perfil](arte/spellsword-runtime-v01/profile.json) e [manifesto](arte/spellsword-runtime-v01/runtime-exports.json).

```powershell
python tools/build-spellsword-runtime.py
node tools/build-hammerfell-dungeon39.cjs
python tools/check-spellsword-runtime.py
node tools/test-hammerfell39-spellsword.cjs
node tools/test-hammerfell-dungeon39.cjs
node tools/verify-delivery.cjs --root . --base 4a81915f96eac6f88f3a949152117edd51d11475 --delivery HEAD --contract tools/delivery-contracts/hammerfell39-spellsword.json --format text
```

Runners usam `ARENA_TEST_BASE`, `ARENA_PYTHON`, `ARENA_PLAYWRIGHT` e `ARENA_EVIDENCE_DIR` conforme os contratos existentes. Dependências já instaladas compartilhadas; portas efêmeras/contextos descartáveis, sem usar8774 ou perfis pessoais. Duas reconstruções combinadas determinísticas e conferência independente de fonte/projeção/IDs/frames. Nenhum framework novo ou modificação do auxiliar compartilhado.

## Verificações funcionais

Resultado em [funcional/resultado.json](evidencias/hammerfell39-spellsword-integracao/funcional/resultado.json): cinco ocorrências sem duplicação; quatro direções/12quadros em `Game_Event.moveStraight`; ações **nativas forçadas** por `Game_Action/BattleManager`, não simples chamadas de frame. RNG fixo e recursos/HP da fixture tornam a sequência reproduzível sem mudar tabelas, fórmulas, probabilidades configuradas ou código do jogo.

No encontro individual, alvo Actor1: ataque físico16de dano, Mana24→24, `strike` quadro2/tick24; Dardo5de dano, Mana24→18, `cast` quadro2/tick22. São valores da fixture, não avaliação de balanceamento. Instrumentação contou uma chamada de uso e uma aplicação por ação/alvo. Mana insuficiente bloqueou Dardo e manteve Atacar. Recebimento de ataque nativo mostrou reação sem cancelar ações. Derrota foi causada por ataque nativo contra HP1 controlado; seis fases e último frame5 após término86, sem voltar à espera.

Vitória individual e grupo Rato/Goblin/Spellsword: origens distintas, formação sem espelhamento do Spellsword, derrotas/EXP/recibos únicos; tentativa repetida de recompensa sem duplicação; guardar/carregar RAM preservou derrota. Mage também executou ataque e Dardo nativos, custos/efeitos únicos e mesmos descritores. Fixture final1HP chegou a Game Over por golpe nativo. Nenhum erro de página ou recurso ausente na execução funcional final.

A fase anterior em `browser/resultado.json` é **histórica e visual-only**: somente carregamento e `Sprite.setFrame`, não prova de combate. O bloqueio nela foi resolvido pela autorização atual. Falha antiga de teclado da fixture está em `browser/tentativas-automacao.json`; não foi corrigido o jogo para passar.

Implementação funcional em `c23b494`; o contrato foi ampliado previamente em `66dfe77` somente para a exceção explícita de framecounts do Enemy20 no validador existente. Mantidas expectativas anteriores, baselines e checks; validador de movimentos passou para16identidades/20inimigos e teste puro de timeline passou. [Auditoria de preservação](evidencias/hammerfell39-spellsword-integracao/auditoria.json).

## Acesso e isolamento

**Título → Testes / Debug → Campanha e mapas → Hammerfell dungeon39 opcional RAM**. A primeira origem fica no setor leste/sudeste em Map026(168,75), e as demais seguem a tabela. Sem desbloqueio, destino, viagem, quest, marcador ou menu público. Debug desativado: título normal e APIs técnicas recusadas, segundo runner de isolamento. Salvamento normal bloqueado; somente guardar/carregar em RAM; título/reinício descartam ganhos e estados técnicos.

Corpos persistentes, loot no corpo e reset especial continuam backlog futuro. WARDROBE sem distribuição/nichos pendentes; cenário combinado, outras criaturas e seleção mundial separados. Claude pausado; manual/M02-BAL adiados. Pages congelado em `mq02-test-42bd59e`, sem deploy, tag, release ou fechamento de marco.

Resultado de [isolamento](evidencias/hammerfell39-spellsword-integracao/isolamento/resultado.json):14checks, Chrome159, entrada pelo hub com teclado,14portas por ambos os lados,9065/9072tiles acessíveis (sete bases sólidas existentes), RAM, vitória/recibos, campanha controlada atual salva/retomada antes e depois com estado e bytes de armazenamento iguais, reinício descartando RAM e debug desativado recusando entrada. A primeira tentativa teve timeout ao retomar a fixture antes de entrar no piloto; a reexecução diagnóstica passou sem alterar fluxo do teste ou jogo. Histórico em `isolamento/tentativas-automacao.json`; não se classifica esse timeout como defeito preexistente confirmado.

O verificador local deve ser lido como certificação de escopo/contratos, não suíte completa ou aprovação manual. Conferidos somente checks pertinentes; não houve nova avaliação de balanceamento, original DOS ou save histórico/pessoal.

Verificação final: `technical_pass`, zero divergências obrigatórias; contagens21registros de Enemies(incluindo null)/22de Troops,14encontros e cinco Spellswords, hashes dos PNGs aprovados, campos anteriores/Mage e propostas preservados. [Relatório local](evidencias/hammerfell39-spellsword-integracao/delivery-check.json) identifica a referência verificada `ba0a903`; o commit final de evidências também passa pelo comando antes da promoção. O primeiro contrato tinha uma guarda de arquivo inteiro incompatível com a autorização explícita de acrescentar encontros em Map026/config. [Ajuste documentado](evidencias/hammerfell39-spellsword-integracao/contract-refinement.json): mantidas ancestralidade/assets das propostas e substituída apenas essa guarda por baseline de todas as camadas, eventos anteriores e campos de cenário/sorteio; não houve alteração do verificador ou jogo para passar. Pages online não consultado/publicado.

Para reproduzir os runners desta integração, definir `ARENA_TEST_BASE=4a81915f96eac6f88f3a949152117edd51d11475` e `ARENA_EVIDENCE_DIR=doc/evidencias/hammerfell39-spellsword-integracao/isolamento` no runner geral. Chrome159 e dependências Node/Python já existentes foram utilizados; sem instalar pacotes. Evidências de carregamento técnico anteriores permanecem históricas e separadas das ações nativas desta execução.

## Retenção

Uma worktree `D:/RPG Maker MV/Projects/Arena-worktrees/integracao-hammerfell39-spellsword`, mesmos recursos da preparação. Sem cópias completas por teste, caches duplicados ou saves pessoais. Evidências focalizadas em `doc/evidencias/hammerfell39-spellsword-integracao`. Propostas/fontes aprovadas anteriores preservadas; retirada deste checkout somente após conferir publicação, conteúdo único/ignorado e consumidores, conforme diretiva.
