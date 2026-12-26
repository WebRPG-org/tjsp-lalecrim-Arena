// One optional KEY.IMG source, separate from22treasures; original identity/use research is versioned.
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..'),read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const original=[40,30],world=([x,y])=>[3+3*(89-x),3+3*y],eligible=[[10,33],[21,42],[29,42],[39,44],[12,46]];
module.exports=function(map,c){
 if(c.mapId!==15||c.treasures.length!==22)throw Error('Optional key requires whole Stonekeep and existing treasures');
 const doorIds=eligible.map(o=>{const matches=c.doors.filter(d=>d.sourceOriginal.join()===o.join());if(matches.length!==1||matches[0].lockValue!==2||matches[0].lockPolicy!=='forceableOrdinary')throw Error('Iron key lock binding '+o);return matches[0].id;});
 const [x,y]=world(original),eventId=map.events.length;if(map.data[(5*map.height+y)*map.width+x]!==4||map.events.some(e=>e&&e.x===x&&e.y===y))throw Error('Iron key source occupied or not dry');
 const event=read('data/Map008.json').events[127];Object.assign(event,{id:eventId,name:'Chave de ferro — opcional',note:'StonekeepOptionalKey:stonekeep.iron-key',x,y});
 event.pages[0].image={characterName:'!$Arena_QuestObjects_V01',characterIndex:0,direction:4,pattern:1,tileId:0};event.pages[0].directionFix=true;
 event.pages[0].list=[{code:355,indent:0,parameters:['ArenaStonekeepAccess.collectKey(this);']},{code:0,indent:0,parameters:[]}];map.events.push(event);
 c.optionalKey={sourceId:'stonekeep.iron-key',itemId:12,eventId,original,position:[x,y],sourceResource:'KEY.IMG / ITEM1 / TEXT8 +2',collectReceipt:'stonekeep/key/collect',unlockReceiptPrefix:'stonekeep/key/unlock/',doorIds,visual:'Existing generic gold key; provisional iron material, no new asset'};
 const items=read('data/Items.json');if(items[12]&&!items[12].note.includes('stonekeep.iron-key'))throw Error('Item12 occupied');items[12]={...items[1],id:12,name:'Chave de ferro',description:'Abre uma fechadura correspondente de Stonekeep. Uma chave por porta; também é possível forçá-la.',note:'<ArenaUnique>\nstonekeep.iron-key; optional, collect once, consume at matching lock only.',itypeId:2,consumable:false,occasion:3,price:0};
 fs.writeFileSync(path.join(root,'data/Items.json'),'[\n'+items.map(v=>JSON.stringify(v)).join(',\n')+'\n]\n');
 const inventory=read('data/ArenaInventory.json');inventory.itemIcons=inventory.itemIcons||{};inventory.itemIcons['12']={picture:'Arena_M03_QuestIcons_V01',rect:[64,0,64,64],hue:0,interpretation:'Existing generic M02 key copied to shared icon sheet; gold color provisional for iron identity'};fs.writeFileSync(path.join(root,'data/ArenaInventory.json'),JSON.stringify(inventory,null,2)+'\n');
};
