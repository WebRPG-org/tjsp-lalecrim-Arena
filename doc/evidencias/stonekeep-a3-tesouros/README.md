# Quatro tesouros de Stonekeep/A3

Registro operacional e matriz: [Stonekeep](../../STONEKEEP_M02_04.md#quatro-tesouros-de-a3--integração-focal).

- [fontes.json](fontes.json): releitura MAP1/FLOR do MIF instalado, hash, vínculo INF/ITEM4/6 e corroboração pontual dos tipos de pilha por OpenTESArena. Economia e sprite comum são adaptações existentes do projeto. Nenhuma observação DOS nova.
- [resultado.json](resultado.json): quatro fontes, caminhadas, teclado/clique, repetição, reservas2/8, salvamento anterior/antes/depois, respawn/reentrada e reconstrução.
- [escopo.json](escopo.json): terreno, eventos0–836, configurações, worktrees e propostas separadas preservados, antes da promoção da própria main.
- [tentativas.json](tentativas.json): falhas de preparação/sincronização da nova automação e respectivas correções; nenhum código de campanha alterado para obter aprovação.

Reprodução: executar node tools/test-stonekeep-a3-treasures.cjs no repositório com Playwright/Chrome e histórico Git completo contendo212014a. NODE_PATH ou ARENA_PLAYWRIGHT podem fornecer Playwright. O script cria e encerra seu servidor127.0.0.1 em porta efêmera, com no-store; não usa o servidor do responsável. ARENA_EVIDENCE_DIR permite separar outra execução.

Fixture: identidade/quest/continuação são preparadas pelos contratos existentes; a árvore anterior completa gera um save nativo descartável, não um arquivo pessoal ou histórico arquivado. Mesma chave/namespace nesse perfil, sem migração de formato. Patrulhas ficam pausadas para isolar a coleta; portas necessárias são abertas/forçadas pelos componentes nativos, movimentos são acelerados e o RNG é injetado somente na chamada de coleta para os extremos de fallback. O respawn usa uma marca de área concluída controlada, preservando a quest. Não avalia variedade, dificuldade, equilíbrio ou percurso integral da campanha.

Os sistemas e evidências anteriores do grafo180/180 e70/70 foram reutilizados: o delta não modifica tiles, portas ou encontros. Nenhum teste manual/visual do responsável é presumido; M02-BAL e M02 continuam abertos. Sem Pages, tag ou release.
