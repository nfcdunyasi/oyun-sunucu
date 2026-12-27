// node blok-adasi/melee.test.cjs — aynı saat ve girdilerle gerçek sunucu adımları
'use strict';
const assert=require('node:assert/strict');
const {createWorld}=require('./conquest.cjs');
const {PACE}=require('./client.js');

function duel(test) {
  let now=100000;
  const w=createWorld(()=>now);
  const a=w.join('fried-chiko',0,1,()=>{}),b=w.join('chicken-rice-crush',0,2,()=>{});
  const [,x,z]=w.view(a).sites[0];
  const place=(p,u,v)=>Object.assign(p,{x:x+u,z:z+v,vy:0,air:false});
  const input=(p,action)=>w.input(p,{ticket:p.id,x:0,z:0,yaw:p===a?Math.PI:0,...action});
  const step=(ms,attack={},defend={})=>{
    now+=ms;
    if(attack)input(a,attack);
    if(defend)input(b,defend);
    w.tick();
    const {units}=w.view(a);
    assert.deepEqual(units,w.view(b).units);
    return units;
  };
  place(a,0,0);
  place(b,0,-2);
  try {test(a,b,place,step,input);} finally {w.leave(a);w.leave(b);}
}

const strike={attack:true};
const shield={guard:true};
duel((a,b,place,step,input)=>{
  step(2000);
  input(a,strike);
  input(a,{});
  input(a,strike);
  step(50,{});
  assert.equal(b.hp,66);
  input(a,strike);
  step(50,{}); // Bekleme süresindeki dokunuş sıraya alınmaz.
  step(470,{});
  assert.equal(b.hp,66);
  input(a,strike);
  step(50,shield);
  assert(a.guard);
  input(a,strike);
  step(50,{yaw:0}); // Döndükten sonra arkaya hasar yok.
  step(520); // Boşa savrulan kılıcın bekleme süresi de dolsun.
  input(a,strike);
  step(421,{});
  assert.equal(b.hp,66);
  input(a,strike);
  step(50,{});
  assert.equal(b.hp,32);
});
console.log('PASS batched taps, cooldown, guard, direction and stale press');
for(const [name,ax,az,bx,bz,yaw,damage] of [
  ['exact range',0,0,0,-2.85,Math.PI,34],
  ['out of range',0,0,0,-2.86,Math.PI,0],
  ['behind at half a block',0,0,0,.5,Math.PI,0],
  ['side',0,0,1,0,Math.PI,0],
  ['open gate',0,6,0,8,0,34],
  ['wall',4,6,4,8,0,0],
  ['diagonal corner',2,7,3,6,Math.PI*.75,0],
  ['reverse corner',3,6,2,7,-Math.PI*.25,0],
  ['past corner',2,7,2.9,6,Math.PI*.75,34],
  ['across trunk',-97,-454,-97,-456,Math.PI,0]
])duel((a,b,place,step)=>{
  place(a,ax,az);place(b,bx,bz);
  const [attacker]=step(2000,{attack:true,yaw,damage:999});
  assert.equal(b.hp,100-damage,name);
  assert.deepEqual(attacker[16],damage?[b.id,damage,0]:null,name);
  step(519,{attack:true,yaw});
  assert.equal(b.hp,100-damage,name);
  step(1,{attack:true,yaw});
  assert.equal(b.hp,100-2*damage,name);
});
console.log('PASS reach, direction, gate, wall, diagonal corner both ways, trunk and 519/520 ms');

const north={z:-1,run:true},south={z:1,run:true};
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' vs '+b);
for(const ms of [50,150]) {
  // Duruş bir veya iki yönün gidiş dönüşü kadar gecikse de karşılıklı
  // adımlar simetrik kalmalı. Doğuş koruması geçince iki kılıç da vurur.
  for(const firstStops of [0,1,2])duel((a,b,place,step)=>{
    place(a,0,1.4);place(b,0,-1.4);
    step(2000);
    const center=(a.z+b.z)/2;
    step(ms,north,south);
    near(a.z+b.z,2*center);
    for(let t=0;t<400;t+=ms)step(ms,firstStops===1?{}:north,firstStops===2?{}:south);
    assert(a.z>b.z && a.z-b.z<2.85);
    if(!firstStops)near(a.z+b.z,2*center);
    step(ms,strike,strike);
    assert.deepEqual([a.hp,b.hp],[66,66]);
  });
  duel((a,b,place,step)=>{
    for(let t=0;t<1000;t+=ms)step(ms,north,south);
    assert(a.z<b.z,'held sprint passes');
    const z=a.z;
    step(ms,north,south);
    near(z-a.z,8.1*ms/1000);
  });
  duel((a,b,place,step)=>{
    step(ms,north,south);
    const x=a.x;
    step(ms,{x:1,run:true},south);
    near(a.x-x,8.1*ms/1000);
  });
  for(const mode of ['side','ally','standing','jump','walk','wall'])duel((a,b,place,step)=>{
    if(mode==='side')place(b,.5,-2);
    if(mode==='ally')b.team=a.team;
    if(mode==='wall'){place(a,4,8);place(b,4,6);}
    const z=a.z;
    step(ms,mode==='walk'?{z:-1}:north,mode==='standing'?{}:{...south,jump:mode==='jump'});
    const travel=(mode==='walk'?5.4:8.1)*ms/1000;
    near(z-a.z,mode==='wall'?Math.min(.3,travel):travel);
  });
}
console.log('PASS head-on sprints, staggered stops, mutual hit, pass, sidestep, ally, jump and wall');

