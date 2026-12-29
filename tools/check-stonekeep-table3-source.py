"""Five TABLE3 preflight against the frozen integrated base; original install read-only.
Default prints summary; --write records the pre-implementation evidence.
"""
from pathlib import Path
import json, struct, hashlib, collections, subprocess, os, sys
R=Path(__file__).resolve().parents[1]
common=Path(subprocess.check_output(['git','rev-parse','--path-format=absolute','--git-common-dir'],cwd=R,text=True).strip())
C=Path(os.environ.get('ARENA_REFERENCE_ROOT',str(common.parent)))
base='459ab1674a27c5eed96c5fc18fa26956954955f4'
old=lambda f:json.loads(subprocess.check_output(['git','show',base+':'+f],cwd=R))
orig=Path(os.environ.get('ARENA_ORIGINAL','D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA'))
b=(orig/'39699021.MIF').read_bytes()
assert hashlib.sha256(b).hexdigest()=='4eb604e21b1b73c3fa85c1a544588d6a847a9cff496c4efab9f1b313b8b7d45b'
reader=(C/'tmp/original-review/decode-map.py').read_text(encoding='utf8').split("b=(root/'START.MIF')")[0]
reader=reader.replace("root=Path('tmp/original-review')",'root=Path('+repr(str(C/'tmp/original-review'))+')')
ns={};exec(reader,ns)
layers={}
for tag in ['MAP1','FLOR']:
 i=b.index(tag.encode());size,n=struct.unpack_from('<HH',b,i+4);raw=ns['decode'](b[i+8:i+6+size],n)
 layers[tag]=[list(struct.unpack_from('<90H',raw,y*180))for y in range(90)]
assert layers==json.loads((C/'tmp/stonekeep-review/39699021-layers.json').read_text(encoding='utf8'))
inf_path=C/'tmp/stonekeep-review/STKEEP1-decoded.txt'
inf=inf_path.read_text(encoding='utf8');registry=[]
for line in inf.split('@FLATS',1)[1].split('@TEXT',1)[0].splitlines()[1:]:
 q=line.strip()
 if not q or q.startswith((';','*','@')):continue
 registry.append(q.split()[0].upper().lstrip('-'))
assert registry[46]=='TABLE1.IMG' and registry[47]=='TABLE3.IMG'

m=old('data/Map015.json');plan=old('doc/mapas/M02_OBJETOS_DUNGEONS.json')
inv=old('doc/evidencias/m02-stonekeep-cobertura/inventario.json')
whole=old('data/ArenaStonekeepWhole.json');flags=old('data/Tilesets.json')[m['tilesetId']]['flags']
w=m['width'];h=m['height'];reg=lambda x,y:m['data'][(5*h+y)*w+x]
def passable(x,y):
 for bit in [1,2,4,8]:
  for z in [3,2,1,0]:
   f=flags[m['data'][(z*h+y)*w+x]]
   if f&16:continue
   if f&bit:return False
   break
 return True
rs=[]
for s in inv['decor']:
 if s['resource']!='TABLE3.IMG':continue
 ox,oy=s['original'];x,y=3+3*(89-ox),3+3*oy
 assert layers['MAP1'][oy][ox]==0x8000+s['flat'] and registry[s['flat']]=='TABLE3.IMG'
 cells=[[x,y],[x-1,y],[x+1,y]];conf=[]
 for a,d in cells:
  if reg(a,d)!=4 or not passable(a,d):conf.append('floor/flags '+str([a,d]))
  for e in m['events']:
   if e and [e['x'],e['y']]==[a,d]:conf.append('occupied event '+str(e['id']))
 rs.append({'original':[ox,oy],'map015':[x,y],'resource':s['resource'],'flat':s['flat'],
  'map1':hex(layers['MAP1'][oy][ox]),'flor':hex(layers['FLOR'][oy][ox]),'baseCells':cells,'conflicts':conf,
  'regions5x6':[[reg(a,d)for a in range(x-2,x+4)]for d in range(y-2,y+3)],
  'nearbyEvents3':[{'id':e['id'],'note':e['note'],'position':[e['x'],e['y']]}for e in m['events']if e and abs(e['x']-x)<=3 and abs(e['y']-y)<=3],
  'nearbyDoors5':[{'id':d['id'],'center':d['center']}for d in whole['doors']if abs(d['center'][0]-x)<=5 and abs(d['center'][1]-y)<=5]})
assert len(rs)==5
next_id=len(m['events'])
for r in rs:
 if not r['conflicts']:
  r['eventIds']=[next_id,next_id+1,next_id+2];next_id+=3
under={tuple(q['original'])for r in old('doc/mapas/STONEKEEP_ACESSOS_FINAIS_M02.json')['routes']for q in r['under']}
oldblocks={(v['origin'][0]+p[0],v['origin'][1]+p[1]) for v in plan['stonekeep']['decorations'] if v.get('collision')=='solid' for p in v.get('baseCells',[[0,0]])}
start=(whole['context']['entry']['x'],whole['context']['entry']['y'])
def graph(blocks):
 seen={start};q=collections.deque([start])
 while q:
  x,y=q.popleft()
  for a,d in [(x-1,y),(x+1,y),(x,y-1),(x,y+1)]:
   if not(0<=a<w and 0<=d<h)or (a,d)in seen or (a,d)in blocks:continue
   r=reg(a,d)
   if r not in [4,5,6]:continue
   ox=89-(a-2)//3;oy=(d-2)//3
   if r==5 and layers['MAP1'][oy][ox]!=0 and (ox,oy)not in under:continue
   seen.add((a,d));q.append((a,d))
 return seen
before=graph(oldblocks)
new={tuple(p)for r in rs if not r['conflicts']for p in r['baseCells']}
after=graph(oldblocks|new);lost=before-after-new
result={'baseDevelop':base,'original':'39699021.MIF / STKEEP1.INF TABLE3.IMG',
 'sourceSha256':hashlib.sha256(b).hexdigest(),'infCacheSha256':hashlib.sha256(inf_path.read_bytes()).hexdigest(),'flatRegistry':{'TABLE1.IMG':46,'TABLE3.IMG':47},
 'method':'Read-only installed MIF MAP1/FLOR with existing decoder, equal to previous cached layers; no executable/emulator or blocked-geometry reinvestigation',
 'records':rs,'connectivity':{'method':'Existing region graph, doors open, old solid props blocked, uncertain wet MAP1 excluded except approved routes',
 'before':len(before),'after':len(after),'newBaseCells':len(new),'lostOtherCells':len(lost),'lostOtherCoordinates':sorted(lost)}}
if '--write' in sys.argv:
 out=R/'doc/evidencias/stonekeep-table3-campanha';out.mkdir(parents=True,exist_ok=True)
 (out/'fontes.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps({'confirmed':len(rs),'localConflicts':[(r['original'],r['conflicts'])for r in rs if r['conflicts']],'connectivity':result['connectivity']},ensure_ascii=False))
