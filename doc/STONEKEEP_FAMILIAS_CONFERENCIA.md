# Stonekeep — conferência parametrizada de adereços

Base inicial explícita: `592f70476b60dc13f3af3d4e1410105ef89371b6` (develop); main consultada `a803765`. Uma única worktree seletiva, `m02-nbones1`, reutilizada depois para a proposta visual. Os dois contratos de escopo foram declarados antes da avaliação do diff final: [ferramentas](../tools/delivery-contracts/stonekeep-nbones1-tools-v1.json) e [amostra separada](../tools/delivery-contracts/stonekeep-nbones1-sample-v1.json). Não são cópias do contrato de distribuição SKEL03.

## Comando reutilizável

```powershell
node tools/check-stonekeep-family.cjs --family NBONES1.IMG --expected 16 --state proposal
node tools/check-stonekeep-family.cjs --family NBONES1.IMG --expected 16 --state proposal --json
node tools/check-stonekeep-family.cjs --family SKEL01.IMG --expected 10 --state integrated
node tools/check-stonekeep-family.cjs --family SKEL03.IMG --expected 9 --state integrated
node tools/test-stonekeep-family.cjs
```

`--root` aponta à raiz Git, `--ref` escolhe commit local (padrão HEAD), `--kind` substitui a identidade inferida do nome e `--reference-root` seleciona o diretório canônico que contém os caches existentes `tmp/stonekeep-review/39699021-layers.json` e `STKEEP1-decoded.txt`. Não há escrita, fetch, reconstrução, servidor, saves ou execução de código da referência. CLI local confiável; os dados avaliados vêm de blobs Git. Códigos: 0 conferência estática satisfeita; 1 divergência; 2 insumo indisponível/inválido, inconclusivo. Resumo compacto por padrão; JSON opcional somente stdout, sem opção de arquivo.

Estados declarados: `inventory` e `proposal` permitem fontes ainda não implementadas, mas detectam erros de origem, duplicação, posição, recurso e vínculo em qualquer registro presente. `integrated` exige cobertura de todas as ocorrências. Declarar `proposal` não aprova uma imagem nem descobre automaticamente candidatos. O resultado separa inventário confirmado, cobertura integrada e ausência esperada. Propostas não contam para a cobertura da campanha.

## Reuso delimitado

Os preflights Python de SKEL01/SKEL03 foram inspecionados e preservados. Estão presos a bases anteriores e podem escrever evidências com `--write`; não foram encadeados. O novo comando reutiliza `GitReader`, SHA-256 e a projeção do verificador local. A única extração no verificador foi nomear/exportar sua fórmula já existente como função pura `projectStonekeep`; o resultado e o contrato anteriores não mudam. Não há novo decodificador ou framework.

Na proteção ampla desta entrega, o verificador também reaproveita o diff bruto Git já consultado: blobs não alterados não precisam ser carregados novamente em memória; caminhos protegidos alterados continuam comparados por bytes, e ausência continua falha. Três fixtures focais cobrem diferença, igualdade de bytes mesmo com entrada no diff e ausência de releitura de blob intacto. A primeira execução apontou `audio/**` inexistente no Git; esse padrão inválido foi retirado dos contratos, sem autorizar acréscimos de áudio (a allowlist continua impedindo qualquer arquivo novo nesse diretório). Não foi alterado conteúdo do jogo para satisfazer o verificador.

Cruza `inventario.json` → flat do INF em cache → células MAP1 em cache → projeção vigente → cadastro M02/runtime/evento. Ignora os campos históricos `currentMV`/`proposedLocalMV`, relativos ao antigo particionamento setorial. Não atualiza esses registros históricos. Não executa o leitor externo nem código da branch consultada. Registra hash do inventário/caches e o hash MIF previamente documentado; **não alega uma nova decodificação independente do MIF**.

## Resultado NBONES1

**16 registros, 16 células MAP1 `0x8003`, flat3, 0 cadastros; 16 ausências esperadas na fase de proposta; nenhuma divergência.** As coordenadas calculadas e os hashes estão no [resultado JSON](evidencias/stonekeep-nbones1-conferencia/familia.json). A arte é uma entrega separada, ainda sem contrato físico aprovado ou distribuição. Cobertura integrada permanece 74/194 adereços.

As fixtures mínimas em memória verificam projeção, ausência esperada, coordenada original incorreta, duplicação, fonte ausente do inventário, ausência indevida na fase integrada, vínculo válido, projeção de cadastro incorreta e cadastro duplicado. Não há cópia do Arena por caso nem acesso a save. O [resultado focal](evidencias/stonekeep-nbones1-conferencia/testes.txt) não representa avaliação de circulação/anatomia ou suíte de campanha.

## Verificação da entrega

```powershell
node tools/verify-delivery.cjs --root . --base 592f70476b60dc13f3af3d4e1410105ef89371b6 --delivery HEAD --contract tools/delivery-contracts/stonekeep-nbones1-tools-v1.json --format json
```

O contrato protege `data/`, `js/`, `img/`, áudio, contratos de mapas, workflow/política/declaração Pages, os preflights anteriores e os caminhos declarados de propostas pendentes. A amostra tem allowlist própria, acrescentando somente seus mestres, candidato e materiais de avaliação fora de `img/`. Nenhuma permissão é inferida do diff final.

**Não aplicáveis nesta entrega:** novos eventos/IDs, física de adereço, tiles gerados, conectividade, hidratação/save/load e reconstrução determinística de distribuição. Não foram executados nem certificados pelo contrato SKEL03. Comparação binária de runtime protegido é pertinente e exigida. Verificação técnica não é aprovação visual/manual. Pages é declaração local congelada; nenhuma consulta ou publicação online.

Evidências de autoria são capturas explícitas de stdout, não efeitos do comando de conferência. Retenção: a mesma worktree será mantida como proposta NBONES1; `tmp/stonekeep-nbones1` contém apenas a referência focal/comparação original, ignorada pelo Git, preservada durante avaliação. Caches originais existentes permanecem em seus locais e somente leitura. Não há limpeza geral.

Preservados propostas visuais/seleção mundial, WARDROBE sem distribuição (nichos pendentes, transparência aprovada), Pages `mq02-test-42bd59e`/fonte `42bd59eeae94b13a634d9976557a75d0b357252f`, campanha e recompensas. Claude pausado; testes manuais e M02-BAL adiados. Sem fechamento de Stonekeep/M02.
