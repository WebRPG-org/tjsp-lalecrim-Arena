# Spellsword no piloto Hammerfell39 — preparação verificada, ativação bloqueada

**Não integrado em develop/main. Cinco ocorrências ainda não ativas.** O conjunto visual aprovado está preparado e publicado somente na feature, aguardando decisão funcional indispensável. Esta não é entrega funcional concluída.

Branch `feature/integracao-hammerfell39-spellsword`, base `origin/develop 4a81915f96eac6f88f3a949152117edd51d11475`; main conferida em `37b955b4c478d9166eff6d1c2b599ed1c66adf04`. Worktree única `D:/RPG Maker MV/Projects/Arena-worktrees/integracao-hammerfell39-spellsword`. Contrato e hashes fixados antes de copiar imagens, em `0708002`.

## Aprovações e material preparado

Registrada a aprovação expressa da queda v02 `bb046de1e52a9a9f6099609135b8134a2d49af1c`. Permanecem as aprovações de poses combate/mapa `c653c9d`, caminhada `03f1d76`, espada `f52b23d`, conjuração `0dde536` e dano `56f1d51`. Queda v01 `e490b90` reprovada, não copiada ou ativada. Sem nova geração ou alteração de pixels.

As sete imagens foram lidas de commits fixos e conferidas por SHA-256/dimensões **antes da cópia**. Entradas reproduzíveis em `art/approved/spellsword-runtime-v01/`, fora do runtime. O [manifesto](arte/spellsword-runtime-v01/approved-sources.json) fixa referência, caminho original, hash e contrato de cada uma. Nenhum mestre, prancha, GIF, servidor ou ferramenta de preview foi importado para o runtime.

Preparados `img/enemies/Arena_Combat_spellsword_v01.png` (1152×800, cinco linhas: espera, espada, conjuração, dano, queda v02) e `img/characters/$Arena_spellsword_walk_v01.png` (cópia binária da caminhada aprovada,192×320; células64×80, S/O/L/N). Atlas de combate formado somente por translação inteira, sem máscara, escala, espelhamento ou repintura; cada região coincide exatamente com os RGBA aprovados. Células192×160, apoio152 e orientação nativa esquerda. [Perfil visual preparado](arte/spellsword-runtime-v01/profile.json) e [transformações/hashes](arte/spellsword-runtime-v01/runtime-exports.json).

A queda tem seis quadros, sem loop, último quadro permanente no consumidor existente; só a queda v02 consta no atlas. Conjuração conserva o ponto visual no quadro2/tick22; seria um gate de apresentação para uma ação nativa, não código de efeito/custo ou habilidade nova. O perfil está em documentação e **não** em `ArenaBattleMotion.json`: ainda não existe Enemy20/Troop21 ou ação funcional do Spellsword.

## Bloqueio funcional

O gerador documenta cinco Spellswords, mas não há parâmetros, ações/repertório ou tabela própria já cadastrados. Enemy19/Troop20 é o Mage, com perfil provisório expressamente delimitado para ele; Enemy14 é o Warrior físico técnico. A autorização atual exige reutilização e proíbe inventar atributos/magias apenas para preencher cadastro. Por isso não se inferiu automaticamente que o Spellsword deve receber o Dardo de fogo ou os atributos do Mage.

Foi solicitada uma decisão ao responsável: reutilizar exatamente o perfil técnico do Mage (atributos existentes, Atacar e Dardo de fogo), reutilizar o Warrior (somente Atacar, conjuração apenas como apresentação técnica) ou manter somente integração visual até definir o perfil. **Sem resposta, nenhuma opção foi presumida.** Isso não depende de teste manual ou aprovação visual adicional.

IDs20/21 estão livres na base, mas não foram reservados em dados ativos. Ativação, vínculo das ações, dano, recompensas e testes nativos permanecem bloqueados até essa definição. A tabela abaixo identifica as posições preservadas, sem deslocamento/sorteio novo.

| Origem | MIF de spawn | Map026 projetado | Estado |
|---|---|---|---|
| `hammerfell39.sample.1.1` | (8,24) | (168,75) | Pendente de perfil funcional |
| `hammerfell39.sample.3.1` | (26,6) | (114,21) | Pendente de perfil funcional |
| `hammerfell39.sample.4.1` | (26,14) | (114,45) | Pendente de perfil funcional |
| `hammerfell39.sample.5.1` | (28,25) | (108,78) | Pendente de perfil funcional |
| `hammerfell39.sample.6.1` | (34,25) | (90,78) | Pendente de perfil funcional |

