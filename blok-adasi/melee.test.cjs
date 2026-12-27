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
  try {test(a,b,place,step);} finally {w.leave(a);w.leave(b);}
}

const strike={attack:true};
const shield={guard:true};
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
  ['across trunk',0,-71,0,-73,Math.PI,0]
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
