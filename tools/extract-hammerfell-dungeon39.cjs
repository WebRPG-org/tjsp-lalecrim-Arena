// Read-only extraction of one procedural world-map dungeon from the installed original.
// Formats/PRNG interpreted from OpenTESArena (MIT); see doc/HAMMERFELL_DUNGEON39_PILOTO.md.
// Only needed to refresh the versioned snapshot: the map generator never reads the original.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const R=path.resolve(__dirname,'..'),ARENA=process.env.ARENA_ORIGINAL||'D:/SteamLibrary/steamapps/common/The Elder Scrolls Arena/ARENA';
const UNPACKER=process.env.ARENA_EXE_UNPACKER||path.join(R,'tmp/stonekeep-review/ExeUnpacker.cpp');
const OUT=path.join(R,'doc/mapas/HAMMERFELL_DUNGEON39_SOURCE.json'),SLOT=39,PROVINCE=1;
const file=n=>fs.readFileSync(path.join(ARENA,n)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const bsa=file('GLOBAL.BSA'),index={};
{const count=bsa.readUInt16LE(0);let at=2;for(let i=0;i<count;i++){const q=bsa.length-18*(count-i),name=bsa.toString('latin1',q,q+12).split('\0')[0],size=bsa.readUInt32LE(q+14);index[name]=[at,size];at+=size;}}
// A loose file in the installation takes precedence over GLOBAL.BSA. RANDOM1.MIF differs between both.
const packed=n=>{assert(index[n],'GLOBAL.BSA: '+n);return bsa.subarray(index[n][0],index[n][0]+index[n][1]);};
const loose=n=>fs.existsSync(path.join(ARENA,n)),entry=n=>loose(n)?file(n):packed(n);
// Standard LZHUF position tables.
const hi=[],lo=[];[[1,32,3],[3,16,4],[8,8,5],[12,4,6],[24,2,7],[16,1,8]].reduce((v,[n,repeat,bits])=>{for(let i=0;i<n;i++,v++)for(let k=0;k<repeat;k++){hi.push(v);lo.push(bits);}return v;},0);
assert(hi.length===256&&hi[255]===63);
function type08(src,length){
 const history=Buffer.alloc(4096,32),out=[],idx=[],tree=[],freq=Array(314).fill(1);let hp=0,pos=0,bit=8,cur=0;
 for(let i=0;i<626;i++)idx.push((i>>1)+314);idx.push(0);for(let i=0;i<314;i++)idx.push(i);
 for(let i=627;i<941;i++)tree.push(i);for(let i=0;i<313;i++)tree.push(i*2);for(let i=0;i<313;i++)freq.push(freq[i*2]+freq[i*2+1]);
 const read=n=>{let v=0;while(n--){if(bit===8){cur=src[pos++]||0;bit=0;}v=v<<1|(cur>>(7-bit++)&1);}return v;},put=v=>{out.push(v);history[hp++&4095]=v;};
 while(out.length<length){
  let node=tree[626];while(node<627)node=tree[node+read(1)];
  let fi=idx[node];
  do{const f=++freq[fi];let ni=fi+1;if(ni<627&&freq[ni]<f){while(ni<627&&freq[ni]<f)ni++;ni--;freq[fi]=freq[ni];freq[ni]=f;[tree[fi],tree[ni]]=[tree[ni],tree[fi]];for(const at of[ni,fi]){const v=tree[at];idx[v]=at;if(v<627)idx[v+1]=at;}fi=ni;}fi=idx[fi];}while(fi);
  const c=node-627;if(c<256){put(c);continue;}
  const t=read(8),low=(t<<(lo[t]-2))|read(lo[t]-2),cp=hp-(hi[t]<<6|low&63)-1;for(let i=0;i<c-253;i++)put(history[(cp+i)&4095]);
 }
 assert.equal(out.length,length);return Buffer.from(out);
}
function levels(b){
 const list=[];for(let at=b.indexOf('LEVL');at>=0;){const size=b.readUInt16LE(at+4),seg=b.subarray(at+6,at+6+size),d={};
  for(let o=0;o+6<=seg.length;){const tag=seg.toString('latin1',o,o+4),n=seg.readUInt16LE(o+4),p=seg.subarray(o+6,o+6+n);o+=6+n;if(tag==='MAP1'||tag==='FLOR'){const raw=type08(p.subarray(2),p.readUInt16LE(0));d[tag]=Array.from({length:raw.length/2},(_,i)=>raw.readUInt16LE(i*2));}else d[tag]=p;}
  list.push(d);at=b.indexOf('LEVL',at+6+size);}
 return list;
}
const random=seed=>{let v=seed>>>0;return{next(max){v=Math.imul(v,7143469)>>>0;const n=v>>>16;return max?n%max:n;},get value(){return v;}};};
function compose(x,y){
 const base=((y<<16)+x+PROVINCE)>>>0,seed=~(base<<5|base>>>27)>>>0,r=random(seed),count=1+r.next()%2,start=r.value;
 const pick=()=>{const cy=r.next()%1,cx=r.next()%2;return[cx,cy];},transitions=[pick()];for(let i=1;i<count;i++){let t=pick();while(t.join()===transitions[i-1].join())t=pick();transitions.push(t);}
 return{seed:'0x'+seed.toString(16).toUpperCase().padStart(8,'0'),levels:transitions.map((transition,i)=>{const q=random(start+i),tileSet=q.next()%4;return{tileSet,blocks:[0,1].map(()=>tileSet*8+q.next()%8),transition};})};
}
const city=file('CITYDATA.65'),slot=i=>{const q=1228*PROVINCE+28+i*25;return{slot:i,name:city.toString('latin1',q,q+20).split('\0')[0],position:[city.readUInt16LE(q+20),city.readUInt16LE(q+22)]};};
const mif=entry('RANDOM1.MIF'),blocks=levels(mif),name=i=>blocks[i].NAME.toString('latin1').split('\0')[0];
const inventory=[];for(let i=34;i<48;i++){const s=slot(i),c=compose(...s.position);inventory.push({...s,seed:c.seed,levels:c.levels.map(v=>({blocks:v.blocks.map(name),transition:v.transition}))});}
const selected=slot(SLOT),c=compose(...selected.position);assert(c.levels.length===1&&selected.name==='');
const W=64,H=32,map1=[],flor=[],targets=[];
for(let y=0;y<H;y++){const a=[],f=[];for(let x=0;x<W;x++){const b=blocks[c.levels[0].blocks[x>>5]],i=y*32+(x&31);a.push(x===0||y===0||x===W-1||y===H-1?0x7800:b.MAP1[i]);f.push(b.FLOR[i]);}map1.push(a);flor.push(f);}
c.levels[0].blocks.forEach((k,cx)=>{const t=blocks[k].TARG;for(let i=0;i+1<t.length;i+=2)targets.push([cx*32+t[i],t[i+1]]);});
// LEVELUP menu voxel: fixed offset (10,10) inside the selected transition block.
const stair=[c.levels[0].transition[0]*32+10,c.levels[0].transition[1]*32+10],under=map1[stair[1]][stair[0]];
// Encounter tables of the unpacked executable (index 7 = world-map dungeon).
const exe=file('ACD.EXE');let encounters=null;
if(fs.existsSync(UNPACKER)){
 const source=fs.readFileSync(UNPACKER,'latin1'),trees=[1,2].map(g=>{const t={};let i=0;for(const m of source.matchAll(new RegExp('constexpr bool Duplication'+g+'_(\\w+)\\[\\] = \\{ ([^}]+) \\}','g')))t[m[2].split(',').map(v=>v.trim()==='true'?'1':'0').join('')]=g===1?(i++<11?i+1:i):i++;return t;});
 const src=exe.subarray(752),out=[];let pos=2,word=src.readUInt16LE(0),used=0;const byte=()=>src[pos++],bit=()=>{const v=word>>used&1;if(++used===16){used=0;word=byte();word|=byte()<<8;}return v;},code=t=>{let k='';while(!(k in t)){k+=bit();assert(k.length<32);}return[k,t[k]];};
 for(;;){if(!bit()){out.push(byte()^(16-used));continue;}let[k,n]=code(trees[0]);if(k==='011100'){const v=byte();if(v===254)continue;if(v===255)break;n=v+25;}const high=n===2?0:code(trees[1])[1],d=byte()|high<<8;assert(d>0&&d<=out.length);for(let i=0;i<n;i++)out.push(out[out.length-d]);}
 const u=Buffer.from(out);encounters={source:'ACD.EXE descompactado (PKLITE); endereços de acdExeStrings.txt do OpenTESArena',unpackedSha256:sha(u),chancesAt:'0x42210',chances:[...u.subarray(0x42210,0x42210+13)],tableAt:'0x36CBE',table:Array.from({length:85},(_,i)=>[...u.subarray(0x36CBE+i*3,0x36CBE+i*3+3)]),tableFields:['count','id','level'],indicesAt:'0x36818',tableIndex:7,indices:[...u.subarray(0x36818+7*85,0x36818+8*85)]};
 assert(encounters.indices.length===85&&Math.max(...encounters.indices)===24&&encounters.table[84].join()==='1,23,0');
}else if(fs.existsSync(OUT)){const old=JSON.parse(fs.readFileSync(OUT,'utf8'));assert.equal(old.files['ACD.EXE'],sha(exe));encounters=old.encounters;console.log('ExeUnpacker.cpp ausente: tabelas de encontros anteriores preservadas.');}else throw Error('Informe ARENA_EXE_UNPACKER.');
const hex=rows=>rows.map(r=>r.map(v=>v.toString(16).padStart(4,'0')).join(' '));
// How the superseded archive copy differs in the two chosen blocks (MAP1/FLOR cells).
const archived=levels(packed('RANDOM1.MIF')),archiveDiff=c.levels[0].blocks.map(k=>({block:name(k),MAP1:blocks[k].MAP1.filter((v,i)=>v!==archived[k].MAP1[i]).length,FLOR:blocks[k].FLOR.filter((v,i)=>v!==archived[k].FLOR[i]).length}));
const doc={schemaVersion:1,title:'Hammerfell · dungeon 39 (sem nome no original)',province:{index:PROVINCE,name:'Hammerfell'},slot:selected,seed:c.seed,level:{...c.levels[0],blockNames:c.levels[0].blocks.map(name)},size:[W,H],
 files:{'GLOBAL.BSA':sha(bsa),'RANDOM1.MIF':sha(mif),'GLOBAL.BSA/RANDOM1.MIF (não usado)':sha(packed('RANDOM1.MIF')),'RD1.INF':sha(entry('RD1.INF')),'CITYDATA.65':sha(city),'ACD.EXE':sha(exe)},
 mapFile:loose('RANDOM1.MIF')?'RANDOM1.MIF avulso da instalação; difere da cópia em GLOBAL.BSA e tem precedência':'GLOBAL.BSA/RANDOM1.MIF',
 archiveDiff,perimeter:'0x7800 nas bordas, conforme geração de dungeon aleatória interpretada pelo OpenTESArena',stair:{original:stair,kind:'LEVELUP STAIRUP.IMG',replacedVoxel:'0x'+under.toString(16)},targets,MAP1:hex(map1),FLOR:hex(flor),encounters,hammerfellWorldDungeons:inventory};
fs.writeFileSync(OUT,JSON.stringify(doc,null,1)+'\n');console.log(doc.seed,doc.level.blockNames.join(' + '),'→',path.relative(R,OUT));
