#!/usr/bin/env node
'use strict';
// Trusted local checker. Evaluated references are Git JSON blobs, never executable code.
const fs=require('node:fs'),path=require('node:path'),{isDeepStrictEqual:same}=require('node:util');
const {GitReader,projectStonekeep,sha}=require('./verify-delivery.cjs');
const INVENTORY='doc/evidencias/m02-stonekeep-cobertura/inventario.json';
const PLAN='doc/mapas/M02_OBJETOS_DUNGEONS.json';
const coordinate=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=0&&n<90);
const key=v=>JSON.stringify(v);
function compareFamily({inventory,plan,runtime,map,layers,registry,resource,kind,expectedCount,state}){
 const errors=[],problem=(type,detail)=>errors.push({type,detail});
 const rows=inventory.decor.filter(v=>v.resource===resource),flat=registry.indexOf(resource);
 if(flat<0)problem('source','Resource absent from cached INF registry');
 if(rows.length!==expectedCount)problem('source-count',{expected:expectedCount,actual:rows.length});
 const seen=new Set(),positions=[];
 for(const v of rows){
  if(!coordinate(v.original)){problem('source-coordinate',v.original);continue;}
  const k=key(v.original);if(seen.has(k))problem('duplicate-inventory',v.original);seen.add(k);
  if(v.flat!==flat||layers.MAP1[v.original[1]][v.original[0]]!==(0x8000|flat))problem('source-flat',v.original);
  positions.push({mif:v.original,map015:projectStonekeep(v.original)});
 }
 const sourceSet=new Set();for(let y=0;y<90;y++)for(let x=0;x<90;x++)if(layers.MAP1[y][x]===(0x8000|flat))sourceSet.add(key([x,y]));
 for(const k of sourceSet)if(!seen.has(k))problem('missing-inventory',JSON.parse(k));
 for(const k of seen)if(!sourceSet.has(k))problem('unexpected-inventory',JSON.parse(k));
 const selected=(plan.stonekeep.decorations||[]).filter(v=>v.sourceResource===resource||v.kind===kind);
 const live=runtime.maps.find(v=>v.mapId===15);
 if(!live||!same(selected,live.decorations.filter(v=>v.sourceResource===resource||v.kind===kind)))problem('runtime-binding','Family plan/runtime mismatch');
 const origins=new Set(),ids=new Set(),eventIds=new Set();
 for(const v of selected){
  const k=key(v.original);if(origins.has(k))problem('duplicate-registration',v.original);origins.add(k);
  if(ids.has(v.id)||eventIds.has(v.eventId))problem('duplicate-id',{id:v.id,eventId:v.eventId});ids.add(v.id);eventIds.add(v.eventId);
  if(!seen.has(k))problem('unexpected-registration',v.original);
  if(v.sourceResource&&v.sourceResource!==resource)problem('resource-binding',v.id);
  if(!coordinate(v.original)||!same(v.origin,projectStonekeep(v.original)))problem('projection',v.id);
  const e=map.events[v.eventId];if(!e||e.id!==v.eventId||e.note!==v.id||!same([e.x,e.y],v.origin))problem('event-binding',v.id);
 }
 const absent=positions.filter(v=>!origins.has(key(v.mif))).map(v=>v.mif);
 if(state==='integrated'&&absent.length)problem('missing-implementation',absent);
 return {resource,kind,state,status:errors.length?'failed':selected.length?'static_pass':'confirmed_pending',
  inventory:{expected:expectedCount,recorded:rows.length,sourceCells:sourceSet.size,flat},
  implementation:{registered:selected.length,absent:absent.length,absenceExpected:state!=='integrated',missing:absent},
  positions,errors,limits:['Static inventory/cache/registration comparison; no original gameplay or fit/collision certification',
   'Historical currentMV/proposedLocalMV fields ignored; current whole-map projection used',
   'Proposal state is declared by caller, not visual approval or automatic discovery of candidate art']};
}
function validateLayers(v){for(const tag of ['MAP1','FLOR'])if(!Array.isArray(v[tag])||v[tag].length!==90||v[tag].some(row=>!Array.isArray(row)||row.length!==90||row.some(n=>!Number.isInteger(n)||n<0||n>65535)))throw Error('Invalid 90x90 layer cache '+tag);}
function main(argv=process.argv.slice(2)){
 try{
  const o={};for(let i=0;i<argv.length;i++){const k=argv[i];if(k==='--json'){if(o.json)throw Error('Duplicate --json');o.json=true;continue;}if(!['--root','--ref','--family','--kind','--expected','--state','--reference-root'].includes(k)||o[k]!==undefined||i+1>=argv.length)throw Error('Invalid option '+k);o[k]=argv[++i];}
  const resource=(o['--family']||'NBONES1.IMG').toUpperCase(),kind=o['--kind']||resource.split('.')[0].toLowerCase(),expectedCount=Number(o['--expected']||16),state=o['--state']||'inventory';
  if(!/^[A-Z0-9_]+\.IMG$/.test(resource)||!Number.isInteger(expectedCount)||expectedCount<1||expectedCount>1000||!['inventory','proposal','integrated'].includes(state))throw Error('Invalid family/count/state');
  const reader=new GitReader(path.resolve(o['--root']||path.join(__dirname,'..'))),commit=reader.resolve(o['--ref']||'HEAD');
  const cacheRoot=path.resolve(o['--reference-root']||path.dirname(reader.controlDir()));
  const lp=path.join(cacheRoot,'tmp/stonekeep-review/39699021-layers.json'),ip=path.join(cacheRoot,'tmp/stonekeep-review/STKEEP1-decoded.txt');
  const layerBytes=fs.readFileSync(lp),infBytes=fs.readFileSync(ip);if(layerBytes.length>2*1024*1024||infBytes.length>2*1024*1024)throw Error('Oversized reference cache');
  const layers=JSON.parse(layerBytes),registry=infBytes.toString('utf8').split('@FLATS')[1]?.split('@TEXT')[0].split(/\r?\n/).slice(1).map(s=>s.trim()).filter(s=>s&&!/^[;*@]/.test(s)).map(s=>s.split(/\s+/)[0].toUpperCase().replace(/^-/,'')).filter(Boolean);validateLayers(layers);if(!registry)throw Error('Missing INF flat registry');
  const load=p=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(reader.read(commit,p)));
  const inventory=load(INVENTORY);
  const result=compareFamily({inventory,plan:load(PLAN),runtime:load('data/ArenaM02DungeonObjects.json'),map:load('data/Map015.json'),layers,registry,resource,kind,expectedCount,state});
  result.commit=commit;result.provenance={inventory:INVENTORY,inventorySha256:sha(reader.read(commit,INVENTORY)),recordedMifSha256:inventory.sha256,layerCache:lp,layerCacheSha256:sha(layerBytes),infCache:ip,infCacheSha256:sha(infBytes),freshOriginalDecode:false};
  if(o.json)console.log(JSON.stringify(result,null,2));else console.log(resource+': '+result.status+'; inventory '+result.inventory.recorded+'/'+expectedCount+'; source '+result.inventory.sourceCells+'; registered '+result.implementation.registered+'; absent '+result.implementation.absent+' ('+(result.implementation.absenceExpected?'expected at '+state:'required')+'); errors '+result.errors.length+'\n'+result.positions.map(v=>v.mif.join(',')+'→'+v.map015.join(',')).join('; ')+(result.errors.length?'\n'+JSON.stringify(result.errors):''));
  return result.status==='failed'?1:0;
 }catch(e){console.log(JSON.stringify({status:'inconclusive',error:String(e.message).slice(0,220)}));return 2;}
}
module.exports={compareFamily,main};if(require.main===module)process.exitCode=main();
