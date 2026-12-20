"""Read-only, bounded diagnosis: Fang Lair level 2 north dry branch, not a dungeon audit.
Reuses the existing local MIF decoder and fixed height-table reader; never runs DOS.
ARENA_REFERENCE_CACHE points to the previously extracted consultation cache.
"""
from pathlib import Path
import os, json, struct, hashlib, re, collections
R=Path(__file__).resolve().parents[1]
C=Path(os.environ.get('ARENA_REFERENCE_CACHE','D:/RPG Maker MV/Projects/Arena/tmp'))
O=Path(os.environ.get('ARENA_ORIGINAL','D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA'))
OUT=R/'doc/evidencias/fang-ramo-seco-norte/fonte.json'
read=lambda p:json.loads(p.read_text(encoding='utf-8'))
sha=lambda b:hashlib.sha256(b).hexdigest()
spec=read(R/'doc/mapas/FANG_COBERTURA_M02.json');level=spec['levels'][1]
runs=[r for r in level['geometryTriage']['remainingSourceInventory']['omittedDryPatches']['runs'] if 57<=r[0]<=70]
branch={(x,y) for y,a,b in runs for x in range(a,b+1)}
assert len(branch)==17 and all(74<=x<=76 for x,y in branch)
b=(O/spec['source']).read_bytes();assert sha(b)==spec['sha256']
# Read the second LEVL envelope, preserving original layer tags.
a=b.index(b'LEVL');a=b.index(b'LEVL',a+6+struct.unpack_from('<H',b,a+4)[0]);size=struct.unpack_from('<H',b,a+4)[0];segment=b[a+6:a+6+size];chunks={};at=0
while at+6<=len(segment):
 tag=segment[at:at+4].decode('ascii');size=struct.unpack_from('<H',segment,at+4)[0];chunks[tag]=segment[at+6:at+6+size];at+=6+size
assert 'MAP2' not in chunks
helper=C/'original-review/decode-map.py';prefix=helper.read_text().split("b=(root/'START.MIF')")[0]
prefix=prefix.replace('from PIL import Image,ImageDraw','').replace("root=Path('tmp/original-review');",'root=Path('+repr(str(C/'original-review'))+');')
ns={};exec(compile(prefix,str(helper),'exec'),ns)
layers={};layer_hashes={};cached=read(C/'m02-objects/42068779.MIF-2.json')['level']
for tag in ['MAP1','FLOR']:
 chunk=chunks[tag];raw=ns['decode'](chunk[2:],struct.unpack_from('<H',chunk)[0]);layers[tag]=list(struct.unpack('<10000H',raw));assert layers[tag]==cached[tag];layer_hashes[tag]=sha(raw)
M=layers['MAP1'];F=layers['FLOR'];idx=lambda p:p[1]*100+p[0]
# Reuse only the already documented height arrays, including their mirror control.
reader=C/'stonekeep-review/read-exe-tables.py';code=reader.read_text().split('summary=dict(')[0];height={'__file__':str(reader)};exec(compile(code,str(reader),'exec'),height)
exe=(O/'ACD.EXE').read_bytes();assert sha(exe)=='40dfed48a66154feeda2dc33b9549570b4392874750101f264e7de25ece98a7d'
assert sha(height['out'])=='8999c88aef7a55c7d45b0da7383457b2d81e1824509036a8f9032be80ae981ca'
box=height['box'];inf_path=C/'m02-objects/FANG2.INF';inf=inf_path.read_text(encoding='latin1');ceiling,scale=map(int,re.search(r'\*CEILING\s+(\d+)\s+(\d+)',inf).groups());assert [ceiling,scale]==[175,448]
def raised(m):
 h=m>>8;hi=h&7;ti=(h&0x78)>>3;offset=box[hi];thickness=box[24+ti]*scale//256
 return {'heightIndex':hi,'thicknessIndex':ti,'baseOffsetUnits':offset,'thicknessUnits':thickness,'topUnits':offset+thickness}
map17=read(R/'data/Map017.json');w=map17['width'];n=w*map17['height'];world=lambda p:[3+3*(92-p[0]),3+3*(p[1]-53)]
def record(p):
 x,y=world(p);m=M[idx(p)];f=F[idx(p)];return {'mif':list(p),'map1':f'0x{m:04X}','flor':f'0x{f:04X}','mvCenter':[x,y],'currentRegion':map17['data'][5*n+y*w+x]}
