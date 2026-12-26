// Focal optional-key delta. Private HTTP server/Chrome context; no personal saves.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),base='36dc313011676accc39d856fe81997d0d0c9d758';
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const prior=f=>JSON.parse(cp.execFileSync('git',['show',base+':'+f],{cwd:root,maxBuffer:30e6}));
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const map=read('data/Map015.json'),config=read('data/ArenaStonekeepWhole.json'),k=config.optionalKey,oldMap=prior('data/Map015.json');
assert.deepEqual(map.data,oldMap.data);assert.deepEqual(map.events.slice(0,-1),oldMap.events);assert.equal(map.events.length,oldMap.events.length+1);assert.equal(k.eventId,841);
const rest={...config};delete rest.optionalKey;assert.deepEqual(rest,prior('data/ArenaStonekeepWhole.json'));
assert.deepEqual(read('data/Items.json').slice(0,12),prior('data/Items.json'));
const inventory=read('data/ArenaInventory.json');delete inventory.itemIcons['12'];assert.deepEqual(inventory,prior('data/ArenaInventory.json'));
assert.deepEqual(k.original,[40,30]);assert.deepEqual(k.position,[150,93]);
assert.deepEqual(k.doorIds.map(id=>config.doors.find(d=>d.id===id).sourceOriginal),[[10,33],[21,42],[29,42],[39,44],[12,46]]);
assert.equal(config.encounters.entries.length,180);assert.equal(config.doors.length,70);assert.equal(config.treasures.length,22);assert.equal(read('data/ArenaRecovery.json').restPoints.filter(p=>p.id.startsWith('MQ02.stonekeep.refuge.')).length,6);
const tracked=cp.execFileSync('git',['ls-files','data','js','img','audio','fonts','index.html'],{cwd:root,encoding:'utf8'}).trim().split('\n');
const canonical=f=>{const b=fs.readFileSync(path.join(root,f));return /\.(json|js|css|html)$/.test(f)?b.toString('utf8').replace(/\r\n/g,'\n'):b;};
const hashes=Object.fromEntries(tracked.map(f=>[f,hash(canonical(f))]));
for(let run=1;run<=2;run++){
 cp.execFileSync(process.execPath,['tools/build-stonekeep-whole.cjs'],{cwd:root});
 for(const f of tracked)assert.equal(hash(canonical(f)),hashes[f],'Rebuild '+run+': '+f);
}
const types={html:'text/html',js:'application/javascript',json:'application/json',css:'text/css',png:'image/png',ttf:'font/ttf',woff:'font/woff'};
const server=http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '')||'index.html',file=path.resolve(root,name);
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(err,b)=>{res.writeHead(err?404:200,{'Cache-Control':'no-store','Content-Type':types[path.extname(file).slice(1)]||'application/octet-stream'});res.end(err?'':b);});
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 const url='http://127.0.0.1:'+server.address().port+'/',checks=[],errors=[],missing=[];
 try{
  browser=await chromium.launch({channel:'chrome',headless:true});const ctx=await browser.newContext({viewport:{width:1080,height:850}});
  const monitor=p=>{p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)missing.push(r.url());});};
  const title=p=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  const ready=p=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&!$gamePlayer.isTransferring()&&!$gameMap.isEventRunning()&&!$gameMessage.isBusy());
  const hold=p=>p.evaluate(()=>$arenaStonekeepWhole.encounters.entries.forEach(e=>{const v=$gameMap.event(e.eventId);if(v)v._locked=true;}));
  async function settle(p){for(let n=0;n<150;n++){const s=await p.evaluate(()=>{const w=SceneManager._scene._messageWindow;if(w?._textState)w._showFast=true;return{busy:$gameMessage.isBusy()||$gameMap.isEventRunning(),pause:w?.pause&&!w._waitCount};});if(!s.busy)return;if(s.pause)await p.keyboard.press('Enter',{delay:90});else await p.waitForTimeout(35);}throw Error('Message did not settle');}
  const core=p=>p.evaluate(()=>({arena:ArenaPersistence.snapshot(),loot:ArenaLoot.snapshot(),quests:ArenaQuests.snapshot(),gold:$gameParty.gold(),items:{...$gameParty._items},weapons:$gameParty._weapons,armors:$gameParty._armors,switches:{...$gameSelfSwitches._data}}));
  async function save(p,slot){assert.equal(await p.evaluate(slot=>{$gameSystem.onBeforeSave();return DataManager.saveGame(slot);},slot),true);}
  async function load(p,slot){await p.reload();await title(p);assert.equal(await p.evaluate(slot=>{const ok=DataManager.loadGame(slot);if(ok){$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);}return ok;},slot),true);await ready(p);await hold(p);}
  const setup=p=>p.evaluate(()=>{
   DataManager.setupNewGame();ArenaCharacterCreation.confirmCurrent({name:'Fixture Chave',raceId:'breton',genderId:'female'});
   MVStateStore.replace('arenaNarrative',{mode:'campaign',phase:'ended',section:0,word:0,history:[]});
   ArenaPersistence.setQuest('MQ01',20,{rubyKey:true},false);ArenaPersistence.claimSource('MQ01.ruby-key');ArenaPersistence.consumeImportant('MQ01.ruby-key','MQ01.cell-door','consume');
   ArenaPersistence.setQuest('MQ01',40,{rubyKey:true,cellDoor:true,shiftGate:true},true);
   MVStateStore.once('arenaContinuation','campaign/MQ02.begin',s=>Object.assign(s,MVChapterContinuation.begin(s,'campaign/MQ02.begin','rihad.arrival')));
   MVStateStore.once('arenaContinuation','campaign/MQ02.arrive',s=>Object.assign(s,MVChapterContinuation.arrive(s)));
   ArenaPersistence.setQuest('MQ02',40,{stonekeepKnown:true},false);
   const t=$arenaStonekeepWhole.context.entry;$gamePlayer.reserveTransfer(15,t.x,t.y,2,0);SceneManager.goto(Scene_Map);
  });
  // Genuine native save generated by the COMPLETE previous revision during this run.
  // This is not an archived historical save, nor a synthetic removal of new fields.
  const previous=await ctx.newPage();monitor(previous);
  await previous.route(u=>u.origin===new URL(url).origin,route=>{
   const file=decodeURIComponent(new URL(route.request().url()).pathname.slice(1))||'index.html';
   try{return route.fulfill({contentType:types[path.extname(file).slice(1)]||'application/octet-stream',body:cp.execFileSync('git',['show',base+':'+file],{cwd:root,maxBuffer:30e6,stdio:['ignore','pipe','ignore']})});}catch{return route.fulfill({status:404,body:''});}
  });
  await previous.goto(url);await title(previous);await setup(previous);await ready(previous);await hold(previous);
  assert.equal(await previous.evaluate(()=>!!$dataItems[12]||!!$gameMap.event(841)),false);
  await previous.evaluate(()=>{const e=$arenaStonekeepWhole.encounters.entries[0];ArenaPersistence.setEnemy(e.id,'stonekeep',false,true,0);ArenaLoot.claimContainer($arenaStonekeepWhole.treasures[0].id,$arenaLoot.enemies[String($arenaQuests.treasureTableEnemyId)],$arenaQuests.treasureFallbackGold);});
  await save(previous,16);const legacyCore=await core(previous),legacySave=await previous.evaluate(()=>localStorage.getItem(StorageManager.webStorageKey(16)));await previous.close();
  const page=await ctx.newPage();monitor(page);await page.goto(url);await title(page);await load(page,16);
  assert.deepEqual(await core(page),legacyCore);assert.deepEqual(await page.evaluate(()=>ArenaStonekeepAccess.keyStatus()),{collected:false,quantity:0});
  assert.equal(await page.evaluate(()=>!!$gameMap.event(841)&&!ArenaContinuation.labActive()&&ArenaNarrative.isCampaign()),true);
  checks.push('Previous complete-build native save: source hydrated, no automatic key grant, all prior receipts/enemies/quests/inventory preserved.');console.log('PASS native previous-build save');
  // Reuse the native route algorithm from the earlier source-access proof, now walking
  // from normal Map015 arrival. Doors are operated from reachable sides, no through mode.
  async function walk(goal){return page.evaluate(goal=>{
   const doorAt=new Map();for(const d of $arenaStonekeepWhole.doors)for(const id of d.eventIds){const e=$gameMap.event(id);doorAt.set(e.x+','+e.y,d);}
   const blocked=new Set($gameMap.events().filter(e=>!e._erased&&e.isNormalPriority()&&!e.isThrough()&&!doorAt.has(e.x+','+e.y)).map(e=>e.x+','+e.y));
   const forbidden=new Set($arenaStonekeepWhole.easternWings.uncertainWater),start=[$gamePlayer.x,$gamePlayer.y],q=[start],parents=new Map([[start.join(),null]]);let end;
   for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x===goal[0]&&y===goal[1]){end=[x,y];break;}
    for(const dir of [2,4,6,8]){const nx=$gameMap.roundXWithDirection(x,dir),ny=$gameMap.roundYWithDirection(y,dir),key=nx+','+ny;if(parents.has(key)||blocked.has(key)||!$gameMap.isValid(nx,ny))continue;
     if($gameMap.regionId(nx,ny)===5&&forbidden.has((89-Math.floor((nx-2)/3))+','+Math.floor((ny-2)/3)))continue;
     const d=doorAt.get(key);if(d&&!doorAt.has(x+','+y)){const [cx,cy]=d.center;if(d.axis==='east-west'?Math.abs(x-cx)!==2||Math.abs(y-cy)>1:Math.abs(y-cy)!==2||Math.abs(x-cx)>1)continue;}
     if($gamePlayer.isMapPassable(x,y,dir)){parents.set(key,{from:[x,y],dir});q.push([nx,ny]);}
    }
   }if(!end)throw Error('No route to '+goal);const moves=[];for(let a=end;parents.get(a.join());){const p=parents.get(a.join());moves.unshift(p.dir);a=p.from;}
   for(const dir of moves){const nx=$gameMap.roundXWithDirection($gamePlayer.x,dir),ny=$gameMap.roundYWithDirection($gamePlayer.y,dir),d=doorAt.get(nx+','+ny);
    if(d&&!d.eventIds.every(id=>$gameMap.event(id).isThrough())){if(d.lockValue!==null&&!ArenaStonekeepAccess.isUnlocked(d.id)){if(!ArenaStonekeepAccess.force(d.id))throw Error('Force failed');for(let n=0;n<400&&ArenaStonekeepAccess.working();n++)$gameMap.update(false);}else if(!ArenaDungeon.openDoor(d.id))throw Error('Open failed');for(let n=0;n<100&&$gameMap._arenaDoorTransitions?.[d.id];n++)$gameMap.update(false);}
    $gamePlayer.moveStraight(dir);if(!$gamePlayer.isMovementSucceeded())throw Error('Blocked '+[$gamePlayer.x,$gamePlayer.y,dir]);while($gamePlayer.isMoving())$gamePlayer.updateMove();
   }$gamePlayer.center(...end);return{start,end,steps:moves.length,through:$gamePlayer.isThrough()};
  },goal);}
  const route=await walk(k.position);assert.equal(route.through,false);const before=await core(page);await save(page,17);await load(page,17);assert.deepEqual(await core(page),before);
  await page.waitForTimeout(220);await page.keyboard.press('Enter',{delay:110});await settle(page);
  assert.deepEqual(await page.evaluate(()=>ArenaStonekeepAccess.keyStatus()),{collected:true,quantity:1});
  assert.equal(await page.evaluate(()=>{const i=new Game_Interpreter();i._mapId=15;i._eventId=841;return ArenaStonekeepAccess.collectKey(i);}),false);
  await page.waitForFunction(()=>$gameMap.event(841).characterName()==='');const afterCollect=await core(page);
  assert.deepEqual(afterCollect.quests,before.quests);assert.deepEqual(afterCollect.loot,before.loot);assert.equal(afterCollect.gold,before.gold);
  const unchanged=JSON.parse(JSON.stringify(afterCollect.arena));delete unchanged.sources[k.sourceId];assert.deepEqual(unchanged,before.arena);
  await save(page,18);await load(page,18);assert.deepEqual(await core(page),afterCollect);
  await page.evaluate(()=>{$gamePlayer.reserveTransfer(15,150,93,2,0);SceneManager.goto(Scene_Map);});await ready(page);await hold(page);
  assert.deepEqual(await page.evaluate(()=>ArenaStonekeepAccess.keyStatus()),{collected:true,quantity:1});assert.equal(await page.evaluate(()=>$gameMap.event(841).characterName()),'');
  checks.push('Normal arrival route + keyboard source interaction; native before/after saves, reentry and repeated interpreter command grant once.');console.log('PASS collection and saves');
  async function place(id,count=1){await page.evaluate(({id,count})=>{const d=ArenaDungeon.door(id),[x,y]=d.center;$gamePlayer.locate(d.axis==='east-west'?x-2:x,d.axis==='east-west'?y:y-2);$gamePlayer.center($gamePlayer.x,$gamePlayer.y);$gamePlayer.setDirection(d.axis==='east-west'?6:2);$gameParty.gainItem($dataItems[12],count-$gameParty.numItems($dataItems[12]));$gameTemp.clearDestination();}, {id,count});}
  async function choice(id,index,keyboard=false){assert.equal(await page.evaluate(id=>ArenaStonekeepAccess.interactDoor(id),id),true);
   await page.waitForFunction(()=>SceneManager._scene._messageWindow._choiceWindow.isOpenAndActive());
   if(keyboard){await page.evaluate(()=>SceneManager._scene._messageWindow._choiceWindow.select(0));for(let n=0;n<index;n++)await page.keyboard.press('ArrowDown',{delay:60});await page.keyboard.press('Enter',{delay:90});}
   else await page.evaluate(index=>{const w=SceneManager._scene._messageWindow._choiceWindow;w.select(index);w.processOk();},index);
   await settle(page);
  }
  const uses=[];
  for(const id of k.doorIds){console.log('RUN lock',id);await load(page,18);await place(id,2);const beforeUse=await core(page);
   assert.equal(await page.evaluate(id=>ArenaStonekeepAccess.interactDoor(id),id),true);assert.deepEqual(await page.evaluate(()=>$gameMessage.choices()),['Usar chave de ferro','Forçar a porta','Cancelar']);
   await page.waitForFunction(()=>SceneManager._scene._messageWindow._choiceWindow.isOpenAndActive());await page.keyboard.press('Escape',{delay:100});await settle(page);assert.deepEqual(await core(page),beforeUse);
   await choice(id,0,true);console.log('RUN opened',id,await page.evaluate(id=>({quantity:$gameParty.numItems($dataItems[12]),unlocked:ArenaStonekeepAccess.isUnlocked(id),transition:$gameMap._arenaDoorTransitions?.[id],message:$gameMessage.allText(),busy:$gameMap.isEventRunning()}),id));await page.waitForFunction(id=>!$gameMap._arenaDoorTransitions?.[id],id);
   assert.equal(await page.evaluate(()=>$gameParty.numItems($dataItems[12])),1);assert.equal(await page.evaluate(id=>ArenaStonekeepAccess.isUnlocked(id),id),true);
   assert.equal(await page.evaluate(id=>MVStateStore.hasOperation('arena',$arenaStonekeepWhole.optionalKey.unlockReceiptPrefix+id),id),true);
   assert.equal(await page.evaluate(id=>ArenaStonekeepAccess.useKey(id),id),false);
   assert.equal(await page.evaluate(id=>ArenaDungeon.closeDoor(id),id),true);await page.waitForFunction(id=>!$gameMap._arenaDoorTransitions?.[id],id);
   assert.equal(await page.evaluate(id=>ArenaStonekeepAccess.interactDoor(id),id),true);await page.waitForFunction(id=>!$gameMap._arenaDoorTransitions?.[id],id);
   assert.equal(await page.evaluate(()=>$gameParty.numItems($dataItems[12])),1);
   const afterUse=await core(page);assert.deepEqual(afterUse.quests,beforeUse.quests);assert.deepEqual(afterUse.loot,beforeUse.loot);
   await save(page,19);await load(page,19);assert.deepEqual(await core(page),afterUse);
   assert.equal(await page.evaluate(id=>ArenaStonekeepAccess.useKey(id),id),false);
   uses.push({id,original:config.doors.find(d=>d.id===id).sourceOriginal,center:config.doors.find(d=>d.id===id).center,consumed:1,remaining:1});
  }checks.push('All five original locks: cancel, key choice by keyboard, exactly one of two controlled exemplars consumed, individual receipt, close/reopen/repeat/load without extra consumption.');console.log('PASS five doors');
  const first=k.doorIds[0],incompatible=config.access.lockedDoorIds.find(id=>!k.doorIds.includes(id));
  await load(page,18);await place(incompatible);const untouched=await core(page);assert.equal(await page.evaluate(id=>ArenaStonekeepAccess.useKey(id),incompatible),false);assert.deepEqual(await core(page),untouched);
  assert.equal(await page.evaluate(id=>ArenaStonekeepAccess.interactDoor(id),incompatible),true);assert.deepEqual(await page.evaluate(()=>$gameMessage.choices()),['Forçar a porta','Voltar']);await page.waitForFunction(()=>SceneManager._scene._messageWindow._choiceWindow.isOpenAndActive());await page.keyboard.press('Escape',{delay:100});await settle(page);
  // Failed native opening, failed count update and failed receipt must all roll back.
  for(const failure of ['open','count','receipt','side']){await load(page,18);await place(first);const baseline=await core(page);
   const result=await page.evaluate(({id,failure})=>{const open=ArenaDungeon.openDoor,lose=$gameParty.loseItem,once=MVStateStore.once,xy=[$gamePlayer.x,$gamePlayer.y];
    try{if(failure==='open')ArenaDungeon.openDoor=()=>false;if(failure==='count')$gameParty.loseItem=()=>{};if(failure==='receipt')MVStateStore.once=()=>{throw Error('Controlled receipt failure');};if(failure==='side')$gamePlayer.locate(1,1);return ArenaStonekeepAccess.useKey(id);}
    finally{ArenaDungeon.openDoor=open;$gameParty.loseItem=lose;MVStateStore.once=once;$gamePlayer.locate(...xy);}}, {id:first,failure});
   assert.equal(result,false,failure);assert.deepEqual(await core(page),baseline,failure);assert.equal(await page.evaluate(id=>!!$gameMap._arenaDoorTransitions?.[id],first),false);
  }
  checks.push('Incompatible lock rejected; cancel and injected opening/count/receipt failures plus invalid side preserve item, switches, persistent state and transition.');
  for(const count of [1,0]){await load(page,18);await place(first,count);await choice(first,count?1:0,true);await page.waitForFunction(()=>!ArenaStonekeepAccess.working());await page.waitForFunction(id=>!$gameMap._arenaDoorTransitions?.[id],first);assert.equal(await page.evaluate(id=>ArenaStonekeepAccess.isUnlocked(id),first),true);assert.equal(await page.evaluate(()=>$gameParty.numItems($dataItems[12])),count);assert.equal(await page.evaluate(id=>MVStateStore.hasOperation('arena',$arenaStonekeepWhole.optionalKey.unlockReceiptPrefix+id),first),false);}
  checks.push('Force option with and without key preserves quantity and does not create a key-use receipt.');
  // Natural single exemplar consumed, then revisit source; collection cannot replenish it.
  await load(page,18);await place(first);await choice(first,0);await page.waitForFunction(id=>!$gameMap._arenaDoorTransitions?.[id],first);await save(page,20);await load(page,20);
  await page.evaluate(()=>{$gamePlayer.reserveTransfer(15,150,93,2,0);SceneManager.goto(Scene_Map);});await ready(page);await hold(page);
  assert.deepEqual(await page.evaluate(()=>ArenaStonekeepAccess.keyStatus()),{collected:true,quantity:0});assert.equal(await page.evaluate(()=>$gameMap.event(841).characterName()),'');
  checks.push('Natural one-key source remains absent after consumption, native save/load and map reentry.');
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
  const out=path.join(root,'doc/evidencias/stonekeep-chave-opcional');fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({base,browser:browser.version(),checks,route,uses,counts:{encounters:180,doors:70,treasures:22,refuges:6,optionalKeySources:1},reconstruction:{runs:2,filesCompared:tracked.length,stable:true},priorBuildFixture:{sourceCommit:base,generatedDuringRun:true,archivedHistoricalSave:false,personalSave:false,compressedSaveSha256:hash(legacySave)},errors,missing,limits:'Controlled campaign fixtures; route uses native accelerated movement and pauses hostile patrols. Existing unchanged graph proof reused; no whole-campaign run, original gameplay/reset validation, balance assessment or owner manual approval. Extra exemplars and injected failures exist only in this private test.'},null,2)+'\n');
  console.log('PASS optional key: source, five locks, force, rollback, native saves and two rebuilds');await ctx.close();
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
