# REF05 — reprodução delimitada na integração

Base: develop `60005bb50e265cf75553690e599da500e2b4b25c`. Os quatro anexos autorais foram revisados antes da incorporação. Síntese vigente, seis espécies e conclusões superadas em [LOOT.md](../../LOOT.md#ref05--pesquisa-de-drops-por-espécie); detalhe autoral em [dados originais](../ref05-dados-originais/README.md). Não é pesquisa geral do executável.

## Procedimento reproduzido

- Node v24.24.0 no Windows; `tools/check-ref05-creature-loot-source.cjs` com o ACD.EXE da instalação e o `ExeUnpacker.cpp` já existente em `tmp/stonekeep-review`. Saída própria em `tmp/ref05-repro`, fora da instalação. Argumentos: `node tools/check-ref05-creature-loot-source.cjs <ACD.EXE> <ExeUnpacker.cpp> <temporario/saida.json>`. O auxiliar não está versionado; seu hash consta no registro.
- Original apenas lido; descompactação em memória. Nenhuma execução, alteração ou gravação de cópia do jogo original. Hashes dos dois insumos iguais antes e depois. Versão, hashes, tamanhos, controles e comparação em [reproducao.json](reproducao.json).
- Todos os campos de [tabelas.json do autor](../ref05-dados-originais/tabelas.json) coincidiram por comparação estrutural integral. Esse arquivo autoral foi preservado. Acrescentados apenas controles de fronteira/reserva nos endereços já descritos pelo anexo.
- A ferramenta ganhou proteção do argumento de saída: não gravar no diretório do original, sobre o auxiliar nem sobre hardlinks dos insumos. Quatro casos negativos passaram usando **fixtures de texto controladas**, sem apontar saídas de teste para o jogo instalado. Não são testes de gameplay ou saves históricos.

## Alcance e limitações

O leitor usa o mesmo método/auxiliar de descompactação do autor; não é uma segunda implementação independente para validar o formato. A tabela de controles da wiki é a transcrição embutida na ferramenta, não uma consulta renovada nem observação de drops. A.EXE 1.06, seus offsets comparativos, PDFs e conclusões externas continuam resultados atribuídos ao autor: `aExeStrings.txt` não estava disponível no cache consultado.

Bytes lidos, significado atribuído pelas referências e comportamento observado são níveis distintos de evidência. Não se demonstraram o algoritmo completo, todos os caminhos de recompensa, itens específicos, materiais, livros ou comportamento dos corpos. Nenhum gameplay original foi observado. REF05/REF05-C/M02-BAL/M02 seguem abertos e os testes manuais adiados. Não se executaram testes de campanha, suíte completa ou publicação Pages nesta tarefa documental.

## Escopo da integração

[Auditoria](auditoria.json): 514 arquivos do runtime idênticos à base, um REF05, seis espécies ordenadas, links/âncoras locais e preservação do blob autoral de tabelas. As 13 propostas visuais/estudos separados não são ancestrais desta integração. Das 73 worktrees anteriores, 72 conservaram HEAD/status; em `tmp/pages-normalization-check` apareceram cinco entradas não rastreadas durante o trabalho, sem mudança de HEAD ou remoção de entradas anteriores. Essa worktree não recebeu nenhuma escrita desta tarefa; os arquivos observados foram preservados e não incorporados.
