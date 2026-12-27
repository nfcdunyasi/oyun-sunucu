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
const {Front,FrontierTerrain,fieldKey,fieldMesh,TILE,STRIDE,FIELD_W,FIELD_D,treeBlocks,treeModel}=Function(`
  const SEA=12, VS7=7, SUN=[.75,.82,.35], performance={now:()=>0};
  const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
  ${section('const T =','function drawAtlas()')}
  ${section('const UV =','/* ============================ blok gölgelendiricisi')}
  ${section('const FACES =','const AO_K =')}
  ${section('function voxBuf(','function voxDraw(')}
  ${section('// Natural Earth 1:110m land','function frontHTML()')}
  ${section('class Front {','class Game {')}
  return {Front,FrontierTerrain,fieldKey,fieldMesh,TILE,STRIDE,FIELD_W,FIELD_D,treeBlocks,treeModel};
`)();

let now=0;
// 100 ms'ye sınırlanan animasyon süresi, kalkan yenilemesini geciktirmesin.
function heldShield(frameMs) {
  let clock=0,missed=0,sends=0;
  const battle=createWorld(()=>clock);
  const actor=battle.join('fried-chiko',0,1,()=>{});
  const f=Object.assign(Object.create(Front.prototype),{
    me:actor,guardPointer:1,time:0,yaw:0,keys:new Set(),
    send(action,data) {
      assert.equal(action,'frontMove');
      sends++;
      battle.input(actor,{...data,ticket:actor.id});
    }
  });
  for(;clock<3000;clock+=50) {
    if(clock%frameMs===0) {
      const dt=Math.min(.1,frameMs/1000);
      f.time+=dt;
      f.controls(dt,clock);
    }
    battle.tick();
    if(!actor.guard)missed++;
  }
  // Bağlantı kesilirse 420 ms sunucu sınırı hâlâ geçerli.
  clock+=450;
  battle.tick();
  assert(!actor.guard);
  battle.leave(actor);
  return {frameMs,missed,sends};
}
for(const ms of [50,250,300]) {
  const result=heldShield(ms);
  console.log('held guard',result);
  assert.equal(result.missed,0);
}

// Yazılım çizimi yavaşladığında sürüklemeyi bırakmak bir kare daha yürütmesin.
function releaseStick() {
  let t=0;
  const battle=createWorld(()=>t);
  const actor=battle.join('fried-chiko',0,1,()=>{});
  const f=Object.assign(Object.create(Front.prototype),{
    me:actor,g:{},el:{},big:{},stick:{style:{},firstChild:{style:{}}},
    move:{id:1,u:0,v:14/34},yaw:Math.PI,time:0,keys:new Set(),
    send(action,data){battle.input(actor,{...data,ticket:actor.id});}
  });
  f.bind();
  f.controls(.1,t);
  t=10;
  f.el.onpointerup({type:'pointerup',pointerId:1});
  const start=actor.z;
  for(t=50;t<=250;t+=50)battle.tick();
  battle.leave(actor);
  return start-actor.z;
}
assert.equal(releaseStick(),0);

const world=createWorld(()=>now);
const player=world.join('direkt',0,1,()=>{});
const state=world.view(player);
assert.deepEqual([FIELD_W,FIELD_D],[state.width,state.depth]);
assert.equal(FIELD_W*FIELD_D,432*192*144);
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

let created=0,bound,bytes=0,peakBytes=0;
const live=new Map();
const gl={
  createBuffer(){live.set(++created,0);return created;},
  bindBuffer(target,id){bound=id;},
  bufferData(target,arr){
    assert(arr.length%42===0 && arr.every(Number.isFinite));
    assert(live.has(bound));
    bytes+=arr.byteLength-live.get(bound);
    peakBytes=Math.max(peakBytes,bytes);
    live.set(bound,arr.byteLength);
  },
  deleteBuffer(id){
    assert(live.has(id),'double free');
    bytes-=live.get(id);
    live.delete(id);
  }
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
let peak=count,peakBuffers=live.size;
function visit(step) {
  front.me.x=start.x+TILE*step;
  drain();
  peak=Math.max(peak,tiles.size);
  peakBuffers=Math.max(peakBuffers,live.size);
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)
    assert(tiles.has(fieldKey(front.me.x+TILE*dx,front.me.z+TILE*dz)));
}
function roundTrip() {
  for(let step=1;step<=40;step++)visit(step);
  assert(!tiles.has(key) && !live.has(old.op.b));
  for(let step=39;step>=0;step--)visit(step);
  return {tiles:tiles.size,buffers:live.size,bytes};
}
const settled=roundTrip();
assert.deepEqual(roundTrip(),settled);
assert(peak<150);
console.log('PASS two 960-block round trips',settled,'peak buffers',peakBuffers,'peak bytes',peakBytes);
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
assert.equal(bytes,0);
console.log('PASS streamed',160*TILE,'blocks, first frame',initial,'settled',count,'peak',peak,'low',low,
  'seams, deterministic reload and freed buffers',created);

