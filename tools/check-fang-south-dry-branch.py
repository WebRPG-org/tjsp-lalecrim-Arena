"""Bounded, read-only Fang Lair level2 south dry-branch readback.
Reuses the local MIF decoder and previously verified height tables, not north traversal conclusions.
No original executable/game/save is executed or changed. No map is generated.
"""
from pathlib import Path
import os,json,struct,hashlib,re,collections
R=Path(__file__).resolve().parents[1];C=Path(os.environ.get('ARENA_REFERENCE_CACHE','D:/RPG Maker MV/Projects/Arena/tmp'));O=Path(os.environ.get('ARENA_ORIGINAL','D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA'))
read=lambda p:json.loads(p.read_text(encoding='utf-8'));sha=lambda b:hashlib.sha256(b).hexdigest()
spec=read(R/'doc/mapas/FANG_COBERTURA_M02.json');plan=spec['levels'][1]
runs=[r for r in plan['geometryTriage']['remainingSourceInventory']['omittedDryPatches']['runs'] if 79<=r[0]<=92];branch={(x,y) for y,a,b in runs for x in range(a,b+1)};assert len(branch)==17 and all(74<=x<=76 for x,y in branch)
b=(O/spec['source']).read_bytes();assert sha(b)==spec['sha256']
a=b.index(b'LEVL');a=b.index(b'LEVL',a+6+struct.unpack_from('<H',b,a+4)[0]);size=struct.unpack_from('<H',b,a+4)[0];segment=b[a+6:a+6+size];chunks={};at=0
while at+6<=len(segment):
 tag=segment[at:at+4].decode('ascii');size=struct.unpack_from('<H',segment,at+4)[0];chunks[tag]=segment[at+6:at+6+size];at+=6+size
assert 'MAP2' not in chunks
# Import only the existing decoder prefix; omit its screenshot dependency and fixed map consumer.
helper=C/'original-review/decode-map.py';prefix=helper.read_text().split("b=(root/'START.MIF')")[0];prefix=prefix.replace('from PIL import Image,ImageDraw','').replace("root=Path('tmp/original-review');",'root=Path('+repr(str(C/'original-review'))+');');ns={};exec(compile(prefix,str(helper),'exec'),ns)
layers={};layer_hashes={};cache=read(C/'m02-objects/42068779.MIF-2.json')['level']
for tag in ['MAP1','FLOR']:
 c=chunks[tag];raw=ns['decode'](c[2:],struct.unpack_from('<H',c)[0]);layers[tag]=list(struct.unpack('<10000H',raw));assert layers[tag]==cache[tag];layer_hashes[tag]=sha(raw)
M=layers['MAP1'];F=layers['FLOR'];index=lambda p:p[1]*100+p[0]
# Reuse format/height evidence only. No north cells, paths or conclusions are recomputed.
history=read(R/'doc/evidencias/fang-ramo-seco-norte/fonte.json');height=history['heightSource'];exe=(O/'ACD.EXE').read_bytes();assert sha(exe)==height['exeSha256'];assert sha(helper.read_bytes())==history['decoder']['sha256']
inf_path=C/'m02-objects/FANG2.INF';inf=inf_path.read_text(encoding='latin1');ceiling,scale=map(int,re.search(r'\*CEILING\s+(\d+)\s+(\d+)',inf).groups());assert [ceiling,scale]==[175,448] and sha(inf_path.read_bytes())==history['inf']['decodedCacheSha256']
def raised(m):
 high=m>>8;hi=high&7;ti=(high&0x78)>>3;base=height['heightsInterior'][hi];size=height['thicknessesInterior'][ti]*scale//256
 return {'heightIndex':hi,'thicknessIndex':ti,'baseOffsetUnits':base,'thicknessUnits':size,'topUnits':base+size}
map17=read(R/'data/Map017.json');w=map17['width'];n=w*map17['height'];world=lambda p:[3+3*(92-p[0]),3+3*(p[1]-53)]
def record(p):
 x,y=world(p);return {'mif':list(p),'map1':f'0x{M[index(p)]:04X}','flor':f'0x{F[index(p)]:04X}','mvCenter':[x,y],'currentRegion':map17['data'][5*n+y*w+x],'projectionSymbol':plan['rows'][p[1]-53][92-p[0]]}
