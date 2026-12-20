"""Bounded diagnostic only; original and runtime read-only. No traversal permission inferred.

Reuses the existing consultation decoder, INF text and EXE height-table extraction.
ARENA_CONSULTATION_ROOT may point to the checkout holding those ignored files.
"""
from pathlib import Path
from collections import deque
import hashlib
import json
import os
import struct
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
CONSULT = Path(os.environ.get('ARENA_CONSULTATION_ROOT', ROOT))
if not (CONSULT / 'tmp/original-review/decode-map.py').exists():
    CONSULT = ROOT.parent.parent / 'Arena'
OUT = ROOT / 'doc/evidencias/stonekeep-refugio-5060'
OUT.mkdir(parents=True, exist_ok=True)
read = lambda p: json.loads(p.read_text(encoding='utf8'))
source = Path(r'D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA/39699021.MIF')
blob = source.read_bytes()
source_hash = hashlib.sha256(blob).hexdigest()
assert source_hash == '4eb604e21b1b73c3fa85c1a544588d6a847a9cff496c4efab9f1b313b8b7d45b'
assert struct.unpack_from('<HH', blob, 27) == (90, 90)
# Existing decoder reads its Compression.h relative to the consultation checkout.
previous_cwd = Path.cwd()
try:
    os.chdir(CONSULT)
    namespace = {}
    exec((CONSULT / 'tmp/original-review/decode-map.py').read_text(encoding='utf8').split("b=(root/'START.MIF')")[0], namespace)
    layers = {}
    layer_hashes = {}
    for name in ('MAP1', 'FLOR'):
        offset = blob.index(name.encode())
        size, length = struct.unpack_from('<HH', blob, offset + 4)
        raw = namespace['decode'](blob[offset + 8:offset + 6 + size], length)
        assert len(raw) == 90 * 90 * 2
        layers[name] = [list(struct.unpack_from('<90H', raw, y * 180)) for y in range(90)]
        layer_hashes[name] = hashlib.sha256(raw).hexdigest()
finally:
    os.chdir(previous_cwd)

map_data = read(ROOT / 'data/Map015.json')
config = read(ROOT / 'data/ArenaStonekeepWhole.json')
recovery = read(ROOT / 'data/ArenaRecovery.json')
tables = read(CONSULT / 'tmp/stonekeep-review/height-tables-consultation.json')
inf_text = (CONSULT / 'tmp/stonekeep-review/STKEEP1-decoded.txt').read_text(encoding='utf8')
texture_index = read(CONSULT / 'tmp/stonekeep-review/texture-associations.json')
archive_index = read(CONSULT / 'tmp/original-review/index.json')
inf_entry = next(p for p in archive_index if p['name'].upper() == 'STKEEP1.INF')
archive = (source.parent / 'GLOBAL.BSA').read_bytes()
inf_bytes = archive[inf_entry['offset']:inf_entry['offset'] + inf_entry['size']]
assert inf_bytes == (CONSULT / 'tmp/stonekeep-review/STKEEP1.INF').read_bytes()
assert '*CEILING 150' in inf_text and '*BOXCAP 0\nflcas_a1.img' in inf_text
assert '*BOXSIDE 8\n*BOXCAP 10\n*DOOR 2\ncasf.set' in inf_text
world = lambda p: (3 + 3 * (89 - p[0]), 3 + 3 * p[1])
width, height = map_data['width'], map_data['height']
region = lambda p: map_data['data'][5 * width * height + p[1] * width + p[0]]


def component(start):
    # Deliberately generous upper bound: all door footprints (region6) are open;
    # ignore tile flags, event occupancy and uncertain water exclusions. Failure
    # here cannot be fixed by opening a legitimate existing door or moving a patrol.
    assert region(start) in (4, 5, 6)
    queue = deque([start])
    seen = {start}
    while queue:
        x, y = queue.popleft()
        for dx, dy in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            p = (x + dx, y + dy)
            if p not in seen and 0 <= p[0] < width and 0 <= p[1] < height and region(p) in (4, 5, 6):
                seen.add(p)
                queue.append(p)
    return seen


