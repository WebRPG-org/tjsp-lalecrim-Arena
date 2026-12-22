# Spellsword — conferência da família visual, couro (LTR) ou malha (CHN)

22/12/2026. Branch `feature/opcional-hammerfell39-mage-pesquisa`, base `5664fde03cf5bf9334fd175becf820e4d3b22363` (origin/develop). Documento independente, restrito ao Spellsword do piloto da dungeon 39. Nenhuma imagem, prancha, dado do jogo, ficha ou asset foi criado ou alterado.

**Conclusão:** a amostra CHN representa uma **variante possível**. Não há evidência de incompatibilidade. No caminho de criação analisado estaticamente, o Spellsword recebe couro ou malha; couro é o valor inicial. O grau de certeza é alto quanto à interpretação dessa regra, sem frequência observada em jogo. Não extrapolar para caminhos não examinados ou apresentar CHN como exclusiva.

Este documento orienta uma decisão posterior. **Não autoriza corrigir, substituir ou regenerar a v02.** A escolha de manter a v02 em malha, já registrada na branch do Spellsword, não é reaberta aqui.

**Consolidação:** Spellsword v02 está na branch separada `feature/opcional-hammerfell39-spellsword-v02`, commit `c653c9d63dc43d55e3611b937e3ecf05e2c1f27e`, candidata e aguardando avaliação visual. Ela não foi incorporada nesta integração, e seus arquivos permaneceram intactos. LTR continua apenas possibilidade para planejamento posterior. Os anexos desta pesquisa foram revistos quanto à consistência; não se reproduziu a leitura do executável nesta tarefa nem se observou uma partida original.

## Evidências dos arquivos originais

Valores lidos diretamente. Bytes e hashes em [spellsword-familia-ltr-chn.json](evidencias/spellsword-familia-ltr-chn.json).

| Ponto | Endereço no ACD.EXE descompactado |
| --- | --- |
| Encontro do piloto: quantidade 1, id 25, nível 2 (linha 2 da tabela) | `0x36CC4` |
| Byte de classe do Spellsword: `0x21` | `0x3E451` |
| Lista de quatro bytes de classe que inclui `0x21` | `0x41778` |
| Quatro números de peça: 0, 1, 2 e 6, que nos nomes são couraça, manoplas, grevas e botas | `0x40910`, `0x3DE24` |
| Três listas de armadura: placas, malha e couro | `0x3E08E`, `0x3E130`, `0x3E1D2` |
| Famílias 0, 1 e 2: `plt`, `chn`, `ltr` | `0x4239A` |

O GLOBAL.BSA contém LTR e CHN completas para os dois gêneros: caminhada em cinco direções, ataque e arco.

No piloto, os cinco registros do Spellsword têm `index` 1, 3, 4, 5 e 6, nas posições 0, 2, 3, 4 e 5 do array `sample.rolls`. Todos usam a linha 2.

## Interpretação estática do código

Leitura das instruções, sem executar o jogo.

1. **Classe e nível.** O encontro lê o id e o nível da tabela (`0x1A4EE`). A criação obtém a classe e grava o nível sem ajuste (`0x1A56D`, `0x151F9`, `0x14E7D`).
2. **Material.** O gerador escolhe **um** material para o conjunto (`0x252B3`, `0x1955D`). O valor inicial é 2. Se a classe está na lista e `rand % 100 <= nível × 10`, passa a 1. Para o Spellsword não há caminho que leve a 0.
3. **Peças.** As quatro peças usam o material escolhido (`0x202E6`) e são marcadas como equipadas (`0x25413`). As rotinas 0, 1 e 2 apontam para as listas de placas, malha e couro (`0x203C3`, `0x203E0`, `0x203FD`). Isso identifica os códigos pelos nomes do próprio executável.
4. **Família.** `0x26D19` procura o primeiro material com três ou mais peças equipadas e couraça. A contagem ignora escudos (`0x26ED6`). O índice do material é o índice da família: 1 dá `chn`, 2 dá `ltr`.
5. **Ordem.** O encontro cria e equipa o inimigo antes de carregar o sprite (`0x1A374`, `0x1A59D`, `0x1A47A`).

Como o conjunto tem sempre quatro peças do mesmo material, a leitura exclui PLT e MAG para o Spellsword neste caminho.

### O nível interfere, e como é contado

O nível interfere: quanto maior, mais resultados levam à malha.

O valor **2** da tabela chega à comparação sem somar nem subtrair 1. A condição do piloto é, portanto, `rand % 100 <= 20`: restos de 0 a 20 dão malha, e de 21 a 99 dão couro.

