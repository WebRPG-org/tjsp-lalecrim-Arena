/*:
 * @plugindesc v0.3.0 Acessos de Stonekeep: fechaduras e passagens inferiores explícitas.
 * @author Codex
 * @help Após Arena_StonekeepWhole. Somente Map015/sessão integral, chave opcional explícita e Forçar preservado.
 * A=self-switch aberto; B=destravado. Trabalho no Game_Map serializado; sem custos/EXP.
 * Cobertura suspensa local por configuração explícita, sem alterar flags globais de tiles.
 */
var ArenaStonekeepAccess;
(function(){'use strict';var keyBusy=false;
 if(/^https?:$/.test(location.protocol))DataManager._databaseFiles.forEach(function(f){if(f.name==='$dataItems')f.src='Items.json?arena-data=stonekeep-iron-key-v1';});
 function here(){return !!(window.ArenaStonekeepWhole&&ArenaStonekeepWhole.here());}
 function config(){return window.$arenaStonekeepWhole&&$arenaStonekeepWhole.access;}
 function door(id){return here()&&config()&&config().lockedDoorIds.indexOf(id)>=0?ArenaDungeon.door(id):null;}
 function unlocked(d){return !!(d&&$gameSelfSwitches.value([15,d.eventIds[0],'B']));}
 function working(){return here()&&!!$gameMap._arenaStonekeepLockWork;}
 function side(d){var dx=Math.abs($gamePlayer.x-d.center[0]),dy=Math.abs($gamePlayer.y-d.center[1]);return d.axis==='east-west'?dx===2&&dy<=1:dy===2&&dx<=1;}
 function neutral(){Input.clear();TouchInput.clear();$gameTemp.clearDestination();$gameTemp._arenaNarrativeFence={until:Date.now()+180};}
 function key(){return $arenaStonekeepWhole.optionalKey;}
 function collected(){var k=key(),r=ArenaPersistence.snapshot().sources[k.sourceId];return MVStateStore.hasOperation('arena',k.collectReceipt)||!!(r&&r.grants>0);}
 function eligible(id){return key().doorIds.indexOf(id)>=0;}
 function useReceipt(id){return key().unlockReceiptPrefix+id;}
 function syncKey(){if(!here()||!key())return;var k=key();if(collected())$gameSelfSwitches.setValue([15,k.eventId,'A'],true);
  k.doorIds.forEach(function(id){if(MVStateStore.hasOperation('arena',useReceipt(id))){var d=door(id);d.eventIds.forEach(function(n){$gameSelfSwitches.setValue([15,n,'B'],true);});}});
 }
 // Same synchronous rollback boundary used by existing campaign items. StateStore
 // callbacks contain only JSON mutations; native inventory/door effects stay outside.
 function keyTransaction(fn,d){if(keyBusy)return false;var state=JsonEx.makeDeepCopy($gameSystem._persistentState),items=Object.assign({},$gameParty._items),sw=Object.assign({},$gameSelfSwitches._data),transitions=$gameMap._arenaDoorTransitions?JsonEx.makeDeepCopy($gameMap._arenaDoorTransitions):null;
  var visual=d&&$gameMap.event(d.visualEventId),direction=visual&&visual._direction,doorDirection=visual&&visual._arenaDoorDirection;keyBusy=true;
  try{if(fn()!==true)throw Error('Key operation aborted');return true;}catch(error){$gameSystem._persistentState=state;$gameParty._items=items;$gameSelfSwitches._data=sw;if(transitions)$gameMap._arenaDoorTransitions=transitions;else delete $gameMap._arenaDoorTransitions;if(visual){visual._direction=direction;visual._arenaDoorDirection=doorDirection;}$gameMap.requestRefresh();return false;}finally{keyBusy=false;}
 }

 ArenaStonekeepAccess={
  working:working,
  keyStatus:function(){return {collected:collected(),quantity:$gameParty.numItems($dataItems[key().itemId])};},
  collectKey:function(i){var k=key(),e=here()&&$gameMap.event(k.eventId);if(!e||e._erased||keyBusy||collected()||$gameParty.inBattle()||$gamePlayer.isTransferring()||$gameMessage.isBusy()||!(i instanceof Game_Interpreter)||i._mapId!==15||i.eventId()!==k.eventId||$gameMap.distance(e.x,e.y,$gamePlayer.x,$gamePlayer.y)>1)return false;
   var item=$dataItems[k.itemId],count=$gameParty.numItems(item),ok=keyTransaction(function(){$gameParty.gainItem(item,1);if($gameParty.numItems(item)!==count+1)return false;
    if(MVStateStore.once('arena',k.collectReceipt,function(d){d.sources[k.sourceId]={grants:1,retired:true};})!=='applied')return false;
    $gameSelfSwitches.setValue([15,k.eventId,'A'],true);return true;});
   if(ok){neutral();$gameMessage.add('Você recolheu uma chave de ferro. Ela abre uma fechadura correspondente de Stonekeep.');}return ok;
  },
  useKey:function(id){if(!here()||keyBusy||!eligible(id))return false;syncKey();var d=door(id),k=key(),item=$dataItems[k.itemId];
   if(!d||keyBusy||unlocked(d)||working()||$gameParty.inBattle()||$gamePlayer.isTransferring()||SceneManager.isSceneChanging()||!side(d)||($gameMap._arenaDoorTransitions||{})[id])return false;
   var count=$gameParty.numItems(item);if(count<1)return false;
   var ok=keyTransaction(function(){$gameParty.loseItem(item,1);if($gameParty.numItems(item)!==count-1)return false;
    d.eventIds.forEach(function(n){$gameSelfSwitches.setValue([15,n,'B'],true);});if(!ArenaDungeon.openDoor(id))return false;
    return MVStateStore.once('arena',useReceipt(id),function(){})==='applied';},d);if(ok)neutral();return ok;
  },
  isUnlocked:function(id){return unlocked(door(id));},
  force:function(id){var d=door(id),cfg=config();if(!d||keyBusy||unlocked(d)||working()||$gameParty.inBattle()||$gamePlayer.isTransferring()||!side(d))return false;
   var frames=cfg.force.framesPerLockLevel*d.lockValue;$gameMap._arenaStonekeepLockWork={id:id,remaining:frames,total:frames};neutral();return true;},
  interactDoor:function(id){var d=door(id);if(!d||working()||$gameParty.inBattle()||$gamePlayer.isTransferring())return false;
   if(unlocked(d))return ArenaDungeon.toggleDoor(id);if(!side(d)||$gameMessage.isBusy())return false;
   neutral();$gameMessage.add('A porta está trancada.');var withKey=eligible(id)&&$gameParty.numItems($dataItems[key().itemId])>0;
   $gameMessage.setChoices(withKey?['Usar chave de ferro','Forçar a porta','Cancelar']:['Forçar a porta','Voltar'],withKey?2:1,withKey?2:1);
   $gameMessage.setChoiceCallback(function(n){if(withKey&&n===0){if(!ArenaStonekeepAccess.useKey(id)){neutral();$gameMessage.add('Não foi possível destrancar. Nenhuma chave foi consumida.');}}else if(n===(withKey?1:0))ArenaStonekeepAccess.force(id);else neutral();});return true;}
 };
 var setDoor=ArenaDungeon.setDoor;
 ArenaDungeon.setDoor=function(id,open){var d=door(id);if(d&&!unlocked(d))return false;return setDoor.apply(this,arguments);};
 var loaded=DataManager.isDatabaseLoaded,checked=false;
 DataManager.isDatabaseLoaded=function(){if(!loaded.apply(this,arguments))return false;if(!checked){var c=config();
  if(!c||!c.force||!Number.isInteger(c.force.framesPerLockLevel)||c.force.framesPerLockLevel<=0||!Array.isArray(c.lockedDoorIds)||c.lockedDoorIds.some(function(id){var d=$arenaStonekeepWhole.doors.filter(function(v){return v.id===id;})[0];return !d||d.lockPolicy!=='forceableOrdinary'||c.force.ordinaryLevels.indexOf(d.lockValue)<0;}))throw Error('Stonekeep: configuração explícita de fechaduras comuns inválida. Reconstrua os acessos A2/B2.');
  var k=key();if(!k||k.position.join()!=='150,93'||k.doorIds.length!==5||k.doorIds.some(function(id){var d=$arenaStonekeepWhole.doors.filter(function(v){return v.id===id;})[0];return !d||d.lockValue!==2;})||!$dataItems[k.itemId]||$dataItems[k.itemId].itypeId!==2)throw Error('Stonekeep: contrato da chave opcional inválido. Reconstrua o mapa.');
  checked=true;}return true;};
 var setup=Game_Map.prototype.setup;Game_Map.prototype.setup=function(mapId){if(mapId!==15)delete this._arenaStonekeepLockWork;setup.apply(this,arguments);syncKey();};
 var mapLoaded=Scene_Map.prototype.onMapLoaded;Scene_Map.prototype.onMapLoaded=function(){mapLoaded.apply(this,arguments);syncKey();};
 var update=Game_Map.prototype.update;
 Game_Map.prototype.update=function(active){update.apply(this,arguments);if(!working())return;var w=this._arenaStonekeepLockWork,d=door(w.id);
  if(!d||!side(d)||$gameParty.inBattle()||$gamePlayer.isTransferring()||!Number.isFinite(w.remaining)){delete this._arenaStonekeepLockWork;neutral();return;}
  if(--w.remaining<=0){d.eventIds.forEach(function(id){$gameSelfSwitches.setValue([15,id,'B'],true);});delete this._arenaStonekeepLockWork;neutral();ArenaDungeon.openDoor(d.id);}
 };
 var canMove=Game_Player.prototype.canMove;Game_Player.prototype.canMove=function(){return !working()&&canMove.apply(this,arguments);};
 var menu=Scene_Map.prototype.isMenuCalled;Scene_Map.prototype.isMenuCalled=function(){return !working()&&menu.apply(this,arguments);};
 var create=Scene_Map.prototype.createAllWindows;
 Scene_Map.prototype.createAllWindows=function(){create.apply(this,arguments);this._stonekeepLockWindow=new Window_Base(16,Graphics.boxHeight-96,276,88);this._stonekeepLockWindow.hide();this.addWindow(this._stonekeepLockWindow);};
 var sceneUpdate=Scene_Map.prototype.update;
 Scene_Map.prototype.update=function(){sceneUpdate.apply(this,arguments);var win=this._stonekeepLockWindow;if(!win)return;win.visible=working();if(!win.visible)return;
  var w=$gameMap._arenaStonekeepLockWork;win.contents.clear();win.contents.fontSize=18;win.drawText('Forçando a porta…',0,-4,win.contentsWidth());win.drawGauge(0,10,win.contentsWidth(),1-w.remaining/w.total,win.textColor(6),win.textColor(14));};
 // Composite approved cap tiles into a local sprite; unlike pixi-tilemap layers,
 // Sprite alpha is honored by both native WebGL and Canvas renderers.
 var createTiles=Spriteset_Map.prototype.createTilemap;
 Spriteset_Map.prototype.createTilemap=function(){createTiles.apply(this,arguments);if(!here())return;
  var passages=[config().dryPassage].concat(config().submergedPassages||[]).filter(Boolean);
  this._stonekeepAccessRoofs=passages.map(function(p){
  var b=p.worldBounds,w=b[2]-b[0]+1,h=b[3]-b[1]+1,bitmap=new Bitmap(w*48,h*48),roof=new Sprite(bitmap),sheets=this._tilemap.bitmaps;
  var build=function(){if(!p.overheadTiles.every(function(t){return sheets[5+Math.floor(t.tileId/256)].isReady();}))return;bitmap.clear();
   p.overheadTiles.forEach(function(t){var id=t.tileId,source=sheets[5+Math.floor(id/256)],sx=((Math.floor(id/128)%2)*8+id%8)*48,sy=Math.floor(id%256/8)*48;
    bitmap.blt(source,sx,sy,48,48,(t.x-b[0])*48,(t.y-b[1])*48);});};
  if(p===config().dryPassage)this._stonekeepDryRoof=roof; // Existing diagnostic contract.
  this._baseSprite.addChild(roof);var seen={};p.overheadTiles.forEach(function(t){var i=5+Math.floor(t.tileId/256);if(!seen[i]){seen[i]=true;sheets[i].addLoadListener(build);}});
  return {sprite:roof,passage:p};
  },this);
 };
 var tileUpdate=Spriteset_Map.prototype.updateTilemap;
 Spriteset_Map.prototype.updateTilemap=function(){tileUpdate.apply(this,arguments);(this._stonekeepAccessRoofs||[]).forEach(function(entry){var roof=entry.sprite,p=entry.passage,b=p.worldBounds;
  roof.x=b[0]*$gameMap.tileWidth()-this._tilemap.origin.x;roof.y=b[1]*$gameMap.tileHeight()-this._tilemap.origin.y;
  var inside=p.pathTiles?p.pathTiles.some(function(tile){return tile[0]===$gamePlayer.x&&tile[1]===$gamePlayer.y;}):$gamePlayer.x>=b[0]&&$gamePlayer.x<=b[2]&&$gamePlayer.y>=b[1]&&$gamePlayer.y<=b[3];
  roof.alpha=(inside?p.roofOpacityInside:p.roofOpacityOutside===undefined?255:p.roofOpacityOutside)/255;
  },this);
 };
})();
