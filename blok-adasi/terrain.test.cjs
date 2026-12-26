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

function reach() {
  // Dört yönde, iki taraflı yürünebilen tek blokluk basamaklardan bir yol bul.
  const heights=new Uint8Array(width*depth);
  for(let z=0;z<depth;z++)for(let x=0;x<width;x++) {
    const c=field.sample(x,z);
    if(!c.tree)heights[z*width+x]=Math.floor(c.y);
  }
  const parent=new Int32Array(heights.length).fill(-1);
  const queue=new Uint32Array(heights.length);
  const key=(x,z)=>Math.floor(z)*width+Math.floor(x);
  const [,x,z]=sites[0],home=key(x,z);
  parent[home]=queue[0]=home;
  let end=1;
  for(let i=0;i<end;i++) {
    const a=queue[i],col=a%width;
    for(const b of [a+width,a-width,col?a-1:-1,col===width-1?-1:a+1]) {
      if(heights[b] && parent[b]===-1 && Math.abs(heights[b]-heights[a])<=1) {
        parent[b]=a;
        queue[end++]=b;
      }
    }
  }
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
try {obstacles();reach();} finally {world.leave(player);world.leave(other);}
