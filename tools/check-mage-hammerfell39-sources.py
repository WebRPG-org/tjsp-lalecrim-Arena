"""Reconfere, somente em leitura, as fontes da pesquisa do Mage (dungeon 39).

Lê GLOBAL.BSA e PAL.COL da instalação e o ACD.EXE já descompactado, compara com
doc/arte/mage-v01/sources.json e decodifica os quadros originais em tmp/mage-amostra/
(ignorado pelo Git, não distribuível). Não desenha nem gera arte.

Uso: python tools/check-mage-hammerfell39-sources.py [--exe CAMINHO] [--write]
  ARENA_ORIGINAL  pasta ARENA da instalação
  --exe           ACD.EXE descompactado (padrão: tmp/warrior/exe-unpacked.bin)
  --write         regrava a seção "cfa" de sources.json
"""
from pathlib import Path
from PIL import Image, ImageDraw
import argparse, hashlib, json, os, struct

ROOT = Path(__file__).resolve().parents[1]
ARENA = Path(os.environ.get('ARENA_ORIGINAL', 'D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA'))
SRC = ROOT / 'doc/arte/mage-v01/sources.json'
OUT = ROOT / 'tmp/mage-amostra'
WALK = [f'{g}{d}MAGWLK.CFA' for g in (0, 1) for d in range(1, 6)]
ACTS = [f'{g}1MAG{k}.CFA' for g in (0, 1) for k in ('ATT', 'SWD', 'STF', 'SPL')]


def sha(b):
    return hashlib.sha256(b).hexdigest()


def rle(d, p, size):
    o = bytearray()
    while len(o) < size:
        c = d[p]; p += 1
        if c >= 128:
            o += bytes([d[p]]) * (c - 127); p += 1
        else:
            o += d[p:p + c + 1]; p += c + 1
    assert len(o) == size
    return o


def decode(d, pal):
    w, h, cw, x0, y0, bpp, n, head = struct.unpack_from('<5HBBH', d)
    raw = rle(d, head, cw * h * n); frames = []
    for f in range(n):
        px = bytearray()
        for r in range(h):
            line = int.from_bytes(raw[(f * h + r) * cw:(f * h + r + 1) * cw], 'big')
            for c in range(w):
                q = (line >> (cw * 8 - (c + 1) * bpp)) & ((1 << bpp) - 1)
                px.append(q if bpp == 8 else d[76 + q])
        im = Image.frombytes('P', (w, h), bytes(px)); im.putpalette(pal); im.info['transparency'] = 0
        frames.append(im.convert('RGBA'))
    return frames, dict(bytes=len(d), sha256=sha(d), size=[w, h], frames=n)


def board(rows, name, z=4):
    width = max(sum(i.width * z + 12 for i in fr) for _, fr in rows) + 8
    s = Image.new('RGB', (width, sum(max(i.height for i in fr) * z + 26 for _, fr in rows)), '#6a7078')
    d = ImageDraw.Draw(s); y = 0
    for label, fr in rows:
        d.text((4, y + 4), label, fill='white'); x = 4
        for i in fr:
            big = i.resize((i.width * z, i.height * z), Image.NEAREST); s.paste(big, (x, y + 20), big); x += big.width + 12
        y += max(i.height for i in fr) * z + 26
    s.save(OUT / name)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--exe', default=str(ROOT / 'tmp/warrior/exe-unpacked.bin')); ap.add_argument('--write', action='store_true')
    a = ap.parse_args(); rec = json.loads(SRC.read_text(encoding='utf8')); OUT.mkdir(parents=True, exist_ok=True)
    exe = Path(a.exe).read_bytes(); bsa = (ARENA / 'GLOBAL.BSA').read_bytes(); col = (ARENA / 'PAL.COL').read_bytes()
    for name, data in (('ACD.EXE descompactado', exe), ('GLOBAL.BSA', bsa), ('PAL.COL', col)):
        assert sha(data) == rec['files'][name], name + ': hash diferente do registrado'
    for e in rec['executable']:
        at = int(e['at'], 16); want = bytes.fromhex(e['hex'])
        assert exe[at:at + len(want)] == want, e['at'] + ': bytes diferentes'
    n = struct.unpack_from('<H', bsa)[0]; at, index = 2, {}
    for i in range(n):
        q = len(bsa) - 18 * (n - i); size = struct.unpack_from('<I', bsa, q + 14)[0]
        index[bsa[q:q + 12].split(b'\0')[0].decode('latin1')] = (at, size); at += size
    assert sorted(k for k in index if k[2:5] == 'MAG' and k.endswith('.CFA')) == sorted(WALK + ACTS), 'família MAG diferente'
    frames, cfa = {}, {}
    for k in WALK + ACTS:
        o, size = index[k]; frames[k], cfa[k] = decode(bsa[o:o + size], col[8:776])
        for i, im in enumerate(frames[k]):
            im.save(OUT / f'{k}-{i}.png')
    if a.write:
        rec['cfa'] = cfa; SRC.write_text(json.dumps(rec, indent=1, ensure_ascii=False) + '\n', encoding='utf8')
    assert rec['cfa'] == cfa, 'recursos CFA diferentes do registro'
    board([('0MAG direcoes 1-5, quadro 0', [frames[f'0{d}MAGWLK.CFA'][0] for d in range(1, 6)]), ('01MAGSTF 0-2', frames['01MAGSTF.CFA'])], 'consulta-identidade.png')
    for g, t in ((0, 'masculina'), (1, 'feminina')):
        board([(k, frames[k]) for k in WALK + ACTS if k[0] == str(g)], f'consulta-{t}.png', 2)
    print(f"OK: 3 hashes, {len(rec['executable'])} trechos do executável, {len(cfa)} CFA e {sum(v['frames'] for v in cfa.values())} quadros -> {OUT}")


if __name__ == '__main__':
    main()
