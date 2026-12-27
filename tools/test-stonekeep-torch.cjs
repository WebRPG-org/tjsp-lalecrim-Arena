// One source-backed static torch; isolated controlled campaign fixture, no personal saves.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'..'),base='de3795afad511bdaf9096880beacd8d8ce63b415';
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8')),old=f=>JSON.parse(cp.execFileSync('git',['show',base+':'+f],{cwd:root,maxBuffer:30e6}));
const map=read('data/Map015.json'),prior=old('data/Map015.json');assert.deepEqual(map.data,prior.data);assert.deepEqual(map.events.slice(0,-1),prior.events);assert.equal(map.events.length,prior.events.length+1);assert.equal(map.events[842].note,'stonekeep.prop.torch.mif76.16');
for(const f of cp.execFileSync('git',['ls-files','data'],{cwd:root,encoding:'utf8'}).trim().split('\n'))if(!['data/Map015.json','data/ArenaM02DungeonObjects.json'].includes(f))assert.deepEqual(read(f),old(f),f);
const normalized=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');const files=['data/Map015.json','data/ArenaM02DungeonObjects.json'];const snapshots=files.map(normalized);
for(let n=0;n<2;n++){cp.execFileSync(process.execPath,['tools/build-stonekeep-whole.cjs'],{cwd:root});assert.deepEqual(files.map(normalized),snapshots);}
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

  const page=await ctx.newPage();monitor(page);await page.goto(url);await title(page);await setup(page);await ready(page);await hold(page);
  const evidence=await page.evaluate(()=>{
   $gamePlayer.locate(42,50);$gamePlayer.center(42,50);const e=$gameMap.event(842);if(e.characterName()!=='!$Arena_Fang_torch_V02'||e.isThrough()||!e.isNormalPriority())throw Error('Prop contract');
   const before=JSON.stringify({arena:ArenaPersistence.snapshot(),loot:ArenaLoot.snapshot(),items:$gameParty._items,gold:$gameParty.gold()});
   for(const [x,y,d]of [[42,50,2],[41,51,6],[43,51,4],[42,52,8]]){ $gamePlayer.locate(x,y);if($gamePlayer.canPass(x,y,d))throw Error('Solid base crossed '+d);}
   const ring=[[41,50],[42,50],[43,50],[43,51],[43,52],[42,52],[41,52],[41,51],[41,50]];
   function walk(points){$gamePlayer.locate(...points[0]);for(const q of points.slice(1)){let d=q[0]>$gamePlayer.x?6:q[0]<$gamePlayer.x?4:q[1]>$gamePlayer.y?2:8;$gamePlayer.moveStraight(d);if(!$gamePlayer.isMovementSucceeded())throw Error('Ring blocked '+q);for(let n=0;n<100&&$gamePlayer.isMoving();n++)$gamePlayer.updateMove();if($gamePlayer.isMoving())throw Error('Movement incomplete');}}
   walk(ring);walk(ring.slice().reverse());$gamePlayer.locate(42,50);$gamePlayer.center(42,50);$gamePlayer.setDirection(2);
   return {before,ring,eventId:e.eventId(),image:e.characterName()};
  });
  await page.keyboard.press('Enter',{delay:100});await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>$gameMessage.isBusy()),false);
  assert.equal(await page.evaluate(()=>JSON.stringify({arena:ArenaPersistence.snapshot(),loot:ArenaLoot.snapshot(),items:$gameParty._items,gold:$gameParty.gold()})),evidence.before);
  // Native current save/load and synthetic old event-array fixture, not a historical file.
  await save(page,18);await load(page,18);assert.equal(await page.evaluate(()=>!!$gameMap.event(842)),true);
  await page.evaluate(()=>{$gameMap._events[842]=null;$gamePlayer.locate(42,51);});await save(page,19);await load(page,19);
  const repaired=await page.evaluate(()=>({repair:ArenaM02DungeonObjects.lastRepair,position:[$gamePlayer.x,$gamePlayer.y],count:$gameMap.events().filter(e=>e.eventId()===842).length,core:JSON.stringify({arena:ArenaPersistence.snapshot(),loot:ArenaLoot.snapshot(),items:$gameParty._items,gold:$gameParty.gold()})}));
  assert.equal(repaired.count,1);assert.deepEqual(repaired.repair.from,[42,51]);assert.notDeepEqual(repaired.position,[42,51]);assert.equal(repaired.core,evidence.before);
  await page.evaluate(()=>{$gamePlayer.reserveTransfer(15,42,50,2,0);SceneManager.goto(Scene_Map);});await ready(page);await hold(page);assert.equal(await page.evaluate(()=>$gameMap.events().filter(e=>e.eventId()===842).length),1);
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
  const out=path.join(root,'doc/evidencias/stonekeep-tocha-7616');fs.mkdirSync(out,{recursive:true});
  await page.screenshot({path:path.join(out,'integrada.png')});fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({base,browser:browser.version(),evidence,repaired,rebuilds:2,errors,missing,counts:{encounters:180,doors:70,treasures:22,refuges:6,keySources:1,newStaticProps:1},limits:'Controlled campaign fixture with patrols paused, local native accelerated movement only. Synthetic old event-array save, not archived historical or personal save. No original collision observation, full campaign, balance or owner visual approval.'},null,2)+'\n');
  await ctx.close();console.log('PASS torch: base, local round trip, no reward, hydration/safe load, reentry, two rebuilds');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
