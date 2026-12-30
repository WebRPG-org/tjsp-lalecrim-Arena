# Stonekeep — nove SKEL03 de cenário

Base: develop `d543449085c291de6ef8005e7c9e4397e0b72050`, feature `feature/m02-stonekeep-skel03`. Imagem aprovada em `d7c65bb0bf0e357bb9eaaa6edba87337db81525a`; contrato do protótipo `b04f788a7fa06da27a8dddd1d0fd2568f1e4c6f4` aprovado posteriormente pelo responsável nesta entrega. Aprovação da imagem/contrato não equivale a avaliação manual integrada, que continua adiada.

Somente PNG e contrato aprovados foram incorporados. **Nenhum servidor, controle, bloqueio de save ou adaptador RAM do protótipo foi importado.** Asset ativo `img/characters/!Arena_Stonekeep_Skel03_V01.png`, SHA-256 `29daa69c7dd4d638b686796cf127a8efec99c32ab13425efc63e3e2b975c7aa5`, byte a byte igual à candidata. Sem geração, reexportação, escala, giro, espelhamento, recoloração ou recorte.

## Contrato ativo e colocação

PNG 96×96, crânio a oeste/pés a sudeste; ponto lógico no tile oeste `(x,y)`, offset (+24,0), âncora local (48,96), limite inferior do desenho y94. Bbox alfa `[8,60,88,94]`, extensão 80×34; a arte fica dentro da fileira de piso, com 8 px laterais/2 px inferiores de margem. Câmera ortogonal, sem alteração de planta, arquitetura ou motor.

Um evento visual por ocorrência, `collision="flat"`, prioridade 0/through=true, estático e abaixo dos personagens. Duas células **visuais**, nenhuma sólida ou collider auxiliar na segunda célula. Lista somente com terminador 0, sem interação, mensagem, loot, recompensa ou animação. Transitabilidade é adaptação aprovada, não comprovação da física original. Não é inimigo nem parte de sistema de cadáveres; DEADBODY coletáveis preservados.

O consumidor ativo de SKEL01 foi reutilizado com identidade explícita `skel03` no contrato de frame único. A validação do gerador aceita as duas identidades autorizadas, mantendo as mesmas exigências 96×96/offset24,0/flat/um evento. SKEL01, TABLE1 e TABLE3 conservam identidade, pixels, frames, offsets e comportamento; não há consumidor técnico no jogo.

## Nove conferências individuais

[Fontes originais, FLOR, vizinhanças e conflitos](evidencias/stonekeep-skel03-campanha/fontes.json). Cada registro confirmado no inventário e na leitura somente leitura de `39699021.MIF`, SHA-256 `4eb604e21b1b73c3fa85c1a544588d6a847a9cff496c4efab9f1b313b8b7d45b`, usando o leitor existente e comparando ao cache canônico. STKEEP1.INF flat45/MAP1 `0x802d`. Projeção `Map015=(3+3×(89−MIF.X),3+3×MIF.Y)`, X espelhado.

As duas células visuais têm piso seco/região4, passagem compatível e nenhum evento anterior sobre elas. Todas foram conferidas na base vigente, inclusive as seis que ficaram fora do protótipo. Não houve deslocamento de origem ou alteração de cenário para encaixar a imagem.

| MIF | Map015 oeste/leste visual | Evento | Conferência local | Estado técnico |
|---|---|---:|---|---|
| (38,10) | (156,33)/(157,33) | 949 | Piso cinza aberto, sem evento próximo; contraste registrado abaixo | Implementado |
| (34,12) | (168,39)/(169,39) | 950 | Piso aberto, duas células e aproximações livres | Implementado |
| (35,18) | (165,57)/(166,57) | 951 | Piso aberto, sem interseção com outros adereços | Implementado |
| (12,28) | (234,87)/(235,87) | 952 | Paredes norte/oeste fora do desenho, piso e retorno preservados | Implementado |
| (17,43) | (219,132)/(220,132) | 953 | Água próxima a oeste/sul; desenho e aproximações permanecem em piso seco | Implementado |
| (40,54) | (150,165)/(151,165) | 954 | Parede oeste preservada; duas células visuais em piso | Implementado |
| (25,57) | (195,174)/(196,174) | 955 | Corredor/portas ao norte, tocha846 ao sul preservada | Implementado |
| (69,79) | (63,240)/(64,240) | 956 | Limite de piso ao sul fora do desenho; contorno e retorno mantidos | Implementado |
| (71,87) | (57,264)/(58,264) | 957 | Limites bloqueados oeste/sul preservados; sem recorte da arte | Implementado |

IDs 949–957 livres na base vigente, depois dos eventos 0–948. Nove objetos/nove eventos, sem ocorrência deixada pendente por encaixe. Não foi copiada a ordem dos IDs temporários do protótipo. [Capturas e resultados](evidencias/stonekeep-skel03-campanha/resultado.json), [prancha1:1](evidencias/stonekeep-skel03-campanha/prancha-1x.png).

### Tocha846 e piso cinza

Em MIF(25,57), o desenho permanece separado da tocha MIF(25,58), Map015(195,177), evento846. A base sólida, prioridade normal, frame 64×96 e offset 0 da tocha continuam iguais. Verificadas as quatro aproximações acessíveis `(195,176),(194,177),(196,177),(195,178)`: nenhuma permite entrar na base. Comparação de limites gráficos confirma ausência de interseção; alfa usado somente para essa comparação visual, nunca para inferir colisão. [Captura da composição](evidencias/stonekeep-skel03-campanha/mif25-57-composicao-tocha.png).

