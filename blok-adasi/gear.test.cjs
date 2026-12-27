// node blok-adasi/gear.test.cjs — Anadolu'da 50 ms adımlarla sabit düellolar
'use strict';
const assert=require('node:assert/strict');
const {rankOf}=require('./client.js');
const {createWorld}=require('./conquest.cjs');
function match(first,second,delay,reverse=false) {
  let now=100000;
  const w=createWorld(()=>now);
  const join=i=>w.join('direkt',i,i,()=>{},i?second:first);
  const [a,b]=reverse?[join(1),join(0)].reverse():[join(0),join(1)];
  const [,x,z]=w.view(a).sites[0];
  Object.assign(a,{x,z});Object.assign(b,{x,z:z-2});
  now+=2000;
  const start=now;
  const action=(p,yaw,attack)=>w.input(p,{ticket:p.id,x:0,z:0,yaw,attack});
  const hits=[],reply=[];
  try {
    for(;now-start<6000 && !a.back && !b.back;now+=50){
      action(a,Math.PI,true);action(b,0,now-start>=delay);
      w.tick();
      if(b.hit===now)hits.push([now-start,b.hp]);
      if(a.hit===now)reply.push([now-start,a.hp]);
    }
    assert.deepEqual(w.view(a).units,w.view(b).units);
    return {hits,reply};
  } finally {w.leave(a);w.leave(b);}
}

// Her eşleşmede ilk vuruş, yenilgi zamanı ve 600 ms sonra verilen karşılık sayısı.
for(const [first,second,damage,finish,count] of [
  [0,0,34,1100,1], [0,1,28,1650,2], [1,0,38,1700,3], [1,1,32,2550,3]
]) {
  const late=match(first,second,600);
  assert.equal(100-late.hits[0][1],damage);
  assert.deepEqual(late.hits.at(-1),[finish,0]);
  assert.equal(late.reply.length,count);
  for(const delay of [0,300,600]) {
    const direct=match(first,second,delay);
    assert.deepEqual(direct,match(first,second,delay,true));
    if(!delay && first===second)assert.deepEqual(direct.hits,direct.reply);
  }
  console.log('PASS',first,'vs',second,damage,'damage',finish,'ms',count,'replies');
}
{
  let now=100000;
  const w=createWorld(()=>now);
  const a=w.join('direkt',0,1,()=>{},1),b=w.join('direkt',1,2,()=>{},1);
  const [,x,z]=w.view(a).sites[0];
  Object.assign(a,{x,z});Object.assign(b,{x,z:z-2});
  function hit(delay,guard) {
    now+=delay;
    w.input(a,{ticket:a.id,x:0,z:0,yaw:Math.PI,attack:true,kit:0,merit:6,damage:100});
    w.input(b,{ticket:b.id,x:0,z:0,yaw:0,guard});
    w.tick();
  }
  try {
    hit(2000,true);
    assert.equal(b.hp,83);
    assert.deepEqual(w.view(a).units[0].slice(16),[[b.id,17,1],1,0]);
    hit(849,false);
    assert.equal(b.hp,83);
    hit(1,false);
    assert.equal(b.hp,51);
    hit(850,false);
    hit(850,false);
    assert.equal(b.hp,0);
    assert.equal(a.merit,1);
    assert.equal(rankOf(a.merit).name,'Onbaşı');
    now+=3400;w.tick();
    assert.equal(b.kit,1);
    assert.equal(b.hp,100);
    Object.assign(b,{x,z:z-2});
    // Rütbesi daha yüksek oyuncu da aynı hasarı verir.
    hit(1400,false);
    assert.equal(b.hp,68);
    assert.deepEqual(w.view(b).units[0].slice(17),[1,1]);
    for(const delay of [479,1]) {
      now+=delay;
      w.input(a,{ticket:a.id,x:0,z:0,yaw:Math.PI,guard:true});
      w.tick();
      assert.equal(a.guard,delay===1);
    }
  } finally {w.leave(a);w.leave(b);}
}
console.log('PASS shield, 849/850 ms, input tampering, armour after respawn and no rank bonus');

{
  let now=100000;
  const world=createWorld(()=>now);
  const join=(team,kit)=>world.join('direkt',team,0,()=>{},kit);
  const a=join(0,'1'),ally=join(0,1),away=join(0,99),rival=join(1,-1);
  assert.deepEqual([a,ally,away,rival].map(p=>p.kit),[0,1,0,0]);
  const sites=world.view(a).sites;
  const step=n=>{for(let i=0;i<n;i++){now+=50;world.tick();}};
  try {
    for(let i=0;i<7;i++) {
      const [,x,z]=sites[i];
      for(const p of [a,ally])Object.assign(p,{x,z});
      step(59);
      assert.equal(a.merit,Math.min(i,6));
      step(5);
      assert.equal(a.merit,Math.min(i+1,6));
      assert.equal(ally.merit,a.merit);
      assert.equal(away.merit,0);
      assert.equal(rival.merit,0);
    }
    assert.deepEqual([0,1,2,3,5,6].map(n=>rankOf(n).name),
      ['Nefer','Onbaşı','Onbaşı','Çavuş','Çavuş','Yüzbaşı']);
    world.leave(a);
    const fresh=join(0,1);
    assert.equal(fresh.merit,0);
    world.leave(fresh);
  } finally {for(const p of [a,ally,away,rival])world.leave(p);}
}
console.log('PASS capture credit only in circle, rank thresholds and cap, fresh session');

// Son darbeler aynı adımda gelirse iki oyuncu da bir kez puan alır.
{
  let now=100000;
  const w=createWorld(()=>now);
  const a=w.join('direkt',0,0,()=>{},1),b=w.join('direkt',1,1,()=>{},1);
  const [,x,z]=w.view(a).sites[0];
  Object.assign(a,{x,z});Object.assign(b,{x,z:z-2});
  try {
    for(const delay of [2000,850,850,850]) {
      now+=delay;
      for(const p of [a,b])w.input(p,{ticket:p.id,x:0,z:0,yaw:p===a?Math.PI:0,attack:true});
      w.tick();
    }
    for(const p of [a,b])assert.deepEqual([p.hp,p.kills,p.merit,p.impact[1]],[0,1,1,4]);
    now+=3400;w.tick();
    for(const p of [a,b])assert.deepEqual([p.hp,p.kills,p.merit,p.kit,p.impact],[100,1,1,1,null]);
  } finally {w.leave(a);w.leave(b);}
}
console.log('PASS simultaneous defeats, one credit each, both ranks retained on respawn');
