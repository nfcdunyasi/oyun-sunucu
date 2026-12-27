// node blok-adasi/terrain.test.cjs
// Tam dünya taraması yalnızca testte yapılır. Rotaları gerçek sunucu adımlarıyla yürüt.
'use strict';
const assert=require('node:assert/strict');
const {createWorld}=require('./conquest.cjs');
const {FrontierField,PACE,TILE,rivers}=require('./client.js');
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
  assert(field.sample(2970,207).tree);
  assert.equal(field.sample(1825,259).y-field.sample(1825,260).y,7);
  for(const ms of [50,150]) {
    Object.assign(player,{x:2970.5,z:209.5});
    walk(0,-1,10,ms);
    assert.equal(player.z,208.2);
    Object.assign(player,{x:1825.5,z:260.5});
    walk(0,-1,10,ms);
    assert.equal(player.z,260.2);
  }
  // Gövdeye çapraz bastırınca serbest yönde kay, ardından etrafından geç.
  Object.assign(player,{x:2970.5,z:208.2});
  walk(-1,-1,3);
  assert.equal(player.z,208.2);
  assert(player.x<2970);
  walk(-1,0,2);
  walk(0,-1,8);
  assert(player.z<206.1);
  // Merkez bitişik hücredeyken de omuz gövdenin köşesinden geçmemeli.
  Object.assign(player,{x:2969.9,z:208.5});
  walk(0,-1,3);
  assert.equal(player.z,208.2);
  console.log('PASS trunk, cliff, delayed ticks, diagonal slide, corner and detour');
}

function gravity() {
  function start(z,x=3067.5) {
    Object.assign(player,{x,z,air:false,vy:0,jump:false,jumpHeld:false});
    walk(0,0,1);
  }
  function step(z,jump,dt=50) {
    world.input(player,{ticket:player.id,x:0,z,yaw:0,jump,y:999,vy:999});
    now+=dt;
    world.tick();
  }
  for(const dt of [50,150]) {
    start(666.8);
    let peak=0,landed=0;
    for(let t=dt;t<=1800;t+=dt) {
      step(0,t!==dt*2,dt); // Havada bırak ve tekrar bas, sonra basılı tut.
      peak=Math.max(peak,player.y);
      if(!player.air && !landed)landed=t;
      if(landed)assert.equal(player.y,16);
    }
    assert(peak>18.2 && peak<18.25 && landed>=830 && landed<=900);
    start(260.5,1825.5);
    for(let i=0;i<20;i++)step(-1,i===0,dt);
    assert.equal(player.z,260.2);
    start(209.5,2970.5);
    for(let i=0;i<20;i++)step(-1,i===0,dt);
    assert.equal(player.z,208.2);
  }
  // Aynı yatay mesafede uçurumun üzerinden vurma, düz zeminde vur.
  for(const z of [260.5,666.5]) {
    start(z,z===260.5?1825.5:3067.5);
    Object.assign(other,{x:player.x,z:z-1});
    world.input(player,{ticket:player.id,x:0,z:0,yaw:Math.PI,attack:true});
    now+=50;
    world.tick();
    assert.equal(player.swing,now);
    assert.equal(other.hp,z===260.5?100:66);
    walk(0,0,11);
  }
  start(621.5);
  walk(0,1,8);
  assert.equal(player.z,621.8);
  for(let i=0;i<24;i++)step(i<8?1:0,i===0);
  assert(player.z>=622 && player.y===16 && !player.air);
  start(259.5,1825.5);
  walk(0,1,3);
  assert(player.air && player.y>20 && player.y<21);
  walk(0,0,18);
  assert(!player.air && player.y===14 && player.vy===0);
  start(622.5);
  walk(0,-1,12);
  walk(0,0,14);
  assert(field.sample(3067,Math.floor(player.z)).water && player.y===12.85);
  step(0,true);
  assert(player.air);
  player.back=now+100;
  walk(0,0,2);
  assert(!player.air && !player.jump && player.y===16 && player.vy===0);
  console.log('PASS single jump, held input, trunk, 2-block climb, 7-block descent, shore and respawn');
}

