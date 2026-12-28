// Eight source-backed static barrels; isolated controlled campaign fixture, no personal saves.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'..'),base='ea8641ce206f15c0a2c0835319cee1f87e30622c';
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8')),old=f=>JSON.parse(cp.execFileSync('git',['show',base+':'+f],{cwd:root,maxBuffer:30e6}));
const map=read('data/Map015.json'),prior=old('data/Map015.json');assert.deepEqual(map.data,prior.data);assert.deepEqual(map.events.slice(0,-8),prior.events);assert.equal(map.events.length,prior.events.length+8);assert.equal(map.events[842].note,'stonekeep.prop.torch.mif76.16');
for(const f of cp.execFileSync('git',['ls-files','data'],{cwd:root,encoding:'utf8'}).trim().split('\n'))if(!['data/Map015.json','data/ArenaM02DungeonObjects.json'].includes(f))assert.deepEqual(read(f),old(f),f);
const runtime=read('data/ArenaM02DungeonObjects.json'),oldRuntime=old('data/ArenaM02DungeonObjects.json');assert.deepEqual(runtime.maps.slice(1),oldRuntime.maps.slice(1));assert.deepEqual(runtime.maps[0].sprites,oldRuntime.maps[0].sprites);assert.deepEqual(runtime.maps[0].decorations.slice(0,7),oldRuntime.maps[0].decorations);
const normalized=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');const files=['data/Map015.json','data/ArenaM02DungeonObjects.json'];const snapshots=files.map(normalized);
for(let n=0;n<2;n++){cp.execFileSync(process.execPath,['tools/build-stonekeep-whole.cjs'],{cwd:root});assert.deepEqual(files.map(normalized),snapshots);}
// Focal connectivity supplement: each new support must join the existing entry
// component. Doors considered open (existing Forcar rules); uncertain wet MAP1
// cells excluded, except the two explicit lower routes. No new campaign walk.
const consultation=process.env.ARENA_CONSULTATION_ROOT||(fs.existsSync(path.join(root,'tmp/stonekeep-review/39699021-layers.json'))?root:path.resolve(root,'../../Arena'));
const layers=JSON.parse(fs.readFileSync(path.join(consultation,'tmp/stonekeep-review/39699021-layers.json'),'utf8'));
const cfg=read('data/ArenaStonekeepWhole.json'),under=new Set(read('doc/mapas/STONEKEEP_ACESSOS_FINAIS_M02.json').routes.flatMap(r=>r.under.map(c=>c.original.join())));
const w=map.width,h=map.height,region=(x,y)=>map.data[(5*h+y)*w+x],start=[cfg.context.entry.x,cfg.context.entry.y],queue=[start],parents=new Map([[start.join(),null]]);
for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [nx,ny]of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const k=nx+','+ny;if(nx<0||ny<0||nx>=w||ny>=h||parents.has(k)||![4,5,6].includes(region(nx,ny)))continue;const ox=89-Math.floor((nx-2)/3),oy=Math.floor((ny-2)/3);if(region(nx,ny)===5&&layers.MAP1[oy][ox]!==0&&!under.has(ox+','+oy))continue;parents.set(k,[x,y]);queue.push([nx,ny]);}}
const props=read('data/ArenaM02DungeonObjects.json').maps.find(m=>m.mapId===15).decorations;
function graph(blocked){const seen=new Set([start.join()]),q=[start];for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const p of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const k=p.join();if(!parents.has(k)||seen.has(k)||blocked.has(k))continue;seen.add(k);q.push(p);}}return seen;}
const beforeGraph=graph(new Set(props.filter(p=>p.eventId<849&&p.collision==='solid').map(p=>p.origin.join()))),afterGraph=graph(new Set(props.filter(p=>p.collision==='solid').map(p=>p.origin.join()))),newBases=new Set(props.filter(p=>p.eventId>=849).map(p=>p.origin.join()));
const lost=[...beforeGraph].filter(k=>!newBases.has(k)&&!afterGraph.has(k));assert.deepEqual(lost,[],'Barrels disconnect existing circulation');
const approachChecks=read('doc/evidencias/stonekeep-barris/fontes.json').records.map(r=>{const [x,y]=r.map015,goal=[x,y-1];assert(afterGraph.has(goal.join()),'No entry component: '+r.original);let steps=0;for(let p=goal;parents.get(p.join());p=parents.get(p.join()))steps++;return{original:r.original,goal,steps,entryComponent:true,method:'Region graph, doors open, uncertain wet MAP1 excluded; not a new native full campaign route'};});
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
  const monitor=p=>{p.setDefaultTimeout(15000);p.on('console',m=>{if(m.type()==='error')console.log('BROWSER',m.text());});p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)missing.push(r.url());});};
  const title=p=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow.isOpenAndActive());
  const ready=p=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager.isCurrentSceneStarted()&&!SceneManager.isSceneChanging()&&!$gamePlayer.isTransferring()&&!$gameMap.isEventRunning()&&!$gameMessage.isBusy());
  const hold=p=>p.evaluate(()=>$arenaStonekeepWhole.encounters.entries.forEach(e=>{const v=$gameMap.event(e.eventId);if(v)v._locked=true;}));
  async function settle(p){for(let n=0;n<150;n++){const s=await p.evaluate(()=>{const w=SceneManager._scene._messageWindow;if(w?._textState)w._showFast=true;return{busy:$gameMessage.isBusy()||$gameMap.isEventRunning(),pause:w?.pause&&!w._waitCount};});if(!s.busy)return;if(s.pause)await p.keyboard.press('Enter',{delay:90});else await p.waitForTimeout(35);}throw Error('Message did not settle');}
  const core=p=>p.evaluate(()=>({arena:ArenaPersistence.snapshot(),loot:ArenaLoot.snapshot(),quests:ArenaQuests.snapshot(),gold:$gameParty.gold(),items:{...$gameParty._items},weapons:$gameParty._weapons,armors:$gameParty._armors,switches:{...$gameSelfSwitches._data}}));
  async function save(p,slot){console.log("save",slot);assert.equal(await p.evaluate(slot=>{$gameSystem.onBeforeSave();return DataManager.saveGame(slot);},slot),true);}
  async function load(p,slot){console.log("load",slot);assert.equal(await p.evaluate(slot=>{const ok=DataManager.loadGame(slot);if(ok){$gameSystem.onAfterLoad();SceneManager.goto(Scene_Map);}return ok;},slot),true);await ready(p);console.log("ready after load");await hold(p);}
  const setup=p=>p.evaluate(()=>{
   DataManager.setupNewGame();ArenaCharacterCreation.confirmCurrent({name:'Fixture Barris',raceId:'breton',genderId:'female'});
   MVStateStore.replace('arenaNarrative',{mode:'campaign',phase:'ended',section:0,word:0,history:[]});
   ArenaPersistence.setQuest('MQ01',20,{rubyKey:true},false);ArenaPersistence.claimSource('MQ01.ruby-key');ArenaPersistence.consumeImportant('MQ01.ruby-key','MQ01.cell-door','consume');
   ArenaPersistence.setQuest('MQ01',40,{rubyKey:true,cellDoor:true,shiftGate:true},true);
   MVStateStore.once('arenaContinuation','campaign/MQ02.begin',s=>Object.assign(s,MVChapterContinuation.begin(s,'campaign/MQ02.begin','rihad.arrival')));
   MVStateStore.once('arenaContinuation','campaign/MQ02.arrive',s=>Object.assign(s,MVChapterContinuation.arrive(s)));
   ArenaPersistence.setQuest('MQ02',40,{stonekeepKnown:true},false);
   const t=$arenaStonekeepWhole.context.entry;$gamePlayer.reserveTransfer(15,t.x,t.y,2,0);SceneManager.goto(Scene_Map);
  });

  const page=await ctx.newPage();const evaluate=page.evaluate.bind(page);page.evaluate=(...args)=>Promise.race([evaluate(...args),new Promise((_,reject)=>{const timer=setTimeout(()=>reject(Error("evaluate exceeded 25 seconds")),25000);timer.unref();})]);monitor(page);await page.goto(url);await title(page);await setup(page);await ready(page);await hold(page);
  const records=read('doc/evidencias/stonekeep-barris/fontes.json').records,results=[];
  const out=path.join(root,'doc/evidencias/stonekeep-barris');
  for(const r of records){console.log('RUN barrel',r.original);const [x,y]=r.map015;
   const evidence=await page.evaluate(({x,y,id})=>{
    const e=$gameMap.event(id);if(!e||e.isThrough()||e.characterName()!=='!$Arena_Fang_barrel_V02')throw Error('Prop');
    const core=()=>JSON.stringify({arena:ArenaPersistence.snapshot(),loot:ArenaLoot.snapshot(),items:$gameParty._items,gold:$gameParty.gold()});const before=core();
    const ring=[[x-1,y-1],[x,y-1],[x+1,y-1],[x+1,y],[x+1,y+1],[x,y+1],[x-1,y+1],[x-1,y],[x-1,y-1]];
    for(const [px,py,d]of [[x,y-1,2],[x-1,y,6],[x+1,y,4],[x,y+1,8]]){$gamePlayer.locate(px,py);if($gamePlayer.canPass(px,py,d))throw Error('Crossed base');}
    for(const points of [ring,ring.slice().reverse()]){$gamePlayer.locate(...points[0]);for(const q of points.slice(1)){const d=q[0]>$gamePlayer.x?6:q[0]<$gamePlayer.x?4:q[1]>$gamePlayer.y?2:8;$gamePlayer.moveStraight(d);if(!$gamePlayer.isMovementSucceeded())throw Error('Ring blocked '+q);for(let n=0;n<100&&$gamePlayer.isMoving();n++)$gamePlayer.updateMove();if($gamePlayer.isMoving())throw Error('Moving');}}
    $gamePlayer.locate(x,y-1);$gamePlayer.center(x,y);$gamePlayer.setDirection(2);return{before,ring};
   },{x,y,id:r.eventId});
   console.log('ring done',r.original);
   await page.keyboard.press('Enter',{delay:100});await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>$gameMessage.isBusy()),false);
   assert.equal(await page.evaluate(()=>JSON.stringify({arena:ArenaPersistence.snapshot(),loot:ArenaLoot.snapshot(),items:$gameParty._items,gold:$gameParty.gold()})),evidence.before);
   console.log('input done',r.original);
   await page.screenshot({path:path.join(out,'mif'+r.original.join('-')+'-norte.png')});
   await page.evaluate(({x,y})=>{$gamePlayer.locate(x,y+1);$gamePlayer.setDirection(8);},{x,y});await page.waitForTimeout(100);await page.screenshot({path:path.join(out,'mif'+r.original.join('-')+'-sul.png')});
   console.log("captures done");await save(page,18);await load(page,18);assert.equal(await page.evaluate(id=>$gameMap.events().filter(e=>e.eventId()===id).length,r.eventId),1);
   console.log("normal reload done");await page.evaluate(({x,y,id})=>{$gameMap._events[id]=null;$gamePlayer.locate(x,y);},{x,y,id:r.eventId});await save(page,19);await load(page,19);
   const repair=await page.evaluate(()=>({repair:ArenaM02DungeonObjects.lastRepair,core:JSON.stringify({arena:ArenaPersistence.snapshot(),loot:ArenaLoot.snapshot(),items:$gameParty._items,gold:$gameParty.gold()})}));assert.deepEqual(repair.repair.from,[x,y]);assert.notDeepEqual(repair.repair.to,[x,y]);assert.equal(repair.core,evidence.before);
   await page.evaluate(({x,y})=>{$gamePlayer.reserveTransfer(15,x,y-1,2,0);SceneManager.goto(Scene_Map);},{x,y});await ready(page);await hold(page);
   assert.equal(await page.evaluate(id=>$gameMap.events().filter(e=>e.eventId()===id).length,r.eventId),1);
   results.push({...r,state:'technically verified; visual approval deferred',ring:evidence.ring,repair:repair.repair,screenshots:['mif'+r.original.join('-')+'-norte.png','mif'+r.original.join('-')+'-sul.png']});
  }
  const doorReports=[];
  for(const doorSpec of [{id:'stonekeep.a2b2.door.mif56.34',start:[102,103]},{id:'stonekeep.c1n.door.mif65.68',start:[75,205]}]){
   doorReports.push(await page.evaluate(s=>{
    const d=ArenaDungeon.door(s.id);$gamePlayer.locate(...s.start);
    if(d.lockValue){if(!ArenaStonekeepAccess.force(s.id))throw Error('Force');}else if(!ArenaDungeon.openDoor(s.id))throw Error('Open');
    for(let n=0;n<800&&(ArenaStonekeepAccess.working()||$gameMap._arenaDoorTransitions?.[s.id]);n++)$gameMap.update(false);$gameMap.refresh();
    for(const dir of [2,2,2,2]){$gamePlayer.moveStraight(dir);if(!$gamePlayer.isMovementSucceeded())throw Error('Door path '+s.id);while($gamePlayer.isMoving())$gamePlayer.updateMove();}
    if(!ArenaDungeon.closeDoor(s.id))throw Error('Close');for(let n=0;n<100&&$gameMap._arenaDoorTransitions?.[s.id];n++)$gameMap.update(false);$gameMap.refresh();
    if(!ArenaDungeon.openDoor(s.id))throw Error('Reopen');for(let n=0;n<100&&$gameMap._arenaDoorTransitions?.[s.id];n++)$gameMap.update(false);$gameMap.refresh();
    for(const dir of [8,8,8,8]){$gamePlayer.moveStraight(dir);if(!$gamePlayer.isMovementSucceeded())throw Error('Door return');while($gamePlayer.isMoving())$gamePlayer.updateMove();}
    return{id:s.id,bothDirections:true,position:[$gamePlayer.x,$gamePlayer.y]};
   },doorSpec));
  }
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({base,browser:browser.version(),results,doorReports,approachChecks,topology:{before:beforeGraph.size,after:afterGraph.size,removedBases:newBases.size,lostOtherCells:lost.length},rebuilds:2,errors,missing,counts:{encounters:180,doors:70,treasures:22,refuges:6,keySources:1,staticTorches:7,staticBarrels:8,added:8},limits:'Controlled campaign fixtures, local native accelerated movement with patrols paused. Synthetic old event-array saves, not archived historical/personal saves. No full campaign, original physics/visual fidelity or owner manual approval.'},null,2)+'\n');
  await ctx.close();console.log('PASS eight barrels: bases/circulation/no reward/save hydration/repair/reentry/nearby door/two rebuilds');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