As portas próximas MIF(24,56)/(26,56), seus comandos e aproximações conservam os eventos anteriores. Não se repetiu sua interação narrativa, pois não há alteração de comando ou novo bloqueio. Indicadores de loot e móveis não ocupam as células dos nove desenhos.

Em MIF(38,10), ossos claros têm **menos contraste no piso cinza** que sobre laje terrosa. A captura nativa registra a ressalva. Arte, escala e paleta aprovadas foram preservadas; não se produziu variante nem se declarou aprovação manual do acabamento integrado.

## Verificações focais reproduzíveis

`python tools/check-stonekeep-skel03-source.py --write` grava as fontes/vizinhanças; sem `--write`, somente imprime o resumo. Originais e caches são lidos, sem cópias ou extrações de pixels. `node tools/test-stonekeep-skel03.cjs` usa servidor próprio em porta livre e perfil/contexto Chrome descartável, sem saves pessoais ou dependência de laboratório.

- Travessia nativa local pelas duas células, E/O e N/S acessíveis, com retorno; paredes e objetos sólidos respeitados. Passos acelerados para teste, sem through no jogador ou abertura de cenário.
- Frame integral96×96, escala 1, offset24,0, âncora0,5;1 e ordenação inferior sob jogador em norte/sul e nas duas células. Fixture visual de inimigo separada, sem registro como encontro/evento, contato ou recompensa. Não exige combate ou modifica configuração de patrulha; patrulhas ficam pausadas somente nas fixtures de inspeção.
- Ação sobre as duas células não provoca mensagem, evento significativo, concessão ou mudança de recursos, EXP, itens, ouro, quests, recibos e switches. Eventos anteriores são integralmente iguais à base.
- **Dezoito fixtures sintéticas anteriores à funcionalidade**, removendo somente os nove eventos novos do mapa serializado: hidratação recria nove, conserva a posição em todas as células visuais e mantém `lastRepair=null`. Não são saves históricos reais.
- Nove pares de save/load normal em slots 18/19 do contexto descartável, antes/depois da hidratação, incluindo recarga de página em um caso. Reentrada conserva nove, sem duplicação. Nenhuma migração/flag persistente ou mudança de formato/namespace.
- Sessenta e cinco objetos anteriores, incluindo dez SKEL01/32 TABLE1/cinco TABLE3, mantêm frames/offsets. Amostra focal dos objetos ativos de Fang preservada e configuração Fang integralmente igual à base.
- Transição Stonekeep→Fang→Stonekeep compara o estado final com a [referência controlada da base já verificada](evidencias/stonekeep-skel01-campanha/resultado-foco-base.json), **não com o estado anterior à visita**. Contratos de encontros, persistência, regras de saída e configuração da campanha conferidos iguais aos da referência, normalizando somente finais de linha. Os 76 registros normais de encontros e revisões de saída esperados não são tratados como regressão nem removidos da comparação.
- Gerador oficial `node tools/build-stonekeep-whole.cjs` reproduziu a base antes da alteração. Depois, duas reconstruções determinísticas. Dimensões, seis camadas/regiões, flags/Tilesets e eventos anteriores preservados; diferença gerada restrita aos nove eventos e cadastro de objetos. Nenhuma célula sólida nova ou alteração de conectividade. Demais JSONs de dados comparados à base.

[Resultado completo](evidencias/stonekeep-skel03-campanha/resultado.json) registra versão de navegador, observações, snapshots controlados, limites e hashes de capturas. São verificações técnicas focais, não suíte completa de campanha, avaliação manual do responsável ou balanceamento. Nenhum diagnóstico bloqueado foi reaberto.

## Cobertura, preservação e retenção

Representação residual **65/194→74/194**, restando 120 adereços sem representação específica. Preservados 180 encontros/70 portas/22 tesouros/seis refúgios/sete tochas/oito barris/três bagagens/32 TABLE1/cinco TABLE3/dez SKEL01, chave opcional/cinco fechaduras/Forçar, pergaminho, MQ02, DEADBODY, recompensas, persistência e Fang Lair. A aprovação desta identidade/contrato não autoriza outro adereço.

Uma worktree para toda a implementação e verificações; sem cache/node_modules duplicado ou cópia completa por captura. Evidências selecionadas são versionadas; checkpoints parciais do runner não substituem o resultado final e só podem ser retirados após comparar seu conteúdo com ele. Contextos/servidor encerram em finally. Após integração, publicação e conferência de conteúdo único, referências/reflog/ORIG_HEAD e consumidores, a worktree integrada pode ser retirada por git worktree remove, com manifesto externo. Propostas e referências necessárias permanecem protegidas; sem limpeza geral.

WARDROBE continua sem distribuição, com imagem/transparência aprovadas e nichos físicos pendentes. Demais propostas visuais e seleção mundial separadas; Claude pausado. Pages congelado em `mq02-test-42bd59e`, fonte `42bd59eeae94b13a634d9976557a75d0b357252f`. Sem geração de assets, Pages, tag, release ou fechamento de Stonekeep/M02. Testes manuais integrados e M02-BAL continuam adiados, sem aprovação presumida. Nenhuma próxima tarefa iniciada.