function travel() {
  const input=(x,z,ms,run,jump=false)=>{
    world.input(player,{ticket:player.id,x,z,yaw:0,run,jump,speed:100,pace:PACE.run});
    now+=ms;
    world.tick();
  };
  const start=(x,z)=>{
    Object.assign(player,{x,z,air:false,vy:0,jump:false,jumpHeld:false});
    input(0,0,50,false);
  };
  for(const [x,z,dx,dz,run,jump,speed,mode] of [
    [3067.5,666.8,0,-1,false,false,5.4,PACE.walk],
    [3067.5,662.5,0,-1,true,false,8.1,PACE.run],
    [3067.5,662.5,1,-1,true,false,8.1,PACE.run],
    [3067.5,662.5,999,999,'true',false,5.4,PACE.walk],
    [480.5,600.5,0,-1,true,true,4.5,PACE.swim],
    [480.5,600.5,1,1,false,false,4.5,PACE.swim]
  ]) {
    for(const ms of [50,150]) {
      start(x,z);
      for(let t=0;t<1000;t+=ms)input(dx,dz,Math.min(ms,1000-t),run,jump && !t);
      assert(Math.abs(Math.hypot(player.x-x,player.z-z)-speed)<1e-6);
      assert(!player.air);
      assert.equal(player.pace,mode);
      assert.equal(world.view(other).units.find(u=>u[0]===player.id)[13],mode);
      if(mode===PACE.run)assert.notEqual(Math.floor(z/TILE),Math.floor(player.z/TILE));
    }
  }
  // Koşu sırasında son komut eskirse dur. Gecikmede ağaç ve kaya aşılamaz.
  start(3067.5,666.8);
  input(0,-1,50,true);
  for(let i=0;i<10;i++){now+=50;world.tick();}
  assert.equal(player.pace,PACE.walk);
  assert(Math.abs(player.z-(666.8-8.1*.4))<1e-6);
  for(const [z,edge] of [[209.5,208.2],[260.5,260.2]]) {
    start(z===260.5?1825.5:2970.5,z);
    for(let i=0;i<10;i++)input(0,-1,150,true,!i);
    assert.equal(player.z,edge);
  }
  // Koşarak suya düş. Geri dönüşte kıyıya yürü ve iki blokluk sete zıpla.
  start(3067.5,625.5);
  for(let i=0;i<20;i++)input(0,-1,50,true);
  assert(player.z<619 && player.y===12.85 && player.pace===PACE.swim);
  for(let i=0;i<20;i++)input(0,1,50,true);
  assert.equal(player.z,621.8);
  assert(player.pace===PACE.run && player.y===14);
  for(let i=0;i<20;i++)input(0,i<10?1:0,50,true,!i);
  assert(player.z>622 && !player.air && player.y===16);
  console.log('PASS walk 5.4, run 8.1, swim 4.5, diagonal, seam, timeout, obstacles and shore return');
}

function crossRiver() {
  Object.assign(player,{x:3090.5,z:662.5,air:false,vy:0,jump:false,jumpHeld:false});
  walk(0,0,1);
  for(const dx of [1,-1]) {
    const modes=[];
    for(let i=0;i<116;i++) {
      walk(dx,0,1);
      if(modes.at(-1)!==player.pace)modes.push(player.pace);
      if(player.pace===PACE.swim)assert(field.sample(Math.floor(player.x),662).river);
    }
    assert.deepEqual(modes,[PACE.walk,PACE.swim,PACE.walk]);
    assert(dx>0?player.x>3118:Math.abs(player.x-3090.5)<.5);
  }
  console.log('PASS Kızılırmak both ways without jumping');
}

