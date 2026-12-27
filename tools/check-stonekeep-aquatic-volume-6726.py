"""Bounded read-only diagnosis of MIF(67,26); reuse verified consultations.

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
BASE = '29096c7f976bae3d324a8f5ed42309dbf81e094e'
OUT = ROOT / 'doc/evidencias/stonekeep-volume-aquatico-6726/diagnostico.json'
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
    p = (67, 26)
    raw, floor = layers['MAP1'][26][67], layers['FLOR'][26][67]
    assert (raw, floor) == (0x1008, 0x0d00)
    hi, ti = (raw >> 8) & 7, (raw >> 11) & 15
    tables = read(consult / 'tmp/stonekeep-review/height-tables-consultation.json')
    exe = (original / 'ACD.EXE').read_bytes()
    unpacked = (consult / 'tmp/warrior/exe-unpacked.bin').read_bytes()
    assert sha(exe) == tables['exeSHA256'] and sha(unpacked) == tables['unpackedSHA256']
    offset = int(tables['boxArraysOffset'], 16)
    base = struct.unpack_from('<h', unpacked, offset + 2 * hi)[0]
    thickness = struct.unpack_from('<h', unpacked, offset + 2 * (24 + ti))[0]
    assert base == struct.unpack_from('<h', unpacked, 0x48604 + 2 * hi)[0] == tables['heightsInterior'][hi] == 0
    assert thickness == struct.unpack_from('<h', unpacked, 0x48604 + 2 * (24 + ti))[0] == tables['thicknessesInterior'][ti] == 19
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

    mp = read(ROOT / 'data/Map015.json'); cfg = read(ROOT / 'data/ArenaStonekeepWhole.json')
    flags = read(ROOT / 'data/Tilesets.json')[mp['tilesetId']]['flags']
    at = lambda q,z: mp['data'][(z*mp['height']+q[1])*mp['width']+q[0]]
    footprint = [(x,y) for y in range(80,83) for x in range(68,71)]
    assert world(p) == (69,81)
    assert all([at(q,z) for z in range(6)] == [2048,0,0,0,0,5] for q in footprint)
    assert flags[2048] == 0 and cfg['context']['swimming']['enabled']
    adjustments = [v for v in cfg['geometry']['preservedTerrainAdjustments'] if tuple(v['whole']) in footprint]
    assert len(adjustments)==9 and all(v['proofRegion']==1 and v['preservedRegion']==5 for v in adjustments)
    assert all(v['old']==[v['whole'][0]-24,v['whole'][1]] for v in adjustments)
    sample=read(ROOT/'data/Map012.json'); proof_map=read(ROOT/'data/Map014.json')
    assert all(sample['data'][(5*sample['height']+y)*sample['width']+x-24]==5 and proof_map['data'][(5*proof_map['height']+y)*proof_map['width']+x]==1 for x,y in footprint)
    assert not [v for route in read(ROOT/'doc/mapas/STONEKEEP_ACESSOS_FINAIS_M02.json')['routes'] for v in route['under'] if v['original']==[67,26]]
    borders=[]
    for x,y,label,expected in [(67,25,'north',0),(67,27,'south',0),(66,26,'east in MV',0x1008),(68,26,'west in MV',0x1008)]:
        q=world((x,y));assert layers['MAP1'][y][x]==expected and layers['FLOR'][y][x]==0xd00
        assert at(q,5)==5 and at(q,0)==2048
        borders.append(dict(original=[x,y],map015=list(q),side=label,map1=hex(expected),flor='0x0d00',region=5))
    # Static local projection only: north/south and lateral approach, no new walk.
    path=[(69,y) for y in range(78,85)]
    assert all(at(q,5)==5 and flags[at(q,0)]==0 for q in path)
    assert not [e for e in mp['events'] if e and (e['x'],e['y']) in footprint]
    assert not [t for route in cfg['access'].get('submergedPassages',[]) for t in route.get('tiles',[]) if isinstance(t,dict) and (t.get('x'),t.get('y')) in footprint]
    prior=read(ROOT/'doc/evidencias/m02-stonekeep-b1/resultado.json')
    assert not prior['errors'] and not prior['missing']
    assert any(r['swimming']>0 for r in prior['routes'])
    spec=read(ROOT/'doc/mapas/STONEKEEP_B1_M02.json')
    assert '67,26' in spec['water']['limits']
    assert (len(cfg['encounters']['entries']),len(cfg['doors']),len(cfg['treasures']))==(180,70,22)
    assert len([q for q in read(ROOT/'data/ArenaRecovery.json')['restPoints'] if q['mapId']==15])==6
    assert cfg['optionalKey']['eventId']==841 and len(cfg['optionalKey']['doorIds'])==5
    paths=['data','js','img','audio','fonts','tools','index.html','.github']
    changes=subprocess.check_output(['git','diff','--name-only',BASE,'--',*paths],cwd=ROOT,text=True).splitlines()
    assert set(changes)<={'tools/check-stonekeep-aquatic-volume-6726.py'},changes
    result=dict(baseDevelop=BASE, original=[67,26],view=[22,26],map015Center=[69,81],footprint=[68,80,70,82],
      coordinates='MIF zero based; MV=(3+3*(89-X),3+3Y),3x3 tiles48px per cell, X mirrored',
      source=dict(mif=proof['source'],layers=proof['layers'],exeSha256=sha(exe),unpackedSha256=sha(unpacked),
        infSha256=sha(inf),infTextNormalizedLfSha256=sha(inf_text.encode('utf-8')),heightTables=tables,
        formatInterpretation=inherited['formatInterpretation'],reuse='Verified existing caches; no new extraction, unpacking, original execution or save read'),
      volume=dict(map1='0x1008',flor='0x0d00',heightIndex=hi,thicknessIndex=ti,baseUnits=base,thicknessUnits=thickness,topUnits=base+thickness,
        ceilingUnits=150,boxScale=None,side='BOXSIDE8 CASF.SET',cap='BOXCAP0 FLCAS_A1.IMG',water='FLOR13 WETCHASM/WCAS.IMG',
        clearance='Unknown relative to water surface/swimmer. Base0 is the reference datum, not a measured gap to swimmer in a wet chasm.'),
      adapted=dict(tiles=9,layer0=2048,otherGraphicLayers=[0,0,0,0],region=5,flag=flags[2048],swimming=cfg['context']['swimming'],
        drawing='Animated water only; no visible raised box/cover',legacyCropAdjustments=adjustments,
        origin='Map012 old center45,81 copied at X+24 by build-stonekeep-whole.cjs, overriding conservative Map014 region1',
        localNorthSouthPath=[list(q) for q in path],staticRoundTrip=True,
        limit='Native two-sided flags0 and region5 support this current projection only; no new browser/DOS traversal, patrol or character-height simulation'),
      borders=borders,alternative=dict(evidence='doc/evidencias/m02-stonekeep-b1/resultado.json',contract='doc/mapas/STONEKEEP_B1_M02.json',
        evidenceBase=prior['base'],routesReused=prior['routes'],limit='Historical adapted open-water route avoids wet MAP1!=0. Reused, not replayed and not evidence of original volume traversal.'),
      classification=dict(inferiorPassage='Not established',obstacle='Box occupies reference height0..19, but obstruction to swimmer not established',
        upperSurface='Geometric top19 exists in the format interpretation; access/return not established',overall='Original traversal indeterminate; current model traversable but unconfirmed',
        facts='Raw MAP1/FLOR/material declarations and table values checked; shape meaning uses pinned reimplementation, not observed original physics'),
      missingEvidence='Water surface/swimmer vertical position and collision/body clearance relative to box0..19; original entry and return at north/south borders. No inference from water flags or partial height alone.',
      futureScope='No functional correction justified yet. After local original evidence, constrain any proposal to target footprint68..70/80..82 and immediate borders; retain lateral volumes and verified alternative. No blanket under-wall rule or new movement system.',
      preservation=dict(runtimeUnchanged=True,counts=dict(encounters=180,doors=70,treasures=22,refuges=6,optionalKeySources=1),
        keyAndFiveLocksAndForceAndMQ02='Unchanged against base',gameTests='Not run; diagnosis only, no reconstruction',manual='Deferred; no presumed approval'))
    text=json.dumps(result,ensure_ascii=False,indent=2)+'\n'
    if args.write:
        OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(text,encoding='utf-8');print('PASS aquatic67,26: sources/heights/borders/legacy projection; runtime unchanged')
    else:print(text,end='')

if __name__=='__main__':main()
