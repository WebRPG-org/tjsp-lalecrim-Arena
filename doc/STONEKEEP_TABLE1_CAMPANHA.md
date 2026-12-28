# Stonekeep — 32 TABLE1 na campanha

Base develop bded0fc3dee8caec24670fa83f18cb9479e44c1d, feature/m02-stonekeep-table1-campanha. Imagem aprovada em fb9a9f8500b3011ba92e994d64f65b204b7c78a1; contrato aprovado em fb5a632e0d96892a545e41b201ef18ea3b4565a9. O responsável autorizou a integração da imagem/contrato. A avaliação manual integrada permanece adiada; não é presumida a partir da aprovação anterior.

[Fontes e conferência por posição](evidencias/stonekeep-table1-campanha/fontes.json) · [resultado focal](evidencias/stonekeep-table1-campanha/resultado.json) · [aprovação e origem do PNG](arte/stonekeep-table1-integracao/aprovacao.json).

## Escopo e componentes

As 32 referências TABLE1.IMG foram conferidas individualmente contra MAP1/FLOR do 39699021.MIF instalado em somente leitura, com o decoder existente. SHA256 4eb604e21b1b73c3fa85c1a544588d6a847a9cff496c4efab9f1b313b8b7d45b. A leitura foi igual às camadas já extraídas. O registro 46 de STKEEP1.INF é TABLE1.IMG; TABLE3.IMG é o 47, outra família, não tratada. O cache INF já decodificado foi reutilizado e seu hash registrado, sem nova investigação do executável/emulador.

Fonte única de colocação: doc/mapas/M02_OBJETOS_DUNGEONS.json. O gerador oficial tools/build-stonekeep-whole.cjs chama tools/m02-dungeon-objects.cjs; nenhum mapa gerado foi mesclado ou editado manualmente. As duas células físicas de cada ocorrência são piso seco/região 4, com flags de passagem compatíveis, sem evento anterior sobre o apoio. Vizinhanças, portas e eventos estão no registro de cada origem. Nenhuma posição foi movida ou deixada pendente por encaixe.

O PNG aprovado foi copiado byte a byte para img/characters/!Arena_Stonekeep_Table1_V01.png, SHA256 e811c812d0adfac498384c3f9f22c96f1916a383d70320318a4a5b7f9cf1b1e7. Não houve geração, edição, recoloração, redimensionamento ou variantes. Não foram incorporados os mestres/servidor/controles/bloqueios de saves/adaptador RAM do protótipo nem outras propostas.

### Contrato ativo

- Frame único 96×96, eixo leste–oeste, âncora local (48,96), apoio visível y94.
- Evento principal no ponto lógico projetado (x,y), tile oeste; segundo evento em (x+1,y), sem imagem. Ambos são sólidos, prioridade normal, estáticos e sem comandos.
- Deslocamento visual (+24,0) px; o ponto lógico não se move. Origem do canvas em (48x,48(y−1)), âncora no mundo em (48(x+1),48(y+1)).
- A extensão opaca ocupa (48x+2,48y+3)..(48x+94,48y+46). Base declarada 96×48 px, células (x,y),(x+1,y); não é calculada do alfa.
- Campos opcionais baseEventIds/baseCells mantêm o comportamento anterior de uma célula quando ausentes. singleFrame=[96,96]/renderOffset=[24,0] são usados somente nas novas mesas.
- Arena_M02DungeonObjects indexa os consumidores de frame único por mapa/evento e conserva os métodos nativos para folhas existentes. O enquadramento usa a imagem real em img/, sem personagem sintético, frame técnico repetido ou dependência de sessão de laboratório.
- Hidratação valida e cria ambas as células quando ausentes. A retomada verifica qualquer célula da base e escolhe um passo legal para piso adjacente, sem atravessar parede ou consumir/conceder recursos. Não há nova flag/namespace/formato de save.

São 32 objetos e 64 eventos novos, IDs 860–923. Os eventos 0–859 e todos os planos de tiles permanecem idênticos à base. IDs não vêm das colocações temporárias do protótipo: foram reservados para a ordem do inventário nesta integração.

## Tabela das 32 ocorrências

As duas coordenadas de base aparecem com seus próprios IDs. Em todas: piso seco confirmado, duas células sólidas, contorno/retorno nativo e ordenação N/S verificados; avaliação manual integrada adiada. Nenhuma ocorrência pendente por encaixe.