function checkRivers() {
  assert.equal(rivers.length,8);
  for(const path of rivers) {
    let inland=0;
    for(let i=1;i<path.length;i++) {
      const [x,z]=path[i-1],[u,v]=path[i],steps=Math.ceil(Math.hypot(x-u,z-v)*4);
      for(let j=0;j<=steps;j++) {
        const c=field.sample(Math.floor(x+(u-x)*j/steps),Math.floor(z+(v-z)*j/steps));
        assert(c.water,'dry channel at '+c.x+','+c.z);
        if(c.river)inland++;
      }
    }
    const [x,z]=path.at(-1);
    assert(inland && !field.land(Math.floor(x),Math.floor(z)));
  }
}

function settlements() {
  let gates=0,plots=0,spawns=0;
  for(const [name,x,z] of sites) {
    const cell=(i,j)=>field.sample(Math.floor(x)+i,Math.floor(z)+j);
    for(let i=0;i<32;i++) {
      const r=i*Math.PI/16;
      for(const dx of [-.2,.2])for(const dz of [-.2,.2]) {
        const c=cell(4.3*Math.sin(r)+dx,4.3*Math.cos(r)+dz);
        assert(c.y===16 && !c.tree && !c.building && !c.water,name+' spawn');
      }
      spawns++;
    }
    for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]) {
      const path=(t,u)=>cell(t*dx+u*dz,t*dz+u*dx);
      assert.equal(path(7,7).building,'tower');
      assert.equal(path(7,3).gate.name,name);
      assert.equal(path(7,-3).gate.name,name);
      for(let u=-1;u<=1;u++) {
        Object.assign(player,{x:x+u*dz,z:z+u*dx,air:false,vy:0});
        walk(dx,dz,37);
        assert(Math.hypot(player.x-x-u*dz-10*dx,player.z-z-u*dx-10*dz)<.02,name+' exit');
        walk(-dx,-dz,37);
        assert(Math.hypot(player.x-x-u*dz,player.z-z-u*dx)<.02,name+' entry');
      }
      Object.assign(player,{x:x+4*dx+4*dz,z:z+4*dz+4*dx,air:false,vy:0});
      walk(dx,dz,20);
      assert(Math.abs((player.x-x)*dx+(player.z-z)*dz-6.3)<1e-5,name+' wall');
      gates++;
    }
    let homes=0;
    for(let i=-14;i<=14;i++)for(let j=-14;j<=14;j++) {
      const c=cell(i,j);
      if(!c.building)continue;
      if(c.building==='house')homes++;
      for(const n of [cell(i+1,j),cell(i-1,j),cell(i,j+1),cell(i,j-1)])
        if(!n.building && !n.tree)assert(c.y-n.y>=3,name+' climbable facade');
    }
    assert(homes && homes%15===0,name+' house footprint');
    plots+=homes/15;
  }
  console.log('PASS',gates,'gates in both directions, three lanes each,',plots,'homes,',spawns,'spawns');
}

function wallCover() {
  for(const dx of [0,4,-4]) {
    Object.assign(player,{x:3067.5+dx,z:668.5,air:false});
    Object.assign(other,{x:3067.5+dx,z:670.5,hp:100,air:false});
    walk(0,0,12);
    world.input(player,{ticket:player.id,x:0,z:0,yaw:0,attack:true});
    now+=50;
    world.tick();
    assert.equal(other.hp,dx?100:66);
  }
  console.log('PASS damage through open gate only, both flanking walls protect');
}

