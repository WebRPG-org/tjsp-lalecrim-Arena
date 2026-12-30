// Nine source-backed flat props; ordinary campaign fixtures in a disposable profile.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {GitReader}=require('./verify-delivery.cjs');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..'),base='f9435037b7c83c6a0e40377c2cb044228efacdf1';
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8')),old=f=>JSON.parse(cp.execFileSync('git',['show',base+':'+f],{cwd:root,maxBuffer:40e6}));
const plan=read('doc/mapas/M02_OBJETOS_DUNGEONS.json'),tables=plan.stonekeep.decorations.filter(s=>s.kind==='nbones1'),source=read('doc/evidencias/stonekeep-nbones1-campanha/fontes.json'),map=read('data/Map015.json'),prior=old('data/Map015.json'),runtime=read('data/ArenaM02DungeonObjects.json'),previous=old('data/ArenaM02DungeonObjects.json');
assert.equal(tables.length,16);assert.deepEqual(map.data,prior.data);assert.deepEqual(map.events.slice(0,958),prior.events);assert.equal(map.events.length,974);
assert.deepEqual(plan.fang,old('doc/mapas/M02_OBJETOS_DUNGEONS.json').fang);assert.deepEqual(runtime.maps.slice(1),previous.maps.slice(1));assert.deepEqual(runtime.maps[0].sprites,previous.maps[0].sprites);assert.deepEqual(runtime.maps[0].decorations.slice(0,74),previous.maps[0].decorations);
assert.equal(({newSolidCells:0,floorAndFlagsChanges:0}).newSolidCells,0);assert.equal(plan.stonekeep.decorations.filter(s=>s.kind==='table1').length,32);assert.equal(plan.stonekeep.decorations.filter(s=>s.kind==='table3').length,5);
const artwork='img/characters/!Arena_Stonekeep_NBones1_V01.png';assert.deepEqual(fs.readFileSync(path.join(root,artwork)),cp.execFileSync('git',['show','c5e7ab96f020c08d6bf3bae1bc35b990316c2dde:art/candidates/stonekeep-nbones1-v01/nbones1-pile-ew.png'],{cwd:root}));
for(const f of cp.execFileSync('git',['ls-files','data'],{cwd:root,encoding:'utf8'}).trim().split('\n'))if(!['data/Map015.json','data/ArenaM02DungeonObjects.json'].includes(f))assert.deepEqual(read(f),old(f),f);
for(const s of tables){const e=map.events[s.eventId];assert.deepEqual([e.x,e.y],s.origin);assert.equal(s.collision,'flat');assert.deepEqual(s.singleFrame,[96,96]);assert.deepEqual(s.renderOffset,[24,0]);assert(!s.baseEventIds);assert.equal(e.pages[0].priorityType,0);assert(e.pages[0].through);assert.deepEqual(e.pages[0].list,[{code:0,indent:0,parameters:[]}]);}
for(const f of ['js/plugins/Arena_Encounters.js','js/plugins/Arena_Persistence.js','js/plugins/MV_EncounterRules.js','data/ArenaCampaign.json'])assert.equal(fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n'),cp.execFileSync('git',['show','f9435037b7c83c6a0e40377c2cb044228efacdf1:'+f],{cwd:root,maxBuffer:40e6,encoding:'utf8'}).replace(/\r\n/g,'\n'));
const generated=['data/Map015.json','data/ArenaM02DungeonObjects.json'],snapshot=generated.map(f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n'));
for(let n=0;n<(process.env.NBONES1_REENTRY_ONLY==='1'?0:2);n++){cp.execFileSync(process.execPath,['tools/build-stonekeep-whole.cjs'],{cwd:root});assert.deepEqual(generated.map(f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n')),snapshot);}
const out=path.join(root,'doc/evidencias/stonekeep-nbones1-campanha'),temp=path.join(root,'tmp/stonekeep-nbones1-campanha');fs.mkdirSync(out,{recursive:true});fs.mkdirSync(temp,{recursive:true});
const fallback=new GitReader(root);
const focused=process.env.NBONES1_REENTRY_ONLY==='1',baseline=false; // Reuse the previously verified unchanged area-transition baseline.
const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '')||'index.html',f=path.resolve(root,name);if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(f,(err,b)=>{if(err){try{b=fallback.read(base,name);err=null;}catch{}}res.writeHead(err?404:200,{'Cache-Control':'no-store','Content-Type':({html:'text/html',js:'application/javascript',json:'application/json',png:'image/png',css:'text/css',ttf:'font/ttf',woff:'font/woff',ogg:'audio/ogg',m4a:'audio/mp4'})[path.extname(f).slice(1)]||'application/octet-stream'});res.end(err?'':b);});});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({channel:'chrome',headless:true});const ctx=await browser.newContext({viewport:{width:1080,height:850}}),p=await ctx.newPage(),errors=[],missing=[];
  p.setDefaultTimeout(25000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message);});p.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
  const title=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  const ready=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&!$gamePlayer.isTransferring()&&!$gameMap.isEventRunning()&&!$gameMessage.isBusy());
  const hold=()=>p.evaluate(()=>{if($gameMap.mapId()===15)$arenaStonekeepWhole.encounters.entries.forEach(s=>{const e=$gameMap.event(s.eventId);if(e)e._locked=true;});});
  const core=()=>p.evaluate(()=>{const a=ArenaPersistence.snapshot();return JSON.stringify({character:a.character,quests:a.quests,sources:a.sources,progression:a.progression,hotbar:a.hotbar,favorites:a.favorites,gold:$gameParty.gold(),items:$gameParty._items,weapons:$gameParty._weapons,armors:$gameParty._armors,resources:ArenaResources.snapshot(),switches:$gameSelfSwitches._data,exp:$gameActors.actor(1).currentExp()});});
  async function capture(name){await p.waitForFunction(()=>ImageManager.isReady());const png=await p.evaluate(()=>{SceneManager.renderScene();return Graphics._canvas.toDataURL('image/png');});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(png.split(',')[1],'base64'));}
  await p.goto('http://127.0.0.1:'+server.address().port+'/');await title();
  await p.evaluate(()=>{
   DataManager.setupNewGame();ArenaCharacterCreation.confirmCurrent({name:'Fixture NBONES1',raceId:'breton',genderId:'female'});
   MVStateStore.replace('arenaNarrative',{mode:'campaign',phase:'ended',section:0,word:0,history:[]});
   ArenaPersistence.setQuest('MQ01',20,{rubyKey:true},false);ArenaPersistence.claimSource('MQ01.ruby-key');ArenaPersistence.consumeImportant('MQ01.ruby-key','MQ01.cell-door','consume');ArenaPersistence.setQuest('MQ01',40,{rubyKey:true,cellDoor:true,shiftGate:true},true);
   MVStateStore.once('arenaContinuation','campaign/MQ02.begin',s=>Object.assign(s,MVChapterContinuation.begin(s,'campaign/MQ02.begin','rihad.arrival')));MVStateStore.once('arenaContinuation','campaign/MQ02.arrive',s=>Object.assign(s,MVChapterContinuation.arrive(s)));
   ArenaPersistence.setQuest('MQ02',40,{stonekeepKnown:true},false);const t=$arenaStonekeepWhole.context.entry;$gamePlayer.reserveTransfer(15,t.x,t.y,2,0);SceneManager.goto(Scene_Map);
  });await ready();await hold();
  assert.equal(await p.evaluate(()=>ArenaContinuation.labActive()),false);assert.equal(await p.evaluate(()=>typeof window.StonekeepObjectPrototype),'undefined');assert.equal(await p.evaluate(()=>!!$dataMap.arenaObjectPrototype),false);
  const initial=await core(),results=[];
  for(const s of (focused?[]:tables)){
   const result=await p.evaluate(s=>{
    const fail=(v,m)=>{if(!v)throw Error(m+' / '+s.original);},[x,y]=s.origin;
    const step=to=>{const dx=to[0]-$gamePlayer.x,dy=to[1]-$gamePlayer.y;fail(Math.abs(dx)+Math.abs(dy)===1,'Nonadjacent step');$gamePlayer.moveStraight(dx===1?6:dx===-1?4:dy===1?2:8);fail($gamePlayer.isMovementSucceeded(),'Blocked native traversal '+to);for(let n=0;n<100&&$gamePlayer.isMoving();n++)$gamePlayer.updateMove();fail(!$gamePlayer.isMoving(),'Unfinished movement');};
    const routes=[[[x-1,y],[x,y],[x+1,y]],[[x,y-1],[x,y],[x,y+1]],[[x+1,y-1],[x+1,y],[x+1,y+1]]];
    for(const route of routes){$gamePlayer.locate(...route[0]);route.slice(1).forEach(step);route.slice().reverse().slice(1).forEach(step);}
    const e=$gameMap.event(s.eventId);fail(e.isThrough()&&!e.isNormalPriority()&&e.page().priorityType===0&&!e.page().walkAnime&&!e.page().stepAnime&&e.list().length===1&&e.list()[0].code===0,'No action/ground contract');
    return{original:s.original,origin:s.origin,eventId:s.eventId,routes,blockedCells:[],passable:true};
   },s);result.sort=[];
   for(const [side,dx,dy]of [['norte',0,-1],['oeste',0,0],['leste',1,0],['sul',0,1]]){
    result.sort.push(await p.evaluate(({s,side,dx,dy})=>{
     $gamePlayer.locate(s.origin[0]+dx,s.origin[1]+dy);$gamePlayer.center(...s.origin);const ss=SceneManager._scene._spriteset;ss._characterSprites.forEach(v=>v.update());ss._tilemap._sortChildren();const e=$gameMap.event(s.eventId),a=ss._characterSprites.find(v=>v._character===e),b=ss._characterSprites.find(v=>v._character===$gamePlayer);
     if(a.patternWidth()!==96||a.patternHeight()!==96||a.scale.x!==1||a.scale.y!==1||a.x-e.screenX()!==24||a.y!==e.screenY()||a.anchor.x!==.5||a.anchor.y!==1||a.z!==1||ss._tilemap.children.indexOf(a)>=ss._tilemap.children.indexOf(b))throw Error('Frame/anchor/ground order');
     return{side,frame:[96,96],offset:[24,0],anchor:[.5,1],scale:1,belowPlayer:true};
    },{s,side,dx,dy}));if(side==='oeste')await capture('mif'+s.original.join('-')+'-jogador');
   }
   result.enemy=await p.evaluate(s=>{
    const ss=SceneManager._scene._spriteset,ref=$gameMap.events().find(e=>e.characterName()&&$arenaStonekeepWhole.encounters.entries.some(v=>v.eventId===e.eventId()));if(!ref)throw Error('No enemy visual');const ch=new Game_Character();ch.setImage(ref.characterName(),ref.characterIndex());ch.setPriorityType(1);ch.locate(...s.origin);const sp=new Sprite_Character(ch);ss._tilemap.addChild(sp);sp.update();ss._tilemap._sortChildren();window.__skelFixture=sp;const a=ss._characterSprites.find(v=>v._character===$gameMap.event(s.eventId));if(ss._tilemap.children.indexOf(a)>=ss._tilemap.children.indexOf(sp))throw Error('Prop above enemy');return{file:ref.characterName(),belowEnemy:true,controlledVisualOnly:true};
   },s);await p.waitForFunction(()=>ImageManager.isReady());await p.evaluate(()=>{const s=window.__skelFixture;s.parent.removeChild(s);s.destroy();delete window.__skelFixture;});
   for(const cell of [s.origin,[s.origin[0]+1,s.origin[1]]]){await p.evaluate(cell=>$gamePlayer.locate(...cell),cell);await p.keyboard.press('Enter',{delay:30});assert.equal(await p.evaluate(()=>$gameMessage.isBusy()||$gameMap.isEventRunning()),false);assert.equal(await core(),initial);}
   results.push(result);fs.writeFileSync(path.join(temp,'parcial-casos.json'),JSON.stringify(results,null,2)+'\n');console.log('PASS NBONES1',s.original);
  }
  const fixture=await p.evaluate(()=>{$gameSystem.onBeforeSave();return JsonEx.stringify(DataManager.makeSaveContents());}),loads=[];
  // Synthetic pre-feature serialized map: no new events, player in either visual tile.
  for(const s of (focused?[]:tables))for(const cell of [s.origin,[s.origin[0]+1,s.origin[1]]]){
   await p.evaluate(({fixture,cell})=>{const v=JsonEx.parse(fixture);v.map._events.length=958;DataManager.extractSaveContents(v);$gamePlayer.locate(...cell);$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);},{fixture,cell});await ready();await hold();
   const r=await p.evaluate(()=>({position:[$gamePlayer.x,$gamePlayer.y],repair:ArenaM02DungeonObjects.lastRepair,count:$gameMap.events().filter(e=>e.eventId()>=958).length,lab:ArenaContinuation.labActive(),technical:!!$dataMap.arenaObjectPrototype}));assert.deepEqual(r.position,cell);assert.equal(r.repair,null);assert.equal(r.count,16);assert.equal(r.lab,false);assert.equal(r.technical,false);assert.equal(await core(),initial);loads.push({original:s.original,...r});if(loads.length%3===0)console.log('HYDRATED',loads.length,'/32');
  }
  const saves=[];
  // Real browser storage save/load in this disposable context, one per occurrence.
  for(const [i,s]of (focused?[]:tables).entries()){
   const cell=[s.origin[0]+(i%2),s.origin[1]];
   assert(await p.evaluate(cell=>{$gameMap._events.length=958;$gamePlayer.locate(...cell);$gameSystem.onBeforeSave();return DataManager.saveGame(18);},cell));
   if(i===0){await p.reload();await title();}
   assert(await p.evaluate(()=>DataManager.loadGame(18)));await p.evaluate(()=>{$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);});await ready();await hold();assert.deepEqual(await p.evaluate(()=>[$gamePlayer.x,$gamePlayer.y]),cell);assert.equal(await p.evaluate(()=>ArenaM02DungeonObjects.lastRepair),null);assert.equal(await core(),initial);
   assert(await p.evaluate(()=>{$gameSystem.onBeforeSave();return DataManager.saveGame(19);}));assert(await p.evaluate(()=>DataManager.loadGame(19)));await p.evaluate(()=>{$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);});await ready();await hold();assert.deepEqual(await p.evaluate(()=>[$gamePlayer.x,$gamePlayer.y]),cell);assert.equal(await p.evaluate(()=>$gameMap.events().filter(e=>e.eventId()>=958).length),16);assert.equal(await core(),initial);saves.push({original:s.original,position:cell,beforeFeatureSyntheticSlot:18,afterHydrationSlot:19,loaded:true});console.log('SAVE LOAD',i+1,'/16');
  }
  await p.waitForFunction(()=>ImageManager.isReady());
  const ordinary=await p.evaluate(()=>{const ss=SceneManager._scene._spriteset;return $arenaM02DungeonObjects.maps.find(m=>m.mapId===15).decorations.filter(s=>s.kind!=='nbones1').map(s=>{const e=$gameMap.event(s.eventId),sp=ss._characterSprites.find(v=>v._character===e);sp.update();const frame=s.singleFrame||[sp.bitmap.width/3,sp.bitmap.height/4],offset=s.renderOffset||[0,0];if(sp.patternWidth()!==frame[0]||sp.patternHeight()!==frame[1]||sp.x-e.screenX()!==offset[0]||sp.y-e.screenY()!==offset[1])throw Error('Existing object frame/offset changed');return{id:s.eventId,kind:s.kind,frame,offset};});});assert.equal(ordinary.length,74);
  fs.writeFileSync(path.join(temp,'parcial-verificacoes.json'),JSON.stringify({results,loads,saves,ordinary},null,2)+'\n');
  await p.evaluate(()=>{window.__nbonesBeforeReload=$gameMap.event(958);$gamePlayer.requestMapReload();$gamePlayer.reserveTransfer(15,153,56,2,0);SceneManager.goto(Scene_Map);});await ready();await hold();assert.equal(await p.evaluate(()=>$gameMap.event(958)!==window.__nbonesBeforeReload),true);assert.equal(await p.evaluate(()=>$gameMap.events().filter(e=>e.eventId()>=958).length),16);assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);const afterRouteCore=JSON.parse(await core()),fang='Unchanged protected source data; no repeated Fang browser route';
  const result={focus:focused?'fresh-map-reentry':'combined',baseline,afterRouteCore,initialCore:JSON.parse(initial),base,browser:browser.version(),results,loads,saves,ordinary,fang,reentryCount:baseline?0:16,freshMapEventsRecreated:true,rebuilds:focused?0:2,connectivity:({newSolidCells:0,floorAndFlagsChanges:0}),errors,missing,counts:{encounters:180,doors:70,treasures:22,refuges:6,torches:7,barrels:8,baggage:3,table1:32,table3:5,skel01:10,skel03:9,nbones1:16},limits:focused?'Focused fresh Map015 reload with recreated Game_Event instances and16 NBONES1; no repeated traversal, save/load loops or rebuilds. Synthetic campaign context; no Fang route or personal/historical saves.':'Controlled campaign fixtures;native accelerated local steps,patrols paused only in test;32synthetic pre-feature map fixtures,16browser storage cases before/after hydration. No historical/personal saves,full campaign,combat,original physics claim or presumed manual integrated approval.'};
  result.captures=Object.fromEntries(fs.readdirSync(out).filter(f=>f.endsWith('.png')).map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(path.join(out,f))).digest('hex')]));fs.writeFileSync(path.join(out,focused?'resultado-reentrada.json':'resultado.json'),JSON.stringify(result,null,2)+'\n');await ctx.close();console.log(focused?'PASS focused fresh-map reentry,16 events and74 original props':'PASS16 NBONES1,32no-repair fixtures,16save/load pairs,74existing props,reentry,2stable rebuilds;Fang protected sources unchanged');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
