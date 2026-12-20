# Recuperação de tools/test-local-groups.cjs

Base: origin/develop 360dfb79. Branch: `feature/qualidade-teste-grupos-locais`. Somente o teste mudou; nenhum arquivo de `js/`, `data/`, mapas ou assets.

## Falha reproduzida

`ERR_CONNECTION_REFUSED` em `http://127.0.0.1:8774/`. O endereço do servidor pessoal era fixo: sem ele o teste não começava, e com ele poderia verificar outra árvore. O Playwright também só era aceito pelo nome padrão.

## Correção

- Servidor próprio, só de leitura, em porta livre de 127.0.0.1, servindo esta árvore e encerrado ao final, inclusive em caso de falha. `ARENA_URL` aponta outro servidor quando definido; `ARENA_PLAYWRIGHT` segue os demais testes.
- Saída padrão em diretório próprio, para não regravar `doc/evidencias/grupo-local-raio4-v01`.

Nenhuma posição, parâmetro, caso ou asserção foi alterado.

## Resultado

Cinco execuções completas passaram: quatro com servidor próprio e uma com `ARENA_URL`, todas com os mesmos participantes e contagens ([resultado](resultado.json)). A execução focal (`ARENA_LOCAL_FOCAL=1`) também passou. Nos 11 casos em comum, participantes e tempo até a transição são iguais aos da evidência aprovada `grupo-local-raio4-v01`.

Contrato conferido: janela de 200 ms (12 quadros), raio de 4 tiles por caminho transitável, sem cadeia a 5 tiles, parede, porta fechada/aberta, água, patrulha, exclusividade, revalidação, transição única e formação horizontal.

**Limite:** as posições são controladas em RAM. Este teste não demonstra a aproximação natural na campanha, registrada à parte, nem aprova balanceamento.

Reprodução: `node tools/test-local-groups.cjs` (Playwright e Chrome; cerca de 100 s).

## Verificação na integração

Entrega incorporada em `feature/m02-integracao-quatro-testes`, baseada em develop `10ff9bb`, incluindo a geometria recente de Fang Lair. Este relatório e o resultado do autor permanecem como evidência histórica. Uma execução adicional sobre o resultado combinado passou, com servidor próprio e perfil descartável; resultado separado em [integração](../integracao-quatro-testes/grupos-locais.json). Diagnóstico, asserções e limitações foram revisados, sem alterar runtime ou propostas visuais. [Registro operacional e limites](../../ROTEIRO_AVALIACAO_QUALIDADE.md#manutenção-integrada-dos-quatro-testes--estado-posterior-à-geometria-de-fang-lair).