| MIF | Célula oeste / ID | Célula leste / ID | Verificação local | Estado | Capturas |
| --- | --- | --- | --- | --- | --- |
| (43,10) | (141,33) / 860 | (142,33) / 861 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif43-10-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif43-10-sul.png) |
| (32,13) | (174,42) / 862 | (175,42) / 863 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif32-13-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif32-13-sul.png) |
| (26,34) | (192,105) / 864 | (193,105) / 865 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif26-34-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif26-34-sul.png) |
| (58,35) | (96,108) / 866 | (97,108) / 867 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif58-35-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif58-35-sul.png) |
| (48,38) | (126,117) / 868 | (127,117) / 869 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2; intervalo 1 tile | Implementada | [N](evidencias/stonekeep-table1-campanha/mif48-38-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif48-38-sul.png) |
| (49,38) | (123,117) / 870 | (124,117) / 871 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2; intervalo 1 tile | Implementada | [N](evidencias/stonekeep-table1-campanha/mif49-38-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif49-38-sul.png) |
| (50,38) | (120,117) / 872 | (121,117) / 873 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2; intervalo 1 tile | Implementada | [N](evidencias/stonekeep-table1-campanha/mif50-38-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif50-38-sul.png) |
| (52,38) | (114,117) / 874 | (115,117) / 875 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif52-38-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif52-38-sul.png) |
| (38,39) | (156,120) / 876 | (157,120) / 877 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif38-39-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif38-39-sul.png) |
| (41,40) | (147,123) / 878 | (148,123) / 879 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif41-40-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif41-40-sul.png) |
| (39,41) | (153,126) / 880 | (154,126) / 881 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif39-41-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif39-41-sul.png) |
| (40,41) | (150,126) / 882 | (151,126) / 883 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif40-41-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif40-41-sul.png) |
| (50,41) | (120,126) / 884 | (121,126) / 885 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif50-41-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif50-41-sul.png) |
| (52,41) | (114,126) / 886 | (115,126) / 887 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif52-41-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif52-41-sul.png) |
| (36,42) | (162,129) / 888 | (163,129) / 889 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif36-42-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif36-42-sul.png) |
| (42,42) | (144,129) / 890 | (145,129) / 891 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif42-42-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif42-42-sul.png) |
| (51,50) | (117,153) / 892 | (118,153) / 893 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif51-50-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif51-50-sul.png) |
| (58,50) | (96,153) / 894 | (97,153) / 895 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif58-50-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif58-50-sul.png) |
| (29,51) | (183,156) / 896 | (184,156) / 897 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif29-51-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif29-51-sul.png) |
| (63,52) | (81,159) / 898 | (82,159) / 899 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2; porta preservada | Implementada | [N](evidencias/stonekeep-table1-campanha/mif63-52-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif63-52-sul.png) |
| (45,53) | (135,162) / 900 | (136,162) / 901 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif45-53-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif45-53-sul.png) |
| (67,53) | (69,162) / 902 | (70,162) / 903 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif67-53-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif67-53-sul.png) |
| (43,55) | (141,168) / 904 | (142,168) / 905 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif43-55-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif43-55-sul.png) |
| (75,55) | (45,168) / 906 | (46,168) / 907 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif75-55-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif75-55-sul.png) |
| (34,57) | (168,174) / 908 | (169,174) / 909 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif34-57-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif34-57-sul.png) |
| (52,58) | (114,177) / 910 | (115,177) / 911 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif52-58-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif52-58-sul.png) |
| (54,59) | (108,180) / 912 | (109,180) / 913 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif54-59-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif54-59-sul.png) |
| (62,59) | (84,180) / 914 | (85,180) / 915 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2; porta preservada | Implementada | [N](evidencias/stonekeep-table1-campanha/mif62-59-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif62-59-sul.png) |
| (67,62) | (69,189) / 916 | (70,189) / 917 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif67-62-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif67-62-sul.png) |
| (53,64) | (111,195) / 918 | (112,195) / 919 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif53-64-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif53-64-sul.png) |
| (58,66) | (96,201) / 920 | (97,201) / 921 | 5 aproximações; contorno 7 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif58-66-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif58-66-sul.png) |
| (65,72) | (75,219) / 922 | (76,219) / 923 | 6 aproximações; contorno 10 pontos/retorno; N/S; reparo 2/2 | Implementada | [N](evidencias/stonekeep-table1-campanha/mif65-72-norte.png) · [S](evidencias/stonekeep-table1-campanha/mif65-72-sul.png) |

As capturas são imagens nativas de jogo 816×624, identificadas por MIF e lado. Os pontos norte/sul usados em cada captura e as tentativas acessíveis constam do resultado. Quando um lado é ocupado por parede/evento existente, ele não é aberto para o teste. O contorno usa caminho nativo no entorno acessível e retorno; a ausência de uma aproximação por parede não é uma lacuna criada pela mesa.

