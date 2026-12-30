"""Nine SKEL03 preflight against the frozen integrated base; original install read-only.
Default prints summary; --write records the pre-implementation evidence.
"""
from pathlib import Path
from PIL import Image
import json, struct, hashlib, collections, subprocess, os, sys
R=Path(__file__).resolve().parents[1]
common=Path(subprocess.check_output(['git','rev-parse','--path-format=absolute','--git-common-dir'],cwd=R,text=True).strip())
C=Path(os.environ.get('ARENA_REFERENCE_ROOT',str(common.parent)))
base='d543449085c291de6ef8005e7c9e4397e0b72050'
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
assert registry[45]=='SKEL03.IMG'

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
 if s['resource']!='SKEL03.IMG':continue
 ox,oy=s['original'];x,y=3+3*(89-ox),3+3*oy
 assert layers['MAP1'][oy][ox]==0x802d and s['flat']==45
 cells=[[x,y],[x+1,y]];conf=[]
 for a,d in cells:
  if reg(a,d)!=4 or not passable(a,d):conf.append('floor/flags '+str([a,d]))
  for e in m['events']:
   if e and [e['x'],e['y']]==[a,d]:conf.append('occupied event '+str(e['id']))
 rs.append({'original':[ox,oy],'map015':[x,y],'resource':s['resource'],'flat':45,'map1':hex(layers['MAP1'][oy][ox]),'flor':hex(layers['FLOR'][oy][ox]),'visualCells':cells,'blockedCells':[],'conflicts':conf,'regions5x6':[[reg(a,d)for a in range(x-2,x+4)]for d in range(y-2,y+3)],'nearbyEvents':[{'id':e['id'],'name':e['name'],'position':[e['x'],e['y']]}for e in m['events']if e and abs(e['x']-x)<=4 and abs(e['y']-y)<=3]})
assert len(rs)==9
expected=[[38,10],[34,12],[35,18],[12,28],[17,43],[40,54],[25,57],[69,79],[71,87]]
assert [r['original']for r in rs]==expected
next_id=len(m['events'])
for r in rs:
 if not r['conflicts']:r['eventId']=next_id;next_id+=1
result={'baseDevelop':base,'sourceSha256':hashlib.sha256(b).hexdigest(),'infCacheSha256':hashlib.sha256(inf_path.read_bytes()).hexdigest(),'method':'Original MIF MAP1/FLOR read-only with existing decoder, equal to canonical cache;flat45;no original executable or route reinvestigation','records':rs,'torch':{'eventId':846,'logical':[195,177],'original':[25,58],'frame':[64,96],'alphaBBox':list(Image.open(R/'img/characters/!$Arena_Fang_torch_V02.png').convert('RGBA').crop((0,0,64,96)).getbbox())},'connectivity':{'newSolidCells':0,'floorAndFlagsChanges':0,'method':'No new colliders;generated tiles and previous events must be byte/data equivalent;native local traversal checked separately'}}
if '--write' in sys.argv:
 out=R/'doc/evidencias/stonekeep-skel03-campanha';out.mkdir(parents=True,exist_ok=True);(out/'fontes.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps({'confirmed':len(rs),'conflicts':[(r['original'],r['conflicts'])for r in rs if r['conflicts']],'ids':[[r['original'],r.get('eventId')]for r in rs]},ensure_ascii=False))
