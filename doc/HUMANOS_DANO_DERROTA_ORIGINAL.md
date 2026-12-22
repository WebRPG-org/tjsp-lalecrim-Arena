# Inimigos humanos — dano e derrota no original

22/12/2026. Branch `feature/opcional-hammerfell39-mage-estados`, base `5664fde03cf5bf9334fd175becf820e4d3b22363` (origin/develop). Documento independente, com foco no Mage e no Spellsword do piloto da dungeon 39. Entrega somente documental.

**Conclusão:** Mage e Spellsword **não têm quadros próprios de dano nem de queda**. Ao receber um golpe, o inimigo mantém o quadro em que estava e o jogo cria um efeito de sangue separado. Ao ser derrotado, ele é trocado diretamente por `DEADBODY.IMG`, um corpo genérico de uma única imagem.

O vínculo de `DEADBODY.IMG` com o original, que estava em aberto, **foi localizado**: ele passa pelos arquivos INF dos cenários, não pelo nome no executável. A certeza é alta, por dados e leitura estática. Não houve observação no jogo.

## Resumo

| Situação | Quadros próprios | O que aparece | Grau |
| --- | --- | --- | --- |
| Dano por golpe | Não | Mesmo quadro do inimigo, com `BLOODEXP.CFA` por cima | Interpretação estática sólida |
| Derrota | Não | `DEADBODY.IMG`, sem transição | Dados e interpretação estática sólida |
| Corpo por classe, gênero ou armadura | Não | O mesmo corpo para todos | Dados e interpretação estática sólida |

## Evidências dos arquivos originais

Bytes, endereços e hashes em [humanos-dano-derrota.json](evidencias/humanos-dano-derrota.json).

- As famílias MAG, LTR e CHN só contêm caminhada e ataque; MAG tem também `SPL`, e LTR e CHN têm arco. Não há arquivo de dano, queda ou morte.
- `DEADBODY.IMG` é uma imagem única de 90 × 34 pixels.
- Os 93 arquivos INF do GLOBAL.BSA trazem `*ITEM 2` na linha imediatamente anterior a `deadbody.img`. Isso inclui `RD1.INF`, o do piloto.
- A palavra `deadbody` **não aparece** no ACD.EXE.
- Na lista de efeitos do executável, a posição `0x18` é `bloodexp.cfa` (`0x3F508`), com cinco quadros.

## Interpretação estática do código

### Dano

1. Quando o golpe do jogador acerta, o jogo toca um som e cria um efeito visual (`0x2AA52`). Para humanos o efeito é `0x18`, sangue. Para criaturas ele vem de uma tabela.
2. O efeito é uma entidade separada, na posição do alvo (`0x27E5`).
3. A rotina desconta os pontos de vida sem gravar quadro nem estado de reação no inimigo (`0x2AA95`).

### Derrota

1. Com os pontos de vida zerados, a rotina de derrota marca o inimigo com `0x100` (`0x2B0B5`, `0x2B106`).
2. A partir daí os caminhos se separam. **Só criaturas** recebem o estado `0xC5`, que avança os quadros de queda (`0x2184`).
3. O humano marcado passa a usar o gráfico guardado em DS:C936 (`0x2292`), sem quadros intermediários.

### Como DS:C936 chega a `DEADBODY.IMG`

O leitor do INF grava o número do gráfico de cada `*ITEM n` em DS:C934 + n (`0xECFC`). Para o item 2, o endereço é DS:C936. Como `*ITEM 2` antecede `deadbody.img` em todos os INF, o gráfico da derrota humana é esse.

O mesmo endereço e o mesmo efeito de sangue são usados quando um cidadão é atingido (`0x3AED`), o que reforça a leitura.

### Depois da derrota

- O corpo permanece no local e pode ser revistado; o ouro do inimigo é entregue ali (`0x24A78`).
- O corpo é retirado quando o jogador se afasta além de um limite (`0x18F5`).

### Exceção: desistência

Um humano com menos da metade da vida pode desistir da luta e sair sem deixar corpo (`0x2B1B4`, texto em `0x43CE6`). Isso depende de um sinal ativo e de uma verificação que parece ligada a missões. As condições exatas não foram seguidas, e não há indício de que valham para o piloto.

## Original e OpenTESArena