[Contato norte 1–16](evidencias/stonekeep-table1-campanha/contato-norte-1.png) · [norte 17–32](evidencias/stonekeep-table1-campanha/contato-norte-17.png) · [sul 1–16](evidencias/stonekeep-table1-campanha/contato-sul-1.png) · [sul 17–32](evidencias/stonekeep-table1-campanha/contato-sul-17.png). As pranchas são recortes 1:1 das capturas, sem edição do asset.

## Verificações focais e limites da evidência

- 32 origens/recursos, projeção e duas células conferidos antes do cadastro; sem conflitos locais. Projeção vigente: MV=(3+3×(89−MIFx),3+3×MIFy), eixo original X espelhado.
- Conectividade antes 32.637 células e depois 32.573, descontando 64 células legítimas de base; nenhuma outra célula perdeu acesso. É o mesmo grafo conservador já usado, com portas abertas e as exclusões de água incerta existentes; não é observação de física original ou nova triagem dos volumes bloqueados.
- Bloqueio nativo dos dois tiles, contorno e retorno por ocorrência. Ordenação norte/sul, frame 96×96 e offset 24 px conferidos. Nenhuma interação/concessão observada ao acionar a mesa, preservando o estado da fixture.
- Duas vizinhanças têm portas a até cinco tiles: mesa MIF(63,52) em (81,159), porta MIF(62,53) em (84,162); mesa MIF(62,59) em (84,180), porta MIF(61,60) em (87,183). As bases não ocupam vãos ou tiles de aproximação dessas portas.
- Sequência MIF(48,38),(49,38),(50,38): bases 126–127/123–124/120–121 em Y117. Colunas 122/125 mantêm uma célula livre de 48 px, percorrida nos dois sentidos.
- 64 fixtures de mapa serializado anterior às mesas, uma para cada nova célula, com lista de eventos truncada em 860: ambas as bases são hidratadas e a posição é recuperada por um passo adjacente seguro. Não são saves históricos reais.
- Save/load pelo mecanismo normal do navegador (DataManager.saveGame/loadGame) em seis casos, ambas as colunas de três arranjos representativos: slot 18 antes da hidratação e slot 19 após. Sessão comum de campanha, laboratório inativo, sem marca técnica no mapa e sem bloqueio de salvamento. A navegação manual da tela de saves não foi avaliada neste recorte.
- Reentrada sem duplicação, 18 adereços antigos com enquadramento/posição nativos preservados e amostra de objetos ativos de Fang Lair sem offset/frame de mesa. Os registros de Fang Lair permanecem iguais.
- Duas reconstruções determinísticas. Dimensões, seis camadas, eventos antigos, portas, quest, chave, origens/recibos, tabelas de loot, balanceamento e demais dados preservados.

As partidas são fixtures controladas de campanha em perfil descartável, com patrulhas pausadas e movimentação nativa acelerada para o recorte. Não se acessaram saves pessoais ou arquivos de partidas históricas. A fonte original foi somente lida. Não se repetiram campanha, enigmas, MQ02 inteira ou M02-BAL. Automação/inspeção técnica não são aprovação manual integrada.

## Reprodução

    python tools/check-stonekeep-tables-source.py
    node tools/test-stonekeep-tables.cjs
    python tools/review-stonekeep-table-captures.py

O verificador de fonte usa por padrão somente leitura/saída de resumo; --write recria o registro pré-implementação na base congelada. ARENA_REFERENCE_ROOT pode apontar à raiz do cache existente; ARENA_ORIGINAL à instalação. O teste requer Playwright/Chrome e inicia servidor próprio/porta livre, perfil descartável, sem afetar o servidor canônico. A revisão visual monta pranchas somente quando todas as capturas esperadas estão presentes; não cria placeholders ou arte.

## Estado operacional

TABLE1 passa a 32/32 colocações técnicas; nenhuma ocorrência dessa família permanece sem representação. A cobertura decorativa passa de 18/194 para 50/194, restando 144 posições sem representação específica, com as dependências anteriores preservadas. Isso não conclui Stonekeep/M02.

Mantidos 180 encontros, 70 portas, 22 tesouros, seis refúgios, sete tochas, oito barris, três bagagens, chave/cinco fechaduras/Forçar, pergaminho e MQ02. TABLE3 continua outra família. Diagnósticos de A1, (15,79), (67,26), refúgio (50,60) e porta sem localização não foram reabertos. Não há novo descanso, respawn, loot ou mecânica.

Somente esta imagem/contrato aprovados são integrados. Demais propostas visuais e seleção do mapa mundial seguem separadas; Claude pausado; testes manuais integrados e M02-BAL adiados, sem aprovação presumida. Pages congelado em mq02-test-42bd59e, fonte 42bd59eeae94b13a634d9976557a75d0b357252f. Sem publicação no Pages, tag/release, fechamento de marco ou início de outra tarefa.
