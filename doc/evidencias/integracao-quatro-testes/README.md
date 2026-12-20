# Execução integrada dos quatro testes

Fonte operacional e revisão: [roteiro existente](../../ROTEIRO_AVALIACAO_QUALIDADE.md#manutenção-integrada-dos-quatro-testes--estado-posterior-à-geometria-de-fang-lair).

Os quatro scripts foram executados uma vez, sequencialmente, com ARENA_URL apontando para servidor privado deste worktree e ARENA_EVIDENCE_DIR em diretório temporário separado por teste. NODE_PATH disponibilizou Playwright; Chrome usou contextos descartáveis. Não foi definida ARENA_LOCAL_FOCAL: grupos locais executou os 16 casos completos. O servidor encerrou ao final.

- [execucao.json](execucao.json): comandos, porta, durações, códigos de saída e limites.
- [auditoria.json](auditoria.json): base, hashes dos scripts executados, comparação dos contratos com resultados dos autores, 514 hashes de runtime conferidos, worktrees e propostas separadas.
- Os quatro relatórios JSON identificam resultados e o Chrome utilizado. Os saves produzidos por código histórico incluem proveniência/hashes, não bytes de partidas pessoais. Nenhum save arquivado foi usado.

O HEAD registrado na execução precede o commit das duas melhorias de metadados/checagem de cópia de bytes nos testes; seus hashes exatos estão na auditoria. Documentação posterior não exige repetir esses testes. As evidências originais em qualidade-teste-* e as antigas de M01 continuam preservadas. Nenhuma execução da suíte completa, percurso integral da campanha ou aprovação manual é inferida.
