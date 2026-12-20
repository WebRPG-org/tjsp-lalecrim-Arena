# Recuperação de tools/test-abilities.cjs

Base: origin/develop 360dfb79. Branch: `feature/qualidade-teste-habilidades`. Somente o teste mudou; nenhum arquivo de `js/`, `data/` ou assets.

## Falhas reproduzidas

1. **Fixture inválida** — `actual M01-08 save without new state: [false,0,100] != [true,2,31]`. O save era gravado em `RPG File19`, mas desde 9fab698 (29/10/2026) `MV_WebStorageNamespace` lê `arena:m01:save-v1:RPG File19`. O carregamento devolvia `false`, o teste ignorava esse retorno e comparava um jogo novo. Além disso, a fixture usava só o `plugins.js` do M01-08 sobre motor, plugins e dados atuais: não era um save histórico.
2. **Entrada de teste obsoleta** — espera esgotada ao abrir a lista de livros. O MV lê o teclado uma vez por quadro; um quadro longo (cerca de 230 ms na entrada da cena de itens) continha o pressionar e o soltar, e a tecla se perdia.

Defeito real no jogo: nenhum encontrado neste fluxo.

## Correção

- A página anterior é servida inteira do commit 2561830 (M01-08): motor, plugins, dados e imagens. O teste recusa a página se houver mistura com o build atual.
- Os bytes originais do save são copiados, sem edição, para a chave atual. O retorno de `loadGame` agora é verificado.
- A tecla só é solta depois de quadros processados pelo motor.
- Saída padrão em diretório próprio, para não regravar `doc/evidencias/m01-09`.

## Resultado

Seis execuções consecutivas da versão final passaram ([resultado](resultado.json)): as 628 verificações anteriores e uma nova. A matriz de 192 ações raciais, de equipamento e de nível é idêntica à evidência histórica de M01-09.

**Limite:** a compatibilidade demonstrada é do conteúdo do save M01-08. O jogo não importa sozinho chaves web anteriores ao namespace; isso é o comportamento documentado do plugin, e a cópia entre chaves existe só no teste.

Reprodução: servir esta árvore em porta livre e executar, dentro do repositório, `ARENA_URL=http://127.0.0.1:<porta>/ node tools/test-abilities.cjs` (Playwright, Chrome e histórico Git com 2561830). Não equivale a aprovação manual ou visual.

## Verificação na integração

Entrega incorporada em `feature/m02-integracao-quatro-testes`, baseada em develop `10ff9bb`, incluindo a geometria recente de Fang Lair. Este relatório e o resultado do autor permanecem como evidência histórica. Uma execução adicional sobre o resultado combinado passou, com servidor próprio e perfil descartável; resultado separado em [integração](../integracao-quatro-testes/habilidades.json). Diagnóstico, asserções e limitações foram revisados, sem alterar runtime ou propostas visuais. [Registro operacional e limites](../../ROTEIRO_AVALIACAO_QUALIDADE.md#manutenção-integrada-dos-quatro-testes--estado-posterior-à-geometria-de-fang-lair).

O save anterior é gerado durante o teste pelo código histórico completo, não um arquivo arquivado de partida antiga. A cópia sem edição para a chave atual é preparação controlada de compatibilidade do conteúdo, sem migração automática prometida. Fixtures com campos removidos permanecem identificadas como sintéticas.