main = component((config['context']['entry']['x'], config['context']['entry']['y']))
local = component(world((50, 60)))
assert main.isdisjoint(local)
assert len(local) == 81
local_original = sorted({(89 - (x - 2) // 3, (y - 2) // 3) for x, y in local}, key=lambda p: (p[1], p[0]))
assert local_original == [(47, 58), (47, 59), (47, 60), (50, 60), (47, 61), (48, 61), (49, 61), (50, 61), (48, 62)]


def cell(p):
    x, y = p
    raw = layers['MAP1'][y][x]
    record = {'original': [x, y], 'map015': list(world(p)), 'map1': hex(raw), 'flor': hex(layers['FLOR'][y][x]), 'region': region(world(p)), 'inOptimisticMain': world(p) in main}
    if raw >> 12 == 8:
        record['flatResource'] = texture_index['flats'][raw & 255]
    if 0 < raw < 0x8000 and (raw >> 8) != (raw & 255):
        hi, ti = (raw >> 8) & 7, (raw >> 11) & 15
        bottom, thickness = tables['heightsInterior'][hi], tables['thicknessesInterior'][ti]
        record.update(heightIndex=hi, thicknessIndex=ti, bottomUnits=bottom, thicknessUnits=thickness,
                      topUnits=bottom + thickness, boxSide=raw & 15, boxCap=(raw >> 4) & 15,
                      lowerClearanceForExistingUnderpass=bottom >= 61)
    return record


candidate = cell((50, 60))
assert candidate['map1'] == '0x1808' and candidate['flor'] == '0x600'
assert (candidate['bottomUnits'], candidate['topUnits']) == (0, 25)
trigger_offset = blob.index(b'TRIG')
trigger_length = struct.unpack_from('<H', blob, trigger_offset + 4)[0]
assert trigger_length % 4 == 0
triggers_here = [list(blob[i:i+4]) for i in range(trigger_offset+6, trigger_offset+6+trigger_length, 4)
                 if tuple(blob[i:i+2]) == (50, 60)]
assert triggers_here == []
candidate['triggerRecordsAtPosition'] = triggers_here
refuges = [p for p in recovery['restPoints'] if p['mapId'] == 15]
assert len(refuges) == 6
assert all(layers['MAP1'][p['sourceOriginal'][1]][p['sourceOriginal'][0]] == 0x1808 for p in refuges)
assert not any(p.get('sourceOriginal') == [50, 60] for p in refuges)
assert config['provisionsPending']['refuges'] == ['50,60']
assert len(config['treasures']) == 22 and len(config['encounters']['entries']) == 180 and len(config['doors']) == 70

routes = [
    {'id': 'north', 'chain': [(50, 57), (50, 58), (50, 59), (50, 60)], 'volumes': [(50, 58), (50, 59)],
     'uncertainty': 'Confirmar subida e descida entre piso, topo31, topo44 e topo25; caminhar basta ou exige salto/escalada?'},
    {'id': 'south', 'chain': [(47, 63), (48, 63), (48, 62), (48, 61), (49, 61), (50, 61), (50, 60)], 'volumes': [(48, 63)],
     'uncertainty': 'Confirmar transposição e retorno do volume44 em48,63 a partir do piso47,63. Não há folga inferior.'},
    {'id': 'west', 'chain': [(45, 57), (46, 57), (47, 57), (47, 58), (47, 59), (47, 60), (47, 61), (48, 61), (49, 61), (50, 61), (50, 60)], 'volumes': [(46, 57), (47, 57)],
     'uncertainty': 'Confirmar subida/retorno nos topos56/44; não equivalem ao padrão de plataforma25 já adaptado.'}
]
for route in routes:
    assert world(route['chain'][0]) in main
    assert all(abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1 for a, b in zip(route['chain'], route['chain'][1:]))
    route['cells'] = [cell(p) for p in route.pop('chain')]
    route['volumes'] = [cell(p) for p in route['volumes']]
    assert all(p['bottomUnits'] == 0 and not p['lowerClearanceForExistingUnderpass'] and p['flor'] in ('0x200', '0x600') for p in route['volumes'])

report = {
    'source': {'mif': source.name, 'sha256': source_hash, 'layersFreshlyDecoded': layer_hashes, 'map2TagPresent': b'MAP2' in blob,
               'inf': 'STKEEP1.INF: BOXSIDE8=CASF.SET#4; BOXCAP0=FLCAS_A1.IMG; CEILING150',
               'infArchiveBytesMatchPriorExtraction': True, 'infArchiveSha256': hashlib.sha256(inf_bytes).hexdigest(),
               'heightTables': 'Existing EXE/ACD extraction, not freshly unpacked; source hashes retained below', 'heightTableSource': tables},
    'candidate': candidate,
    'classification': {
        'visual': 'Confirmed dry low raised platform, CASF sides/FLCAS_A1 cap; same0x1808 as six existing points. Neither a bed denomination nor an individual rest action was established by a dedicated record.',
        'access': 'Not connected even in generous region graph with all70doors open. Three local chains need traversal ON floor-based raised volumes, not UNDER a suspended structure.',
        'restAuthorization': 'Not registered/authorized. Surface can remain a candidate under the existing explicit-point adaptation; access/return must be established first.',
        'conclusion': 'Evidence insufficient for circulation change. Keep pending; no event, collider, recovery behavior or runtime file changed.'},
    'component': {'optimisticMainTiles': len(main), 'localTiles': len(local), 'localOriginalCells': local_original, 'nativeGraphEvidenceReused': 'doc/evidencias/stonekeep-acessos-finais-v01/depois.json:120,183 unreachable',
                  'limits': 'Static generous region upper bound, not a new native movement test, original physics simulator, or proof that main-side entry cells are free of objects.'},
    'routesToObserve': routes,
    'rules': ['doc/POCOES_E_DESCANSO_M01_17.md: explicit adapted points; no immunity or automatic authorization of all raised surfaces',
              'Installed Manual.pdf PDFpage4: vertical/running jump, influenced by Strength/Speed; does not specify traversability of these cells or an automatic step limit',
              'Existing OpenTESArena MapGeneration.cpp:595–677 decodes platform textures/dimensions; auxiliary format interpretation, not original DOS movement validation',
              'Existing OpenTESArena Player.h STEPPING_HEIGHT0.25 is reimplementation guidance, not confirmed original physics; Player.cpp documents unfinished stair stepping'],
    'counts': {'refugesBefore': 6, 'refugesAfter': 6, 'treasuresPreserved': 22, 'encountersPreserved': 180, 'doorsPreserved': 70},
    'notExecuted': ['No DOS observation, browser campaign, rest/save/load or map reconstruction: no implementation/runtime delta', 'No new mechanics or recovery/risk rules', 'No investigation of optional iron key', 'Owner manual tests and M02-BAL remain pending']
}
(OUT / 'diagnostico.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf8')

# Data-derived map, not generated artwork and never a runtime asset.
xs, ys, size = list(range(55, 42, -1)), list(range(55, 66)), 54
font = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 12)
small = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 13)
image = Image.new('RGB', (1100, 740), '#faf8f3')
d = ImageDraw.Draw(image)
d.text((15, 8), 'Stonekeep MIF(50,60) -> Map015(120,183) | DIAGNOSTICO, sem abertura', font=small, fill='black')
d.text((15, 29), 'X original decresce para a direita (mesma reflexao do mapa adaptado); Y cresce para baixo.', font=small, fill='black')
def point(p): return (58 + xs.index(p[0]) * size + size // 2, 85 + ys.index(p[1]) * size + size // 2)
for x in xs:
    d.text((point((x,55))[0] - 10, 63), str(x), font=font, fill='black')
for y in ys:
    d.text((21, point((55,y))[1] - 8), str(y), font=font, fill='black')
    for x in xs:
        p = (x, y); item = cell(p); px, py = point(p)
        color = '#b8d5e8' if world(p) in main else '#ebd9b3' if world(p) in local else '#555963'
        if 'topUnits' in item: color = '#e8a96f'
        if p == (50,60): color = '#98c8bb'
        box = (px-size//2, py-size//2, px+size//2, py+size//2)
        d.rectangle(box, fill=color, outline='#f8f8f8')
        ink = 'white' if color == '#555963' else 'black'
        d.text((box[0]+3, box[1]+3), item['map1'][2:].zfill(4), font=font, fill=ink)
        if 'topUnits' in item: d.text((box[0]+3, box[1]+20), 'top'+str(item['topUnits']), font=font, fill=ink)
        if p == (50,60): d.text((box[0]+3, box[1]+35), 'ALVO', font=font, fill=ink)
for i, route in enumerate(routes):
    pts = [point(tuple(p['original'])) for p in route['cells']]
    for a, b in zip(pts, pts[1:]):
        for k in range(0, 12, 2):
            p = (a[0]+(b[0]-a[0])*k/12, a[1]+(b[1]-a[1])*k/12)
            q = (a[0]+(b[0]-a[0])*(k+1)/12, a[1]+(b[1]-a[1])*(k+1)/12)
            d.line((p,q), fill='#a62020', width=2)
    d.text((pts[0][0]-4, pts[0][1]+12), route['id'][0].upper(), font=font, fill='#a62020')
legend = ['Azul: rede principal (portas abertas)', 'Bege: nicho isolado (9 celulas-fonte)',
          'Laranja: volume elevado / base0', 'Verde: candidato SEM descanso',
          'Tracejado vermelho: a OBSERVAR', 'Nao indica passagem comprovada.',
          'Topos: unidades das tabelas originais.', 'Sem folga para passar por baixo.']
for i, text in enumerate(legend):
    d.text((772, 90+i*42), text, font=font, fill='black')
d.text((15, 703), 'Nao simula salto, escalada ou degraus do DOS. Refugios6 -> 6; nenhum arquivo do jogo alterado.', font=small, fill='black')
image.save(OUT / 'planta-local.png')
print('PASS bounded diagnostic: dry low platform; disconnected81tiles; three unproven top routes; refuges6->6; no runtime writes')
