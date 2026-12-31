// Focal browser audit. Pending functional data is reported, never passed as gameplay.
// Reuses the Hammerfell runners' own ephemeral server and disposable Chrome context.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.ARENA_PLAYWRIGHT||'playwright');
const R=path.resolve(__dirname,'..'),OUT=path.join(R,'doc/evidencias/hammerfell39-spellsword-integracao/browser');
const read=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
const profile=read('doc/arte/spellsword-runtime-v01/profile.json'),decision=read('doc/arte/spellsword-runtime-v01/approved-sources.json').functionalDecision;
const server=http.createServer((q,r)=>{const f=path.resolve(R,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));if(!f.startsWith(R+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.css':'text/css','.ttf':'font/ttf','.ogg':'audio/ogg','.m4a':'audio/mp4'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r);});
(async()=>{
 fs.mkdirSync(OUT,{recursive:true});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({channel:'chrome',headless:true}),context=await browser.newContext({viewport:{width:1100,height:850}}),p=await context.newPage(),errors=[],missing=[],checks=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')&&!r.url().includes('__arena_dev'))missing.push(r.url());});
 const title=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow?.isOpenAndActive());
 const ready=()=>p.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._sceneStarted&&$gameMap.mapId()===26&&!$gamePlayer.isTransferring()&&$gamePlayer.canMove()&&ImageManager.isReady());
 const frames=n=>p.evaluate(n=>new Promise(ok=>{let last=Graphics.frameCount;(function f(){if(Graphics.frameCount!==last){last=Graphics.frameCount;n--;}n>0?requestAnimationFrame(f):ok();})();}),n);
 const key=async k=>{await p.keyboard.down(k);await frames(3);await p.keyboard.up(k);await frames(3);};
 const storage=()=>p.evaluate(()=>JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage[k]])));
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/');await title();const before=await storage();
  await p.evaluate(()=>SceneManager._scene._commandWindow.selectSymbol('arenaDebugHub'));await key('Enter');
  await p.waitForFunction(()=>SceneManager._scene._entries&&SceneManager._scene._categories);
  await p.evaluate(()=>{const s=SceneManager._scene;s._categories.select(2);s.changeCategory();s.focusEntries();s._entries.select(s._entries._list.findIndex(e=>e.symbol==='arenaHammerfellDungeon39'));});
  await p.waitForFunction(()=>SceneManager._scene._entries?.isOpenAndActive()&&!SceneManager._scene._awaitNeutral);await key('Enter');await ready();
  await p.evaluate(()=>{$gameTemp._arenaEncounterLock={id:'asset-fixture-only'};});
  assert(await p.evaluate(()=>ArenaContinuation.labActive()&&!$gameSystem.isSaveEnabled()&&!DataManager.saveGame(1)&&!StorageManager.save(1,'forbidden')));
  checks.push('hub debug com teclado; entrada RAM; salvamento normal bloqueado');
  const decoded=await p.evaluate(async()=>{const a=ImageManager.loadEnemy('Arena_Combat_spellsword_v01'),b=ImageManager.loadCharacter('$Arena_spellsword_walk_v01');await new Promise((ok,no)=>{let left=2;[a,b].forEach(v=>{v.addLoadListener(()=>{if(!--left)ok();});});setTimeout(()=>no(Error('asset timeout')),15000);});return [[a.width,a.height],[b.width,b.height]];});
  assert.deepEqual(decoded,[[1152,800],[192,320]]);
  // Technical Sprite.setFrame calls ONLY. No battler, action, spell or cost fired.
  const rendered=await p.evaluate(profile=>{const s=new Sprite(ImageManager.loadEnemy(profile.file));s.anchor.set(.5,1);s.x=500;s.y=440;SceneManager._scene.addChild(s);window.spellswordAssetFixture=s;const b=new Bitmap(700,40);b.fontSize=18;b.drawText('CHAMADA TÉCNICA DE FRAME · SEM CADASTRO OU COMBATE DO SPELLSWORD',0,0,700,40,'left');window.spellswordAssetLabel=new Sprite(b);SceneManager._scene.addChild(window.spellswordAssetLabel);const seen={};for(const [key,m] of Object.entries(profile.motions)){seen[key]=[];m.frames.forEach((f,i)=>{s.setFrame(...f.rect);seen[key].push(i);});}s.setFrame(...profile.motions.defeat.frames.at(-1).rect);return seen;},profile);
  assert.deepEqual(Object.fromEntries(Object.entries(rendered).map(([k,a])=>[k,a.length])),{idle:1,strike:4,cast:4,hurt:4,defeat:6});
  await p.locator('#GameCanvas').screenshot({path:path.join(OUT,'carregamento-queda-chamada-tecnica.png')});
  await p.evaluate(()=>{const s=window.spellswordAssetFixture;s.parent.removeChild(s);s.destroy();const label=window.spellswordAssetLabel;label.parent.removeChild(label);label.destroy();});
  assert(await p.evaluate(()=>{const e=$arenaHammerfellDungeon39.encounters.entries.find(e=>e.enemyId===19);return e&&$gameMap.event(e.eventId).characterName()==='$Arena_mage_walk_v01';}));
  checks.push('PNG de combate e caminhada decodificados; frames técnicos válidos; Mage preservado; sem executar combate do Spellsword');
  assert(await p.evaluate(()=>ArenaHammerfellDungeon39.store()));
  await p.evaluate(()=>{$gameParty.gainGold(9);});assert(await p.evaluate(()=>ArenaHammerfellDungeon39.load()));await ready();
  assert(await p.evaluate(()=>ArenaHammerfellDungeon39.leave()));await title();assert.equal(await storage(),before);
  checks.push('guardar/carregar somente RAM e descarte ao título; armazenamento do contexto intacto');
  const pub=await browser.newContext(),q=await pub.newPage();await q.route('**/data/ArenaDebugHub.json',route=>route.fulfill({json:{...read('data/ArenaDebugHub.json'),enabled:false}}));
  await q.goto('http://127.0.0.1:'+server.address().port+'/');await q.waitForFunction(()=>SceneManager._scene instanceof Scene_Title&&SceneManager._scene._commandWindow?.isOpenAndActive());
  assert(await q.evaluate(()=>!ArenaDebugHub.enabled()&&!ArenaHammerfellDungeon39.start()&&!ArenaContinuation.labActive()));
  assert.deepEqual(await q.evaluate(()=>SceneManager._scene._commandWindow._list.map(e=>e.symbol)),read('data/ArenaDebugHub.json').normalTitleSymbols);await pub.close();
  checks.push('debug desativado: sem entrada no título e API start recusada');assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
  fs.writeFileSync(path.join(OUT,'resultado.json'),JSON.stringify({status:'visual-assets-and-isolation-pass_functional-blocked',checks,decision,rendered,errors,missing,browser:browser.version(),notExecuted:['Spellsword movement/events: no functional registration yet','Native Spellsword actions/damage/defeat/rewards: functional profile decision pending','Historical saves or personal storage; none accessed'],technicalCalls:'Sprite.setFrame only, not native battle actions',manual:'adiado'},null,2)+'\n');console.log(checks.join('\n'));
 }catch(e){fs.writeFileSync(path.join(OUT,'falha.json'),JSON.stringify({error:String(e),checks,errors,missing},null,2));throw e;}
 finally{await context.close();await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