for p in branch:assert F[index(p)]>>8 in [3,4] and (M[index(p)]==0 or M[index(p)]>>12==8) and record(p)['currentRegion']==1
edges=[]
for p in sorted(branch,key=lambda p:(p[1],p[0])):
 for dx,dy in [(-1,0),(1,0),(0,-1),(0,1)]:
  q=(p[0]+dx,p[1]+dy)
  if q in branch:continue
  m=M[index(q)];f=F[index(q)];kind='open-lava' if not m and f==0x0E00 else 'raised' if m and m<0x8000 and (m&127)!=((m>>8)&127) else 'solid-normal-wall';e={'inside':list(p),'outside':record(q),'kind':kind}
  if kind=='raised':e['interpretedHeight']=raised(m)
  edges.append(e)
counts=dict(collections.Counter(e['kind'] for e in edges));assert counts=={'open-lava':17,'raised':18,'solid-normal-wall':1}
wall=next(e for e in edges if e['kind']=='solid-normal-wall');assert wall['outside']['mif']==[74,93] and wall['outside']['map1']=='0x1818'
land=[(74,76),(75,76),(75,77),(75,78),(75,79)];lava=[(73,79),(74,79),(75,79)]
assert record(land[0])['currentRegion']==4 and record(land[1])['currentRegion']==4 and record(land[1])['projectionSymbol']=='+'
assert all(M[index(p)]==0x1021 for p in land[1:-1]) and all(record(p)['currentRegion']==1 for p in land[2:]) and raised(0x1021)['topUnits']==33
assert record(lava[0])['currentRegion']==4 and M[index(lava[1])]==0 and F[index(lava[1])]==0x0E00
current_route=read(R/'doc/mapas/FANG_LAVA_PROPOSTA_M02.json');assert list(lava[1]) not in [c['original'] for c in current_route['lava']]
result={'scope':'Only level2 south branch MIF X74-76/Y79-92 and its immediate approaches','mifSha256':sha(b),'layers':layer_hashes,'map2Present':False,'decoder':{'file':'tmp/original-review/decode-map.py','sha256':sha(helper.read_bytes()),'method':'Existing MIF decoder reused, unchanged algorithm'},'heightSource':{'status':'Prior fixed-table readback reused; not re-extracted','reference':'doc/evidencias/fang-ramo-seco-norte/fonte.json:heightSource','exeSha256':sha(exe),'unpackedSha256':height['unpackedSha256'],'arraysOffset':height['arraysOffset'],'mirrorOffset':height['mirrorOffset'],'heightsInterior':height['heightsInterior'],'thicknessesInterior':height['thicknessesInterior'],'formatReferenceSha256':height['formatReferenceSha256']},'inf':{'resource':'FANG2.INF','ceilingHeightField':ceiling,'boxScaleField':scale,'decodedCacheSha256':sha(inf_path.read_bytes()),'status':'Existing decoded INF cache, not a new independent decoding'},'branchCells':[record(p) for p in sorted(branch,key=lambda p:(p[1],p[0]))],'boundaryCounts':counts,'dryFloorBoundaryEdges':sum(e['outside']['map1']=='0x0000' and e['outside']['flor'] in ['0x0300','0x0400'] for e in edges),'boundaryEdges':edges,'heightInterpretations':{f'0x{m:04X}':raised(m) for m in [0x1021,0x1121,0x1221]},'candidates':{'raisedDry':[record(p) for p in land],'lavaShortcut':[record(p) for p in lava]},'currentProjectionRule':{'source':'tools/build-fang-cells.cjs:terrain','meaning':'Existing + symbol becomes cut-floor material/region4, no automatic rule admitting unclassified raised records. Landing75,76 already represented;75,77/78 remain blocked.'},'certainty':{'confirmed':'17 south dry records,36 boundary edges; ordinary wall74,93; three0x1021 records75,76-78 with landing75,76 already projected; one open lava cell74,79 separates existing dry floor73,79 from branch75,79','interpreted':'OpenTESArena format maps FANG2 scale448 and height indices to tops33/45/58 and gaps0/12/25. Reuses table evidence only; no north traversal conclusion transported.','unknown':'Native descent from platform75,78 to dry75,79 and re-ascent33 for return; any automatic step/jump/climb requirement; lava shore ascent/return at74,79-75,79; no DOS traversal observed'},'decision':'All17 south dry cells remain insufficient-evidence. No runtime, protection, map, state or generator change.'}
out=R/'doc/evidencias/fang-ramo-seco-sul/fonte.json';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps({'cells':len(branch),'boundaryEdges':len(edges),'counts':counts,'existingLanding':[75,76],'remainingRaisedApproach':[[75,77],[75,78]],'output':str(out.relative_to(R))}))