for p in branch:assert F[idx(p)]>>8 in [3,4] and (M[idx(p)]==0 or M[idx(p)]>>12==8) and record(p)['currentRegion']==1
edges=[]
for p in sorted(branch,key=lambda p:(p[1],p[0])):
 for dx,dy in [(-1,0),(1,0),(0,-1),(0,1)]:
  q=(p[0]+dx,p[1]+dy)
  if q in branch:continue
  m=M[idx(q)];f=F[idx(q)];kind='open-lava' if not m and f==0x0E00 else 'raised' if m and m<0x8000 and (m&127)!=((m>>8)&127) else 'solid-normal-wall'
  e={'inside':list(p),'outside':record(q),'kind':kind}
  if kind=='raised':e['interpretedHeight']=raised(m)
  edges.append(e)
counts=dict(collections.Counter(e['kind'] for e in edges));assert counts=={'open-lava':17,'raised':18,'solid-normal-wall':1}
wall=next(e for e in edges if e['kind']=='solid-normal-wall');assert wall['outside']['mif']==[74,56] and wall['outside']['map1']=='0x1717'
land=[(74,73),(75,73),(75,72),(75,71),(75,70)];lava=[(72,58),(73,58),(74,58)]
assert record(land[0])['currentRegion']==4 and all(M[idx(p)]==0x1021 for p in land[1:-1]) and raised(0x1021)['topUnits']==33
assert record(lava[0])['currentRegion']==4 and M[idx(lava[1])]==0 and F[idx(lava[1])]==0x0E00
current_lava=read(R/'doc/mapas/FANG_LAVA_PROPOSTA_M02.json');assert list(lava[1]) not in [c['original'] for c in current_lava['lava']]
body=(C/'stonekeep-review/ArenaPlayerUtils.h').read_text();assert 'constexpr int EyeHeight = 60;' in body and 'TopOfHeadHeight = EyeHeight + 1' in body
result={'scope':'Only level 2 MIF X74-76/Y57-70 and immediate access candidates; southern branch not investigated','mifSha256':sha(b),'layers':layer_hashes,'map2Present':False,'decoder':{'file':'tmp/original-review/decode-map.py','sha256':sha(helper.read_bytes()),'tableSha256':sha((C/'original-review/Compression.h').read_bytes()),'method':'Existing decoder reused; only cache root/import adapted, algorithm unchanged'},'heightSource':{'exeSha256':sha(exe),'unpackedSha256':sha(height['out']),'arraysOffset':'0x48594','mirrorOffset':'0x48604','mirrorEqual':True,'heightsInterior':list(box[:8]),'thicknessesInterior':list(box[24:40]),'readerSha256':sha(reader.read_bytes()),'formatReferenceSha256':sha((C/'original-review/MapGeneration.cpp').read_bytes())},'inf':{'name':'FANG2.INF','ceilingHeightField':ceiling,'boxScaleField':scale,'decodedCacheSha256':sha(inf_path.read_bytes()),'limit':'Reuses existing decoded INF cache, not an independently observed DOS volume'},'branchCells':[record(p) for p in sorted(branch,key=lambda p:(p[1],p[0]))],'boundaryCounts':counts,'boundaryEdges':edges,'heightInterpretations':{f'0x{m:04X}':raised(m) for m in [0x1021,0x1121,0x1221]},'candidates':{'dryRaised':[record(p) for p in land],'lavaShortcut':[record(p) for p in lava]},'certainty':{'confirmed':'17 dry records, 36 cardinal boundary edges, raw layers and height arrays; three grounded 0x1021 boxes between current dry floor and branch; west edge is lava, not a normal solid wall','interpreted':'OpenTESArena maps height indices and ceiling box scale to offsets/thicknesses; top33/45/58 and under-clearance0/12/25, versus its head-height reference61. No clear standing lower tunnel at grounded 0x1021','notConfirmed':'Original stepping/jump/climb onto the 33-unit platform and back, lava bank ascent and exact intended route; no original gameplay observed'},'decision':'Keep all 17 cells pending; no generator/runtime change or generalized passage/climbing rule'}
OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'branchCells':17,'frontierEdges':len(edges),'counts':counts,'raisedTopUnits':result['heightInterpretations'],'output':str(OUT.relative_to(R))}))