O campo se comporta como **contado de zero**: a rotina de pontos de vida repete o dado `nível + 1` vezes (`0x151DD`). Isso muda a leitura do número, não a comparação. Um valor bruto 2 equivaleria ao terceiro nível, mas a regra da armadura usa 2.

Esses limites descrevem a condição escrita no código. **Não são frequência medida no jogo**, e a distribuição real do gerador aleatório não foi testada.

## Comportamento de outra implementação

O OpenTESArena, commit `db340fcd27dd`, separa as duas coisas. O equipamento segue a mesma regra de couro que pode virar malha (`ArenaEntityUtils::getHumanEnemyArmor`). O sprite, porém, sai da armadura **permitida** à classe (`ArenaAnimUtils::getHumanEnemyProperties`), o que dá sempre CHN ao Spellsword. Foi essa a origem da identificação inicial. Ela diverge da leitura do executável, que usa a armadura equipada.

A wiki local é compatível com a regra: o conjunto inimigo pode ser de malha ou placas, conforme classe e nível (`Arena_Monsters`, p.26). Ela não trata do sprite.

## Resumo por grau de certeza

| Afirmação | Grau |
| --- | --- |
| LTR e CHN existem no original, nos dois gêneros | Comprovado por arquivo |
| Os códigos 0, 1 e 2 são placas, malha e couro | Comprovado por dados e código |
| A família segue a armadura equipada | Interpretação estática sólida |
| Couro é o ponto de partida do Spellsword; malha depende de sorteio e nível | Interpretação estática sólida |
| O nível bruto do piloto entra na regra como 2 | Interpretação estática sólida, neste caminho de encontro |
| Couro aparece mais do que malha no piloto | Consequência esperada da condição; não observada |

## Relação com a amostra CHN

- **Compatível:** malha é resultado previsto para esta classe e este nível.
- **Não exclusiva:** apresentar CHN como a única aparência do Spellsword não corresponde à leitura do código.
- **Alcance:** esta conferência trata só da família. Não avalia acabamento, espada ou identidade da v02.

## Diferenças em relação à conferência anterior

A conferência autoral registra a consulta à branch `feature/opcional-hammerfell39-spellsword-amostra` (commits históricos citados `95894c3` e `17f5a1b`), sem alterá-la. Essa proveniência foi preservada, sem incorporar a branch de amostras nesta integração. A regra geral coincide. Diferenças:

- Ela deixou em aberto se o nível usado seria 2 ou 1. Neste caminho, a leitura registrada sustenta o valor comparado 2; não foi encontrada subtração.
- As faixas de 11–21% e 79–89% ficam **superadas como conclusão vigente** pela condição `rand % 100 <= 20` para malha, demais restos para couro, neste caminho. O limite 11 dependia de um valor 1 que a leitura atual não sustenta. Nem a condição nem a contagem de restos é frequência medida ou confirmação da distribuição do PRNG em gameplay.
- O significado dos códigos de material, antes inferido, foi confirmado pelas listas de nomes.
- O endereço `0x4f10` daquele registro é um deslocamento no segmento de dados; no arquivo, corresponde a `0x40910`.

## Dúvidas restantes

1. Não houve observação de um Spellsword no DOS.
2. Só foi seguido o caminho de encontro aleatório, o usado pelo piloto. Humanos fixos em mapas podem receber o nível por outra via.
3. O sorteio de arma e o de gênero não foram revistos aqui.

## Para decisão posterior do Codex e do responsável

- Manter CHN como única aparência, como adaptação declarada, ou prever também LTR.
- Se houver as duas, definir se a aparência acompanha o equipamento do inimigo no jogo.

Recomendação: manter a v02 em avaliação como está e tratar LTR somente se o responsável quiser essa variedade. Nenhuma das opções está autorizada por este documento.

## Verificação

O ACD.EXE descompactado usado está em `tmp/warrior/exe-unpacked.bin` do repositório principal. Para reconferir os bytes registrados, a partir da raiz desta branch:

```powershell
node -e "const f=require('fs'),x=f.readFileSync(process.argv[1]),r=JSON.parse(f.readFileSync('doc/evidencias/spellsword-familia-ltr-chn.json'));const bad=r.executable.filter(e=>x.subarray(Number(e.at),Number(e.at)+e.hex.length/2).toString('hex')!==e.hex);console.log(r.executable.length+' trechos, '+bad.length+' divergentes')" "D:\RPG Maker MV\Projects\Arena\tmp\warrior\exe-unpacked.bin"
```

A instalação original foi apenas lida. Nenhum teste do jogo foi executado; os testes manuais continuam adiados, e isto não é aprovação visual ou funcional.