// İki ekran oranı, 32 yön, üç eğim. Kameradan gövdeye kadar çizilen
// blokları ve gerçek ağaç modellerini bağımsız küçük adımlarla denetle.
function spawnViews() {
  const f=Object.assign(Object.create(Front.prototype),{g:{},terrain,time:0,pitch:.36});
  let views=0,min=Infinity;
  for(const s of sites)for(const aspect of [390/844,844/390])for(let i=0;i<32;i++) {
    const a=i*Math.PI/16;
    f.me={x:s.x+4.3*Math.sin(a),z:s.z+4.3*Math.cos(a),y:16};
    f.yaw=a+Math.PI;
    f.cameraY=16;
    f.boom=null;
    const {cx,cy,cz}=f.camera(aspect);
    min=Math.min(min,f.distance);
    for(const [to,y] of [[f.me,17.25],[s,19.3]])for(let j=0;j<=80;j++) {
      const t=j/80;
      const c=f.cell(cx+(to.x-cx)*t,cz+(to.z-cz)*t);
      assert(c.y<cy+(y-cy)*t,s.name+' spawn sight line');
    }
    views++;
  }
  console.log('PASS',views,'spawn views of torso and banner, min horizontal distance',min.toFixed(2));
}
spawnViews();

// Dört kapının iki yanındaki flamalar gerçek duvara oturmalı.
// Aynı hizada sur etiketi gizlemeli, açık geçit gizlememeli.
function gateViews() {
  const f=Object.assign(Object.create(Front.prototype),{terrain});
  let raised=0,open=0;
  for(const s of sites) {
    const {panels}=f.gateProfile(s);
    assert.equal(panels.length,8);
    for(const {u,v,swap,rise} of panels) {
      const x=s.x+(swap?v:u),z=s.z+(swap?u:v);
      const c=terrain.cell(x,z);
      assert.equal(c.gate,s);
      assert.equal(16+rise,c.base);
      if(rise)raised++;
      const dx=swap?.8:0,dz=swap?0:.8;
      const blocked=(x,z,y)=>f.obscured({x:x-dx,z:z-dz,y},x+dx,y+1.74,z+dz);
      assert(blocked(x,z,c.base),s.name);
      if(u<0)continue;
      const gx=swap?x:s.x,gz=swap?s.z:z;
      assert(!blocked(gx,gz,terrain.cell(gx,gz).y),s.name);
      open++;
    }
  }
  assert(raised>0);
  console.log('PASS',open,'open gates,',open*2,'wall banners,',raised,'on raised terrain');
}
gateViews();

function cameraRoutes() {
  const f=Object.assign(Object.create(Front.prototype),{g:{},terrain,time:0});
  for(let kind=0;kind<=4;kind++) {
    const full=treeModel(kind),trunk=treeModel(kind,true);
    assert(full.length>trunk.length && trunk.length>0);
    for(const mesh of [full,trunk])assert(mesh.length%42===0 && mesh.every(Number.isFinite));
  }
  const poses=[[1825.5,260.2],[1825.5,260.6],[1825.5,261.5],[1825.5,263.5],
    [2970.5,208.2],[2969.5,209.5],[3067.5,666.8]];
  const index=(x,y,z)=>x+FIELD_W*(z+FIELD_D*y);
  let count=0,max=0;
  for(const [x,z] of poses) {
    const y=f.cell(x,z).y,trees=[];
    f.me={x,y,z};
    f.cameraY=y;
    for(let i=-11;i<=11;i++)for(let j=-11;j<=11;j++) {
      const c=f.cell(x+i,z+j);
      if(c.tree)trees.push(c);
    }
    for(const aspect of [390/844,844/390])for(let i=0;i<32;i++)for(const pitch of [.22,.36,.99]) {
      f.yaw=i*Math.PI/16;
      f.pitch=pitch;
      f.boom=null;
      const {cx,cy,cz}=f.camera(aspect);
      const length=Math.hypot(x-cx,z-cz,cy-y-1.68);
      assert(length>3 && length<13);
      max=Math.max(max,length);
      const blocks=new Set();
      for(const tree of trees) {
        const view=f.treeView(tree,cx,cy,cz);
        if(!view)continue;
        for(const b of treeBlocks(f.treeKind(tree),view===1).voxels.values())
          blocks.add(index(tree.x+b.x,tree.y+b.y,tree.z+b.z));
      }
      for(let j=1;j<=240;j++) {
        const t=j/240,u=x+(cx-x)*t,v=z+(cz-z)*t,h=y+1.25+(cy-y-1.25)*t;
        assert(h>f.cell(u,v).y,'terrain '+count);
        assert(!blocks.has(index(Math.floor(u),Math.floor(h),Math.floor(v))),'tree '+count);
      }
      count++;
    }
  }
  // Duvara yaklaşırken hemen kısalmalı, dönüşte tek karede açılmamalı.
  f.me={x:1825.5,z:260.2,y:14}; f.cameraY=14;
  f.pitch=.36;f.yaw=0;f.time+=1;
  f.camera(1);
  assert(f.distance<.2);
  f.yaw=Math.PI;
  f.time+=1/60;
  f.camera(1);
  assert(f.distance>.2 && f.distance<1);
  f.me={x:2970.5,z:208.2,y:16};f.cameraY=16;
  f.boom=null;
  const {cx,cy,cz}=f.camera(1);
  const trunk=f.cell(2970,207);
  assert(trunk.tree && f.treeView(trunk,cx,cy,cz)>0,'tree ahead is still visible');
  console.log('PASS',count,'camera views, clear torso, max distance',max.toFixed(2));
}
cameraRoutes();