// İki ayrı oyuncu son sunucu görüntüsünde sancağa 1,1 blok kalınca
// çubuğu bırakıyor. Gidiş ve dönüş gecikmesine 32 ms tepki süresi ekle.
let cases=0,misses=0;
for(const ms of [50,100,150])for(const firstView of [0,50,100])
for(const offset of [0,50,100,150,200,250,300,350,400])
for(const lagA of [0,80,160])for(const lagB of [0,80,160])duel((a,b,place,step)=>{
  const center=a.z;
  place(a,0,4.3);place(b,0,-4.3);
  let stopA=Infinity,stopB=Infinity,view=firstView;
  for(let t=0;t<=3500;t+=ms) {
    step(ms,t>=lagA && t<stopA?north:{},t>=offset+lagB && t<stopB?south:{});
    if(t>=view) {
      if(Math.abs(a.z-center)<1.1 && stopA===Infinity)stopA=t+2*lagA+32;
      if(Math.abs(b.z-center)<1.1 && stopB===Infinity)stopB=t+2*lagB+32;
      view=t+100;
    }
    if(t>=stopA && t>=stopB)break;
  }
  cases++;
  if(!Number.isFinite(stopA+stopB) || !(a.z>b.z && a.z-b.z<=2.85))misses++;
});
assert.equal(misses,0,'missed approaches out of '+cases);
console.log('PASS',cases,'approaches with independent delays and starts up to 400 ms apart');

for(let pause=350;pause<=750;pause+=50)duel((a,b,place,step)=>{
  place(a,0,4.3);place(b,0,-4.3);
  for(let t=0;t<=1200;t+=50) {
    const missing=t>pause && t<pause+550,z=a.z;
    step(50,missing?null:t>=1100?{}:north,t>=1200?{}:south);
    if(missing && t-pause>420)near(z,a.z);
  }
  assert(a.z>b.z && a.z-b.z<2.85);
  step(2000);
  const z=b.z;
  step(50,{},south);
  near(b.z-z,8.1*.05);
});
console.log('PASS 550 ms input gap, stale runner stops, opponent remains ahead, slowdown expires');

for(const [yaw,damage] of [[0,10],[Math.PI/3,10],[Math.PI/3+.001,34],[Math.PI,34]]) {
  duel((a,b,place,step)=>{
    const [attacker,defender]=step(2000,strike,{yaw,guard:true,attack:true,run:true});
    assert.equal(defender[14],1);
    assert.equal(b.hp,100-damage);
    assert.deepEqual(attacker[16],[b.id,damage,Number(damage===10)]);
    assert.equal(b.swing,0);
    assert.equal(a.hp,100);
  });
}
duel((a,b,place,step)=>{
  step(2000,strike);
  step(349,{guard:true,x:1,run:true});
  assert.equal(a.pace,PACE.walk);
  assert(!a.guard);
  step(1,shield);
  assert(a.guard);
  step(420,null);
  assert(a.guard);
  step(1,null);
  assert(!a.guard);
  step(1,{guard:'true'});
  assert(!a.guard);
});
console.log('PASS directional shield, attack lock, no sprint, recovery, expiry and invalid input');

duel((a,b,place,step)=>{
  step(500,strike);
  assert.equal(a.protectedUntil,0);
  assert.equal(b.hp,100);
  for(const delay of [900,520,520])step(delay,strike);
  assert.equal(b.hp,0);
  assert.equal(a.kills,1);
  assert.deepEqual(a.impact,[b.id,32,0]);
  step(3399,{},strike);
  assert(b.back);
  const [,fresh]=step(1,{},strike);
  assert.equal(b.hp,100);
  assert.deepEqual(fresh.slice(7,10),[0,0,0]);
  assert.deepEqual(fresh.slice(14),[0,1,null,0,0]);
  place(b,0,-2);
  step(880,strike);
  step(519,strike);
  assert.equal(b.hp,100);
  assert.equal(b.swing,0);
  step(1,strike);
  assert.equal(b.hp,66);
});
console.log('PASS lethal damage, 3400 ms respawn, ignored old attack and 1400 ms protection');

for(const guard of [false,true]) {
  let now=100000;
  const w=createWorld(()=>now);
  const p=w.join('fried-chiko',0,1,()=>{});
  try {
    for(let i=0;i<180 && !p.hit;i++) {
      now+=50;
      const bot=w.view(p).units.find(u=>u[10]);
      if(bot)w.input(p,{ticket:p.id,x:0,z:0,yaw:Math.atan2(bot[3]-p.x,bot[4]-p.z),guard});
      w.tick();
    }
    assert.equal(p.hp,guard?95:85);
    assert.deepEqual(w.view(p).units.find(u=>u[10])[16],[p.id,guard?5:15,+guard]);
  } finally {w.leave(p);}
}
console.log('PASS solo guard deals 15 damage, 5 against a raised shield');
