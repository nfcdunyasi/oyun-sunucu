'use strict';
// 50 ms'lik sabit sunucu adımları. Her deneme ayrı, boş bir cephede başlar.
const assert=require('node:assert/strict');
const {createWorld}=require('./conquest.cjs');

function scenario(run) {
  let now=100000;
  const w=createWorld(()=>now),players=[];
  function join(team) {
    const p=w.join(team,0,1,()=>{});
    players.push(p);
    return p;
  }
  function step(n) {
    for(let i=0;i<n;i++){now+=50;w.tick();}
  }
  try {run(w,join,step);}
  finally {for(const p of players)w.leave(p);}
}

for(const mode of ['exit','disconnect','defeat','ally'])scenario((w,join,step)=>{
  const a=join('A'),b=join('B'),c=join('C'),ally=join('A');
  const site=()=>w.view(b).sites[0], [,x,z]=site();
  const enter=p=>Object.assign(p,{x,z});
  enter(a);
  step(54);
  enter(b);enter(c);
  if(mode==='ally')enter(ally);
  step(10);
  assert.deepEqual(site().slice(3,7),['','A',90,1]);
  if(mode==='exit')a.x+=5;
  else if(mode==='defeat')a.back=Infinity;
  else {
    w.leave(a);
    assert(!site()[7].includes(a.id));
    assert.equal(site()[5],mode==='ally'?90:0);
  }
  step(10);
  const held=mode==='ally';
  assert.deepEqual(site().slice(3),held?['','A',90,1,[b.id,c.id,ally.id]]:['','',0,1,[b.id,c.id]]);
  if(!held)enter(mode==='disconnect'?join('A'):mode==='defeat'?ally:a);
  b.x+=5;c.x-=5;
  step(held?5:59);
  assert.equal(site()[3],'');
  step(1);
  assert.deepEqual(site().slice(3),['A','',0,0]);
  console.log('PASS three teams,',mode,'remaining ms',held?300:3000);
});

scenario((w,join,step)=>{
  const a=join('A'),ally=join('A'),b=join('B');
  const sites=w.view(a).sites;
  assert.equal(sites.length,202);
  for(const [i,[name,x,z]] of sites.entries()) {
    const site=()=>w.view(a).sites[i];
    for(const p of [a,ally])Object.assign(p,{x,z});
    Object.assign(b,{x:x+5,z});
    step(59);
    assert.equal(site()[3],'',name);
    step(1);
    assert.equal(site()[3],'A',name);
    const merit=Math.min(i+1,6);
    assert.equal(a.merit,merit);assert.equal(ally.merit,merit);
    a.x+=5;ally.x-=5;b.x=x;
    step(30);
    a.x=x;
    step(60);
    assert.deepEqual(site().slice(3,7),['A','B',50,1],name);
    a.x+=5;
    step(29);
    assert.equal(site()[3],'A',name);
    step(1);
    assert.deepEqual(site().slice(3),['B','',0,0],name);
    assert.deepEqual(w.view(a).sites,w.view(b).sites);
    assert.equal(b.merit,merit);
  }
  console.log('PASS 202 captures, defense pauses and recaptures, both teams agree');
});

const distance=(p,s)=>Math.hypot(p.x-s[1],p.z-s[2]);
scenario((w,join,step)=>{
  const guards=[join('A'),join('A'),join('A')],support=join('B');
  const sites=w.view(support).sites,base=sites[0],adana=sites.find(s=>s[0]==='Adana');
  for(const p of guards)Object.assign(p,{x:base[1],z:base[2]});
  step(60);
  // Yakındaki takım desteği varken oyuncu takımından ayrılmamalı.
  const aided=join('B');
  assert(distance(aided,base)<5);
  Object.assign(support,{x:adana[1]+4,z:adana[2]});
  const alone=join('C');
  assert(distance(alone,base)>9 && distance(alone,adana)>9);
  w.leave(support);
  assert(distance(join('D'),adana)<5);
  // Hiç tarafsız yer kalmazsa başkasının bölgesini ücretsiz devralma.
  for(const [,x,z] of sites.slice(1)){
    Object.assign(guards[0],{x,z});
    step(60);
  }
  Object.assign(guards[0],{x:base[1],z:base[2]});
  const last=join('E');
  assert(distance(last,base)<5);
  assert(w.view(last).sites.every(s=>s[3]==='A'));
  console.log('PASS allies, nearby enemies and fully claimed map');
});

for(const count of [1,2,3,7,11])scenario((w,join,step)=>{
  const guards=Array.from({length:count},()=>join('fried-chiko'));
  const [,x,z]=w.view(guards[0]).sites[0];
  for(const [i,p] of guards.entries()) {
    const angle=i*Math.PI*2/count;
    p.x=x+Math.sin(angle)*1.85;
    p.z=z+Math.cos(angle)*1.85;
  }
  step(60);
  const entrant=join('chicken-rice-crush');
  const sites=w.view(entrant).sites;
  const site=sites.reduce((a,b)=>distance(entrant,a)<distance(entrant,b)?a:b);
  assert.equal(site[0],count>=3?'Adana':'Anadolu');
  assert(Math.abs(distance(entrant,site)-4.3)<.001);
  assert.equal(sites[0][3],'fried-chiko');
  assert.equal(sites.filter(s=>s[3]).length,1);
  const index=sites.indexOf(site);
  let arrival,hits=0,ms=0;
  while(ms<5000) {
    for(const p of [...guards,entrant]) {
      const moving=p===entrant && distance(p,site)>1;
      const other=p===entrant?guards.filter(q=>!q.back).sort((a,b)=>
        Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]:entrant;
      const {x,z}=moving?{x:site[1],z:site[2]}:other||p;
      const yaw=Math.atan2(x-p.x,z-p.z);
      w.input(p,{ticket:p.id,x:moving?Math.sin(yaw):0,z:moving?Math.cos(yaw):0,yaw,attack:!moving});
    }
    const swing=entrant.swing;
    step(1);ms+=50;
    if(!arrival && distance(entrant,site)<=3.25)arrival=ms;
    if(entrant.swing!==swing && entrant.impact)hits++;
    if(entrant.back || w.view(entrant).sites[index][3]===entrant.team)break;
  }
  assert.equal(arrival,200);
  assert.equal(ms,count===1?4750:count===2?1700:3150);
  assert.equal(hits,count===1?3:count===2?2:0);
  assert.equal(!!entrant.back,count===2);
  if(!entrant.back)assert.equal(w.view(entrant).sites[index][3],entrant.team);
  if(count>=3) {
    assert.equal(w.view(entrant).sites[0][3],'fried-chiko');
    // Başka bir işletme Adana'yı kullanamaz. Aynı işletme kendi toprağında doğar.
    assert(distance(join('C'),site)>9);
    assert(distance(join(entrant.team),site)<5);
  }
  console.log('PASS guards',count,site[0],arrival,'ms to circle,',ms,'ms to',entrant.back?'defeat':'capture');
});
