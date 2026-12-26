// Dünya Fethi'nin gerçek parça üretimi ve önbelleği. Yalnız saat ve GPU taklit edilir.
'use strict';
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(__dirname+'/client.js','utf8');
const {createWorld}=require('./conquest.cjs');
function section(start,end) {
  const i=src.indexOf(start),j=src.indexOf(end,i+start.length);
  assert(i>=0 && j>i,start);
  return src.slice(i,j);
}
const {Front,FrontierTerrain,fieldKey,fieldMesh,TILE,STRIDE,FIELD_W,FIELD_D}=Function(`
  const SEA=12, VS7=7, SUN=[.75,.82,.35], performance={now:()=>0};
  const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
  ${section('const T =','function drawAtlas()')}
  ${section('const UV =','/* ============================ blok gölgelendiricisi')}
  ${section('const FACES =','const AO_K =')}
  ${section('function voxBuf(','function voxDraw(')}
  ${section('// Natural Earth 1:110m land','function frontHTML()')}
  ${section('class Front {','class Game {')}
  return {Front,FrontierTerrain,fieldKey,fieldMesh,TILE,STRIDE,FIELD_W,FIELD_D};
`)();

let now=0;
const world=createWorld(()=>now);
const player=world.join('direkt',0,1,()=>{});
const state=world.view(player);
assert.deepEqual([FIELD_W,FIELD_D],[state.width,state.depth]);
assert.equal(FIELD_W*FIELD_D,216*96*144);
const sites=state.sites.map(([name,x,z],index)=>({name,x,z,index}));
const terrain=new FrontierTerrain(sites);
assert.equal(terrain.tiles.size,0);
const endpoints=terrain.rows.reduce((n,row)=>{
  assert.equal(row.length%2,0);
  for(let i=0;i<row.length;i++)assert(row[i]<=FIELD_W && (!i || row[i]>row[i-1]));
  return n+row.length;
},0);
assert(endpoints<FIELD_W*FIELD_D/100);
assert(terrain.sample(480,600).water);
for(const s of sites) {
  for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++) {
    if(dx*dx+dz*dz>25)continue;
    const c=terrain.cell(s.x+dx,s.z+dz);
    assert(!c.water && !c.tree && c.y===16,s.name);
  }
}
player.x=FIELD_W-1;
player.z=FIELD_D-1;
for(let i=0;i<10;i++) {
  world.input(player,{ticket:player.id,x:1,z:1,yaw:0});
  now+=50;
  world.tick();
}
assert.deepEqual([player.x,player.z],[FIELD_W-.2,FIELD_D-.2]);
world.leave(player);
console.log('PASS',FIELD_W,FIELD_D,'bounds, shoreline endpoints',endpoints,'and',sites.length,'flat spawn areas');

let created=0;
const live=new Set();
const gl={
  createBuffer(){live.add(++created);return created;},
  bindBuffer(){},
  bufferData(target,arr){assert(arr.length%42===0 && arr.every(Number.isFinite));},
  deleteBuffer(id){assert(live.delete(id),'double free');}
};
const front=Object.assign(Object.create(Front.prototype),{
  g:{X:{gl},level:3,opts:{range:60}},terrain,me:{x:sites[0].x,z:sites[0].z+4.3},
  pending:[],visible:[],meshes:new Map(),clear(){}
});
const {tiles}=terrain;
const start={...front.me},key=fieldKey(start.x,start.z);
const drain=()=>{
  let frames=0;
  do {front.stream();assert(++frames<100);}while(front.pending.length);
  assert(tiles.has(fieldKey(front.me.x,front.me.z)));
};
front.stream();
assert(tiles.has(key) && tiles.size<=5 && front.pending.length>0);
const initial=tiles.size;
drain();
const count=tiles.size,old=tiles.get(key),original=fieldMesh(old);
assert(count<110);
const neighbour=tiles.get(fieldKey(old.x+TILE,old.z));
for(let j=0;j<STRIDE;j++) {
  const i=j*STRIDE;
  assert.deepEqual(old.cells.slice(i+TILE,i+STRIDE),neighbour.cells.slice(i,i+2));
}
const before=created;
drain();
assert.equal(created,before);
let peak=count;
for(let step=1;step<=40;step++) {
  front.me.x=start.x+TILE*step;
  drain();
  peak=Math.max(peak,tiles.size);
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)
    assert(tiles.has(fieldKey(front.me.x+TILE*dx,front.me.z+TILE*dz)));
}
assert(!tiles.has(key) && !live.has(old.op.b));
assert(peak<150);
front.me=start;
drain();
assert.notEqual(tiles.get(key),old);
assert.deepEqual(fieldMesh(tiles.get(key)),original);
front.g.level=1;
drain();
assert(tiles.size<count);
const low=tiles.size;
// Kalite yükselirken yeniden doğma, eski konumun ön yükleme işini iptal etmeli.
front.g.level=4;
front.stream();
assert(front.pending.length>0);
front.me={x:.2,z:FIELD_D-.2};
front.stream();
assert(tiles.has(fieldKey(front.me.x,front.me.z)));
for(const t of front.pending)assert(t.x<96 && t.z>FIELD_D-96);
drain();
for(const t of tiles.values())assert(t.x>=0 && t.x<96 && t.z>FIELD_D-96 && t.z+TILE<=FIELD_D);
front.destroy();
assert.equal(tiles.size,0);
assert.equal(live.size,0);
console.log('PASS streamed',40*TILE,'blocks, first frame',initial,'settled',count,'peak',peak,'low',low,
  'seams, deterministic reload and freed buffers',created);
