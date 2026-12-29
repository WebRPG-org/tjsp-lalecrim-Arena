# Manutenção controlada do armazenamento local — 29/12/2026

Entrega exclusivamente operacional/documental, na feature `feature/manutencao-armazenamento-local`, base develop `3dd1621ad7574705bbaa979f5f827217baa8e761` e main `251fa95c99e36a1b1c72106fb80028c3755e9d63`. Não há alteração funcional do jogo nem aprovação manual/visual. [Diretiva permanente](DESENVOLVIMENTO_E_VERSIONAMENTO.md#worktrees-saídas-temporárias-e-retenção--diretiva-de-29122026) · [manifesto compacto por caminho](evidencias/armazenamento-local/manifesto.json).

## Resultado medido

**72 worktrees preexistentes retiradas: 47 cópias de entregas tecnicamente integradas e 25 cópias de prévias/builds reproduzíveis.** Recuperação lógica de **83,839 GiB** (90.021.627.123 bytes). A conclusão técnica de uma entrega não equivale à aprovação dos testes manuais adiados.

| Área | Antes GiB | Depois GiB | Redução GiB | Worktrees da área antes → depois |
| --- | ---: | ---: | ---: | ---: |
| Arena-worktrees (D:) | 59,44 | 42,02 | 17,42 | 46 → 33 |
| Arena/tmp (D:) | 27,29 | 5,07 | 22,22 | 28 → 4 |
| Worktrees Arena em C: | 90,98 | 46,78 | 44,20 | 72 → 37 |
| Total dessas áreas | 177,71 | 93,87 | 83,84 | 146 → 74 |

O registro Git inclui também o repositório canônico: **147 → 75** na verificação após a limpeza. Inclui um checkout documental sparse criado nesta tarefa; antes de criá-lo havia 146 worktrees. Esse checkout temporário é retirado somente depois da publicação/integração desta diretiva, com registro final no manifesto externo. A tabela é a medição da limpeza principal, antes dessa retirada final; não duplica worktrees aninhadas nem segue links/junctions. Em C:, mede somente os checkouts Arena registrados, não outros projetos ou dados pessoais.

Tamanhos são somas lógicas de arquivos, não promessa de bytes físicos liberados. Espaço livre observado: C: **43,88 → 88,19 GiB**; D: **14,68 → 54,67 GiB**. Alocação, metadados Git e atividade de fundo podem explicar diferenças em relação à soma lógica.

## Critérios e execução

Inventário de caminho absoluto, HEAD/branch/upstream, publicação, integração, tamanho, alterações rastreadas/não rastreadas/ignoradas, configuração própria, reflog/ORIG_HEAD e consumidores. A consulta classificou cada checkout antes de remover. Branches não integradas/propostas, fontes únicas, alterações locais e referências necessárias ficaram protegidas. O manifesto primário e o diário incremental estão fora dos candidatos, em `D:\RPG Maker MV\storage-review-arena\2026-12-28`; os timestamps internos registram a execução de 29/12. O manifesto versionado é um resumo: não inclui saves, tokens, executáveis, dumps ou pixels originais.

A busca em ferramentas/registros de arte retidos leu 55.041 cópias, com 1.789 conteúdos distintos; não encontrou caminho absoluto para os candidatos. Não prova ausência de qualquer consumidor concebível: por isso foram mantidos os casos com dependência, arquivo ignorado não classificado ou trabalho pendente. A inspeção de processos/listeners não identificou servidor Arena ativo a interromper; nenhum servidor ou trabalho de outro agente foi parado.

Nos builds antigos, conferidos inventário exato, hash/tamanho de cada arquivo, SHA da fonte, namespace, receita preservada e correspondência com arquivos rastreados. Diferenças autorizadas limitavam-se ao perfil explícito de debug e normalização de fim de linha. Não havia material ignorado fora dos pacotes verificados nesses candidatos. A checagem foi de leitura, sem reconstruir ou reempacotar.

Antes de **cada** remoção, o procedimento revalidou caminho absoluto/limites, ausência de reparse points, HEAD/branch, estado limpo, referências permanentes, histórico local e conteúdo ignorado. Os checksums dos builds foram novamente conferidos. Todas as 72 retiradas ocorreram por `git worktree remove`, **sem `--force`**. Nenhum `git clean -fdx`, `reset --hard`, stash, exclusão recursiva alternativa, poda de refs ou coleta de lixo Git. Nenhum diretório comum de tmp foi apagado avulsamente; não se apagou tmp inteira. O procedimento pontual externo exige o SHA do manifesto revisto; não foi instalado como rotina automática ou agendamento.

## Preservados e exceções concretas

- Repositório canônico e checkout main de integração; ambientes/dependências necessários. As cópias integradas retiradas não eram os únicos arquivos de referência: branches/commits e evidências integradas permanecem no Git.
- TABLE3 candidata (`8a80848`), Spellsword v02, `review/hammerfell39-visuais-combinados`, seleção do mapa mundial e demais propostas/estudos não integrados, com seus arquivos de avaliação. Fontes aprovadas de TABLE1/amostra/protótipo também mantidas como referência; não são uma nova aprovação pendente.
- **36 checkouts com caches, referências ou conteúdo ignorado ainda necessário/não classificado**, incluindo integrações com extrações e fontes aprovadas do Mage. Não se presumiu descartabilidade por estarem limpos no status comum ou por Claude estar pausado.
- `C:/Users/hplea/.codex/worktrees/qualidade-transicao-descanso/Arena`: alterações locais em dados/mapas, mantidas sem restaurar ou mover. `Arena/tmp/pages-normalization-check`: checkout parcial/com alterações, mantido sem inferir que seja descartável.
- `Arena/tmp/m01-delivery-source`: configuração Git própria, mantida. `Arena/tmp/m02-tilesets/fang-stage`: ORIG_HEAD `e6ebdfda8ff240456c808a9f52c96a4f86cbeb02` fora das referências permanentes. Na verificação posterior, `git cat-file -t` não resolveu esse objeto. O checkout e o ponteiro foram mantidos como metadados inconclusivos; não se afirmou que o commit estivesse disponível, nem se iniciou recuperação ou poda para contornar o caso. A retirada de worktrees não executou exclusão de objetos Git.
- `Arena/tmp/original-review`, `Arena/tmp/stonekeep-review`, `Arena/tmp/warrior`, doc/wiki, doc/prints e demais referências/extrações usadas. Sem migração de caches nesta tarefa. Diretórios comuns como `Arena/tmp/pages-pursuit-c13ff2d` (cerca de 1,67 GiB) e derivados de vídeo/revisão continuam por falta de classificação segura ou dependência; idade não autoriza exclusão.
- As três entradas de metadados de arquivos em pastas save encontradas nos checkouts retidos permanecem iguais; conteúdo de saves não foi lido. Armazenamento/perfis pessoais do navegador não foram acessados, limpos ou migrados. Fixtures necessárias ficaram nos checkouts/caches preservados.

O manifesto contém todos os caminhos, categorias, HEADs, condições e resultados, incluindo os casos preservados. A limpeza não declarou todos os remanescentes descartáveis nem fez migrações implícitas para reduzir espaço.

## Verificação e versão congelada

Após a limpeza, **867 referências existentes (432 branches locais e uma tag, além das remotas) continuaram exatamente iguais**; nenhuma branch/tag desapareceu ou mudou durante a operação local. Os HEADs/branches de todos os checkouts retidos foram conferidos. Fora dos documentos desta tarefa, contagens/tamanhos de arquivos dos checkouts retidos e metadados de saves foram preservados. `git fsck --connectivity-only --no-dangling` passou; o registro não apresentou entradas prunable/locked. O fsck cobre a conectividade das referências existentes, não comprova a disponibilidade do identificador ORIG_HEAD inconclusivo citado acima.

Verificações focais sem gerar saídas: hashes dos arquivos de TABLE3 contra seu manifesto, leitor/índice original, camadas Stonekeep, PAL.COL e MIF original; existência do cache warrior. Sem executar o jogo original, extrair recursos, reconstruir mapas, gerar assets ou repetir bateria de campanha.

Preservados o checkout-fonte **`42bd59eeae94b13a634d9976557a75d0b357252f`** e a infraestrutura **`8ac7fd89377d1b45ca22c1544d3be2cfca721092`** para reproduzir o Pages selecionado. Manifesto local congelado: versão **`mq02-test-42bd59e`**, SHA256 **`9d3d2ce72474c2f2b38e08e4d82c5323de52b1c8cbfcf7e52ffe84971f9d33ec`**, namespace **`arena:m01:save-v1`**, perfil player/debug desabilitado. Manifesto e arquivos-chave de perfil/registro de plugins conferem com a política/checksums existentes. Nenhum deploy ou acesso ao armazenamento do navegador.

Somente documentação operacional segue para develop/main. Atualizações dessas duas branches e das branches documentais são as únicas alterações de refs autorizadas após a conferência acima; verificar separadamente no encerramento. Scripts/manifestos detalhados da manutenção ficam no diretório externo, não no runtime. Testes manuais/M02-BAL continuam adiados; propostas visuais separadas, Claude pausado. Sem tag, release ou encerramento de marco; não foi iniciado outro trabalho.