| Ponto | ACD.EXE | OpenTESArena, commit `db340fcd27dd` |
| --- | --- | --- |
| Origem do corpo | `*ITEM 2` do INF do cenário | Nome fixo no código (`HumanDeathFilename`) |
| Imagem resultante | `DEADBODY.IMG` | `DEADBODY.IMG` |
| Transição | Troca direta do gráfico | Estado de morte com um quadro |

O resultado visual coincide, mas o mecanismo é diferente. A conclusão deste documento se apoia no original, não no OpenTESArena.

A pesquisa anterior do Mage, em `5d7a847`, registrou que o vínculo não havia sido localizado no executável. A explicação é esta: o nome está nos INF. Aquele documento não foi alterado.

## Limitações e dúvidas

1. Nada foi observado no DOS.
2. O sangue foi confirmado no caminho do golpe do jogador. O visual do dano por magia não foi seguido; a derrota por outros caminhos chega à mesma rotina.
3. O som da queda de humanos não foi investigado.
4. Não se sabe se a posição do corpo é ajustada perto de paredes, como ocorre com criaturas.

## Decisões de adaptação do responsável

Escolhas do projeto, separadas das evidências acima. Não descrevem o comportamento original. Respostas de Leandro em 22/12/2026:

| Pergunta | Resposta | Diferença do original |
| --- | --- | --- |
| O dano terá pose de reação ou só um efeito? | "O dano terá pose de reação" | O original mantém o quadro e cria só o efeito |
| Na derrota, o inimigo some, vira corpo genérico ou tem queda própria? O corpo fica no mapa? | "tem queda própria. O corpo fica no mapa." | O original troca direto por um corpo genérico; a permanência do corpo coincide com ele |

Complemento respondido no mesmo dia:

| Pergunta | Resposta |
| --- | --- |
| Até quando o corpo fica no mapa? | "Enquanto o jogador não for para outro mapa ou o loot for coletado." |
| Ele bloqueia a passagem? | "Não bloqueia a passagem" |
| O loot fica guardado nele? | "O loot fica guardado nele." |
| Dano e queda valem só para Mage e Spellsword ou para todos os humanos? | "Vale para todos os humanos" |

- **Leitura da permanência:** o corpo sai no que ocorrer primeiro, a troca de mapa ou a coleta do loot.
- **Alcance:** todos os inimigos humanos. A pesquisa das famílias visuais acima continua restrita a Mage e Spellsword. O gesto de conjuração é decisão separada, só do Mage.
- **Situação:** direção registrada, sem autorização para gerar imagens, alterar fichas e prompts ou implementar.

### Cuidados para a integração

As decisões divergem de duas regras vigentes, que não foram alteradas aqui e exigem tarefa própria:

- [COMBATE.md](COMBATE.md) registra que o derrotado é apagado do mapa.
- [LOOT.md](LOOT.md) registra coleta automática após a vitória. Guardar o loot no corpo muda o momento da coleta.

## O que continua em aberto

O original não oferece quadros de referência para a reação e a queda.

1. **Loot não coletado:** o que acontece com ele quando o jogador troca de mapa.
2. **Corpo sem loot ou coleta parcial:** quando o corpo sai nesses casos.
3. **Salvar e carregar:** se o corpo e seu loot são preservados no mesmo mapa.
4. **Imagem do corpo no mapa:** se deriva da queda própria de cada inimigo ou se será comum.
5. **Sangue:** se acompanha a pose de reação e com que intensidade.

## Verificação

O ACD.EXE descompactado usado está em `tmp/warrior/exe-unpacked.bin` do repositório principal. Para reconferir os trechos, a partir da raiz desta branch:

```powershell
node -e "const f=require('fs'),x=f.readFileSync(process.argv[1]),r=JSON.parse(f.readFileSync('doc/evidencias/humanos-dano-derrota.json'));const bad=r.executable.filter(e=>x.subarray(Number(e.at),Number(e.at)+e.hex.length/2).toString('hex')!==e.hex);console.log(r.executable.length+' trechos, '+bad.length+' divergentes')" "D:\RPG Maker MV\Projects\Arena\tmp\warrior\exe-unpacked.bin"
```

A instalação original foi apenas lida. Nenhuma imagem foi gerada e nenhum teste do jogo foi executado. Os testes manuais continuam adiados; isto não é aprovação visual ou funcional.
