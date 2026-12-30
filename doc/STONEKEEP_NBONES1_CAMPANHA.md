# Stonekeep — distribuição NBONES1 aprovada

Base explícita develop `f9435037b7c83c6a0e40377c2cb044228efacdf1`; feature `feature/m02-stonekeep-nbones1`. Imagem aprovada `c5e7ab96f020c08d6bf3bae1bc35b990316c2dde`; contrato aprovado `720a5cca6b208a45c6f5c8cb27bc57420c8daf4f`, conforme decisão do responsável nesta entrega. Não se importaram histórico, servidor, controles, bloqueios de save ou adaptador RAM do protótipo. Só os bytes do PNG aprovado foram copiados para `img/characters/!Arena_Stonekeep_NBones1_V01.png`.

**Cobertura conferida:90/194 adereços representados;104 sem representação específica**, após74/194. Nenhuma ocorrência NBONES1 ficou pendente por encaixe. Essa contagem não declara Stonekeep/M02 concluídos.

## Contrato e cadastro

Canvas96×96, desenho80×32, âncora local(48,96), apoio inferior y94. Ponto lógico no tile oeste(x,y), offset visual(+24,0); duas células visuais(x,y)/(x+1,y), **nenhuma sólida**. Um evento por ocorrência, prioridade0/through=true, abaixo dos personagens; frame único, sem animação, mensagem, comandos funcionais, loot ou recompensa. A transitabilidade é adaptação aprovada, não prova da física do original.

[Fontes/vizinhanças por posição](evidencias/stonekeep-nbones1-campanha/fontes.json): inventário existente, flat3 do INF, MAP1`0x8003` e FLOR em cache, hashes e projeção vigente `Map015=(3+3*(89−MIF.X),3+3*MIF.Y)`. Não se reexecutou decodificador nem se abriram investigações bloqueadas. Em cada uma das16 posições, as duas células são piso seco região4, passáveis pelas flags, sem evento na extensão visual. Paredes, água, portas e eventos vizinhos não foram movidos.

| MIF | Map015/tile oeste | Evento | Resultado |
| --- | --- | ---: | --- |
| (55,4) | (105,15) | 958 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif55-4-jogador.png) |
| (13,8) | (231,27) | 959 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif13-8-jogador.png) |
| (11,14) | (237,45) | 960 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif11-14-jogador.png) |
| (4,17) | (258,54) | 961 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif4-17-jogador.png) |
| (12,20) | (234,63) | 962 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif12-20-jogador.png) |
| (60,20) | (90,63) | 963 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif60-20-jogador.png) |
| (11,29) | (237,90) | 964 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif11-29-jogador.png) |
| (13,33) | (231,102) | 965 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif13-33-jogador.png) |
| (20,38) | (210,117) | 966 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif20-38-jogador.png) |
| (23,41) | (201,126) | 967 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif23-41-jogador.png) |
| (12,44) | (234,135) | 968 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif12-44-jogador.png) |
| (8,45) | (246,138) | 969 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif8-45-jogador.png) |
| (3,55) | (261,168) | 970 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif3-55-jogador.png) |
| (8,59) | (246,180) | 971 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif8-59-jogador.png) |
| (4,60) | (258,183) | 972 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif4-60-jogador.png) |
| (18,61) | (216,186) | 973 | Fonte, piso, vínculo, travessia e ordem OK [captura](evidencias/stonekeep-nbones1-campanha/mif18-61-jogador.png) |

IDs958–973 acrescentados ao cadastro oficial `M02_OBJETOS_DUNGEONS.json`; gerador oficial `build-stonekeep-whole.cjs` aplica `m02-dungeon-objects.cjs` e produz Map015/runtime. Há974slots; eventos0–957, seis camadas, regiões e metadados anteriores preservados. A validação do gerador reconhece NBONES1 com as mesmas exigências aprovadas de frame/offset/base das ossadas; o runtime inclui uma condição localizada para NBONES1. SKEL01/SKEL03 continuam aceitos pelos seus critérios anteriores.

## Evidências técnicas e comandos

```powershell
node tools/check-stonekeep-nbones1-source.cjs --json
node tools/build-stonekeep-whole.cjs
node tools/check-stonekeep-family.cjs --family NBONES1.IMG --expected 16 --state integrated --json
node tools/test-nbones1-guards.cjs
node tools/test-stonekeep-nbones1.cjs
node tools/verify-delivery.cjs --root . --base f9435037b7c83c6a0e40377c2cb044228efacdf1 --delivery HEAD --contract tools/delivery-contracts/stonekeep-nbones1-v1.json --format text
```

Node/Playwright/Chrome já instalados reutilizados. Se necessário, definir `NODE_PATH=C:\Users\hplea\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules`; nenhum pacote foi instalado/copiado. Os preflights e verificador são somente leitura; o gerador escreve suas saídas oficiais e o runner escreve somente suas evidências/fixtures técnicas explicitamente, nunca saves pessoais.

