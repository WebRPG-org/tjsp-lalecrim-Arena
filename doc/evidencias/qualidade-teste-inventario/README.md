# Recuperação de tools/test-inventory.cjs

Base: origin/develop 360dfb79. Branch: `feature/qualidade-teste-inventario`. Somente o teste mudou; nenhum arquivo de `js/`, `data/` ou assets.

## Falhas reproduzidas

1. `null !== 3` no filtro de slot (linha 23 original), intermitente. A proteção contra confirmação acidental (Arena_Inventory 0.3.2, `Confirm.arm`) só aceita Enter depois de um quadro sem tecla pressionada. O teste abria a prévia por script e enviava Enter em seguida. Quando o Enter chegava antes desse quadro, era ignorado, a janela continuava aberta e o clique seguinte no slot era bloqueado. O passo anterior, "estoque mudou depois da prévia", passava sem testar nada, porque o Enter ignorado também não altera o inventário.
2. `'actor' !== 'map'` no combate, intermitente. A classe tem 95% de acerto nativo; o teste exigia vitória em um golpe. Reproduzido de propósito forçando o sorteio de erro.

## Correção

- Esperar o estado observável da confirmação antes do Enter e exigir que a janela feche com a mensagem de rejeição.
- Fixar o sorteio somente em RAM e somente nesse golpe, como em `test-battle-ui.cjs`, e restaurar em seguida.
- Saída padrão em diretório próprio, para não regravar `doc/evidencias/m01-12`.

## Resultado

Sete execuções consecutivas da versão final passaram, com 18 verificações cada ([resultado](resultado.json)). Nenhum caso foi removido ou afrouxado.

Reprodução: servir esta árvore em porta livre e executar `ARENA_URL=http://127.0.0.1:<porta>/ node tools/test-inventory.cjs` (Playwright e Chrome, contexto descartável). Não equivale a aprovação manual ou visual; `test-inventory-touch.cjs` e `validate-inventory.cjs` não foram tratados aqui.

## Verificação na integração

Entrega incorporada em `feature/m02-integracao-quatro-testes`, baseada em develop `10ff9bb`, incluindo a geometria recente de Fang Lair. Este relatório e o resultado do autor permanecem como evidência histórica. Uma execução adicional sobre o resultado combinado passou, com servidor próprio e perfil descartável; resultado separado em [integração](../integracao-quatro-testes/inventario.json). Diagnóstico, asserções e limitações foram revisados, sem alterar runtime ou propostas visuais. [Registro operacional e limites](../../ROTEIRO_AVALIACAO_QUALIDADE.md#manutenção-integrada-dos-quatro-testes--estado-posterior-à-geometria-de-fang-lair).
