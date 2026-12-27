'use strict';
// Yalnız bu testin oluşturduğu geçici dizinlerde oku ve yaz.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {setTimeout:wait}=require('node:timers/promises');
const {createWorld}=require('./conquest.cjs');
const {businesses}=require('./client.js');
const red='fried-chiko',blue='chicken-rice-crush';
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ada-territory-'));
const file=path.join(root,'owners.json'),copy=path.join(root,'owners.backup.json');

function start(dir=root) {
  let now=100000;
  const w=createWorld(()=>now,dir),players=[];
  const join=team=>{
    const p=w.join(team,0,1,()=>{});
    players.push(p);
    return p;
  };
  const step=n=>{for(let i=0;i<n;i++){now+=50;w.tick();}};
  const view=(p=players[0])=>w.view(p);
  function enter(p,i) {
    const [,x,z]=view().sites[i];
    Object.assign(p,{x,z});
  }
  async function until(status) {
    for(let i=0;i<400 && view().territory!==status;i++)await wait(5);
    assert.equal(view().territory,status);
  }
  return {join,step,view,enter,until,close:()=>players.forEach(w.leave)};
}

async function allSites() {
  const t=start(),teams=Object.keys(businesses);
  const players=Array.from({length:28},(_,i)=>t.join(teams[i%teams.length]));
  players.forEach(t.enter);
  t.step(59);
  assert.deepEqual(fs.readdirSync(root),[]);
  t.step(1);
  for(let i=players.length;i<t.view().sites.length;i+=players.length) {
    players.slice(0,t.view().sites.length-i).forEach((p,j)=>t.enter(p,i+j));
    t.step(60);
  }
  const before=t.view();
  assert.equal(before.sites.filter(s=>s[3]).length,202);
  assert.equal(before.territory,'saving');
  for(const [i,p] of players.entries()) {
    assert.equal(before.sites[i][3],p.team);
    assert.deepEqual(t.view(p).sites,before.sites);
  }
  t.close();
  await t.until('saved');
  assert.equal(fs.readFileSync(file,'utf8'),fs.readFileSync(copy,'utf8'));
  const data=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.deepEqual(Object.keys(data).sort(),['checksum','owners','version']);
  assert.deepEqual(data.owners,Object.fromEntries(before.sites.map(s=>[s[0],s[3]])));

  const restored=start(),p=restored.join(teams[3]);
  assert.deepEqual(restored.view().sites,before.sites);
  const [,x,z]=before.sites[3];
  assert(Math.abs(Math.hypot(p.x-x,p.z-z)-4.3)<1e-6);
  assert.deepEqual([p.hp,p.merit,p.kills],[100,0,0]);
  restored.close();
  console.log('PASS 202 claims (28 concurrent), six teams, identical map, home spawn, no personal state');
}

async function recovery() {
  const good=fs.readFileSync(file,'utf8');
  // Sözdizimi geçerli olduğu halde değiştirilmiş takım kodu kabul edilmez.
  fs.writeFileSync(file,good.replace(red,blue));
  let t=start();
  t.join(red);
  assert.equal(t.view().sites[0][3],red);
  t.step(1);
  await t.until('saved');
  assert.equal(fs.readFileSync(file,'utf8'),good);
  t.close();
  fs.writeFileSync(copy,'{"version":');
  t=start();
  t.join(blue);
  t.step(1);
  await t.until('saved');
  assert.equal(fs.readFileSync(copy,'utf8'),good);
  t.close();
  fs.writeFileSync(file,'{}');
  fs.writeFileSync(copy,'[]');
  t=start();
  const p=t.join(red);
  assert.equal(t.view().territory,'error');
  assert(t.view().sites.every(s=>!s[3]));
  t.enter(p,0);t.step(60);
  assert.equal(t.view().sites[0][3],red);
  assert.equal(t.view().territory,'error');
  assert.equal(fs.readFileSync(file,'utf8'),'{}');
  assert.equal(fs.readFileSync(copy,'utf8'),'[]');
  t.close();
  console.log('PASS primary and backup repair, two damaged files preserved, play continues');
}

async function interrupted() {
  const dir=path.join(root,'round');
  const t=start(dir),a=t.join(red),b=t.join(blue),guest=t.join('not-a-business');
  assert.equal(t.view(guest).territory,'session');
  // İlk anlık görüntüyü diske yazdıktan sonra adını değiştirmeden beklet.
  // Bu sırada tamamlanan ikinci fetih eski kaydın arkasından yazılmalı.
  let release,started;
  const gate=new Promise(resolve=>{release=resolve;});
  const pending=new Promise(resolve=>{started=resolve;});
  const timeout=setTimeout(started,3000,null);
  const rename=fs.promises.rename;
  fs.promises.rename=async (temp,target)=>{
    started(temp);
    await gate;
    return rename(temp,target);
  };
  try {
    t.enter(a,0);t.enter(guest,1);t.step(60);
    const temp=await pending;
    assert(temp);
    assert.deepEqual(JSON.parse(fs.readFileSync(temp,'utf8')).owners,{Anadolu:red});
    t.enter(a,2);t.enter(b,0);t.step(60);
    t.enter(b,2);t.step(20);
    assert.equal(t.view().sites[2][6],1);
    a.x+=6;
    t.step(54);
    assert.equal(t.view().sites[2][5],90);
    assert.equal(t.view().territory,'saving');
  } finally {
    clearTimeout(timeout);
    fs.promises.rename=rename;
    t.close();
    release();
  }
  await t.until('saved');
  const data=JSON.parse(fs.readFileSync(path.join(dir,'owners.json'),'utf8'));
  assert.deepEqual(data.owners,{'Anadolu':blue,'Kuzey':red});
  const next=start(dir);
  next.join(red);
  assert.deepEqual(next.view().sites[2].slice(3),[red,'',0,0]);
  assert.equal(next.view().sites[1][3],'');
  assert.equal(next.view().sites[0][3],blue);
  next.close();
  console.log('PASS latest recapture wins, no partial claim, no arbitrary source saved');
}

async function retry() {
  const dir=path.join(root,'retry'),t=start(dir);
  const p=t.join(red);
  fs.writeFileSync(dir,'blocked');
  t.enter(p,0);t.step(60);
  await t.until('error');
  assert.equal(t.view().sites[0][3],red);
  assert.equal(fs.readFileSync(dir,'utf8'),'blocked');
  fs.unlinkSync(dir);
  t.step(99);
  assert.equal(t.view().territory,'error');
  t.step(1);
  await t.until('saved');
  t.close();
  const next=start(dir);
  next.join(blue);
  assert.equal(next.view().sites[0][3],red);
  next.close();
  console.log('PASS write failure reported and retried after 5 seconds');
}

(async()=>{
  await allSites();
  await recovery();
  await interrupted();
  await retry();
})().catch(e=>{console.error(e);process.exitCode=1;})
  .finally(()=>fs.rmSync(root,{recursive:true,force:true}));
