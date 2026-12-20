"""Bounded readback for the remaining Fang geometry; reuses the existing ignored decoder."""
from pathlib import Path
import json,struct,hashlib,re
R=Path(__file__).resolve().parents[1]
read=lambda p:json.loads((R/p).read_text(encoding='utf-8'))
spec=read('doc/mapas/FANG_COBERTURA_M02.json');plan=spec['levels'][0];c=plan['passages']['geometryCompletion']
b=Path('D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA/42068779.MIF').read_bytes()
assert hashlib.sha256(b).hexdigest()==spec['sha256']
ns={};exec((R/'tmp/original-review/decode-map.py').read_text().split("b=(root/'START.MIF')")[0],ns)
proof=[];decoded=[]
for level in [0,1]:
 layers={}
 for name in ['MAP1','FLOR']:
  i=b.index(name.encode())
  if level:i=b.index(name.encode(),i+4)
  size,n=struct.unpack_from('<HH',b,i+4);raw=ns['decode'](b[i+8:i+6+size],n)
  layers[name]=[list(struct.unpack_from('<100H',raw,y*200)) for y in range(100)]
  proof.append({'level':level+1,'layer':name,'sha256':hashlib.sha256(raw).hexdigest()})
 decoded.append(layers)
 if not level:a=layers;assert layers==read('tmp/fang-review/layers.json')
 else:
  cache=read('tmp/m02-objects/42068779.MIF-2.json')['level']
  for name in layers:assert sum(layers[name],[])==cache[name]
M=a['MAP1'];F=a['FLOR']
def check(p):
 x,y=p['original'];assert p['map1']==M[y][x] and p['flor']==F[y][x]
for p in c['dryAdditions']:
 check(p);m=p['map1'];assert p['flor']>>8 not in [12,13,14] and (not m or m>>12==8 or m>>12==9 and m&256)
for r in c['routes']:
 chain=[r['entryBank'],*[p['original'] for p in r['pit']],r['exitBank']]
 for u,v in zip(chain,chain[1:]):assert abs(u[0]-v[0])+abs(u[1]-v[1])==1
 for p in r['pit']:check(p);assert p['flor']==0xc00 and p['map1']==0
for group in plan['geometryTriage']['entries']:
 for p in group.get('cells',[]):check(p)
for p in plan['geometryTriage']['diagonals']:check(p);assert p['map1']>>12==13
for x,y in c['braces']:assert M[y][x]==0x9138
assert M[60][3]==0x801c and M[83][16]==0x8018 and M[84][50]==0x8008
inf=(R/'tmp/fang-review/FANG1-decoded.txt').read_text().replace('\r','')
assert re.search(r'\*ITEM\s+3\s+equipmen\.img',inf,re.I) and re.search(r'\*TRANSWALKTHRU\s+brace\.img',inf,re.I)
flatNames=[l.strip().split()[0].lower() for l in inf.split('@FLATS NOSHOW',1)[1].split('@',1)[0].splitlines() if l.strip() and not l.lstrip().startswith('*')];assert flatNames[8]=='equipmen.img' and flatNames[28]=='barrel.img' and flatNames[24]=='torchpst.dfa'
secondary=(R/'tmp/original-review/ArenaAnimUtils-geometry.cpp').read_text();assert 'itemIndex >= 2 && itemIndex <= 6' in secondary
# Verify compact remaining-footprint inventory against both installed layers.
for l,source in zip(spec['levels'],decoded):
 inv=l['geometryTriage']['remainingSourceInventory'];x0,x1,y0,y1=l['crop']
 def expand(runs):return {(x,y) for y,a,b in runs for x in range(a,b+1)}
 for group in inv['raised']['groups']:
  points=expand(group['runs']);assert len(points)==group['count']
  for x,y in points:assert source['MAP1'][y][x]==int(group['map1'],16) and l['rows'][y-y0][x1-x]=='#'
 for key in ['openDryPits','omittedDryPatches','upperStructuresOverDryPit']:
  if key not in inv:continue
  points=expand(inv[key]['runs']);assert len(points)==inv[key]['count']
  for x,y in points:
   m,f=source['MAP1'][y][x],source['FLOR'][y][x];assert l['rows'][y-y0][x1-x]=='#'
   if key=='openDryPits':assert f==0xc00 and (m==0 or m>>12==8)
   elif key=='upperStructuresOverDryPit':assert f==0xc00 and m and m>>12!=8
   else:assert f>>8 not in [12,13,14] and (m==0 or m>>12==8 or m>>12==9 and m&256)
out=R/'doc/evidencias/fang-geometria';out.mkdir(parents=True,exist_ok=True)
(out/'fonte.json').write_text(json.dumps({'mifSha256':spec['sha256'],'decodedLayers':proof,'dryAdditions':len(c['dryAdditions']),'newPitCells':len(c['newPitCells']),'braces':c['braces'],'diagonalsClassified':len(plan['geometryTriage']['diagonals']),'remainingInventoryCounts':[{k:q[k]['count'] for k in ['raised','openDryPits','omittedDryPatches']} for l in spec['levels'] for q in [l['geometryTriage']['remainingSourceInventory']]],'equipment':{'flat':8,'item':3,'secondaryReference':read('tmp/fang-geometria/format-reference.json'),'scope':'Container function supported by format interpretation. No native reward/interaction confirmation; no loot inferred.'},'limits':'Original file read-only; existing decoder/cache reused. No DOS traversal or visual-owner approval.'},indent=2)+'\n')
print('PASS original layers, 24 dry/6 pit additions, three BRACE records and ITEM3/container reference')
