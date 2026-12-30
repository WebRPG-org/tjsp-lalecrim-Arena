# Revisão local de código — proposta delimitada

Esta entrega avaliou ferramentas existentes, sem instalar plataforma, daemon ou IA externa. O verificador de entregas certifica somente o escopo e os contratos declarados; não encontra todos os bugs. Não decide merge, publicação ou aprovação manual.

## Executado em NBONES1

- `node --check`: gerador M02, plugin ativo de objetos e três scripts desta entrega. Sintaxe apenas; não executa código de gameplay.
- `check-stonekeep-family.cjs --state integrated`: inventário, coordenadas, projeção, IDs e vínculos cadastro/runtime/evento.
- `verify-delivery.cjs`: allowlist antecipada, igualdade de arquivos/campos protegidos, identidade da imagem aprovada, contagens, eventos anteriores e parâmetros declarados.
- `test-nbones1-guards.cjs`: aplica o gerador confiável a clones e intercepta a escrita em memória. Plano válido aceito; nove mutações inválidas de frame/offset/colisão em SKEL01/SKEL03/NBONES1 e um ID duplicado rejeitados. Confere os90 vínculos de imagem/evento. Não escreve mapas.
- Runner reaproveitado de SKEL03: compilações determinísticas, movimento nativo/collision checks, ordem de sprites, hidratação e saves sintéticos em navegador descartável. Não substitui avaliação humana integrada.

[Achados mecânicos e localizações](evidencias/stonekeep-nbones1-campanha/revisao-mecanica.json). A revisão de sintaxe detectou inicialmente um parêntese incorreto no novo harness; o isolamento identificou depois o nome de dependência `node:fs` não coberto pelo mock. Ambos foram corrigidos no harness, sem alterar o jogo para acomodar testes. Não se declarou uma suíte geral aprovada. Heurísticas de qualidade/estilo não foram executadas nem apresentadas como falhas comprovadas.

## Futuro comando, ainda não implementado

Interface possível: `node tools/review-local.cjs --base <sha> --delivery <sha> --contract <json>`. Implementação em tarefa própria, com Node e os auxiliares locais já existentes, sem plataforma adicional.

1. Resolver commits locais e ler blobs Git, reutilizando `GitReader`; não fazer checkout/fetch nem importar módulos da entrega avaliada.
2. Sintaxe dos JS/CJS alterados via parser do próprio Node, com entrada por stdin e sem avaliação. Traduzir a localização de stdin para arquivo/linha do blob.
3. Conferir somente referências determináveis nos contratos JSON conhecidos: arquivo de asset, ID duplicado, projeção e vínculos de eventos, flags/frame/offset e comandos permitidos. Não fingir resolver referências JS dinâmicas por regex.
4. Produzir stdout compacto e JSON opcional, somente leitura por padrão. Cada achado contém código estável, severidade, arquivo/linha (com JSON Pointer adicional para dados minificados), evidência, commits e limitação.
5. Separar falha comprovada de alerta heurístico/inconclusivo. Exemplo comprovado: arquivo de asset declarado ausente no tree. Exemplo inconclusivo: caminho montado dinamicamente sem consumidor estático conhecido. Ausência de achados não comprova ausência de bugs.

Execução de testes que escrevem ou usam navegador deve permanecer comando separado e explícito, com ambiente descartável e retenção declarada. Nenhuma correção automática, publicação, merge ou chamada a modelo de IA será decisão do comando. Nenhum agendamento, serviço permanente ou novo framework foi criado nesta entrega.
