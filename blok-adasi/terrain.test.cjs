// node blok-adasi/terrain.test.cjs
// Tam dünya taraması yalnızca testte yapılır. Rotaları gerçek sunucu adımlarıyla yürüt.
'use strict';
const assert=require('node:assert/strict');
const {createWorld}=require('./conquest.cjs');
const {FrontierField}=require('./client.js');
let now=0;
const world=createWorld(()=>now);
const player=world.join('direkt',0,0,()=>{});
const other=world.join('direkt',1,0,()=>{});
const {width,depth,sites}=world.view(player);
const field=new FrontierField(sites.map(([name,x,z])=>({name,x,z})));
function walk(x,z,count,ms=50) {
  for(let i=0;i<count;i++) {
    world.input(player,{ticket:player.id,x,z,yaw:Math.atan2(x,z)});
    now+=ms;
    world.tick();
  }
}

function obstacles() {
  // İki bağımsız konum. İlk engelde durmak ikincisini gizlemesin.
  assert(field.sample(1533,259).tree);
  assert.equal(field.sample(1533,131).y-field.sample(1533,132).y,7);
  for(const ms of [50,150]) {
    Object.assign(player,{x:1533.5,z:261.5});
    walk(0,-1,10,ms);
    assert.equal(player.z,260.2);
    Object.assign(player,{x:1533.5,z:132.5});
    walk(0,-1,10,ms);
    assert.equal(player.z,132.2);
  }
  // Gövdeye çapraz bastırınca serbest yönde kay, ardından etrafından geç.
  Object.assign(player,{x:1533.5,z:260.2});
  walk(-1,-1,3);
  assert.equal(player.z,260.2);
  assert(player.x<1533);
  walk(-1,0,2);
  walk(0,-1,8);
  assert(player.z<258.1);
  // Merkez bitişik hücredeyken de omuz gövdenin köşesinden geçmemeli.
  Object.assign(player,{x:1532.9,z:260.5});
  walk(0,-1,3);
  assert.equal(player.z,260.2);
  console.log('PASS trunk, cliff, delayed ticks, diagonal slide, corner and detour');
}

function gravity() {
  function start(z) {
    Object.assign(player,{x:1533.5,z,air:false,vy:0,jump:false,jumpHeld:false});
    walk(0,0,1);
  }
  function step(z,jump,dt=50) {
    world.input(player,{ticket:player.id,x:0,z,yaw:0,jump,y:999,vy:999});
    now+=dt;
    world.tick();
  }
  for(const dt of [50,150]) {
    start(335.8);
    let peak=0,landed=0;
    for(let t=dt;t<=1800;t+=dt) {
      step(0,t!==dt*2,dt); // Havada bırak ve tekrar bas, sonra basılı tut.
      peak=Math.max(peak,player.y);
      if(!player.air && !landed)landed=t;
      if(landed)assert.equal(player.y,16);
    }
    assert(peak>18.2 && peak<18.25 && landed>=830 && landed<=900);
    start(132.5);
    for(let i=0;i<20;i++)step(-1,i===0,dt);
    assert.equal(player.z,132.2);
    start(261.5);
    for(let i=0;i<20;i++)step(-1,i===0,dt);
    assert.equal(player.z,260.2);
  }
  // Aynı yatay mesafede uçurumun üzerinden vurma, düz zeminde vur.
  for(const z of [132.5,335.5]) {
    start(z);
    Object.assign(other,{x:player.x,z:z-1});
    world.input(player,{ticket:player.id,x:0,z:0,yaw:Math.PI,attack:true});
    now+=50;
    world.tick();
    assert.equal(player.swing,now);
    assert.equal(other.hp,z===132.5?100:66);
    walk(0,0,11);
  }
  start(311.5);
  walk(0,1,8);
  assert.equal(player.z,311.8);
  for(let i=0;i<24;i++)step(i<8?1:0,i===0);
  assert(player.z>=312 && player.y===16 && !player.air);
  start(131.5);
  walk(0,1,3);
  assert(player.air && player.y>20 && player.y<21);
  walk(0,0,18);
  assert(!player.air && player.y===14 && player.vy===0);
  start(312.5);
  walk(0,-1,12);
  walk(0,0,14);
  assert(field.sample(1533,Math.floor(player.z)).water && player.y===12.85);
  step(0,true);
  assert(player.air);
  player.back=now+100;
  walk(0,0,2);
  assert(!player.air && !player.jump && player.y===16 && player.vy===0);
  console.log('PASS single jump, held input, trunk, 2-block climb, 7-block descent, shore and respawn');
}

function reach() {
  // Dört yönde, iki taraflı yürünebilen tek blokluk basamaklardan bir yol bul.
  const heights=new Uint8Array(width*depth);
  for(let z=0;z<depth;z++)for(let x=0;x<width;x++) {
    const c=field.sample(x,z);
    if(!c.tree)heights[z*width+x]=Math.floor(c.y);
  }
  const parent=new Int32Array(heights.length);
  const queue=new Uint32Array(heights.length);
  const key=(x,z)=>Math.floor(z)*width+Math.floor(x);
  const [,x,z]=sites[0],home=key(x,z);
  function search(reverse) {
    parent.fill(-1);
    parent[home]=queue[0]=home;
    let end=1;
    for(let i=0;i<end;i++) {
      const a=queue[i],col=a%width;
      for(const b of [a+width,a-width,col?a-1:-1,col===width-1?-1:a+1]) {
        const delta=heights[a]-heights[b];
        if(heights[b] && parent[b]===-1 && (reverse?delta<=2:Math.abs(delta)<=1)) {
          parent[b]=a;
          queue[end++]=b;
        }
      }
    }
    return end;
  }
  // Anadolu'dan tersine tara. Bir hücreye düşülebilmesi, oradan
  // geri çıkılabildiği anlamına gelmez. En çok iki blok yukarı zıpla.
  const exits=search(true);
  assert.equal(exits,heights.reduce((n,h)=>n+Number(h>0),0));
  console.log('PASS return routes to Anadolu from',exits,'non-tree cells');
  const end=search(false);
  assert.equal(sites.length,28);
  let travelled=0;
  for(const [name,sx,sz] of sites.slice(1)) {
    const route=[];
    for(let i=key(sx,sz);i!==home;i=parent[i]) {
      assert(parent[i]!==-1,name);
      route.push(i);
    }
    route.push(home);
    Object.assign(player,{x:sx,z:sz});
    for(const path of [route,route.slice().reverse()]) {
      for(let j=1;j<path.length;j++) {
        const dx=path[j]%width-path[j-1]%width;
        const dz=Math.floor(path[j]/width)-Math.floor(path[j-1]/width);
        // 50 ms × 5,4 blok/sn × 25/27 = çeyrek blok.
        walk(dx*25/27,dz*25/27,4);
        assert.equal(key(player.x,player.z),path[j],name+' / '+j);
        travelled++;
      }
    }
  }
  console.log('PASS',sites.length,'flags,',end,'connected cells,',travelled,'server steps of one block');
}
try {obstacles();gravity();reach();} finally {world.leave(player);world.leave(other);}