A base continua com nove exemplares ativos, incluindo o Mage em MIF(59,28)/Map026(15,87), evento149. Nenhum evento de Spellsword acrescentado. Geometria, portas, água, sorteios, posições, Mage, campanha e mundo intactos.

## Verificações realmente executadas

```powershell
python tools/build-spellsword-runtime.py
python tools/check-spellsword-runtime.py
node tools/test-hammerfell39-spellsword.cjs
node tools/verify-delivery.cjs --root . --base 4a81915f96eac6f88f3a949152117edd51d11475 --delivery HEAD --contract tools/delivery-contracts/hammerfell39-spellsword.json --format text
```

Node/Python já disponíveis no ambiente Codex. Runner usa `ARENA_PLAYWRIGHT` apontando para a dependência existente, sem instalar/copiar node_modules. Servidor efêmero próprio e contexto Chrome descartável, sem usar porta8774 ou perfil/saves pessoais.

- Reconstrução **antes** de alterar: o gerador vigente reproduziu Map026/configuração/MapInfos versionados. Sem alteração de origem, sem reconstrução de campanha ampla.
- Sete fontes coincidem byte a byte com commits aprovados; cinco linhas do atlas coincidem com pixels aprovados, caminhada é cópia binária, dimensões/quadros/descritores/facing e cinco posições conferidos. Reconstrução do atlas determinística.
- Navegador: entrada real pelo hub com teclado; PNGs carregados/decodificados; frames técnicos percorridos por `Sprite.setFrame`, sem battler, ação, magia, custo ou resultado do Spellsword. A captura de queda está identificada como chamada técnica, não combate.
- Mage existente preservado; salvamento normal recusado; guardar/carregar em RAM e descarte ao título; armazenamento do contexto igual antes/depois. Debug desativado em outro contexto: só comandos normais no título e API de início recusada. Nenhum erro de página ou recurso ausente na execução final.
- Uma primeira tentativa de automação perdeu o Enter por não mantê-lo durante atualizações MV; a fixture foi corrigida para o helper de frames usado pelos runners existentes. Registro em `browser/tentativas-automacao.json`, falha histórica em `browser/falha.json`, resultado final em `browser/resultado.json`; nenhum código do jogo foi alterado para passar.

**Não executados:** caminhada de um Spellsword cadastrado, ações nativas do Spellsword, dano, derrota, recompensas ou grupo com ele; não há cadastro funcional. Não se apresenta chamada de frame como prova desses fluxos. Não foi repetido o teste de campanha inteira nem a suíte do Mage já integrado, porque seus componentes não mudaram. Não se alegam saves históricos, compatibilidade nova, aprovação manual ou balanceamento.

Verificador local: `technical_pass`, zero divergências obrigatórias de escopo, arquivos/campos protegidos, pixels aprovados e propostas declaradas. O relatório versionado refere-se à preparação `2bfbdfb`; a revisão final após evidências também é verificada. O status certifica somente a preparação visual declarada, **não** ativação ou sucesso funcional. Consulta online do Pages não executada. Map026/configuração/MapInfos não têm diff funcional ou de conteúdo Git; diferenças temporárias de final de linha da reconstrução inicial foram normalizadas pelo índice, sem perda de alterações alheias.

## Preservação e próximo passo delimitado

Sem promoção para develop/main enquanto faltar a decisão e as verificações funcionais correspondentes. A feature preserva o trabalho já verificável para retomar sem refazer imagens. Após a escolha, completar cadastro/configuração e as cinco ocorrências pelo gerador, executar os checks focais e só então promover pelo Git Flow autorizado.

Piloto continua exclusivamente **Título → Testes / Debug → Campanha e mapas → Hammerfell dungeon39 RAM**; nenhuma ligação com campanha, viagem, mapa mundial ou menus públicos. Corpo de mapa, loot no corpo, reset especial e demais adaptações permanecem backlog. WARDROBE sem distribuição, nichos físicos pendentes. Propostas visuais de cenário, outras criaturas e seleção mundial separadas. Claude pausado; testes manuais integrados/M02-BAL adiados. Pages congelado em `mq02-test-42bd59e`, sem deploy, tag ou release.

Worktree retida como trabalho ativo bloqueado, sem limpeza geral ou duplicação de caches. Evidências/capturas somente na pasta desta entrega; nenhum save pessoal consultado. O uso de um perfil técnico ainda não definido não foi decidido pelo verificador, builder ou runner.
