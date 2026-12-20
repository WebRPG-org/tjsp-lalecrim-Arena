// Focal delta: four confirmed A3 piles; controlled campaign/save fixtures, no personal saves.
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const cp = require('node:child_process'), crypto = require('node:crypto'), assert = require('node:assert/strict');
const { chromium } = require(process.env.ARENA_PLAYWRIGHT || 'playwright');
const root = path.resolve(__dirname, '..'), base = '212014a622492d407ec52cb11027322b222888cb';
const out = path.join(root, process.env.ARENA_EVIDENCE_DIR || 'doc/evidencias/stonekeep-a3-tesouros');
const read = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const old = f => JSON.parse(cp.execFileSync('git', ['show', base + ':' + f], { cwd: root, maxBuffer: 30e6 }));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const map = read('data/Map015.json'), config = read('data/ArenaStonekeepWhole.json');
const priorMap = old('data/Map015.json'), priorConfig = old('data/ArenaStonekeepWhole.json');
const additions = config.treasures.slice(priorConfig.treasures.length);
assert.deepEqual(map.data, priorMap.data);
assert.deepEqual(map.events.slice(0, priorMap.events.length), priorMap.events);
assert.deepEqual(config.treasures.slice(0, 18), priorConfig.treasures);
assert.equal(config.treasures.length, 22);
assert.deepEqual(additions.map(t => t.eventId), [837, 838, 839, 840]);
assert.equal(map.events.length, priorMap.events.length + 4);
assert.deepEqual(config.provisionsPending, { treasures: [], refuges: ['50,60'] });
for (const key of Object.keys(priorConfig).filter(k => !['treasures', 'provisionsPending'].includes(k))) assert.deepEqual(config[key], priorConfig[key], key);
assert.equal(config.encounters.entries.length, 180); assert.equal(config.doors.length, 70);
const sources = read('doc/evidencias/stonekeep-a3-tesouros/fontes.json').positions;
for (const t of additions) {
    const s = sources.find(s => s.original.join() === t.sourceOriginal.join());
    assert(s); assert.deepEqual([t.x, t.y], s.map015); assert.equal(t.sourceFlat, s.resource);
    assert.equal(t.id, 'MQ02.stonekeep.treasure.' + s.original.join('.'));
    const e = map.events[t.eventId]; assert.equal(e.note, t.id);
    assert.equal(e.pages[0].list[0].parameters[0], 'ArenaStonekeepWhole.collectTreasure(this);');
    assert.deepEqual(e.pages, map.events[813].pages);
}
// Two reconstructions. Assert the delta, not broad historical pinning of unrelated systems.
const tracked = cp.execFileSync('git', ['ls-files', 'data', 'js', 'img', 'audio', 'fonts', 'index.html'], { cwd: root, encoding: 'utf8' }).trim().split('\n');
const hashes = Object.fromEntries(tracked.map(f => [f, sha(fs.readFileSync(path.join(root, f)))]));
for (let i = 0; i < 2; i++) {
    cp.execFileSync(process.execPath, ['tools/build-stonekeep-whole.cjs'], { cwd: root });
    for (const f of tracked) assert.equal(sha(fs.readFileSync(path.join(root, f))), hashes[f], 'Rebuild ' + (i + 1) + ': ' + f);
}

