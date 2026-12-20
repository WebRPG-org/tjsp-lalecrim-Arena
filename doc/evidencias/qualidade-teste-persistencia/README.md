# Recuperação de tools/test-persistence.cjs

Base: origin/develop 360dfb79. Branch: `feature/qualidade-teste-persistencia`. Somente o teste mudou; nenhum arquivo de `js/`, `data/` ou assets.

## Falha reproduzida

Espera esgotada ao entrar no laboratório. `Laboratório técnico` saiu da lista do título e passou para **Testes / Debug** (`Arena_DebugHub`). A seleção do símbolo antigo não encontrava nada e o Enter acionava outro comando.

Dois problemas ficavam escondidos depois desse ponto:

- O save "anterior" usava a lista de plugins antiga sobre motor, plugins e dados atuais. Não era um save histórico.
- Desde 9fab698, `MV_WebStorageNamespace` lê outra chave web; o save gravado pela página antiga não seria encontrado.

## Correção

- Acesso pelo hub, com teclado: título, categoria Personagem, Laboratório técnico.
- Save do slot 3 gerado pela árvore completa do commit 5d10e90, o último antes de `Arena_Persistence`. A lista de plugins desse commit é conferida com `tools/fixtures/plugins-before-persistence.json`. Os bytes são copiados sem edição para a chave atual.
- As fixtures do slot 2, com campos removidos de um save atual, agora são identificadas como **sintéticas** no código, no nome da verificação e no resultado.
- Teclas soltas só depois de quadros processados. `ARENA_EVIDENCE_DIR` opcional; a saída padrão continua em `tmp/`.

## Resultado

Seis execuções consecutivas da versão final passaram, com as mesmas 27 verificações de antes ([resultado](resultado.json)); três tiveram só o nome corrigido.

**Limite:** comprova o conteúdo de um save do build 5d10e90. O jogo não importa sozinho chaves web anteriores ao namespace, conforme a documentação do plugin. Editor, NW.js e aparelho físico não foram testados.

Reprodução: servir esta árvore em porta livre e executar, dentro do repositório, `ARENA_URL=http://127.0.0.1:<porta>/ node tools/test-persistence.cjs` (Playwright, Chrome e histórico Git com 5d10e90).

## Verificação na integração

Entrega incorporada em `feature/m02-integracao-quatro-testes`, baseada em develop `10ff9bb`, incluindo a geometria recente de Fang Lair. Este relatório e o resultado do autor permanecem como evidência histórica. Uma execução adicional sobre o resultado combinado passou, com servidor próprio e perfil descartável; resultado separado em [integração](../integracao-quatro-testes/persistencia.json). Diagnóstico, asserções e limitações foram revisados, sem alterar runtime ou propostas visuais. [Registro operacional e limites](../../ROTEIRO_AVALIACAO_QUALIDADE.md#manutenção-integrada-dos-quatro-testes--estado-posterior-à-geometria-de-fang-lair).

O save anterior é gerado durante o teste pelo código histórico completo, não um arquivo arquivado de partida antiga. A cópia sem edição para a chave atual é preparação controlada de compatibilidade do conteúdo, sem migração automática prometida. Fixtures com campos removidos permanecem identificadas como sintéticas.
