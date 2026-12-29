// Five source-backed static tables; ordinary campaign fixtures in a disposable profile.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..'),base='459ab1674a27c5eed96c5fc18fa26956954955f4';
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8')),old=f=>JSON.parse(cp.execFileSync('git',['show',base+':'+f],{cwd:root,maxBuffer:40e6}));
const plan=read('doc/mapas/M02_OBJETOS_DUNGEONS.json'),tables=plan.stonekeep.decorations.filter(s=>s.kind==='table3'),source=read('doc/evidencias/stonekeep-table3-campanha/fontes.json'),map=read('data/Map015.json'),prior=old('data/Map015.json'),runtime=read('data/ArenaM02DungeonObjects.json'),previous=old('data/ArenaM02DungeonObjects.json');
assert.equal(tables.length,5);assert.deepEqual(map.data,prior.data);assert.deepEqual(map.events.slice(0,924),prior.events);assert.equal(map.events.length,939);
assert.deepEqual(plan.fang,old('doc/mapas/M02_OBJETOS_DUNGEONS.json').fang);assert.deepEqual(runtime.maps.slice(1),previous.maps.slice(1));assert.deepEqual(runtime.maps[0].sprites,previous.maps[0].sprites);assert.deepEqual(runtime.maps[0].decorations.slice(0,50),previous.maps[0].decorations);
assert.equal(source.connectivity.lostOtherCells,0);assert.equal(previous.maps[0].decorations.length,50);assert.equal(plan.stonekeep.decorations.filter(s=>s.kind==='table1').length,32);assert.equal(source.connectivity.newBaseCells,15);
const artwork='img/characters/!Arena_Stonekeep_Table3_V01.png',approved=cp.execFileSync('git',['show','8a808481998227d85b3487c8d21c13049c77cfe3:art/candidates/stonekeep-table3-v01/table3-ew.png'],{cwd:root});
assert.deepEqual(fs.readFileSync(path.join(root,artwork)),approved);
for(const f of cp.execFileSync('git',['ls-files','data'],{cwd:root,encoding:'utf8'}).trim().split('\n'))if(!['data/Map015.json','data/ArenaM02DungeonObjects.json'].includes(f))assert.deepEqual(read(f),old(f),f);
for(const s of tables){assert.equal(s.baseAnchor,'logical-center');assert.deepEqual(s.baseCells,[[0,0],[-1,0],[1,0]]);assert.deepEqual(s.singleFrame,[144,96]);const r=source.records.find(r=>r.original.join()===s.original.join());assert.deepEqual(s.baseEventIds,r.eventIds);assert.deepEqual(s.renderOffset,[0,0]);for(const [i,id]of s.baseEventIds.entries()){const e=map.events[id];assert.deepEqual([e.x,e.y],[s.origin[0]+s.baseCells[i][0],s.origin[1]+s.baseCells[i][1]]);assert.equal(e.pages[0].image.characterName,i?'':s.file);assert.deepEqual(e.pages[0].list,[{code:0,indent:0,parameters:[]}]);assert(!e.pages[0].through);}}
const generated=['data/Map015.json','data/ArenaM02DungeonObjects.json'],snapshot=generated.map(f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n'));
for(let n=0;n<2;n++){cp.execFileSync(process.execPath,['tools/build-stonekeep-whole.cjs'],{cwd:root});assert.deepEqual(generated.map(f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n')),snapshot);}
const out=path.join(root,'doc/evidencias/stonekeep-table3-campanha');fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '')||'index.html',f=path.resolve(root,name);if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(f,(err,b)=>{res.writeHead(err?404:200,{'Cache-Control':'no-store','Content-Type':({html:'text/html',js:'application/javascript',json:'application/json',png:'image/png',css:'text/css',ttf:'font/ttf',woff:'font/woff',ogg:'audio/ogg',m4a:'audio/mp4'})[path.extname(f).slice(1)]||'application/octet-stream'});res.end(err?'':b);});});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({channel:'chrome',headless:true});const ctx=await browser.newContext({viewport:{width:1080,height:850}}),p=await ctx.newPage(),errors=[],missing=[];
  p.setDefaultTimeout(25000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message);});p.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
  const title=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  const ready=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&!$gamePlayer.isTransferring()&&!$gameMap.isEventRunning()&&!$gameMessage.isBusy());
  const hold=()=>p.evaluate(()=>{if($gameMap.mapId()===15)$arenaStonekeepWhole.encounters.entries.forEach(s=>{const e=$gameMap.event(s.eventId);if(e)e._locked=true;});});
  const core=()=>p.evaluate(()=>JSON.stringify({arena:ArenaPersistence.snapshot(),loot:ArenaLoot.snapshot(),gold:$gameParty.gold(),items:$gameParty._items,weapons:$gameParty._weapons,armors:$gameParty._armors,resources:ArenaResources.snapshot(),switches:$gameSelfSwitches._data,exp:$gameActors.actor(1).currentExp()}));
  async function capture(name){await p.waitForFunction(()=>ImageManager.isReady());const png=await p.evaluate(()=>{SceneManager.renderScene();return Graphics._canvas.toDataURL('image/png');});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(png.split(',')[1],'base64'));}
  await p.goto('http://127.0.0.1:'+server.address().port+'/');await title();
  await p.evaluate(()=>{
   DataManager.setupNewGame();ArenaCharacterCreation.confirmCurrent({name:'Fixture TABLE3',raceId:'breton',genderId:'female'});
   MVStateStore.replace('arenaNarrative',{mode:'campaign',phase:'ended',section:0,word:0,history:[]});
   ArenaPersistence.setQuest('MQ01',20,{rubyKey:true},false);ArenaPersistence.claimSource('MQ01.ruby-key');ArenaPersistence.consumeImportant('MQ01.ruby-key','MQ01.cell-door','consume');ArenaPersistence.setQuest('MQ01',40,{rubyKey:true,cellDoor:true,shiftGate:true},true);
   MVStateStore.once('arenaContinuation','campaign/MQ02.begin',s=>Object.assign(s,MVChapterContinuation.begin(s,'campaign/MQ02.begin','rihad.arrival')));MVStateStore.once('arenaContinuation','campaign/MQ02.arrive',s=>Object.assign(s,MVChapterContinuation.arrive(s)));
   ArenaPersistence.setQuest('MQ02',40,{stonekeepKnown:true},false);const t=$arenaStonekeepWhole.context.entry;$gamePlayer.reserveTransfer(15,t.x,t.y,2,0);SceneManager.goto(Scene_Map);
  });await ready();await hold();
  assert.equal(await p.evaluate(()=>ArenaContinuation.labActive()),false);assert.equal(await p.evaluate(()=>typeof window.StonekeepObjectPrototype),'undefined');assert.equal(await p.evaluate(()=>!!$dataMap.arenaObjectPrototype),false);
  const initial=await core(),results=[];
  for(const s of tables){
   console.log('TABLE',s.original);
   const result=await p.evaluate(s=>{
    const fail=(v,m)=>{if(!v)throw Error(m+' / '+s.original);},[x,y]=s.origin;
    const base=s.baseCells.map(d=>[x+d[0],y+d[1]]),key=p=>p.join();
    const free=(a,b)=>$gameMap.regionId(a,b)===4&&[2,4,6,8].every(d=>$gameMap.isPassable(a,b,d))&&!$gameMap.eventsXyNt(a,b).some(e=>e.isNormalPriority());
    const sides=[];
    for(const b of base)for(const [dx,dy,d]of [[0,-1,2],[-1,0,6],[1,0,4],[0,1,8]]){
     const at=[b[0]+dx,b[1]+dy];if(base.some(q=>key(q)===key(at)))continue;
     if(!free(...at)){sides.push({from:at,to:b,d,accessible:false});continue;}
     $gamePlayer.locate(...at);$gamePlayer.moveStraight(d);fail(!$gamePlayer.isMovementSucceeded(),'Entered base');sides.push({from:at,to:b,d,accessible:true,blocked:true});
    }
    const perimeter=[];for(let yy=y-1;yy<=y+1;yy++)for(let xx=x-2;xx<=x+2;xx++)if(free(xx,yy))perimeter.push([xx,yy]);
    fail(perimeter.length>0,'No approach');const start=perimeter[0],q=[start],parents=new Map([[key(start),null]]);
    for(let i=0;i<q.length;i++)for(const n of [[q[i][0]+1,q[i][1]],[q[i][0]-1,q[i][1]],[q[i][0],q[i][1]+1],[q[i][0],q[i][1]-1]]){if(n[0]<x-4||n[0]>x+5||n[1]<y-4||n[1]>y+4||parents.has(key(n))||!free(...n))continue;parents.set(key(n),q[i]);q.push(n);}
    function step(n){const d=n[0]>$gamePlayer.x?6:n[0]<$gamePlayer.x?4:n[1]>$gamePlayer.y?2:8;$gamePlayer.moveStraight(d);fail($gamePlayer.isMovementSucceeded(),'Contour blocked');for(let i=0;i<100&&$gamePlayer.isMoving();i++)$gamePlayer.updateMove();fail(!$gamePlayer.isMoving(),'Move unfinished');}
    const routes=[];for(const goal of perimeter){fail(parents.has(key(goal)),'Disconnected local contour');const r=[];for(let at=goal;at;at=parents.get(key(at)))r.unshift(at);$gamePlayer.locate(...start);r.slice(1).forEach(step);r.slice().reverse().slice(1).forEach(step);routes.push(r);}
    const captures={};for(const [side,dy]of [['norte',-1],['sul',1]]){let at=[[x,y+dy],[x-1,y+dy],[x+1,y+dy]].find(p=>free(...p));if(!at)at=[[x,y+dy*2],[x-1,y+dy*2],[x+1,y+dy*2]].find(p=>free(...p));fail(!!at,'No '+side+' floor');captures[side]=at;}
    return{original:s.original,origin:s.origin,eventIds:s.baseEventIds,base,sides,routes,captures};
   },s);
   for(const [side,d]of [['norte',2],['sul',8]]){
    result[side]=await p.evaluate(({s,at,d})=>{
     $gamePlayer.locate(...at);$gamePlayer.setDirection(d);$gamePlayer.center(...s.origin);
     const ss=SceneManager._scene._spriteset;ss._characterSprites.forEach(v=>v.update());ss._tilemap._sortChildren();
     const a=ss._characterSprites.find(v=>v._character===$gameMap.event(s.eventId)),b=ss._characterSprites.find(v=>v._character===$gamePlayer),e=$gameMap.event(s.eventId);
     if(a.anchor.x!==.5||a.anchor.y!==1||a.scale.x!==1||a.scale.y!==1||a.patternWidth()!==144||a.patternHeight()!==96||a.x!==e.screenX()||a.y!==e.screenY())throw Error('Frame/anchor');
     return{player:at,frame:[a.patternWidth(),a.patternHeight()],offset:[a.x-e.screenX(),a.y-e.screenY()],tableIndex:ss._tilemap.children.indexOf(a),playerIndex:ss._tilemap.children.indexOf(b)};
    },{s,at:result.captures[side],d});
    if(side==='norte')assert(result[side].playerIndex<result[side].tableIndex);else assert(result[side].playerIndex>result[side].tableIndex);
    await capture('mif'+s.original.join('-')+'-'+side);
   }
   await p.keyboard.press('Enter',{delay:50});await p.waitForTimeout(50);assert.equal(await p.evaluate(()=>$gameMessage.isBusy()),false);assert.equal(await core(),initial);
   results.push(result);
  }
  const fixture=await p.evaluate(()=>{$gameSystem.onBeforeSave();return JsonEx.stringify(DataManager.makeSaveContents());});
  const repairs=[];
  for(const s of tables)for(const cell of s.baseCells.map(p=>[s.origin[0]+p[0],s.origin[1]+p[1]])){
   await p.evaluate(({fixture,cell})=>{const c=JsonEx.parse(fixture);c.map._events.length=924;DataManager.extractSaveContents(c);$gamePlayer.locate(...cell);$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);},{fixture,cell});await ready();await hold();
   const r=await p.evaluate(()=>({repair:ArenaM02DungeonObjects.lastRepair,count:$gameMap.events().filter(e=>e.eventId()>=924).length,lab:ArenaContinuation.labActive(),technical:!!$dataMap.arenaObjectPrototype}));
   assert.deepEqual(r.repair.from,cell);assert.equal(Math.abs(r.repair.to[0]-cell[0])+Math.abs(r.repair.to[1]-cell[1]),1);assert.equal(r.count,15);assert.equal(r.lab,false);assert.equal(r.technical,false);assert.equal(await core(),initial);repairs.push({...r,original:s.original});if(repairs.length%8===0)console.log("REPAIRS",repairs.length,"/15");
  }
  // Real normal browser save/load, all fifteen base cells before hydration and after safe recovery.
  const saves=[];
  for(const ori of tables.map(s=>s.original))for(const column of [0,1,2]){
   const s=tables.find(s=>s.original.join()===ori.join()),at=[s.origin[0]+s.baseCells[column][0],s.origin[1]+s.baseCells[column][1]];
   assert(await p.evaluate(({at})=>{$gameMap._events.length=924;$gamePlayer.locate(...at);$gameSystem.onBeforeSave();return DataManager.saveGame(18);},{at}));
   await p.reload();await title();assert(await p.evaluate(()=>DataManager.loadGame(18)));await p.evaluate(()=>{$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);});await ready();await hold();
   assert.deepEqual(await p.evaluate(()=>ArenaM02DungeonObjects.lastRepair.from),at);assert.equal(await p.evaluate(()=>ArenaContinuation.labActive()),false);assert.equal(await core(),initial);
   assert(await p.evaluate(()=>{$gameSystem.onBeforeSave();return DataManager.saveGame(19);}));
   assert(await p.evaluate(()=>DataManager.loadGame(19)));await p.evaluate(()=>{$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);});await ready();await hold();
   assert.equal(await p.evaluate(()=>ArenaM02DungeonObjects.lastRepair),null);assert.equal(await core(),initial);saves.push({original:ori,column,normalOldFormatFixtureSlot:18,normalAfterHydrationSlot:19,loaded:true});console.log("NORMAL SAVE FIXTURES",saves.length,"/15");
  }
  // Existing props: native sheets retain frame size/position, no single-frame offset.
  const oldProps=plan.stonekeep.decorations.filter(s=>s.kind!=='table3');
  const ordinary=await p.evaluate(specs=>{const ss=SceneManager._scene._spriteset;return specs.map(s=>{const e=$gameMap.event(s.eventId),sp=ss._characterSprites.find(v=>v._character===e);sp.update();const size=s.singleFrame||[sp.bitmap.width/3,sp.bitmap.height/4],offset=s.renderOffset||[0,0];if(sp.x!==e.screenX()+offset[0]||sp.y!==e.screenY()+offset[1]||sp.patternWidth()!==size[0]||sp.patternHeight()!==size[1])throw Error('Existing prop frame/offset');return{id:s.eventId,kind:s.kind,file:e.characterName(),frame:[sp.patternWidth(),sp.patternHeight()],offset:[sp.x-e.screenX(),sp.y-e.screenY()]};});},oldProps);
  await p.evaluate(()=>{$gamePlayer.reserveTransfer(13,138,280,2,0);SceneManager.goto(Scene_Map);});await ready();await p.waitForFunction(()=>ImageManager.isReady());
  const fang=await p.evaluate(()=>{const ss=SceneManager._scene._spriteset;return $arenaM02DungeonObjects.maps.find(m=>m.mapId===13).decorations.filter(s=>['barrel','baggage','torch'].includes(s.kind)).slice(0,8).map(s=>{const e=$gameMap.event(s.eventId),sp=ss._characterSprites.find(v=>v._character===e);sp.update();if(sp.x!==e.screenX()||sp.y!==e.screenY()||sp.patternWidth()!==sp.bitmap.width/3||sp.patternHeight()!==sp.bitmap.height/4)throw Error('Fang prop frame/offset');return{id:s.eventId,file:e.characterName()};});});
  await p.evaluate(()=>{$gamePlayer.reserveTransfer(15,123,116,2,0);SceneManager.goto(Scene_Map);});await ready();await hold();assert.equal(await p.evaluate(()=>$gameMap.events().filter(e=>e.eventId()>=924).length),15);
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
  const result={base,browser:browser.version(),results,repairs,saves,ordinary,fang,reentryCount:15,rebuilds:2,connectivity:source.connectivity,errors,missing,counts:{encounters:180,doors:70,treasures:22,refuges:6,torches:7,barrels:8,baggage:3,table1:32,table3:5,newBaseEvents:15},limits:'Controlled ordinary campaign fixtures, native accelerated local movement with patrols paused;15synthetic pre-TABLE3 serialized maps,15real browser save/load cases before/after hydration. No archived/personal saves, whole campaign run, original movement observation or presumed owner manual integrated approval.'};
  result.captures=Object.fromEntries(fs.readdirSync(out).filter(f=>f.endsWith('.png')).map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(path.join(out,f))).digest('hex')]));
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify(result,null,2)+'\n');await ctx.close();console.log('PASS5TABLE3:15bases/native contours/anchors/sort/15repairs/15ordinary saves/reentry/32TABLE1/Fang/two rebuilds');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