const types = { html: 'text/html', js: 'application/javascript', json: 'application/json', css: 'text/css', png: 'image/png', ttf: 'font/ttf', woff: 'font/woff' };
const server = http.createServer((req, res) => {
    const relative = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(file, (error, bytes) => { res.writeHead(error ? 404 : 200, { 'Cache-Control': 'no-store', 'Content-Type': types[path.extname(file).slice(1)] || 'application/octet-stream' }); res.end(error ? '' : bytes); });
});
(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    let browser;
    const errors = [], missing = [], checks = [], walks = [], collections = [];
    try {
        browser = await chromium.launch({ channel: 'chrome', headless: true });
        const ctx = await browser.newContext({ viewport: { width: 1080, height: 850 } });
        const monitor = p => { p.on('pageerror', e => errors.push(e.message)); p.on('response', r => { if (r.status() >= 400) missing.push(r.url()); }); };
        const title = p => p.waitForFunction(() => SceneManager._scene instanceof Scene_Title && SceneManager._scene._commandWindow.isOpenAndActive());
        const ready = async p => {
            try { await p.waitForFunction(() => SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted() && !SceneManager.isSceneChanging() && !$gamePlayer.isTransferring() && $gamePlayer.canMove() && !SceneManager._scene.isBusy() && !$gameMap.isEventRunning()); }
            catch (e) { console.error(await p.evaluate(() => ({ scene: SceneManager._scene.constructor.name, map: $gameMap.mapId(), player: [$gamePlayer.x, $gamePlayer.y], message: $gameMessage.allText(), narrative: ArenaNarrative.state(), continuation: ArenaContinuation.status(), transferring: $gamePlayer.isTransferring(), errors: SceneManager._stopped }))); throw e; }
        };
        const hold = p => p.evaluate(() => $arenaStonekeepWhole.encounters.entries.forEach(e => { const v = $gameMap.event(e.eventId); if (v) v._locked = true; }));
        async function settle(p) {
            for (let i = 0; i < 140; i++) {
                const s = await p.evaluate(() => { const w = SceneManager._scene._messageWindow; if (w?._textState) w._showFast = true; return { busy: $gameMessage.isBusy() || $gameMap.isEventRunning(), pause: w?.pause && !w._waitCount }; });
                if (!s.busy) return;
                if (s.pause) await p.keyboard.press('Enter', { delay: 100 }); else await p.waitForTimeout(45);
            }
            throw Error('Treasure interaction did not finish');
        }
        const core = p => p.evaluate(() => ({ loot: ArenaLoot.snapshot(), important: ArenaPersistence.snapshot(), quests: ArenaQuests.snapshot(), gold: $gameParty.gold(), items: $gameParty._items, weapons: $gameParty._weapons, armors: $gameParty._armors, switches: $gameSelfSwitches._data }));
        async function save(p, slot) { assert.equal(await p.evaluate(slot => { $gameSystem.onBeforeSave(); return DataManager.saveGame(slot); }, slot), true); }
        async function load(p, slot) {
            await p.reload(); await title(p);
            assert.equal(await p.evaluate(slot => { const ok = DataManager.loadGame(slot); if (ok) { $gameSystem.onAfterLoad(); SceneManager.goto(Scene_Map); } return ok; }, slot), true);
            await ready(p); await hold(p);
        }

        // Native save freshly generated by the COMPLETE previous build, never an archived personal file.
        const previous = await ctx.newPage(); monitor(previous);
        await previous.route(u => u.origin === new URL(url).origin, route => {
            const file = decodeURIComponent(new URL(route.request().url()).pathname.slice(1)) || 'index.html';
            try { const body = cp.execFileSync('git', ['show', base + ':' + file], { cwd: root, maxBuffer: 30e6, stdio: ['ignore', 'pipe', 'ignore'] }); return route.fulfill({ contentType: types[path.extname(file).slice(1)] || 'application/octet-stream', body }); }
            catch { return route.fulfill({ status: 404, body: '' }); }
        });
        await previous.goto(url); await title(previous);
        await previous.evaluate(() => {
            DataManager.setupNewGame(); ArenaCharacterCreation.confirmCurrent({ name: 'Fixture A3', raceId: 'breton', genderId: 'female' });
            MVStateStore.replace('arenaNarrative', { mode: 'campaign', phase: 'ended', section: 0, word: 0, history: [] });
            ArenaPersistence.setQuest('MQ01', 20, { rubyKey: true }, false);
            ArenaPersistence.claimSource('MQ01.ruby-key');
            ArenaPersistence.consumeImportant('MQ01.ruby-key', 'MQ01.cell-door', 'consume');
            ArenaPersistence.setQuest('MQ01', 40, { rubyKey: true, cellDoor: true, shiftGate: true }, true);
            MVStateStore.once('arenaContinuation', 'campaign/MQ02.begin', s => Object.assign(s, MVChapterContinuation.begin(s, 'campaign/MQ02.begin', 'rihad.arrival')));
            MVStateStore.once('arenaContinuation', 'campaign/MQ02.arrive', s => Object.assign(s, MVChapterContinuation.arrive(s)));
            ArenaPersistence.setQuest('MQ02', 40, { stonekeepKnown: true }, false);
            const t = $arenaStonekeepWhole.treasures[0]; $gamePlayer.reserveTransfer(15, t.x, t.y, 2, 0); SceneManager.goto(Scene_Map);
        }); await ready(previous); await hold(previous);
        await previous.waitForTimeout(250); await previous.keyboard.press('Enter', { delay: 100 }); await settle(previous);
        assert.equal(await previous.evaluate(() => !!ArenaLoot.snapshot().receipts['container/MQ02.stonekeep.treasure.57.5']), true);
        await previous.evaluate(() => {
            const e = $arenaStonekeepWhole.encounters.entries[0]; ArenaPersistence.setEnemy(e.id, 'stonekeep', false, true, 0);
            $arenaStonekeepWhole.doors[0].eventIds.forEach(id => $gameSelfSwitches.setValue([15, id, 'A'], true));
            const t = $arenaStonekeepWhole.context.entry; $gamePlayer.locate(t.x, t.y); $gamePlayer.center(t.x, t.y);
        });
        assert.equal(await previous.evaluate(() => $arenaStonekeepWhole.treasures.length), 18);
        await save(previous, 16);
        const legacyCore = await core(previous);
        const legacySave = await previous.evaluate(() => localStorage.getItem(StorageManager.webStorageKey(16)));
        await previous.close();

        const page = await ctx.newPage(); monitor(page); await page.goto(url); await title(page);
        assert.equal(await page.evaluate(() => { const ok = DataManager.loadGame(16); $gameSystem.onAfterLoad(); SceneManager.goto(Scene_Map); return ok; }), true);
        await ready(page); await hold(page); assert.deepEqual(await core(page), legacyCore);
        assert.equal(await page.evaluate(() => !ArenaContinuation.labActive() && ArenaNarrative.isCampaign()), true);
        assert.equal(await page.evaluate(() => $gameMap.event(813)._erased), true);
        assert.deepEqual(await page.evaluate(ids => ids.map(id => ({ id, exists: !!$gameMap.event(id), erased: $gameMap.event(id)?._erased })), additions.map(t => t.eventId)), additions.map(t => ({ id: t.eventId, exists: true, erased: false })));
        checks.push('Previous complete build save: old source remains erased; new events hydrated; native state/receipts preserved without save-format or namespace change.');
        const graph = { reused: 'stonekeep-acessos-finais-v01/depois.json:180 contacts/70 doors; unchanged geometry and prior events verified structurally', positions: [], opened: [] };
        console.log('PASS prior-build native save and hydration');
        async function walk(goal) {
            const result = await page.evaluate(goal => {
                const doors = $arenaStonekeepWhole.doors, doorAt = new Map();
                for (const door of doors) for (const id of door.eventIds) { const e = $gameMap.event(id); doorAt.set(e.x+','+e.y,door); }
                const blocked = new Set($gameMap.events().filter(e=>!e._erased&&e.isNormalPriority()&&!e.isThrough()&&!doorAt.has(e.x+','+e.y)).map(e=>e.x+','+e.y));
                const forbidden = new Set($arenaStonekeepWhole.easternWings.uncertainWater);
                const start = [$gamePlayer.x,$gamePlayer.y], queue = [start], parents = new Map([[start.join(),null]]); let end;
                for(let i=0;i<queue.length;i++) {
                    const [x,y]=queue[i];if(x===goal[0]&&y===goal[1]) {end=[x,y];break;}
                    for(const d of [2,4,6,8]) {
                        const nx=$gameMap.roundXWithDirection(x,d),ny=$gameMap.roundYWithDirection(y,d),k=nx+','+ny;
                        if(parents.has(k)||blocked.has(k)||!$gameMap.isValid(nx,ny))continue;
                        if($gameMap.regionId(nx,ny)===5&&forbidden.has((89-Math.floor((nx-2)/3))+','+Math.floor((ny-2)/3)))continue;
                        const door=doorAt.get(k);
                        if(door&&!doorAt.has(x+','+y)) {
                            const [cx,cy]=door.center;
                            if(door.axis==='east-west' ? Math.abs(x-cx)!==2||Math.abs(y-cy)>1 : Math.abs(y-cy)!==2||Math.abs(x-cx)>1)continue;
                        }
                        if($gamePlayer.isMapPassable(x,y,d)){parents.set(k,{from:[x,y],d});queue.push([nx,ny]);}
                    }
                }
                if(!end)throw Error('No focal native route to '+goal);
                const moves=[];for(let at=end;parents.get(at.join());){const p=parents.get(at.join());moves.unshift(p.d);at=p.from;}
                const opened=[];let swimming=0;
                for(const d of moves) {
                    const nx=$gameMap.roundXWithDirection($gamePlayer.x,d),ny=$gameMap.roundYWithDirection($gamePlayer.y,d),door=doorAt.get(nx+','+ny);
                    if(door&&!door.eventIds.every(id=>$gameMap.event(id).isThrough())) {
                        if(door.lockValue!==null&&!ArenaStonekeepAccess.isUnlocked(door.id)) {
                            if(!ArenaStonekeepAccess.force(door.id))throw Error('Cannot force reachable door '+door.id);
                            for(let i=0;i<200&&ArenaStonekeepAccess.working();i++)$gameMap.update(false);
                        } else if(!ArenaDungeon.openDoor(door.id))throw Error('Cannot open reachable door '+door.id);
                        for(let i=0;i<100&&$gameMap._arenaDoorTransitions?.[door.id];i++)$gameMap.update(false);
                        $gameMap.refresh(); // Apply final self-switch before inspecting the native footprint.
                        if(!door.eventIds.every(id=>$gameMap.event(id).isThrough()))throw Error('Door remains closed '+door.id);
                        opened.push(door.id);
                    }
                    $gamePlayer.moveStraight(d);if(!$gamePlayer.isMovementSucceeded())throw Error('Native walk blocked '+[$gamePlayer.x,$gamePlayer.y,d]);
                    for(let frames=0;$gamePlayer.isMoving();frames++){if(frames>64)throw Error('Movement did not finish');$gamePlayer.updateMove();}
                    if(ArenaDungeon.isSwimming())swimming++;
                }
                $gamePlayer.center(...end);return{start,end,steps:moves.length,swimming,through:$gamePlayer.isThrough(),opened};
            },goal);
            assert.equal(result.through,false);walks.push(result);graph.opened.push(...result.opened);return result;
        }
        for (let i = 0; i < additions.length; i++) {
            const t = additions[i]; console.log("RUN pile",t.id); await walk([t.x, t.y]); graph.positions.push({ position:[t.x,t.y],reachable:true });
            const before = await core(page); await save(page, 17); await load(page, 17); assert.deepEqual(await core(page), before);
            // Reload restores the production implementation; reapply test RNG locally for this one claim.
            await page.evaluate(({ id, endpoint }) => { const claim = ArenaLoot.claimContainer; ArenaLoot.claimContainer = function (key, table, fallback, rng) { if (key === id) { let n = 0; rng = () => ++n <= 4 ? 0.999999 : endpoint; } return claim.call(this, key, table, fallback, rng); }; }, { id: t.id, endpoint: i % 2 ? 0.999999 : 0 });
            await page.waitForTimeout(200);
            if (i === 1) {
                const xy = await page.evaluate(() => [($gamePlayer.screenX()) * Graphics._realScale + Graphics._canvas.getBoundingClientRect().left, ($gamePlayer.screenY() - 24) * Graphics._realScale + Graphics._canvas.getBoundingClientRect().top]);
                assert.deepEqual(await page.evaluate(xy => [$gameMap.canvasToMapX(Graphics.pageToCanvasX(xy[0])), $gameMap.canvasToMapY(Graphics.pageToCanvasY(xy[1]))], xy), [t.x, t.y]);
                // A zero-duration down/up can both land between MV frames.
                await page.mouse.click(...xy, { delay: 120 });
            } else await page.keyboard.press('Enter', { delay: 100 });
            await page.waitForFunction(id=>!!ArenaLoot.snapshot().receipts['container/'+id],t.id,{timeout:5000}).catch(async e=>{console.error(await page.evaluate(t=>({id:t.id,scene:SceneManager._scene.constructor.name,active:SceneManager._scene.isActive(),busy:SceneManager._scene.isBusy(),position:[$gamePlayer.x,$gamePlayer.y],message:$gameMessage.allText(),starting:$gameMap.event(t.eventId).isStarting(),page:$gameMap.event(t.eventId)._pageIndex,priority:$gameMap.event(t.eventId)._priorityType,trigger:$gameMap.event(t.eventId)._trigger,erased:$gameMap.event(t.eventId)._erased}),t));throw e;});
            await settle(page);
            const after = await core(page), receipt = after.loot.receipts['container/' + t.id];
            assert(receipt,t.id); assert.equal(receipt.exp, 0); assert.equal(receipt.received.length, 1); assert.equal(receipt.received[0].kind, 'gold');
            const quantity = i % 2 ? 8 : 2; assert.equal(receipt.received[0].quantity, quantity); assert.equal(after.gold - before.gold, quantity);
            assert.deepEqual(after.quests, before.quests); assert.deepEqual(after.important, before.important);
            assert.equal(await page.evaluate(id => $gameMap.event(id)._erased && !$gameMap.event(id).characterName(), t.eventId), true);
            assert.equal(await page.evaluate(t => { const interpreter = new Game_Interpreter(); interpreter.setup([], t.eventId); return ArenaStonekeepWhole.collectTreasure(interpreter); }, t), false);
            await page.evaluate(id => ArenaLoot.claimContainer(id, $arenaLoot.enemies[String($arenaQuests.treasureTableEnemyId)], $arenaQuests.treasureFallbackGold), t.id);
            assert.deepEqual(await core(page), after);
            await save(page, 18); await load(page, 18); assert.deepEqual(await core(page), after);
            assert.equal(await page.evaluate(id => $gameMap.event(id)._erased, t.eventId), true);
            collections.push({ id: t.id, eventId: t.eventId, received: receipt.received, method: i === 1 ? 'native click' : 'native keyboard', saveBeforeAfter: true, repeatedCommandsUnchanged: true });
        }
        console.log('PASS four collections and saves; checking return and respawn');
        await walk([config.context.entry.x, config.context.entry.y]);
        const collected = await core(page);
        const respawn = await page.evaluate(() => {
            const id = $arenaStonekeepWhole.encounters.entries[0].id, before = ArenaPersistence.snapshot().enemies[id];
            ArenaEncounters.completeArea('stonekeep'); ArenaEncounters.onExit('stonekeep');
            return { id, before, after: ArenaPersistence.snapshot().enemies[id] };
        });
        assert.equal(respawn.before.defeated, true); assert.equal(respawn.after.defeated, false); assert(respawn.after.generation > respawn.before.generation);
        assert.deepEqual((await core(page)).loot, collected.loot);
        await page.evaluate(() => $gamePlayer.reserveTransfer(9, 10, 11, 8, 0)); await ready(page);
        await page.evaluate(entry => $gamePlayer.reserveTransfer(15, entry.x, entry.y, entry.direction, 0), config.context.entry); await ready(page); await hold(page);
        for (const t of additions.concat(priorConfig.treasures[0])) assert.equal(await page.evaluate(id => $gameMap.event(id)._erased, t.eventId), true);
        assert.deepEqual((await core(page)).loot, collected.loot); assert.deepEqual((await core(page)).quests, collected.quests);
        await save(page, 19); const end = await core(page); await load(page, 19); assert.deepEqual(await core(page), end);
        checks.push('Each source walked to and activated; guaranteed fallback endpoints 2/8, command/receipt repetition, before/after native save-load, return walk, reentry and enemy respawn do not restore treasures.');
        assert.deepEqual(errors, []); assert.deepEqual(missing, []);
        fs.mkdirSync(out, { recursive: true });
        fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify({ base, browser: browser.version(), url, before: 18, after: 22, additions, checks, graph, walks, collections, respawn, historicalBuildSave: { sourceCommit: base, generatedDuringRun: true, archivedFile: false, compressedSaveSha256: sha(legacySave), directSameNamespace: true }, reconstruction: { runs: 2, stableFiles: tracked.length }, errors, missing, limits: 'Controlled campaign fixture and freshly generated previous-build save; no archived/personal saves. Patrols paused; focal paths open only necessary doors from reachable sides with native APIs; walks accelerated using native movement. Full graph evidence reused, not a new whole-dungeon audit. Loot RNG endpoints forced only in the test, not a balance/variety assessment. Respawn uses explicit area-complete fixture. No full campaign or owner manual approval.' }, null, 2) + '\n');
        console.log('PASS A3: four piles, native interaction, unique receipts, prior save and two stable rebuilds');
        await ctx.close();
    } finally { if (browser) await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