- Reconstrução inicial antes das mudanças: conteúdo versionado reproduzido; diferenças de final de linha se normalizam sem delta JSON. Duas reconstruções posteriores coincidiram com as saídas integradas, requisito conferido pelo runner.
- [Sintaxe](evidencias/stonekeep-nbones1-campanha/sintaxe.json): cinco arquivos JS/CJS alterados/novos. [Guardas mecânicas](evidencias/stonekeep-nbones1-campanha/revisao-mecanica.json): plano válido aceito, dez mutações rejeitadas em memória,90 referências de imagem/evento conferidas. Não equivale a encontrar todos os bugs.
- [Runner de distribuição](../tools/test-stonekeep-nbones1.cjs), reaproveitado de SKEL03: movimento nativo acelerado no navegador, sem through no jogador, quatro sentidos/retorno nas duas células de cada ocorrência. Frames/âncoras/ordenação norte/sul e abaixo de fixture visual de inimigo, sem combate. Uma captura por ocorrência; não são montagens.
- Ação sobre ambas as células sem mensagens/concessões. Estado relevante de quests/fontes, itens, ouro, EXP, recursos e self-switches comparado; registros normais de área/inimigo não são confundidos com perda de persistência. Não se repete rota de Fang nem se exige igualdade artificial de toda a árvore de áreas após transições.
- Fixtures pré-funcionalidade são **sintéticas**, geradas com ausência dos16 eventos no Game_Map serializado: ambas as células por ocorrência, hidratação sem reposicionamento, save/load real em perfil descartável e reentrada. Não são saves históricos produzidos por uma versão anterior.
- Os74 adereços anteriores conservam frames/offsets. Chave/cinco fechaduras/Forçar, pergaminho/MQ02,180 encontros,70 portas,22 tesouros e seis refúgios preservados por igualdade de fontes e eventos anteriores. Nenhuma célula sólida nova; conectividade não se altera porque os novos eventos são through e todo cenário anterior permanece igual.

[Relatório do navegador](evidencias/stonekeep-nbones1-campanha/resultado.json) e [verificador local](evidencias/stonekeep-nbones1-campanha/verificacao-entrega.json) identificam seus commits/ambientes e limites. O contrato foi declarado antes da implementação (`2462fe4`), sem extrair permissões do diff final. O verificador estático não executa o navegador nem aprova testes manuais. Escopo/contagens/identidade/vínculos não equivalem a ausência de todos os bugs. Pages é somente declaração local, sem consulta/publicação.

A execução principal concluiu16 casos,32 cargas sintéticas e16 pares de save/load real em Chrome159;74 adereços antigos preservados, nenhum erro JavaScript/recurso faltante. Os rótulos de progresso herdados do runner anterior foram corrigidos para os totais atuais, sem alterar as assertivas.

O check focal `NBONES1_REENTRY_ONLY=1 node tools/test-stonekeep-nbones1.cjs` força `requestMapReload`, confirma novos objetos Game_Event e16 eventos após reentrada. [Resultado focal](evidencias/stonekeep-nbones1-campanha/resultado-reentrada.json), sem repetir percursos, saves ou reconstruções.

## Limites e retenção

Sem campanha completa, teste de combate, variedade de loot, balanceamento, mobile, save pessoal/histórico ou nova observação do original. Avaliação manual integrada e M02-BAL continuam adiadas; aprovação de imagem/contrato não aprova automaticamente esses testes.

Uma única worktree seletiva foi reutilizada. O servidor do runner serve arquivos locais e reutiliza blobs Git da base para recursos não materializados, sem copiar runtime/caches por caso. Contexto e servidor próprios encerrados em finally. Saídas parciais ficam na pasta técnica tmp/stonekeep-nbones1-campanha; referências focais e resultados do protótipo anterior permanecem protegidos em tmp/stonekeep-nbones1 e tmp/stonekeep-nbones1-prototipo. Antes de retirar o checkout, conferir referências, arquivos ignorados e consumidores; havendo referências únicas necessárias, reter e registrar a exceção em manifesto externo. Nenhuma limpeza geral.

[Proposta curta de revisão local de código](REVISAO_LOCAL_CODIGO_PROPOSTA.md): reaproveitamento determinístico, achados com localização/evidência, somente leitura por padrão; não há novo robô, plataforma, IA externa, serviço, auto-fix/merge/publicação.

WARDROBE sem distribuição/nichos físicos pendentes; demais propostas visuais e seleção mundial separadas. Pages permanece mq02-test-42bd59e, fonte42bd59eeae94b13a634d9976557a75d0b357252f. Claude pausado; sem deploy/tag/release ou fechamento de Stonekeep/M02. Após esta entrega, o foco volta aos assets de inimigos, com seleção da próxima pendência antes de gerar; nenhum inimigo ou outra família decorativa iniciado aqui.
