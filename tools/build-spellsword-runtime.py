"""Pack verified approved pixels; no generation, painting, rescale or previews.

Approved Git refs are read only if the local pinned input is absent. All bytes
are checked before copying. Campaign rules and personal storage are untouched.
"""
from pathlib import Path
import json,hashlib,subprocess,io,copy
from PIL import Image

R=Path(__file__).resolve().parents[1]
D=R/'doc/arte/spellsword-runtime-v01'


def read(p):return json.loads((R/p).read_text(encoding='utf-8'))
def write(p,v):
    path=R/p;path.parent.mkdir(parents=True,exist_ok=True)
    text='[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in v)+'\n]' if isinstance(v,list) else json.dumps(v,ensure_ascii=False,indent=2)
    path.write_text(text+'\n',encoding='utf-8')
def sha(b):return hashlib.sha256(b).hexdigest()


def build():
    approved=read('doc/arte/spellsword-runtime-v01/approved-sources.json');images={};records=[]
    for item in approved['sources']:
        path=R/item['path']
        data=path.read_bytes() if path.exists() else subprocess.check_output(['git','-c','safe.directory=*','show',item['commit']+':'+item['originalPath']],cwd=R)
        assert sha(data)==item['sha256'],item['key']
        im=Image.open(io.BytesIO(data)).convert('RGBA');assert list(im.size)==item['size']
        assert im.getchannel('A').getextrema()[0]==0
        if not path.exists():path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(data)
        images[item['key']]=im;records.append(item)
    atlas=Image.new('RGBA',(1152,800));motions={};order=['idle','strike','cast','hurt','defeat']
    for row,key in enumerate(order):
        source=images[key];spec=approved['motions'][key];count=len(spec['durations'])
        assert source.size==(192*count,160)
        atlas.paste(source,(0,row*160)) # no mask: preserve every straight RGBA pixel
        assert atlas.crop((0,row*160,source.width,(row+1)*160)).tobytes()==source.tobytes()
        motions[key]=dict(frames=[dict(rect=[i*192,row*160,192,160],duration=t) for i,t in enumerate(spec['durations'])],loop=spec['loop'],impact=spec['impact'])
    out=R/'img/enemies/Arena_Combat_spellsword_v01.png';atlas.save(out)
    walk=R/'img/characters/$Arena_spellsword_walk_v01.png';walk.write_bytes((R/next(x['path'] for x in records if x['key']=='walk')).read_bytes())
    profile=dict(file=out.stem,cell=[192,160],ground=152,version='spellsword-approved-fall-v02',facing='left',actionMotion='strike',skillMotions={'10':'cast'},motions=motions)
    boxes=[atlas.crop(tuple([f['rect'][0],f['rect'][1],f['rect'][0]+192,f['rect'][1]+160])).getchannel('A').getbbox() for m in motions.values() for f in m['frames']]
    bounds=dict(left=min(b[0] for b in boxes)-96,right=max(b[2] for b in boxes)-96,top=min(b[1] for b in boxes)-152,bottom=max(b[3] for b in boxes)-152)
    write('doc/arte/spellsword-runtime-v01/profile.json',profile)
    decision=approved['functionalProfile']
    assert decision['sourceEnemyId']==19 and decision['enemyId']==20 and decision['troopId']==21 and decision['skills']==[1,10]
    enemies,troops=read('data/Enemies.json'),read('data/Troops.json')
    assert enemies[19]['name']=='Mage' and [a['skillId'] for a in enemies[19]['actions']]==[1,10]
    for data,index in [(enemies,20),(troops,21)]:
        assert len(data)==index or len(data)>index and data[index]['name']=='Spellsword'
    enemy=copy.deepcopy(enemies[19])
    enemy.update(id=20,name='Spellsword',note='Disposable Hammerfell39 RAM pilot only. Owner-authorized exact technical Mage attributes/actions scaffold (Atacar + existing Dardo de fogo), not original Spellsword fidelity, approved balance or final campaign profile. Approved sword/cast/hurt/fall-v02 art; no corpse/loot-body rules.')
    troop=copy.deepcopy(troops[20]);troop.update(id=21,name='Spellsword')
    assert len(troop['members'])==1
    troop['members'][0]['enemyId']=20
    for data,index,value in [(enemies,20,enemy),(troops,21,troop)]:
        if len(data)==index:data.append(value)
        else:data[index]=value
    write('data/Enemies.json',enemies);write('data/Troops.json',troops)
    for filename,key in [('ArenaBattle','enemies'),('ArenaLoot','enemies'),('ArenaPursuit','species')]:
        data=read('data/'+filename+'.json');value=copy.deepcopy(data[key]['19'])
        if filename=='ArenaBattle':value['file']=out.stem
        elif filename=='ArenaLoot':value['source']='Owner-authorized exact Mage empty technical rewards scaffold. RAM pilot only; not campaign loot/balance. Native per-origin receipt contract unchanged.'
        else:value['name']='Spellsword'
        data[key]['20']=value;write('data/'+filename+'.json',data)
    data=read('data/ArenaBattleMotion.json');data['enemies']['20']=copy.deepcopy(profile);write('data/ArenaBattleMotion.json',data)
    data=read('data/ArenaBattleUI.json');data['contactFormation']['extents']['20']=bounds;write('data/ArenaBattleUI.json',data)
    write('doc/arte/spellsword-runtime-v01/runtime-exports.json',dict(approval='all supplied poses/actions approved; fall v02 bb046de, v01 excluded',sources=records,
        outputs=[dict(path=p.relative_to(R).as_posix(),sha256=sha(p.read_bytes())) for p in [out,walk]],
        transforms='integer row translation only; no mask, mirror, rescale, repaint or regeneration',rows=order,cell=[192,160],ground=152,extents=bounds,
        functionalDecision=approved['functionalDecision'],castImpact=dict(index=2,tick=22,note='visual release gate only; actions still require native configuration'),
        rejectedV01='not copied, not activated; no preview/master/GIF imported into runtime'))
    print('Approved Spellsword pixels packed; functional registration: '+str(approved['functionalDecision']))


if __name__=='__main__':build()