function reach() {
  // Dört yönde, iki taraflı yürünebilen tek blokluk basamaklardan bir yol bul.
  const heights=new Uint8Array(width*depth),trees=new Uint8Array(width*depth/(TILE*TILE));
  let silhouette=0,peak=0,high=0,rock=0,river=0;
  for(let z=0;z<depth;z++)for(let x=0;x<width;x++) {
    const c=field.sample(x,z);
    if(!c.tree)heights[z*width+x]=Math.floor(c.y);
    else trees[Math.floor(z/TILE)*(width/TILE)+Math.floor(x/TILE)]++;
    if(x%2===0 && z%2===0 && field.land(x,z))silhouette=(Math.imul(silhouette,31)+z*width/4+x/2)>>>0;
    peak=Math.max(peak,c.y);
    if(c.y>22)high++;
    if(c.type===40 && c.y<15)rock++;
    if(c.river) {
      river++;
      for(const [u,v] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]) {
        const bank=field.sample(u,v);
        assert(bank.y<=13 && !bank.tree,'steep bank at '+u+','+v);
      }
    }
  }
  assert.equal(silhouette,3444637121,'coastline changed since 815f0ad');
  const dense=trees.filter(n=>n>=7).length;
  assert(peak>=30 && high>20000 && rock>9000 && river>6000 && dense>243);
  console.log('PASS original coastline, continuous rivers and low banks',{peak,high,rock,river,dense});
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
  assert.equal(sites.length,202);
  let travelled=0;
  for(const [name,sx,sz] of sites.slice(1)) {
    const route=[];
    for(let i=key(sx,sz);i!==home;i=parent[i]) {
      assert(parent[i]!==-1,name);
      route.push(i);
    }
    route.push(home);
    // En uzak kalelerden birine gidip dönerken on ek gözlemci de bağlı.
    // Her 12 blokta konum ve canı sunucudaki oyuncuyla, sahipliği diğer
    // odalarla karşılaştır. İki uçta da sancağın alınmasını bekle.
    const viewers=[player,other];
    let samples=0;
    if(name==='Alaska') {
      for(let i=0;i<10;i++)viewers.push(world.join('direkt',i%2,0,()=>{}));
      Object.assign(other,{x,z:z+4.3});
    }
    Object.assign(player,{x:sx,z:sz});
    for(const path of [route,route.slice().reverse()]) {
      if(viewers.length===12) {
        walk(0,0,65);
        const site=path===route?name:'Anadolu';
        for(const a of viewers)assert.equal(world.view(a).sites.find(s=>s[0]===site)[3],player.team);
      }
      for(let j=1;j<path.length;j++) {
        const dx=path[j]%width-path[j-1]%width;
        const dz=Math.floor(path[j]/width)-Math.floor(path[j-1]/width);
        // 150 ms içinde hem karada hem suda hücre sınırını geç.
        // Hedefteki hızla kalan yolu iki kısa adımda tamamla.
        const x=path[j]%width+.5,z=Math.floor(path[j]/width)+.5;
        walk(dx,dz,3);
        const speed=heights[path[j]]===12?4.5:5.4;
        walk((x-player.x)/(.1*speed),(z-player.z)/(.1*speed),2);
        assert(Math.hypot(x-player.x,z-player.z)<1e-6,name+' centre / '+j);
        assert.equal(key(player.x,player.z),path[j],name+' / '+j);
        if(viewers.length===12 && j%12===0) {
          const reference=world.view(player);
          const unit=reference.units.find(u=>u[0]===player.id);
          assert.deepEqual([unit[3],unit[4],unit[6]],[x,z,Math.ceil(player.hp)]);
          for(const a of viewers.slice(1)) {
            const v=world.view(a);
            assert.deepEqual(v.units,reference.units);
            assert.deepEqual(v.sites,reference.sites);
          }
          samples++;
        }
        travelled++;
      }
    }
    if(viewers.length===12) {
      assert(samples>200);
      console.log('PASS 12 players, Alaska–Anadolu return trip',2*(route.length-1),'blocks, samples',samples);
      for(const a of viewers.slice(2))world.leave(a);
    }
  }
  console.log('PASS',sites.length,'flags,',end,'connected cells,',travelled,'server steps of one block');
}
try {obstacles();gravity();travel();crossRiver();checkRivers();settlements();wallCover();reach();} finally {world.leave(player);world.leave(other);}
