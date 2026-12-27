"""Bounded read-only diagnosis of MIF(15,79); reuse verified consultations.

No extraction, original execution, gameplay test, map generation or state change.
Default writes JSON only to stdout; --write records this evidence in doc/.
"""
from pathlib import Path
import argparse
import hashlib
import json
import struct
import subprocess

ROOT = Path(__file__).resolve().parents[1]
BASE = '7c793b9b812dd8cee7a7685883df78d5d8784b82'
OUT = ROOT / 'doc/evidencias/stonekeep-volume-seco-1579/diagnostico.json'
read = lambda p: json.loads(p.read_text(encoding='utf-8'))
sha = lambda b: hashlib.sha256(b).hexdigest()
world = lambda p: (3 + 3 * (89 - p[0]), 3 + 3 * p[1])


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--consultation-root', type=Path, default=Path(r'D:/RPG Maker MV/Projects/Arena'))
    ap.add_argument('--write', action='store_true')
    args = ap.parse_args()
    consult = args.consultation_root.resolve()
    original = Path(r'D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA')
    inherited = read(ROOT / 'doc/evidencias/stonekeep-a1-elevados/diagnostico.json')['sources']
    proof = read(ROOT / 'doc/evidencias/stonekeep-acessos-finais-v01/fonte-verificada.json')
    mif = (original / '39699021.MIF').read_bytes()
    assert sha(mif) == proof['source']['sha256']
    assert struct.unpack_from('<HH', mif, 27) == (90, 90)
    assert b'MAP2' not in mif
    layers = read(consult / 'tmp/stonekeep-review/39699021-layers.json')
    for name, expected in proof['layers'].items():
        raw = struct.pack('<8100H', *(v for row in layers[name] for v in row))
        assert sha(raw) == expected['sha256'] and len(raw) == expected['decodedBytes']
    p = (15, 79)
    raw, floor = layers['MAP1'][79][15], layers['FLOR'][79][15]
    assert (raw, floor) == (0x3008, 0x0600)
    hi, ti = (raw >> 8) & 7, (raw >> 11) & 15
    tables = read(consult / 'tmp/stonekeep-review/height-tables-consultation.json')
    exe = (original / 'ACD.EXE').read_bytes()
    unpacked = (consult / 'tmp/warrior/exe-unpacked.bin').read_bytes()
    assert sha(exe) == tables['exeSHA256'] and sha(unpacked) == tables['unpackedSHA256']
    offset = int(tables['boxArraysOffset'], 16)
    base = struct.unpack_from('<h', unpacked, offset + 2 * hi)[0]
    thickness = struct.unpack_from('<h', unpacked, offset + 2 * (24 + ti))[0]
    assert base == struct.unpack_from('<h', unpacked, 0x48604 + 2 * hi)[0] == tables['heightsInterior'][hi] == 0
    assert thickness == struct.unpack_from('<h', unpacked, 0x48604 + 2 * (24 + ti))[0] == tables['thicknessesInterior'][ti] == 44
    inf = (consult / 'tmp/stonekeep-review/STKEEP1.INF').read_bytes()
    inf_text_bytes = (consult / 'tmp/stonekeep-review/STKEEP1-decoded.txt').read_bytes()
    inf_text = (consult / 'tmp/stonekeep-review/STKEEP1-decoded.txt').read_text(encoding='utf-8')
    archive = (original / 'GLOBAL.BSA').read_bytes()
    entry = next(e for e in read(consult / 'tmp/original-review/index.json') if e['name'].upper() == 'STKEEP1.INF')
    assert inf == archive[entry['offset']:entry['offset'] + entry['size']]
    assert sha(inf) == inherited['inf']['sha256'] and sha(inf_text.encode('utf-8')) == inherited['inf']['decodedCacheSha256']
    assert '*CEILING 150\n' in inf_text and '*CEILING 150 ' not in inf_text
    assert '*BOXCAP 0\nflcas_a1.img' in inf_text and '*BOXSIDE 8\n*BOXCAP 10\n*DOOR 2\ncasf.set' in inf_text
    textures = read(consult / 'tmp/stonekeep-review/texture-associations.json')['textures']
    assert textures[6]['file'] == 'FLCAS_E1.IMG'
    interpretation = consult / 'tmp/original-review/MapGeneration.cpp'
    assert sha(interpretation.read_bytes()) == inherited['formatInterpretation']['fileSha256']
    mp, cfg = read(ROOT / 'data/Map015.json'), read(ROOT / 'data/ArenaStonekeepWhole.json')
    tileset = read(ROOT / 'data/Tilesets.json')[mp['tilesetId']]
    flags, width, height = tileset['flags'], mp['width'], mp['height']
    at = lambda q, z: mp['data'][(z * height + q[1]) * width + q[0]]

    def passable(q, bit):
        for z in (3, 2, 1, 0):
            flag = flags[at(q, z)]
            if flag & 0x10:
                continue
            return flag & bit == 0
        return False

    def cell(q):
        c = world(q)
        return {'original': list(q), 'centerMap015': list(c), 'map1': f'0x{layers["MAP1"][q[1]][q[0]]:04x}',
                'flor': f'0x{layers["FLOR"][q[1]][q[0]]:04x}', 'region': at(c, 5)}

    cx, cy = world(p)
    assert (cx, cy) == (225, 240)
    footprint = [(x, y) for y in range(cy - 1, cy + 2) for x in range(cx - 1, cx + 2)]
    assert all([at(q, z) for z in range(6)] == [4, 0, 0, 0, 0, 1] for q in footprint)
    assert all(not passable(q, bit) for q in footprint for bit in (1, 2, 4, 8))
    borders = []
    for dx, dy, direction, expected in [(0, -1, 'norte MV', 0x2626), (0, 1, 'sul MV', 0x2828),
                                         (1, 0, 'oeste MV', 0x2626), (-1, 0, 'leste MV', 0)]:
        q = (p[0] + dx, p[1] + dy)
        assert layers['MAP1'][q[1]][q[0]] == expected and layers['FLOR'][q[1]][q[0]] == 0x0600
        r = cell(q)
        r.update(sideInMap015=direction, groundContact='dry open floor' if expected == 0 else 'regular solid wall')
        assert r['region'] == (4 if expected == 0 else 1)
        borders.append(r)
    # Only the local dry approach is checked; main-to-anchor coverage is reused.
    anchor = next(e for e in cfg['encounters']['entries'] if e.get('sourceOriginal') == [14, 77])
    assert anchor['origin'] == [228, 234]
    path = [(228, y) for y in range(234, 241)]
    assert all(at(q, 5) == 4 for q in path)
    assert all(passable(a, 1) and passable(b, 8) for a, b in zip(path, path[1:]))
    assert all(passable(a, 8) and passable(b, 1) for a, b in zip(reversed(path), list(reversed(path))[1:]))
    attempts = []
    for y in (239, 240, 241):
        a, b = (227, y), (226, y)
        allowed = passable(a, 2) and passable(b, 4)
        assert not allowed and at(a, 5) == 4
        attempts.append({'from': list(a), 'to': list(b), 'allowedByTileFlags': allowed})
    assert not [e for e in mp['events'] if e and (e['x'], e['y']) in footprint]
    assert not [d for d in cfg['doors'] if d['sourceOriginal'] == list(p)]
    assert (len(cfg['encounters']['entries']), len(cfg['doors']), len(cfg['treasures'])) == (180, 70, 22)
    assert len([p for p in read(ROOT / 'data/ArenaRecovery.json')['restPoints'] if p['mapId'] == 15]) == 6
    assert cfg['optionalKey']['eventId'] == 841 and len(cfg['optionalKey']['doorIds']) == 5
    # Prove that this diagnostic does not change any tracked game/build/publication input.
    paths = ['data', 'js', 'img', 'audio', 'fonts', 'tools', 'index.html', '.github']
    files = subprocess.check_output(['git', 'ls-tree', '-r', '--name-only', BASE, '--', *paths], cwd=ROOT, text=True).splitlines()
    changes = subprocess.check_output(['git', 'diff', '--name-only', BASE, '--', *paths], cwd=ROOT, text=True).splitlines()
    assert set(changes) <= {'tools/check-stonekeep-dry-volume-1579.py'}, changes
    result = {
        'baseDevelop': BASE, 'scope': 'Only dry volume MIF(15,79), immediate borders and six-tile dry approach; no other candidate re-investigated',
        'source': {'mif': proof['source'], 'map2TagPresent': False, 'cachedLayerHashes': proof['layers'], 'infSha256': sha(inf), 'infTextRawSha256': sha(inf_text_bytes), 'infTextNormalizedLfSha256': sha(inf_text.encode('utf-8')),
                   'heightProvenance': tables, 'heightValuesRecheckedAtExistingOffsets': True,
                   'formatInterpretation': inherited['formatInterpretation'], 'reuse': 'Existing verified caches; no fresh decoding/unpacking, extraction, original execution or saves'},
        'volume': {**cell(p), 'view': [74, 79], 'footprint': [224, 239, 226, 241], 'scale': '3x3 MV tiles of48px per MIF cell; X mirrored',
                   'heightIndex': hi, 'thicknessIndex': ti, 'baseUnits': base, 'thicknessUnits': thickness, 'topUnits': base + thickness,
                   'levelCeilingUnits': 150, 'boxScaleField': None, 'underGapUnits': 0,
                   'materials': {'side': 'BOXSIDE8 = CASF.SET family (#4 declaration)', 'cap': 'BOXCAP0 = FLCAS_A1.IMG', 'floor': 'FLOR6 = FLCAS_E1.IMG'},
                   'mapProjection': {'layer0TileId': 4, 'upperLayers': [0, 0, 0, 0], 'region': 1, 'blockedTiles': 9,
                                     'tileFlag': flags[4], 'tileset': mp['tilesetId'], 'sheet': tileset['tilesetNames'][5],
                                     'drawing': 'Repeated generic stone cap tile; does not encode the44-unit top or reproduce original side/cap materials',
                                     'origin': 'Map014 conservative terrain rule inherited by build-stonekeep-whole.cjs; no later local override'}},
        'borders': borders, 'adaptedApproach': {'anchorEnemyId': anchor['id'], 'anchorOriginal': [14, 77], 'path': [list(q) for q in path],
                                              'stepsEachWay': 6, 'roundTripByTileFlags': True, 'entryAttempts': attempts,
                                              'limits': 'Static two-sided native tile flags, no dynamic patrol occupancy; main-to-anchor proof reused. No fresh browser/DOS walk.'},
        'classification': {'baseCollision': 'Compatible with an occupied solid base; no underpass supported by this geometry',
                           'representation': 'Confirmed partial-height volume; conservative generic blocked2D projection, not a measured full-height wall',
                           'functionalDivergence': 'Not demonstrated. Only one open ground-side border, no opposite ground opening; top access/return remains indeterminate',
                           'originalBehavior': 'Unknown whether the44-unit top permits walking/step/jump/climb and return; no original gameplay observation',
                           'decision': 'Preserve all nine blocked tiles; no geometry/material/runtime correction justified by present evidence'},
        'missingEvidence': 'Local original collision/movement at the44-unit ledge from MIF(14,79), with player vertical position and entry/return. General manual/reimplementation is insufficient; emulator not retried.',
        'verification': {'runtimeAndExistingToolsUnchanged': True, 'filesCompared': len(files), 'counts': {'encounters': 180, 'doors': 70, 'treasures': 22, 'refuges': 6, 'optionalKeySources': 1},
                         'gameTests': 'Not run: diagnosis only; no functional change or reconstruction needed', 'manual': 'Deferred, no presumed approval'},
        'nextBoundedWork': 'Recommend only the pending localized data diagnosis of aquatic volume MIF(67,26), not started and no correction promised; leave other blocked candidates unchanged'
    }
    text = json.dumps(result, ensure_ascii=False, indent=2) + '\n'
    if args.write:
        OUT.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_text(text, encoding='utf-8')
        print('PASS: target/borders/6-step return/3 blocked edges verified; runtime unchanged; ' + str(OUT))
    else:
        print(text, end='')


if __name__ == '__main__':
    main()
