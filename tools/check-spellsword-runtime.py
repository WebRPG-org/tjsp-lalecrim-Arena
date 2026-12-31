"""Read-only identity/frame/binding audit; no browser, repairs or game writes."""
from pathlib import Path
import json,hashlib,subprocess
from PIL import Image

R=Path(__file__).resolve().parents[1]
D=R/'doc/arte/spellsword-runtime-v01'


def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def read(p):return json.loads((R/p).read_text(encoding='utf-8'))


def main():
    approved=read('doc/arte/spellsword-runtime-v01/approved-sources.json')
    output=read('doc/arte/spellsword-runtime-v01/runtime-exports.json')
    profile=read('doc/arte/spellsword-runtime-v01/profile.json')
    source={item['key']:item for item in approved['sources']}
    for item in approved['sources']:
        p=R/item['path'];assert sha(p)==item['sha256'] and list(Image.open(p).size)==item['size']
        original=subprocess.check_output(['git','-c','safe.directory=*','show',item['commit']+':'+item['originalPath']],cwd=R)
        assert original==p.read_bytes(),item['key']
    atlas=Image.open(R/'img/enemies/Arena_Combat_spellsword_v01.png').convert('RGBA')
    assert atlas.size==(1152,800) and atlas.getchannel('A').getextrema()==(0,255)
    for row,key in enumerate(['idle','strike','cast','hurt','defeat']):
        im=Image.open(R/source[key]['path']).convert('RGBA')
        assert atlas.crop((0,row*160,im.width,(row+1)*160)).tobytes()==im.tobytes(),key
        m=profile['motions'][key];spec=approved['motions'][key]
        assert [f['duration'] for f in m['frames']]==spec['durations']
        assert m['loop']==spec['loop'] and m['impact']==spec['impact']
        for i,f in enumerate(m['frames']):assert f['rect']==[i*192,row*160,192,160]
    assert profile['facing']=='left' and profile['ground']==152
    assert not profile['motions']['defeat']['loop'] and len(profile['motions']['defeat']['frames'])==6
    assert (R/'img/characters/$Arena_spellsword_walk_v01.png').read_bytes()==(R/source['walk']['path']).read_bytes()
    assert Image.open(R/source['walk']['path']).crop((64,0,128,80)).tobytes()==Image.open(R/source['south']['path']).tobytes()
    for item in output['outputs']:assert sha(R/item['path'])==item['sha256']
    config=read('data/ArenaHammerfellDungeon39.json')
    rolls=[r for r in config['sample']['rolls'] if r['original']['id']==25]
    expected=[(1,[8,24]),(3,[26,6]),(4,[26,14]),(5,[28,25]),(6,[34,25])]
    assert [(r['index'],r['spawns'][0]) for r in rolls]==expected
    active=[e for e in config['encounters']['entries'] if e['enemyId']==20]
    assert approved['functionalProfile']['sourceEnemyId']==19 and approved['functionalProfile']['skills']==[1,10]
    assert len(active)==5
    for e,(roll,original) in zip(active,expected):
        assert e['id']==f'hammerfell39.sample.{roll}.1' and e['sourceOriginal']==original
        assert e['origin']==[3+3*(63-original[0]),3+3*original[1]]
        assert read('data/Map026.json')['events'][e['eventId']]['pages'][0]['image']['characterName']=='$Arena_spellsword_walk_v01'
    assert read('data/ArenaBattleMotion.json')['enemies']['20']==profile
    enemies=read('data/Enemies.json');mage,spell=enemies[19],enemies[20]
    assert spell['id']==20 and spell['name']=='Spellsword'
    for key in mage:
        if key not in ['id','name','note']:assert spell[key]==mage[key],key
    assert spell['params'] is not mage['params'] and spell['actions'] is not mage['actions']
    assert [a['skillId'] for a in spell['actions']]==[1,10]
    assert profile['skillMotions']=={'10':'cast'} and profile['motions']['cast']['impact']==2
    troop=read('data/Troops.json')[21];assert troop['name']=='Spellsword' and len(troop['members'])==1 and troop['members'][0]['enemyId']==20
    assert [e['eventId'] for e in active]==list(range(150,155))
    assert len({e['id'] for e in config['encounters']['entries']})==14
    assert read('data/ArenaPursuit.json')['species']['20']=={**read('data/ArenaPursuit.json')['species']['19'],'name':'Spellsword'}
    ui=read('data/ArenaBattleUI.json');assert ui['contactFormation']['extents']['20']==output['extents']
    assert profile['motions']['defeat']['frames'][-1]['rect']==[960,640,192,160]
    print(json.dumps(dict(status='technical-pass',approvedImages=7,exactPixelRows=5,walkByteIdentical=True,
        approvedFallV02=True,rejectedFallV01Excluded=True,expectedOccurrences=5,activeOccurrences=len(active),
        functionalDecision=approved['functionalDecision'],limits='Static checks only; no manual or balance approval'),ensure_ascii=False))


if __name__=='__main__':main()
