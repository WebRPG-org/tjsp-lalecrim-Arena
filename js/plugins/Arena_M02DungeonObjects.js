/*:
 * @plugindesc v0.3.3 Artes e bases explícitas multicélula M02; retomada segura.
 * @author Codex
 * @help IDs/quests/recibos preservados. Bases novas no cadastro, não na extensão visual.
 * Não troca namespace, concede loot ou reabre portas. Fonte: M02_OBJETOS_DUNGEONS.
 */
var ArenaM02DungeonObjects;
(function(){'use strict';
 ArenaM02DungeonObjects={lastRepair:null};
 var visualIndex={};
 function ids(s){return s.baseEventIds||[s.eventId];}
 function cells(s){return s.baseCells||[[0,0]];}
 function visual(sprite){var e=sprite._character;if(!(e instanceof Game_Event))return null;var m=visualIndex[e._mapId],s=m&&m[e.eventId()];return s&&e.characterName()===s.file?s:null;}
 DataManager._databaseFiles.push({name:'$arenaM02DungeonObjects',src:'ArenaM02DungeonObjects.json'});
 var boot=DataManager.isDatabaseLoaded;
 DataManager.isDatabaseLoaded=function(){
  if(!boot.apply(this,arguments))return false;
  var c=$arenaM02DungeonObjects;
  if(!c||c.schemaVersion!==1||!Array.isArray(c.maps))throw Error('Objetos M02: configuração ausente/inválida.');
  visualIndex={};
  c.maps.forEach(function(m){var used={};visualIndex[m.mapId]={};m.sprites.concat(m.decorations).forEach(function(s){
   var a=ids(s),b=cells(s);
   if(!s.file||s.collision&&['solid','flat','passable'].indexOf(s.collision)<0||a.length!==b.length||a[0]!==s.eventId||b[0][0]!==0||b[0][1]!==0)throw Error('Objetos M02: vínculo visual/base inválido no mapa'+m.mapId);
   a.forEach(function(id,i){if(!Number.isInteger(id)||used[id]||b[i].length!==2||!b[i].every(Number.isInteger))throw Error('Objetos M02: base duplicada/inválida.');used[id]=true;});
   if(s.kind==='table3'&&(s.baseAnchor!=='logical-center'||JSON.stringify(b)!=='[[0,0],[-1,0],[1,0]]'||a.length!==3))throw Error('Objetos M02: base central TABLE3 inválida.');
   if(s.singleFrame){
    var table1=s.kind==='table1'&&s.singleFrame[0]===96&&s.singleFrame[1]===96&&s.renderOffset&&s.renderOffset[0]===24&&s.renderOffset[1]===0;
    var table3=s.kind==='table3'&&s.singleFrame[0]===144&&s.singleFrame[1]===96&&s.renderOffset&&s.renderOffset[0]===0&&s.renderOffset[1]===0;
    var skel01=s.kind==='skel01'&&s.singleFrame[0]===96&&s.singleFrame[1]===96&&s.renderOffset&&s.renderOffset[0]===24&&s.renderOffset[1]===0&&s.collision==='flat'&&a.length===1;
    var skel03=s.kind==='skel03'&&s.singleFrame[0]===96&&s.singleFrame[1]===96&&s.renderOffset&&s.renderOffset[0]===24&&s.renderOffset[1]===0&&s.collision==='flat'&&a.length===1;
    var nbones1=s.kind==='nbones1'&&s.singleFrame[0]===96&&s.singleFrame[1]===96&&s.renderOffset&&s.renderOffset[0]===24&&s.renderOffset[1]===0&&s.collision==='flat'&&a.length===1&&JSON.stringify(s.visualCells)==='[[0,0],[1,0]]';
    if(!table1&&!table3&&!skel01&&!skel03&&!nbones1)throw Error('Objetos M02: quadro/offset fora do contrato aprovado.');visualIndex[m.mapId][s.eventId]=s;
   }
  });});
  return true;
 };
 // Optional single-frame consumers only. Existing character sheets/doors and
 // all ordinary events retain the native frame, position and depth contracts.
 var pw=Sprite_Character.prototype.patternWidth,ph=Sprite_Character.prototype.patternHeight;
 Sprite_Character.prototype.patternWidth=function(){var s=visual(this);return s?s.singleFrame[0]:pw.apply(this,arguments);};
 Sprite_Character.prototype.patternHeight=function(){var s=visual(this);return s?s.singleFrame[1]:ph.apply(this,arguments);};
 var frame=Sprite_Character.prototype.updateCharacterFrame;
 Sprite_Character.prototype.updateCharacterFrame=function(){
  var s=visual(this);if(!s)return frame.apply(this,arguments);
  if(!this.bitmap||!this.bitmap.isReady()){this.setFrame(0,0,0,0);return;}
  if(this.bitmap.width!==s.singleFrame[0]||this.bitmap.height!==s.singleFrame[1])throw Error('Objetos M02: dimensão da imagem de quadro único inválida.');
  if(this._upperBody)this._upperBody.visible=false;if(this._lowerBody)this._lowerBody.visible=false;
  this.setFrame(0,0,s.singleFrame[0],s.singleFrame[1]);
 };
 var position=Sprite_Character.prototype.updatePosition;
 Sprite_Character.prototype.updatePosition=function(){position.apply(this,arguments);var s=visual(this);if(s){this.x+=s.renderOffset[0];this.y+=s.renderOffset[1];}};
 var loaded=Scene_Map.prototype.onMapLoaded;
 Scene_Map.prototype.onMapLoaded=function(){
  if(!$gamePlayer.isTransferring()){
   var spec=$arenaM02DungeonObjects.maps.find(function(m){return m.mapId===$gameMap.mapId();});
   if(spec){
    spec.sprites.forEach(function(s){var e=$gameMap.event(s.eventId);if(e&&e.characterName()!==s.file)e.setImage(s.file,0);});
    spec.decorations.forEach(function(s){ids(s).forEach(function(id,i){var data=$dataMap.events[id],p=cells(s)[i];if(!data||data.note!==s.id+(i?'.base.'+i:'')||data.x!==s.origin[0]+p[0]||data.y!==s.origin[1]+p[1])throw Error('Objetos M02: objeto/base fora do contrato; partida preservada.');if(!$gameMap.event(id))$gameMap._events[id]=new Game_Event(spec.mapId,id);});});
   }
  }
  loaded.apply(this,arguments);
  ArenaM02DungeonObjects.lastRepair=null;
  var current=$arenaM02DungeonObjects.maps.find(function(m){return m.mapId===$gameMap.mapId();});
  if(!current||!current.decorations.some(function(s){return s.collision==='solid'&&cells(s).some(function(p){return s.origin[0]+p[0]===$gamePlayer.x&&s.origin[1]+p[1]===$gamePlayer.y;});}))return;
  // A newly solid base cell may overlap an old saved position. Use only a
  // native legal step into adjacent floor, never teleport across a wall or save.
  var from=[$gamePlayer.x,$gamePlayer.y],safe=null;
  [2,4,6,8].some(function(d){var x=$gameMap.xWithDirection(from[0],d),y=$gameMap.yWithDirection(from[1],d);
   if($gamePlayer.canPass(from[0],from[1],d)&&[2,4,6,8].every(function(side){return $gameMap.isPassable(x,y,side);})) {safe=[x,y];return true;}return false;
  });
  if(!safe)throw Error('Objetos M02: não há piso adjacente seguro para retomar junto a '+from.join(',')+'. A partida não foi gravada.');
  $gamePlayer.locate(safe[0],safe[1]);$gameTemp.clearDestination();
  ArenaM02DungeonObjects.lastRepair={mapId:$gameMap.mapId(),from:from,to:safe};
 };
})();
