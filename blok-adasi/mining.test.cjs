// Node-only regression test. Run the island module in isolation, without starting the lobby.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const source=readFileSync(join(__dirname,'../server.js'),'utf8');
const client=readFileSync(join(__dirname,'client.js'),'utf8');
const moduleSource=source.slice(source.indexOf('var require_blokAdasi ='),source.indexOf('var require_tahta ='));
const shared=client.slice(client.indexOf('// ==GEN=='),client.indexOf('/* ============================ stil'));
const {baGen,oreIndex,findSignal,bearing,isSolid,PTS,HARD,GOT_TYPES}=Function(shared+';return {baGen,oreIndex,findSignal,bearing,isSolid,PTS,HARD,GOT_TYPES}')();
const build=Function('__commonJS','require_shared','Math','Date','setInterval','clearInterval','setTimeout','clearTimeout',moduleSource+';return require_blokAdasi;');
let seed;
const loadModule=def=>{
  const m={};
  Object.values(def)[0]({},m);
  return m.exports;
};
const stubShared=()=>({Scoreboard:class{add(){} list(){return [];}}});
const game=build(loadModule,stubShared,Object.assign(Object.create(Math),{random:()=>seed/2e9}),Date,setInterval,clearInterval);
const players=Array.from({length:12},(_,i)=>({id:i+1}));
const api={players:()=>players,hostId:()=>1,isConnected:()=>true,update(){},nickname:String,setTimer(){},clearTimer(){}};
assert.deepEqual(PTS,{17:1,18:2,7:4,19:7,8:12,14:5});
for(const yaw of [0,Math.PI/2,-Math.PI/2,Math.PI]){
  assert(Math.abs(bearing(Math.sin(yaw),Math.cos(yaw),yaw))<1e-5);
  assert(Math.abs(bearing(-Math.cos(yaw),Math.sin(yaw),yaw)-Math.PI/2)<1e-5);
}
// A nearby chest must not distract from a vein, even if it was the last target.
const testWorld=new Uint8Array(64*64*40);
const chest=64*64*9+64+2, coal=64*64*9+64+15;
const origin={x:1.5,y:8,z:1.5};
testWorld[chest]=14;testWorld[coal]=17;
const testSites=oreIndex(testWorld);
assert.equal(findSignal(testWorld,testSites,origin,chest).i,coal);
assert(findSignal(testWorld,testSites,{...origin,x:15.2,y:11}).aligned);
assert(!findSignal(testWorld,testSites,{...origin,x:14.99,y:11}).aligned);
testWorld[coal]=0;
assert.equal(findSignal(testWorld,testSites,origin).i,chest);
testWorld[chest]=0;
assert.equal(findSignal(testWorld,testSites,origin),null);
// Prefer another vertical route on the surface, but keep a signal in a tunnel.
const capped=chest+1;
testWorld[capped]=8;
testWorld[capped+4096]=38;
testWorld[coal]=17;
testWorld[chest]=14;
const volcanicSites=oreIndex(testWorld);
assert.equal(findSignal(testWorld,volcanicSites,origin,capped,true).i,coal);
assert.equal(findSignal(testWorld,volcanicSites,origin,capped,false).i,capped);
testWorld[coal]=0;
assert.equal(findSignal(testWorld,volcanicSites,origin,null,true).i,capped);
// The eye determines signal range, but the depth label counts from the feet.
const Compass=Function(shared+';return class {'+
  client.slice(client.indexOf('  syncing() {'),client.indexOf('  /* ---------- sunucudan gelen görünüm'))+
  client.slice(client.indexOf('  setLocal(i, t)'),client.indexOf('  predictBlock('))+
  client.slice(client.indexOf('  detect() {'),client.indexOf('  pop(text, gem)'))+'}')();
const compass=Object.assign(new Compass(),{
  el:{det:{style:{setProperty(){}}},ore:{},depth:{},bearing:{style:{}}},
  snd:{play(){}},cam:{yaw:0},view:{phase:'play'},map:0,
  wb:new Uint8Array(64*64*40),sites:new Set()
});
for(const y of [12,12.2,12.95]){
  compass.me={x:2.5,y,z:3.5};
  for(const [delta,label] of [[-1,'1 aşağı'],[0,'Aynı seviye'],[1,'1 yukarı'],[2,'2 yukarı']]){
    const i=(12+delta)*4096+3*64+5;
    compass.wb[i]=17;
    compass.sites.add(i);
    compass.detect();
    assert.equal(compass.el.depth.textContent,'3 blok · '+label,'feet at '+y+', offset '+delta);
    compass.wb[i]=0;
    compass.sites.clear();
  }
}
// Descend one layer without leaving the shaft, before the 200 ms refresh.
const below=10*4096+3*64+2;
compass.wb[below]=8;
compass.sites.add(below);
compass.stepCompass(1/60);
assert.equal(compass.el.depth.textContent,'Altında · 2 blok');
compass.me.y=11.95;
compass.stepCompass(1/60);
assert.equal(compass.el.depth.textContent,'Altında · 1 blok');
assert.equal(compass.el.bearing.textContent,'↓');
console.log('PASS compass depth during jumps and descent');

// Losing the last ore can reveal a chest or leave no signal. Cross the
// 15-block boundary and back inside one cell, before the next periodic scan.
for(const hz of [30,60,120])for(const chestNearby of [false,true])for(const type of [17,14]){
  const last=11*4096+30*64+18, edge=last+13, nearby=last-6;
  const wb=new Uint8Array(64*64*40);
  wb[last]=8;
  wb[edge]=type;
  if(chestNearby)wb[nearby]=14;
  const r=Object.assign(new Compass(),{
    wb,sites:oreIndex(wb),map:0,me:{x:16.45,y:10,z:30.5},view:{phase:'play'},
    el:{det:{style:{setProperty(){}}},ore:{},depth:{},bearing:{style:{}}},
    snd:{play(){}},cam:{yaw:0},markDirty(){}
  });
  const step=()=>r.stepCompass(1/hz);
  step();
  assert.equal(r.signalTarget.i,last);
  r.setLocal(last,0);
  step();
  const fallback=chestNearby?'Sandık +5':'Sinyal yok';
  assert.equal(r.el.ore.textContent,fallback);
  r.me.x=16.5;
  step();
  assert.equal(r.signalTarget?.i,chestNearby && type===14?nearby:edge,'enter range on the first frame');
  assert(!r.el.det.className.includes('quiet'));
  assert.equal(r.el.bearing.style.transform,chestNearby && type===14?'rotate(0deg)':'rotate(-180deg)');
  r.me.x=16.45;
  step();
  assert.equal(r.el.ore.textContent,fallback,'leave range on the first frame');
}
console.log('PASS last ore, chest fallback and same-cell range crossings at 30/60/120 Hz');

function checkSpawns(v,w) {
  for(const [k,[x,y,z]] of v.ps.entries()){
    const key='map '+v.map+' seed '+v.seed+' player '+k;
    const floor=((y-1)*w.D+Math.floor(z))*w.W+Math.floor(x);
    assert(y>w.SEA+1 && isSolid(w.b[floor]) && w.b[floor]!==38,key+' ground');
    assert(!isSolid(w.b[floor+w.W*w.D]) && !isSolid(w.b[floor+2*w.W*w.D]),key+' clearance');
    for(const [u,,vZ] of v.ps.slice(0,k)){
      assert((x-u)**2+(z-vZ)**2>=36,key+' too close');
    }
  }
}

// Keep the end timer queued while a packet or a fuse reaches the deadline.
function checkDeadline(offset,mode){
  let now=1000,end,fuse;
  const rng=Object.assign(Object.create(Math),{random:()=>194813/2e9});
  const sim=build(loadModule,stubShared,rng,{now:()=>now},()=>1,()=>{},
    fn=>{fuse=fn;return 2},()=>{});
  const g=sim.create({...api,players:()=>players.slice(0,2),setTimer(fn){end=fn;return 1}});
  try {
    g.start();
    const {seed,map}=g.view(1), w=baGen(seed,map);
    const send=(id,action,p={})=>g.handle(id,action,{seed,...p},{isHost:id===1});
    send(1,'loaded');send(2,'loaded');send(1,'go');
    const v=g.view(1),i=w.b.indexOf(8);
    assert(i>=0);
    const pos={x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5};
    for(const id of [1,2]) send(id,'pos',pos);
    const stale={seed:seed-1};
    if(mode==='stale'){
      send(2,'pos',{...pos,x:pos.x+1,...stale});
      assert.equal(g.view(2).ps[1][0],pos.x);
    }
    const diamond={i,expected:8};
    if(mode==='replace' || mode==='fuse'){
      send(1,'dig',diamond);
      if(mode==='replace') {
        send(1,'put',{i,b:20+v.players[0].c,...stale});
        assert.equal(g.view(2).en,1);
        send(1,'put',{i,b:20+v.players[0].c});
      } else {
        now=v.endsAt+offset-1700;
        send(1,'tnt',{i,...stale});
        assert.equal(g.view(2).tnt,2);
        assert.equal(g.view(1).tnt,2);
        send(1,'tnt',{i});
        assert(fuse);
      }
      assert.equal(g.view(1).en,2);
    }
    now=v.endsAt+offset;
    if(mode==='fuse')fuse();
    else send(2,'dig',mode==='stale'?{...diamond,...stale}:diamond);
    const live=g.view(1);
    end();
    const final=g.view(1).results;
    assert.equal(final.find(p=>p.id===2).total,mode==='dig' && offset<0 ? 12 : 0);
    if(mode==='replace')assert.equal(live.en,2,'late dig destroyed replacement');
    if(mode==='fuse')assert.equal(live.en>2,offset<0,'late blast changed the world');
    for(const row of final)assert.equal(row.total,live.players.find(p=>p.id===row.id).s);
  } finally {g.dispose()}
}
for(const offset of [-1,0,50]){
  checkDeadline(offset,'dig');
  checkDeadline(offset,'fuse');
}
checkDeadline(-1,'replace');
checkDeadline(-1,'stale');
console.log('PASS deadline, delayed fuse, prior round packets and replaced ore');

function checkResultSync(m,k) {
  let now=1000,end,deliveries=0,last;
  const rng=Object.assign(Object.create(Math),{random:()=>(194813+k*17891231)/2e9});
  const sim=build(loadModule,stubShared,rng,{now:()=>now},()=>1,()=>{});
  const g=sim.create({...api,players:()=>players.slice(0,2),
    setTimer(fn,ms){
      const due=now+ms;
      end=()=>{end=null;now=due;fn()};
      return 1;
    },
    clearTimer(){end=null},
    update(){deliveries++;last=g.view(2)}
  });
  try {
    g.start();
    g.handle(1,'map',{m},{isHost:true});
    const {seed}=last, i=baGen(seed,m).b.indexOf(8);
    assert(i>=0);
    const send=(id,action,p={})=>g.handle(id,action,{seed,...p},{isHost:id===1});
    send(1,'loaded');send(2,'loaded');send(1,'go');
    now=last.endsAt-1;
    send(2,'pos',{x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
    send(2,'dig',{i,expected:8});
    end();
    const original=structuredClone(last.results);
    assert.equal(original[0].total,12);
    assert.equal(original[0].id,2);
    // The socket stays open, but this client misses the one final update.
    deliveries=0;
    send(2,'sync',{seed:seed-1});
    assert.equal(deliveries,0);
    assert(!end);
    for(let n=0;n<12;n++)send(1+n%2,'sync',{from:0});
    const finishedAt=now;
    assert.equal(deliveries,0);
    assert(end,'no result reply scheduled');
    end();
    assert.equal(now-finishedAt,120);
    assert.equal(deliveries,1);
    assert.deepEqual(last.results,original);
    assert(!end);
    now+=5000;
    send(2,'sync');
    assert(end);
    send(1,'restart');
    assert(!end,'no deferred final in the next round');
    assert.equal(last.phase,'ready');
    assert.deepEqual(last.players.map(p=>p.s),[0,0]);
  } finally {g.dispose()}
}
for(let m=0;m<5;m++)for(let k=0;k<(process.env.EXTRA_SEEDS?20:1);k++)checkResultSync(m,k);
console.log('PASS last-millisecond diamond, missed results, batched sync and restart');

function checkReadyRecovery(m,k) {
  let random=194813+k*17891231,pending,views=0,last;
  const rng=Object.assign(Object.create(Math),{random:()=>random/2e9});
  const sim=build(loadModule,stubShared,rng,Date,()=>1,()=>{});
  const g=sim.create({...api,players:()=>players.slice(0,2),
    setTimer(fn,ms){pending={fn,ms};return 1},clearTimer(){pending=null},
    update(){views++;last=g.view(2)}
  });
  const send=(id,action,seed=last.seed,data={})=>g.handle(id,action,{seed,...data},{isHost:id===1});
  const flush=()=>{if(pending?.ms===120){const fn=pending.fn;pending=null;fn()}};
  const mine=()=>{
    const i=baGen(last.seed,m).b.indexOf(8);
    assert(i>=0);
    send(2,'pos',last.seed,{x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
    send(2,'dig',last.seed,{i,expected:8});
    return g.view(2).players[1].s;
  };
  try {
    g.start();
    send(1,'map',last.seed,{m});
    send(1,'loaded');send(2,'loaded');send(1,'go');
    const old=last.seed;
    assert.equal(mine(),12);
    send(1,'end');
    random+=11;
    send(1,'restart');
    const next=last.seed;
    assert.notEqual(old,next);
    send(1,'loaded');send(1,'go');
    assert.deepEqual(last.waiting,['2']);
    views=0;
    // A stale acknowledgement must never mark this player ready.
    send(2,'loaded',old);
    assert.equal(views,0);
    for(let i=0;i<12;i++)send(2,'sync',old,{from:22});
    flush();
    assert.equal(views,1,'coalesce requests for the new island');
    assert.equal(last.seed,next);
    assert.equal(last.phase,'ready');
    assert(last.requested && !last.loaded);
    assert.deepEqual(last.waiting,['2']);
    assert.deepEqual(last.players.map(p=>p.s),[0,0]);
    // Simulate the guest loading the right island but not receiving confirmation.
    send(1,'cancel');
    send(2,'loaded');
    views=0;
    for(let i=0;i<12;i++)send(2,'loaded');
    flush();
    assert.equal(views,1,'replace the missing acknowledgement once');
    assert(last.loaded && !last.waiting.length && !last.requested);
    send(2,'sync',old);
    send(1,'go');
    assert.equal(last.phase,'play');
    assert.equal(pending.ms,last.endsAt-last.startAt);
    const timer=pending;
    send(2,'sync',old);
    assert.equal(pending,timer);
    assert.equal(mine(),12);
  } finally {g.dispose()}
}
for(let m=0;m<5;m++)for(let k=0;k<(process.env.EXTRA_SEEDS?20:1);k++)checkReadyRecovery(m,k);
console.log('PASS missed new island, repeated acknowledgement, start barrier and fresh diamond');

function checkMapReplay(map,k) {
  let random=194813+k*17891231;
  const rng=Object.assign(Object.create(Math),{random:()=>random/2e9});
  const sim=build(loadModule,stubShared,rng,Date,()=>1,()=>{});
  const g=sim.create({...api,players:()=>players.slice(0,2),setTimer(){return 1}});
  const send=(id,action,p)=>g.handle(id,action,p,{isHost:id===1});
  try {
    g.start();
    const first=g.view(1);
    const old={seed:first.seed,fromMap:first.mapOpt,m:(map+1)%5};
    random+=11;
    send(1,'map',old);
    const middle=g.view(1);
    random+=19;
    send(1,'map',{seed:middle.seed,fromMap:middle.mapOpt,m:map});
    const current=g.view(1);
    assert.equal(current.map,map);
    const {seed}=current;
    send(1,'loaded',{seed});
    send(1,'go',{seed});
    assert.deepEqual(g.view(1).waiting,['2']);
    // A delayed replay must not replace the island or cancel the start.
    random+=31;
    send(1,'map',old);
    const v=g.view(1);
    assert.equal(v.seed,seed);
    assert.equal(v.map,map);
    assert(v.requested && v.loaded);
    send(2,'loaded',{seed});
    const guest=g.view(2);
    assert.equal(guest.phase,'play');
    assert.equal(guest.seed,seed);
    assert.equal(guest.startAt,g.view(1).startAt);
    const i=baGen(seed,map).b.indexOf(8);
    assert(i>=0);
    send(2,'pos',{seed,x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
    send(2,'dig',{seed,i,expected:8});
    assert.equal(g.view(1).players[1].s,12);
  } finally {g.dispose()}
}
for(let m=0;m<5;m++)for(let k=0;k<(process.env.EXTRA_SEEDS?20:1);k++)checkMapReplay(m,k);
console.log('PASS delayed selection preserves the latest map, waiting players and diamond score');

function checkDurationReplay(map,k) {
  const random=194813+k*17891231;
  const rng=Object.assign(Object.create(Math),{random:()=>random/2e9});
  const sim=build(loadModule,stubShared,rng,Date,()=>1,()=>{});
  let pending,updates=0;
  const g=sim.create({...api,players:()=>players.slice(0,2),update(){updates++},
    setTimer(fn,ms){pending={fn,ms};return 1},clearTimer(){pending=null}});
  const send=(id,action,p)=>g.handle(id,action,p,{isHost:id===1});
  try {
    g.start();
    send(1,'map',{m:map});
    const {seed,durVersion}=g.view(1);
    send(1,'loaded',{seed});
    send(2,'loaded',{seed});
    const old={seed,durVersion,m:3};
    assert(!pending);
    send(1,'dur',old);
    assert.equal(g.view(2).dur,3);
    // Lose the guest's first update. Deliver one more without reloading the map.
    assert.equal(pending.ms,120);
    updates=0;
    const notify=pending.fn;
    pending=null;
    notify();
    assert.equal(updates,1);
    assert(!pending);
    assert.equal(g.view(2).dur,3);
    send(1,'dur',{seed:seed-1,durVersion:g.view(1).durVersion,m:8});
    assert.equal(g.view(2).dur,3);
    send(1,'go',{seed,durVersion});
    assert.equal(g.view(1).phase,'ready','stale start must not start a new duration');
    send(2,'unload',{seed});
    const final=k%2===0?5:8;
    send(1,'dur',{seed,durVersion:g.view(1).durVersion,m:final});
    send(1,'go',{seed,durVersion:g.view(1).durVersion});
    send(1,'dur',old);
    assert(g.view(1).requested,'late duration must preserve a pending start');
    send(2,'loaded',{seed});
    const v=g.view(1),guest=g.view(2);
    assert.equal(v.phase,'play');
    assert.equal(v.dur,final);
    assert.equal(v.endsAt-v.startAt,final*60000);
    assert.equal(pending.ms,final*60000);
    assert.equal(guest.startAt,v.startAt);
    assert.equal(guest.endsAt,v.endsAt);
    const i=baGen(seed,map).b.indexOf(8);
    assert(i>=0);
    send(2,'pos',{seed,x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
    send(2,'dig',{seed,i,expected:8});
    assert.equal(g.view(1).players[1].s,12);
  } finally {g.dispose()}
}
for(let m=0;m<5;m++)for(let k=0;k<(process.env.EXTRA_SEEDS?20:1);k++)checkDurationReplay(m,k);
console.log('PASS duration recovery, delayed choices, shared clock and diamond score');

function checkStartReplay(map,k) {
  const rng=Object.assign(Object.create(Math),{random:()=>(194813+k*17891231)/2e9});
  const sim=build(loadModule,stubShared,rng,Date,()=>1,()=>{});
  let timer;
  const g=sim.create({...api,players:()=>players.slice(0,2),
    setTimer(fn,ms){timer=ms;return 1},clearTimer(){timer=null}});
  const send=(id,action,p)=>g.handle(id,action,p,{isHost:id===1});
  try {
    g.start();
    send(1,'map',{m:map});
    const {seed,durVersion}=g.view(1);
    const current=()=>({seed,durVersion,startVersion:g.view(1).startVersion});
    send(1,'loaded',{seed});
    const go=current();
    send(1,'go',go);
    assert(g.view(2).requested);
    const cancel=current();
    send(1,'cancel',cancel);
    send(1,'go',go);
    assert(!g.view(1).requested,'old start must not undo cancellation');
    const next=current();
    send(1,'go',next);
    send(1,'cancel',cancel);
    assert(g.view(1).requested,'old cancel must not undo a fresh start');
    send(2,'loaded',{seed});
    send(1,'go',next);
    assert.equal(g.view(1).phase,'ready');
    assert.equal(timer,120);
    send(1,'go',current());
    const v=g.view(1),guest=g.view(2);
    assert.equal(v.phase,'play');
    assert.equal(timer,300000);
    assert.equal(v.endsAt-v.startAt,timer);
    assert.deepEqual([guest.startAt,guest.endsAt],[v.startAt,v.endsAt]);
    const i=baGen(seed,map).b.indexOf(8);
    assert(i>=0);
    send(2,'pos',{seed,x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
    send(2,'dig',{seed,i,expected:8});
    assert.equal(g.view(1).players[1].s,12);
  } finally {g.dispose()}
}
for(let m=0;m<5;m++)for(let k=0;k<(process.env.EXTRA_SEEDS?20:1);k++)checkStartReplay(m,k);
console.log('PASS delayed start, cancel, last guest, single clock and diamond score');

function checkHostHandoff(map,k,legacy) {
  const rng=Object.assign(Object.create(Math),{random:()=>(194813+k*17891231)/2e9});
  const sim=build(loadModule,stubShared,rng,Date,()=>1,()=>{});
  const online=new Set([1,2,3]);
  let host=1;
  const g=sim.create({...api,players:()=>players.slice(0,3),hostId:()=>host,
    isConnected:id=>online.has(id),setTimer:()=>1});
  const send=(id,action,p)=>g.handle(id,action,p,{isHost:id===host});
  try {
    g.start();
    send(1,'map',{m:map});
    const {seed,durVersion}=g.view(1);
    const current=()=>({seed,durVersion,startVersion:g.view(host).startVersion});
    send(1,'loaded',{seed});
    send(2,'loaded',{seed});
    send(1,'go',legacy?{seed}:current());
    assert(g.view(1).requested);
    const previous=current();
    // The room replaces the host before notifying the game.
    online.delete(1);
    host=2;
    g.playerLeft(1);
    assert(!g.view(2).requested);
    assert.deepEqual(g.view(2).waiting,['3']);
    online.add(1);
    g.playerJoined(1);
    send(1,'loaded',{seed});
    send(3,'loaded',{seed});
    assert.equal(g.view(2).phase,'ready','the previous host cannot start on the last load');
    if(!legacy){
      online.delete(2);
      host=1;
      g.playerLeft(2);
      send(1,'go',previous);
      assert.equal(g.view(1).phase,'ready','old confirmation after regaining ownership');
    }
    send(host,'go',current());
    const v=g.view(host);
    assert.equal(v.phase,'play');
    assert.equal(v.seed,seed);
    assert.equal(g.view(3).startAt,v.startAt);
    assert.equal(v.endsAt-v.startAt,300000);
    const i=baGen(seed,map).b.indexOf(8);
    assert(i>=0);
    send(1,'pos',{seed,x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
    send(1,'dig',{seed,i,expected:8});
    assert.equal(g.view(3).players[0].s,12);
  } finally {g.dispose()}
}
for(let m=0;m<5;m++)for(let k=0;k<(process.env.EXTRA_SEEDS?20:1);k++){
  checkHostHandoff(m,k,false);
  checkHostHandoff(m,k,true);
}
console.log('PASS host handoff, legacy start, stale confirmation and rejoined miner');

// A delayed edit packet must not slow down the next strike. A dropped
// command, on the other hand, leaves a solid block in front of the diamond.
for(let m=0;m<5;m++){
  seed=194813;
  const g=game.create({...api,players:()=>players.slice(0,2)});
  try {
    g.start();
    g.handle(1,'map',{m},{isHost:true});
    const init=g.view(1),{b}=baGen(init.seed,m);
    const send=(id,act,data)=>g.handle(id,act,{seed:init.seed,...data},{isHost:id===1});
    send(1,'loaded');send(2,'loaded');send(1,'go');
    const i=b.findIndex((t,i)=>t===8 && Math.floor(i/64)%64>3 &&
      b[i-64]===3 && b[i-128]===3);
    assert(i>=0);
    for(const id of [1,2])send(id,'pos',{x:i%64+.5,y:Math.floor(i/4096)-1,z:Math.floor(i/64)%64-2.5});
    send(1,'dig',{i:i-128,expected:3});
    const through=[i-128,i-64];
    send(1,'dig',{i,expected:8,through});
    assert.equal(g.view(1).players[0].s,0);
    // A rival can also open the path while the first player's view is stale.
    send(2,'dig',{i:i-64,expected:3});
    for(const invalid of [[-1],[i+.1],null,Array(21).fill(i-64)])
      send(1,'dig',{i,expected:8,through:invalid});
    assert.equal(g.view(2).players[0].s,0);
    send(1,'dig',{i,expected:8,through});
    assert.equal(g.view(1).players[0].s,12);
  } finally {g.dispose()}
}
console.log('PASS blocked and reopened dig paths on all five maps');

// The host spends a charge at full capacity, then loses the connection.
// The blast opens a chest while the other player is still in the room.
function checkChestDuringDisconnect(map){
  let now=10000,fuse,host=1;
  const rng=Object.assign(Object.create(Math),{random:()=>194813/2e9});
  const sim=build(loadModule,stubShared,rng,{now:()=>now},()=>1,()=>{},fn=>{fuse=fn;return 1},()=>{});
  const online=new Set([1,2]);
  const g=sim.create({...api,players:()=>players.slice(0,2),hostId:()=>host,isConnected:id=>online.has(id)});
  try{
    g.start();
    g.handle(1,'map',{m:map},{isHost:true});
    const {seed}=g.view(1),b=baGen(seed,map).b;
    const send=(id,a,p={})=>g.handle(id,a,{seed,...p},{isHost:id===host});
    send(1,'loaded');send(2,'loaded');send(1,'go');
    const chests=[];
    for(let i=4096;i<b.length;i++)if(b[i]===14)chests.push(i);
    const target=chests.find(i=>i>=13*4096 && !b[i+4096]),charge=target+4096;
    assert(target && chests.length>=6);
    chests.splice(chests.indexOf(target),1);
    const pos=i=>({x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
    const open=i=>{
      send(1,'pos',pos(i));
      send(1,'dig',{i,expected:14});
    };
    chests.slice(0,4).forEach(open);
    const start=g.view(1);
    assert.equal(start.tnt,9);
    const p=pos(target);
    send(1,'pos',{...p,x:p.x+2});
    send(1,'tnt',{i:charge});
    assert.equal(g.view(1).tnt,8);
    host=2;
    online.delete(1);
    g.playerLeft(1);
    now+=1700;
    fuse();
    const peer=g.view(2);
    assert.equal(peer.tnt,2);
    assert.equal(peer.players[0].on,0);
    online.add(1);
    g.playerJoined(1);
    const back=g.view(1);
    assert.equal(back.tnt,9);
    assert.deepEqual(back.es,peer.es);
    assert.deepEqual(back.players.map(p=>p.s),peer.players.map(p=>p.s));
    assert.deepEqual([back.seed,back.startAt,back.endsAt],[seed,start.startAt,start.endsAt]);
    assert.equal(back.got[5],5);
    assert.equal(back.players[0].s,back.got.reduce((score,n,k)=>score+n*PTS[GOT_TYPES[k]],0));
    open(chests[4]);
    const full=g.view(1);
    assert.equal(full.tnt,9);
    assert.equal(full.players[0].s,back.players[0].s+5);
    assert.deepEqual(full.ev.filter(e=>e[1]==='o' && e[3]===14).map(e=>e[5]),[2,2,2,1,1,0]);
  }finally{g.dispose()}
}
for(let map=0;map<5;map++)checkChestDuringDisconnect(map);
console.log('PASS offline chest blast, capped dynamite and retained points');

// At the same timestamp either the dig or the fuse may run first. The
// winner gets the chest once. An equal score uses the same order as results.
function checkChestRace(map,digFirst){
  let now=10000,fuse;
  const rng=Object.assign(Object.create(Math),{random:()=>194813/2e9});
  const sim=build(loadModule,stubShared,rng,{now:()=>now},()=>1,()=>{},fn=>{fuse=fn;return 1},()=>{});
  const g=sim.create({...api,players:()=>players.slice(0,2)});
  try{
    g.start();
    g.handle(1,'map',{m:map},{isHost:true});
    const {seed}=g.view(1),b=baGen(seed,map).b;
    const send=(id,a,p={})=>g.handle(id,a,{seed,...p},{isHost:id===1});
    const pos=i=>({x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
    const mine=(id,i)=>{
      send(id,'pos',pos(i));
      send(id,'dig',{i,expected:b[i]});
    };
    send(1,'loaded');send(2,'loaded');send(1,'go');
    const target=b.findIndex((t,i)=>t===14 && i>=13*4096 && !b[i+4096]);
    const prior=b.findIndex((t,i)=>t===14 && i!==target);
    assert(target>=0 && prior>=0);
    mine(1,prior);
    const p=pos(target);
    send(1,'pos',{...p,x:p.x-2});
    send(2,'pos',{...p,x:p.x+2});
    send(2,'tnt',{i:target+4096});
    const armed=g.view(1);
    assert.equal(armed.players[0].s,5);
    now+=1700;
    const hit=()=>send(1,'dig',{i:target,expected:14});
    if(digFirst)hit();
    fuse();
    hit();
    const a=g.view(1),bView=g.view(2);
    const awards=a.ev.filter(e=>e[1]==='o' && e[4]===target);
    assert.deepEqual(awards.map(e=>e.slice(2)),[[digFirst?0:1,14,target,2]]);
    assert.deepEqual([a.tnt,bView.tnt],digFirst?[6,1]:[4,3]);
    assert.deepEqual(a.players.map(p=>p.s),digFirst?[10,0]:[5,5]);
    assert.deepEqual(armed.leaders,[0,1]);
    assert.deepEqual(a.leaders,digFirst?[0,1]:[1,0]);
    assert.deepEqual(bView.leaders,a.leaders);
    send(1,'end');
    const results=g.view(1).results;
    assert.deepEqual(results.map(p=>p.id),a.leaders.map(i=>a.players[i].id));
    assert.deepEqual(results.map(p=>p.chest),digFirst?[2,0]:[1,1]);
  }finally{g.dispose()}
}
for(let m=0;m<5;m++)for(const digFirst of [true,false])checkChestRace(m,digFirst);
console.log('PASS single chest reward and live standings in both fuse/dig orders');

// The earlier of the original fuse and the 220 ms chain wins. Neither callback
// may ignite a replacement in the same cell or claim the next diamond.
function checkFuseReplacement(map,lag){
  let now=10000;
  const timers=new Set();
  function schedule(fn,delay){
    const timer={fn,due:now+delay};
    timers.add(timer);
    return timer;
  }
  function advance(until){
    while(timers.size){
      const timer=[...timers].sort((a,b)=>a.due-b.due)[0];
      if(timer.due>until)break;
      timers.delete(timer);
      now=timer.due;
      timer.fn();
    }
    now=until;
  }
  const rng=Object.assign(Object.create(Math),{random:()=>(194813+map*17891231)/2e9});
  const sim=build(loadModule,stubShared,rng,{now:()=>now},()=>1,()=>{},schedule,t=>timers.delete(t));
  const g=sim.create({...api,players:()=>players.slice(0,2)});
  try {
    g.start();
    g.handle(1,'map',{m:map},{isHost:true});
    const {seed}=g.view(1),{b}=baGen(seed,map);
    const send=(id,action,p={})=>g.handle(id,action,{seed,...p},{isHost:id===1});
    send(1,'loaded');send(2,'loaded');send(1,'go');
    // Three cells above bedrock. Only the last blast can reach the diamond.
    const ore=b.findIndex((t,i)=>t===8 && i<8192 && i%64>=6 && i%64<60 &&
      [i-4,i-3,i-2].every(j=>b[j]===3 && [1,-1,64,-64,4096].every(d=>b[j+d]!==10)));
    assert(ore>=4096);
    const cell=ore-3;
    function place(id,i,dig=false){
      send(id,'pos',{x:i%64+.5,y:2,z:Math.floor(i/64)%64+.5});
      if(dig)send(id,'dig',{i,expected:3});
      send(id,'tnt',{i});
    }
    place(1,cell-1,true);
    advance(10000+lag);
    place(2,cell,true);
    const original=[...timers].at(-1);
    advance(11700);
    send(1,'sync');
    assert.deepEqual(g.view(1).lit,[[cell,10000+lag]]);
    const first=11700+Math.min(220,lag);
    advance(first);
    const v=g.view(1),winner=lag<=220?2:1;
    assert.deepEqual(v.ev.filter(e=>e[1]==='x').map(e=>e.slice(2)),
      [[0,cell-1,11700],[winner-1,cell,first]]);
    const next=first+50;
    advance(next);
    place(winner,cell);
    original.fn(); // even if a previously queued callback reaches the game
    advance(next+350);
    place(3-winner,cell+1);
    advance(next+1699);
    send(1,'sync');
    assert.deepEqual(g.view(1).lit,[[cell,next],[cell+1,next+350]]);
    advance(next+2200);
    const out=g.view(1);
    assert.deepEqual(out.ev.filter(e=>e[1]==='x').slice(2).map(e=>e.slice(2)),
      [[winner-1,cell,next+1700],[winner-1,cell+1,next+1920]]);
    assert(out.es.some((n,k)=>k%2===0 && n===ore && out.es[k+1]===0));
    for(const [k,p] of out.players.entries()){
      const gain=p.s-v.players[k].s;
      if(p.id===winner)assert(gain>=PTS[8]);
      else assert.equal(gain,0);
    }
    assert.equal(timers.size,0);
  } finally {g.dispose()}
}
for(let m=0;m<5;m++)for(const lag of [100,220,1000])checkFuseReplacement(m,lag);
console.log('PASS original, tied and chained fuses, replacement timing and diamond credit');

// Estimate only the work of breaking solid blocks from above with the starter
// pickaxe. This is not a player's or bot's elapsed time to their first score.
function firstDigSeconds(w,hit){
  const stride=w.W*w.D;
  let seconds=0;
  for(let i=w.b.length-stride+hit.i%stride;i>=hit.i;i-=stride){
    const t=w.b[i];
    if(!isSolid(t))continue;
    assert(![9,33,38].includes(t),'unbreakable block above the first ore');
    seconds+=HARD[t]||.6;
    if(PTS[t])return seconds;
  }
  assert.fail('no scoring block in first column');
}

const section=(a,b)=>client.slice(client.indexOf(a),client.indexOf(b,client.indexOf(a)));

// Detonate twelve separated charges between two packets. Early rewards fall
// out of the shared log, sometimes halfway through one player's blast.
const Rewards=Function('pcol','esc','clamp','damp',shared+section('const PW =','const icons =')+
  'return class {'+section('  onEvents(','  onPhase(prev, v)')+
  section('  volAt(x, y, z)','  tryTnt() {')+section('  blk(x, y, z) {','  stepCam(dt) {')+'}')(
    String,String,(x,a,b)=>Math.min(b,Math.max(a,x)),(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t)));
function checkBlastRewards(map,k,replace){
  let now=10000;
  const timers=[],positions=[],neighbors=[1,-1,64,-64,4096,-4096];
  const math=Object.assign(Object.create(Math),{random:()=>(194813+k*17891231)/2e9});
  const sim=build(loadModule,stubShared,math,{now:()=>now},()=>1,()=>{},fn=>timers.push(fn),()=>{});
  const g=sim.create(api);
  try {
    g.start();
    g.handle(1,'map',{m:map},{isHost:true});
    const {seed}=g.view(1),b=baGen(seed,map).b;
    const send=(id,action,p={})=>g.handle(id,action,{seed,...p},{isHost:id===1});
    for(const {id} of players)send(id,'loaded');
    send(1,'go');
    for(let i=4096;i<b.length && positions.length<players.length;i++){
      if(b[i]!==3 || !neighbors.some(d=>PTS[b[i+d]]) || neighbors.some(d=>b[i+d]===10))continue;
      const x=i%64+.5,y=Math.floor(i/4096)+1,z=Math.floor(i/64)%64+.5;
      if(x<3 || x>61 || z<3 || z>61 || positions.some(p=>Math.hypot(p.x-x,p.y-y,p.z-z)<6))continue;
      const id=players[positions.length].id;
      positions.push({x,y,z});
      send(id,'pos',{x,y,z});
      send(id,'dig',{i,expected:3});
      send(id,'tnt',{i});
    }
    assert.equal(timers.length,players.length);
    // Same offset and a flat floor isolate the impulse from cave walls.
    const clients=players.map(({id},n)=>{
      const {x,y,z}=positions[n];
      const r=Object.assign(new Rewards(),{
        evFirst:true,evSeen:0,labels:[],upgrades:[],time:0,ctx:{serverNow:()=>now},
        me:{x:x+1,y,z,ground:true,vx:0,vy:0,vz:0,ph:0,placeT:0},
        view:{phase:'play'},cam:{yaw:0,fp:true},keys:new Set(),stepT:0,
        blk:(x,h,z)=>h<y?3:0,parts:[],booms:[],burst(){},
        feed(){},pulses:[],pulse(p){this.pulses.push(p)},sparkle(){},snd:{play(){}},
        pop(text){this.labels.push(parseInt(text,10))},
        hint(text){if(text.includes('kazma'))this.upgrades.push(text)}
      });
      r.initial=structuredClone(g.view(id));
      assert.equal(r.initial.impacts,undefined);
      r.onEvents(r.initial);
      assert.equal(r.fuses.length,players.length);
      return r;
    });
    // The first explosion and a possible replacement both leave the log.
    // Each client must retire the old fuse and keep the new ignition time.
    const {x,y,z}=positions[0],cell=(y-1)*4096+Math.floor(z)*64+Math.floor(x);
    now+=1700;
    const initial=timers.slice();
    initial.shift()();
    if(replace){
      now+=50;
      send(1,'tnt',{i:cell});
      assert.equal(timers.length,13);
    }
    for(const fire of initial)fire();
    now+=50;
    const views=players.map(({id})=>g.view(id));
    // Drop the last client's replacement packet. It sees the event sequence
    // in a heartbeat before asking for the missing block edits.
    if(replace){
      const last=players.at(-1).id,from=views.at(-1).e0;
      const heartbeat=g.view(last);
      assert.equal(heartbeat.lit,undefined);
      clients.at(-1).onEvents(heartbeat);
      send(last,'sync',{from});
      views[views.length-1]=g.view(last);
      assert.equal(views.at(-1).e0,from);
    }
    const retry=g.view(1);
    assert.equal(retry.lit,undefined,'do not resend fuses on an ordinary delta');
    assert.deepEqual(retry.impacts,views[0].impacts,'recover a dropped blast packet');
    assert.equal(retry.impacts.length+retry.ev.filter(e=>e[1]==='x').length,12);
    for(const [n,r] of clients.entries()){
      const v=views[n];
      assert(v.ev[0][0]>r.initial.ev.at(-1)[0]+1);
      assert(!v.ev.some(e=>(e[1]==='x'||e[1]==='f') && e[3]===cell));
      assert.deepEqual(v.lit,replace?[[cell,11750]]:[]);
      r.time=(now-10000)/1000;
      r.onEvents(v);
      r.onEvents(v);
      r.onEvents(r.initial);
      assert.deepEqual(r.pulses,[v.got[0] ? [20,40,30] : [30,30,60]]);
      const {x,y,z}=positions[n];
      const hz=[30,60,120][n%3];
      for(let frame=0;frame<hz/2;frame++)r.advancePlayer(1/hz);
      assert(Math.abs(r.me.x-x-1-.891494)<1e-5,`blast displacement, map ${map}, seed ${seed}, player ${n}`);
      assert(Math.abs(r.me.y-y-.864424)<1e-5);
      assert.equal(r.me.z,z);
      assert.equal(r.booms.length,v.ev.filter(e=>e[1]==='x').length+Number(n<v.impacts.length));
      assert.deepEqual(r.fuses.map(f=>[f.i,f.t]),replace?[[cell,1.75]]:[]);
    }
    if(!replace){
      // A packet already in flight can outlive the server's short replay window.
      const packet={ev:retry.ev.filter(e=>e[1]==='x'),impacts:retry.impacts};
      const received=(evFirst=false)=>{
        const hits=[];
        Object.assign(new Rewards(),{evFirst,evSeen:clients[0].initial.ev.at(-1)[0],
          ctx:{serverNow:()=>now},fuses:[],explode(i){hits.push(i)}}).onEvents(packet);
        return hits;
      };
      now=retry.impacts[0][2]+449;
      assert.deepEqual(g.view(1).impacts,retry.impacts);
      assert.deepEqual(received(),positions.map(({x,y,z})=>(y-1)*4096+Math.floor(z)*64+Math.floor(x)));
      assert.deepEqual(received(true),[],'no knockback on initial join');
      now++;
      assert.equal(g.view(1).impacts,undefined);
      assert.deepEqual(received(),[],'no stale knockback from either event list');
    }
    send(1,'end');
    const results=g.view(1).results;
    for(const [n,r] of clients.entries()){
      const v=views[n],final=results.find(row=>row.id===players[n].id);
      assert.deepEqual(v.got,[final.dia,final.emer,final.gold,final.iron,final.coal,final.chest]);
      assert.equal(v.got.reduce((s,c,j)=>s+c*PTS[[8,19,7,18,17,14][j]],0),final.total);
      assert.equal(v.players[n].s,final.total);
      assert.deepEqual(r.labels,[final.total],`map ${map}, seed ${seed}, player ${n}`);
      assert.equal(r.upgrades.length,v.tool?1:0);
    }
  } finally {g.dispose()}
}
for(let m=0;m<5;m++)for(let k=0;k<(process.env.EXTRA_SEEDS?20:1);k++){
  checkBlastRewards(m,k,false);
  checkBlastRewards(m,k,true);
}
console.log('PASS equal blast displacement at 30/60/120 Hz, truncated history, fuses and final scores');

// Keep one replica at the page boundary, drop its next packet, and resume a
// second replica from scratch. Use the real game loop with a controlled clock.
function checkEditRecovery(){
  let now=8000,tick,fuse,pushes=0;
  const math=Object.assign(Object.create(Math),{random:()=>194813/2e9});
  const sim=build(loadModule,stubShared,math,{now:()=>now},fn=>{tick=fn;return 1},()=>{},
    fn=>{fuse=fn;return 2},()=>{});
  const game=sim.create({...api,update(){pushes++}});
  const Replica=Function('performance','clamp','Compass','pcol','esc',shared+';return class extends Compass {'+
    section('  signal(action) {','  showProgress() {')+
    section('  playing() {','  newWorld(v) {')+
    section('  onEvents(','  onPhase(prev, v)')+
    section('  volAt(x, y, z)','  tryTnt() {')+
    section('  stepPending(','  /* ---------- parçacıklar')+
    section('  setLocal(i, t)','  syncPlayers(v)')+'}')(
    {now:()=>now},(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),Compass,String,String);
  try {
    game.start();
    const {seed,map}=game.view(1);
    const send=(id,action,data={})=>game.handle(id,action,{seed,...data},{isHost:id===1});
    for(const {id} of players)send(id,'loaded');
    send(1,'go');
    const blocks=baGen(seed,map).b;
    function replica(id){
      const r=Object.assign(new Replica(),{seed,map,view:game.view(id),applied:0,prepared:true,requests:0,me:{x:0,y:20,z:0},
        wb:blocks.slice(),sites:oreIndex(blocks),pend:new Map(),evFirstEdits:true,
        el:{ex:{style:{}},wrap:{classList:{toggle(){}}},det:{style:{setProperty(){}}},ore:{},depth:{},bearing:{style:{}}},
        time:10,evFirst:true,evSeen:0,cam:{yaw:0},fuses:[],booms:[],parts:[],sounds:[],
        panel(){},renderBar(){},syncPlayers(){},feed(){},pulse(){},
        ctx:{serverNow:()=>now,sendQuiet(action,data){r.requests++;send(id,action,data)}},
        snd:{play(name){r.sounds.push(name)}},failure:{hidden:true},burst(){},markDirty(){},onBlur(){}});
      r.receive=()=>{r.ctx.view=game.view(id);r.update(null,r.ctx);return r.view.es.length/2};
      return r;
    }
    const active=replica(1),returned=replica(12);
    // Two equally distant blasts should cancel horizontally even if processing
    // the first one crosses the expiry threshold. Replay must not apply either twice.
    for(const gap of [false,true])for(const offset of [-2,2])for(const age of [50,449,450]){
      const r=replica(11),center=9*4096+30*64+32;
      let clock=now;
      r.ctx.serverNow=()=>clock;
      r.me={x:32.5,y:10,z:30.5,vx:0,vy:0,vz:0};
      r.evFirst=false;
      r.evSeen=1;
      const pulses=[];
      r.pulse=p=>pulses.push(p);
      r.snd.play=name=>{if(name==='boom')clock++};
      const first=[2,'x',0,center-offset,now-age];
      const last=[gap?33:3,'x',1,center+offset,now-age];
      const packet=gap?{impacts:[[2,center-offset,now-age]],ev:[last]}:{ev:[first,last]};
      const receive=()=>r.update(null,{...r.ctx,view:{...r.view,...packet}});
      receive();
      assert.equal(r.me.vx,0,`unbalanced blasts at ${age} ms, gap=${gap}`);
      assert.equal(r.me.vy>0,age<450);
      receive();
      assert.equal(r.booms.length,age<450?2:0);
      assert.deepEqual(pulses,age<450?[[30,30,60]]:[]);
      assert.equal(r.me.vx,0);
    }
    // A dropped event packet can leave only a block replay. Keep one fuse
    // when the ignition survived, then retire it on a removal without "x".
    {
      const r=replica(11),i=blocks.indexOf(3);
      const receive=(e0,es,ev,lit)=>r.update(null,{...r.ctx,view:{
        ...r.view,e0,es,en:e0+es.length/2,ev,lit
      }});
      receive(0,[i,33],[[1,'f',0,i,now-1000]],[[i,now-1000]]);
      assert.equal(r.fuses[0].t,r.time-1);
      receive(1,[i,0,i,33],[[35,'f',0,i,now]]);
      assert.deepEqual(r.fuses.map(f=>[f.i,f.t]),[[i,r.time]]);
      receive(3,[i,0],[[70,'o',0,17,i+1]]);
      assert.equal(r.fuses.length,0);
      assert.equal(r.booms.length,0);
    }
    // A lost dig must not transfer the compass preference to an equally
    // distant diamond just because the restored block is last in the set.
    // The disconnect can arrive just before or after the next frame.
    for(const frameBeforeLoss of [false,true]){
      const r=replica(11),i=18*4096+7*64+5,other=i+2*4096+2*64;
      r.me={x:5.5,y:19,z:7.5};
      r.wb[i]=r.wb[other]=8;
      r.sites=new Set([i,other]);
      r.stepCompass(.25);
      assert.equal(r.signalTarget.i,i);
      r.predictBlock(i,0);
      if(frameBeforeLoss){
        r.stepCompass(.01);
        assert.equal(r.signalTarget.i,other);
      }
      r.offline=true;
      r.stepCompass(.01);
      assert(r.el.det.hidden);
      r.pend.get(i).t-=3600;
      r.stepPending();
      assert.equal(r.pend.size,1,'wait for server data during a long outage');
      r.receive();
      r.stepCompass(.01);
      assert(!r.el.det.hidden);
      assert.equal(r.signalTarget.i,i);
      assert.equal(r.el.depth.textContent,'Altında · 1 blok');
    }
    function dig(id,i){
      send(id,'pos',{x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
      send(id,'dig',{i,expected:blocks[i]});
    }
    // Use buried stone so that each dig produces exactly one edit.
    for(let i=4096,n=0;n<3000;i++){
      assert(i<blocks.length);
      if(blocks[i]===3 && blocks[i+4096]===3)dig(1+n++%12,i);
    }
    assert.equal(active.receive(),3000);
    const diamond=blocks.indexOf(8),gold=blocks.indexOf(7);
    active.me={x:diamond%64-.5,y:Math.floor(diamond/4096),z:Math.floor(diamond/64)%64+.5};
    active.stepCompass(1/60);
    assert.equal(active.signalTarget.i,diamond);
    dig(2,diamond);
    game.view(1); // packet not delivered
    dig(3,gold);
    active.receive();
    const gapPlayable=active.playing();
    active.stepCompass(1/60);
    assert(active.el.det.hidden,'hide a rival’s mined target while the edit is missing');
    active.applyEdits(active.view);
    assert.equal(active.requests,1,'duplicate gap should not generate a second request');
    const replay=active.receive();
    if(active.applied<active.view.en)active.receive();
    active.stepCompass(1/60);
    assert(!active.el.det.hidden);
    assert.notEqual(active.signalTarget.i,diamond);
    assert.equal(active.wb[active.signalTarget.i],active.signalTarget.type);
    // The coal request was lost. The rival's diamond edit is on the second page.
    const coal=blocks.indexOf(17);
    returned.predictBlock(coal,0);
    returned.predictBlock(diamond,0);
    returned.offline=true;
    returned.update(null,{...returned.ctx,view:returned.view});
    returned.stepCompass(1/60);
    assert(returned.el.det.hidden,'cached view cannot resume the compass');
    assert.equal(returned.pend.size,2,'cached view cannot resolve pending digs');
    game.playerJoined(12);
    // Clear the normal update flag before observing the next page.
    tick();
    assert.equal(returned.receive(),3000);
    returned.stepCompass(1/60);
    assert(returned.el.det.hidden,'do not scan a partially restored world');
    const partialPlayable=returned.playing();
    assert.equal(returned.pend.size,2,'wait for every page of the resumed world');
    pushes=0;
    const start=now;
    while(!pushes && now-start<1200){now+=120;tick()}
    returned.receive();
    returned.stepCompass(1/60);
    assert(!returned.el.det.hidden);
    assert.equal(returned.pend.size,0,'resolve lost digs before movement resumes');
    assert.equal(returned.wb[coal],17);
    assert(returned.sites.has(coal),'lost coal must return to the compass');
    assert.equal(returned.view.players[11].s,0);
    console.log({gapPlayable,partialPlayable,replay,continuationMs:now-start});
    assert.equal(gapPlayable,false);
    assert.equal(partialPlayable,false);
    assert.equal(replay,2);
    assert.equal(now-start,120);
    for(const r of [active,returned]){
      assert.equal(r.applied,3002);
      assert(r.playing());
      assert(!r.sites.has(diamond) && !r.sites.has(gold));
      assert.equal(r.view.players[1].s,PTS[8]);
      assert.equal(r.view.players[2].s,PTS[7]);
    }
    assert.deepEqual(active.wb,returned.wb);
    send(1,'sync',{seed:seed-1,from:10});
    assert.equal(game.view(1).e0,3002,'ignore a delayed request from a prior round');
    for(const from of [undefined,-1,1.5,3003]){
      send(1,'sync',{from});
      assert.equal(game.view(1).e0,0,'missing or invalid offset requires full replay');
      assert.equal(game.view(1).e0,3000);
    }

    // The rival replaces a contested diamond while the local dig is in flight.
    const i=active.wb.findIndex((t,j)=>t===8 && active.wb[j+4096]===3);
    assert(i>0);
    const pos={x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5};
    const b=20+active.view.players[1].c;
    for(const r of [active,returned])r.me={...pos,vy:0,ground:true};
    returned.signalTarget={i};
    returned.predictBlock(i,0);
    returned.offline=true;
    game.playerLeft(12);
    dig(2,i);
    send(2,'put',{i,b});
    game.playerJoined(12);
    send(12,'pos',pos);
    send(12,'dig',{i,expected:8});
    returned.receive();
    returned.receive();
    returned.stepCompass(.01);
    assert.equal(returned.wb[i],b);
    assert.notEqual(returned.signalTarget?.i,i);
    assert.equal(returned.pend.size,0);
    assert.equal(returned.view.players[1].s,2*PTS[8]);
    assert.equal(returned.view.players[11].s,0);
    active.receive();
    const paused=replica(10);
    game.playerJoined(10);
    paused.receive();
    paused.receive();

    // One client returns during the fuse, the other gets both events in a
    // single delta five seconds after the blast. Both must see the same world.
    active.offline=returned.offline=true;
    returned.sounds=[];
    send(2,'dig',{i,expected:b});
    send(2,'tnt',{i});
    now+=800;
    active.receive();
    paused.receive();
    assert.equal(paused.fuses.length,1);
    paused.offline=true;
    assert.equal(active.wb[i],33);
    assert.equal(active.fuses.length,1);
    assert.equal(active.fuses[0].t,active.time-.8);
    // More than 30 finds can evict ignition before the fuse ends. A late join
    // still needs its original age even when TNT is on the second edit page.
    for(const j of [...active.sites].filter(j=>active.wb[j]===17).slice(0,31))dig(2,j);
    function joinDuringPlay(id){
      const r=replica(id);
      r.me={...pos,vy:0,ground:true};
      game.playerJoined(id);
      assert.equal(r.receive(),3000);
      assert(!r.playing());
      assert(!r.view.ev.some(e=>e[1]==='f'));
      r.receive();
      assert(r.playing());
      assert.deepEqual(r.sounds,[],'never play old edits or events on join');
      return r;
    }
    const late=joinDuringPlay(9);
    assert.equal(late.wb[i],33);
    assert.deepEqual(late.fuses,active.fuses);
    late.receive();
    assert.equal(late.fuses.length,1);
    now+=900;
    fuse();
    active.receive();
    late.receive();
    assert.equal(late.fuses.length,0);
    assert.equal(late.booms.length,1);
    assert.deepEqual(late.wb,active.wb);
    const after=joinDuringPlay(8);
    assert.equal(after.fuses.length+after.booms.length+after.parts.length,0);
    assert.equal(after.me.vy,0);
    assert.deepEqual(after.wb,active.wb);
    assert.equal(active.fuses.length,0);
    assert.equal(active.booms.length,1);
    assert(active.me.vy>0 && active.sounds.includes('boom'));
    now+=5000;
    returned.receive();
    assert(returned.playing());
    assert.deepEqual(returned.wb,active.wb);
    assert.deepEqual(returned.view.players,active.view.players);
    assert.equal(returned.me.vy,0);
    assert.equal(returned.parts.length+returned.fuses.length+returned.booms.length,0);
    assert(!returned.sounds.some(s=>['fuse','boom','place','break'].includes(s)));

    // A hidden tab does not advance its animation clock. Evict the explosion
    // from the 30-event log before it receives the updated world.
    const coalBlocks=[...active.sites].filter(j=>active.wb[j]===17).slice(0,31);
    for(const j of coalBlocks)dig(2,j);
    paused.receive();
    assert.equal(paused.view.ev.length,30);
    assert(!paused.view.ev.some(e=>e[1]==='x'));
    assert.equal(paused.wb[i],0);
    assert.equal(paused.fuses.length,0);
    console.log('PASS replacement, live fuse and expired blast on reconnect');

    // The tab can freeze before the stop packet leaves the phone. Keep
    // underwater posture and a stationary miner's refreshed animation.
    const stationary={x:12,y:6,z:7,r:1};
    send(1,'pos',{...stationary,f:15});
    send(2,'pos',{...stationary,f:2});
    const held=game.view(3);
    now+=3000;
    tick();
    assert.equal(game.view(3).ps[0][4],15);
    send(2,'pos',{...stationary,f:2});
    now+=600;
    tick();
    const stopped=game.view(3);
    assert.deepEqual(stopped.ps[0],[12,6,7,1,8]);
    assert.equal(stopped.ps[1][4],2);
    assert.deepEqual(stopped.players,held.players);
    assert.equal(stopped.en,held.en);
    console.log('PASS expired actions, retained water posture and active miner heartbeat');

    // A reconnect can occur before the idle timeout, even without a prior leave.
    for(const flags of [1,2,4,7,8,15]){
      const posture=[12,6,7,1,flags&8];
      send(1,'pos',{...stationary,f:flags});
      assert.equal(game.view(3).ps[0][4],flags);
      game.playerLeft(1);
      assert.deepEqual(game.view(3).ps[0],posture);
      game.playerJoined(1);
      const resumed=game.view(3);
      assert.deepEqual(resumed.ps[0],posture);
      assert.equal(resumed.ps[1][4],2);
      assert.deepEqual(resumed.players,stopped.players);
      assert.equal(resumed.en,stopped.en);
      assert.equal(resumed.endsAt,stopped.endsAt);
      send(1,'pos',{...stationary,f:flags});
      assert.equal(game.view(3).ps[0][4],flags);
      game.playerJoined(1);
      assert.deepEqual(game.view(3).ps[0],posture);
    }
    console.log('PASS released controls on leave and socket replacement');
  } finally {game.dispose()}
}
checkEditRecovery();

// Replay the real first-person start and one second of forward stick input.
// No steering, manual jumps, mining, or moving opponents in this measurement.
const {Walker,moveStick}=Function('clamp','damp','Math',shared+section('const PW =','const icons =')+
  'return {moveStick, Walker:class Walker {'+section('  syncPlayers(v) {','  onEvents(')+
  section('  blk(x, y, z) {','  stepCam(dt) {')+'}}')(
  (x,a,b)=>Math.min(b,Math.max(a,x)),(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t)),
  Object.assign(Object.create(Math),{random:()=>.5})); // Same magma impulse in both versions.
function startPose(v,w,sites,me){
  const g=Object.assign(new Walker(),{
    map:v.map,wb:w.b,hgt:w.hgt,sites,view:v,R:[],cam:{fp:true},keys:new Set(),
    time:1,stepT:0,parts:[],snd:{play(){assert.fail('sound during heading search');}},burst(){},hint(){},pulse(){}
  });
  g.syncPlayers({...v,me});
  assert.deepEqual([g.me.x,g.me.y,g.me.z],v.ps[me].slice(0,3));
  assert(g.me.ground,'standing spawn should accept input immediately');
  assert(!g.me.water && !g.parts.length,'heading search changed live state');
  assert(Number.isFinite(g.cam.yaw));
  return g;
}
// Catch water entered and left within a single low-FPS frame.
class Replay extends Walker {
  stepMe(dt){
    super.stepMe(dt);
    this.wet ||= this.me.water;
  }
}
// Start with input already held. No artificial settling step.
function moveStart(start,hit,stats,run,fps,travel){
  let hot=false;
  const g=Object.assign(new Replay(),start,{
    me:{...start.me},cam:{...start.cam},parts:[],snd:{play(sound){if(sound==="hot")hot=true;}}
  });
  const {x,z}=g.me;
  if(!hit.aligned){
    stats.offset++;
    if(Math.abs(bearing(hit.dx,hit.dz,g.cam.yaw))>Math.PI/2)stats.behind++;
  }
  const rates=fps==='mixed' ? [30,60,60] : [fps];
  g.joy={x:0,y:-1,run};
  if(travel!=null){
    moveStick(g.joy,0,-travel);
    assert.equal(g.joy.run,run,'unexpected speed at '+travel+' px');
  }
  const frames=fps==='mixed' ? 45 : fps;
  function advance(dt){
    g.time+=dt;
    g.advancePlayer(dt);
  }
  // stepMe samples water before advancing. Include the end of the last tick.
  const inWater=()=>[.15,.95].some(h=>g.blk(Math.floor(g.me.x),Math.floor(g.me.y+h),Math.floor(g.me.z))===10);
  for(let frame=0;frame<frames;frame++) advance(1/rates[frame%rates.length]);
  g.wet ||= inWater();
  if(g.wet)stats.wet++;
  if(hot)stats.magma++;
  const position=[g.me.x,g.me.y,g.me.z];
  const moved=Math.hypot(g.me.x-x,g.me.z-z);
  if(moved<2)stats.short++;
  if(moved<1)stats.stuck++;
  if(Math.hypot(hit.dx+x-g.me.x,hit.dz+z-g.me.z)<Math.hypot(hit.dx,hit.dz))stats.closer++;
  // A safe heading shouldn't end with a fall on the very next frame.
  let remaining=100;
  for(let frame=frames;remaining>1e-6;frame++){
    const ms=Math.min(remaining,1000/rates[frame%rates.length]);
    advance(ms/1000);
    remaining-=ms;
  }
  assert(!hot && !g.wet && !inWater(),`unsafe start on map ${g.map}, seed ${g.view.seed}, ${fps} FPS, run=${run}, travel=${travel}, x=${x}, z=${z}`);
  return position;
}

const startRegressions=[
  // A change in render cadence alone used to turn a dry landing into a fall into the sea.
  [3,58746557,6],[2,1031053017,3],[4,739361079,11],
  // Low branches, high steps and narrow beaches left the full stick under two blocks.
  [2,815940466,10],[3,240107530,6],[4,72156257,4],[4,264100568,5],[4,1223822129,11]
];
// A shorter drag used to catch a step or miss a safe landing.
const touchRegressions=[
  [0,935905661,6],[1,1535731636,11],[3,232780817,10],[3,179107124,8],
  [4,304345741,11],[4,288093608,8],[4,1319794285,4]
];
for(const entry of [...startRegressions,...touchRegressions]){
  const [m,worldSeed,me]=entry;
  seed=worldSeed-1;
  const sim=game.create(api);
  try{
    sim.start();
    sim.handle(1,'map',{m},{isHost:true});
    const v=sim.view(1);
    assert.equal(v.seed,worldSeed);
    const w=baGen(v.seed,m),sites=oreIndex(w.b),pose=startPose(v,w,sites,me);
    const hit=findSignal(w.b,sites,pose.me,null,m===3);
    const move=(fps,run,px)=>moveStart(pose,hit,{offset:0,behind:0,wet:0,magma:0,short:0,stuck:0,closer:0},run,fps,px);
    const expected=move(60,true);
    const distance=([x,,z])=>Math.hypot(x-pose.me.x,z-pose.me.z);
    assert(distance(expected)>=2,`blocked sprint on ${worldSeed} player ${me}`);
    if(startRegressions.includes(entry))assert(distance(move(60,false))>=2,`blocked walk on ${worldSeed} player ${me}`);
    // The same drag can walk or keep a sprint active after pulling the stick back.
    for(const px of [30,35,40,43]){
      assert(distance(move(60,false,px))>=1,`blocked drag on ${worldSeed} at ${px} px`);
    }
    for(let px=40;px<=46;px+=.5)move(60,true,px);
    for(const fps of [20,25,30,45,72,90,120,144,'mixed']){
      assert.deepEqual(move(fps,true),expected,`different landing at ${fps} FPS on ${worldSeed}`);
    }
  } finally {sim.dispose();}
}
console.log('PASS partial stick and identical landings on',startRegressions.length+touchRegressions.length,'spawns');

const totals={starts:0,signals:0,ore:0,sharedTargets:0,scored:0};
const worlds=process.env.WIDE_STARTS ? 80 : 20;
for(let m=0;m<5;m++){
  const walk={offset:0,behind:0,wet:0,magma:0,short:0,stuck:0,closer:0};
  const walk30={...walk},sprint={...walk},sprint30={...walk},mixed={...walk};
  let coverage=0, duplicates=0, sharedColumns=0, flooded=0, spread=0;
  const distances=[], digTimes=[], oreCounts={};
  for(let i=0;i<worlds;i++){
    seed=process.env.WIDE_STARTS ? 177139+i*23993039 : 194813+i*17891231;
    const g=game.create(api);
    const send=(id,action,p={})=>g.handle(id,action,p,{isHost:id===1});
    try {
      g.start();
      send(1,'map',{m});
      const v=g.view(1),w=baGen(v.seed,m),sites=oreIndex(w.b);
      for(const idx of sites){
        const type=w.b[idx];
        if(type!==14) oreCounts[type]=(oreCounts[type]||0)+1;
      }
      const round=[];
      assert.equal(v.ps.length,12);
      checkSpawns(v,w);
      const selected=new Map(), targets=new Set(), columns=new Set();
      for(const [me,[x,y,z]] of v.ps.entries()){
        const hit=findSignal(w.b,sites,{x,y,z},null,m===3);
        totals.starts++;
        if (hit) {
          const pose=startPose(v,w,sites,me);
          const walked=moveStart(pose,hit,walk,false,60);
          assert.deepEqual(moveStart(pose,hit,walk30,false,30),walked);
          const ran=moveStart(pose,hit,sprint,true,60);
          assert.deepEqual(moveStart(pose,hit,sprint30,true,30),ran);
          assert.deepEqual(moveStart(pose,hit,mixed,true,'mixed'),ran);
          assert.equal(w.b[hit.i],hit.type);
          assert(hit.distance<=15);
          if(targets.has(hit.i)) duplicates++;
          const column=hit.i%(w.W*w.D);
          if(columns.has(column))sharedColumns++;
          columns.add(column);
          // Different targets can still give a rival a large head start. Check
          // everyone, including players placed after the owner of this signal.
          if(Math.hypot(hit.dx,hit.dz)>=6){
            const tx=x+hit.dx,tz=z+hit.dz;
            const rival=v.ps.findIndex(([rx,,rz],k)=>k!==me && Math.hypot(rx-tx,rz-tz)<3);
            assert.equal(rival,-1,`rival near distant ore on map ${m}, seed ${v.seed}, player ${me+1}`);
          }
          if(w.b[w.SEA*w.W*w.D+column]===10)flooded++;
          digTimes.push(firstDigSeconds(w,hit));
          round.push(hit.distance);
          distances.push(hit.distance);
          targets.add(hit.i);
          totals.signals++;
          coverage++;
          if(hit.type!==14) totals.ore++;
        }
      }
      spread+=Math.max(...round)-Math.min(...round);
      for(const {id} of players)send(id,'loaded',{seed:v.seed});
      send(1,'go',{seed:v.seed});
      // Score fixtures: put two test players within reach of each ore in
      // the real seeded world. Only the first miner can collect each block.
      for(const idx of sites){
        const t=w.b[idx];
        if(selected.has(t)) continue;
        selected.set(t,idx);
        const pos={x:idx%64+.5,y:Math.floor(idx/4096)-1,z:Math.floor(idx/64)%64+.5};
        for(const id of [1,2]){
          send(id,'pos',{...pos,seed:v.seed});
          send(id,'dig',{i:idx,expected:t,seed:v.seed});
        }
        sites.delete(idx);
        assert.notEqual(findSignal(w.b,sites,pos,idx)?.i,idx);
      }
      assert.equal(selected.size,Object.keys(PTS).length);
      const expected=[...selected.keys()].reduce((sum,t)=>sum+PTS[t],0);
      assert(expected>0);
      const live=g.view(1);
      assert.equal(live.players[0].s,expected);
      assert.equal(live.players[1].s,0);
      send(1,'end');
      const final=g.view(1).results;
      assert.equal(final[0].total,expected);
      assert.equal(final[0].id,1);
      totals.scored++;
    } finally {g.dispose();}
  }
  totals.sharedTargets+=duplicates;
  const far=distances.filter(d=>d>10).length;
  const meanGap=spread/worlds;
  digTimes.sort((a,b)=>a-b);
  const digP90=digTimes[Math.ceil(digTimes.length*.9)-1];
  console.log(JSON.stringify({map:m,coverage,walk,walk30,sprint,sprint30,mixed,oreCounts,duplicates,sharedColumns,flooded,far,
    meanGap:+meanGap.toFixed(2),digP90:+digP90.toFixed(2)}));
  // Regression limits for this fixed sample, not rules imposed on individual worlds.
  assert(walk.behind<walk.offset*.27 && walk.closer>coverage*.34,'poor starting heading on map '+m);
  for(const pace of [walk,walk30]){
    assert.equal(pace.wet+pace.magma,0,'unsafe walk on map '+m);
    assert.equal(pace.stuck,0,'blocked walk on map '+m);
    assert(pace.short<coverage*.065,'short walk on map '+m);
  }
  // Pushing the mobile stick all the way reaches the coast sooner than walking.
  for(const run of [sprint,sprint30,mixed]){
    assert.equal(run.wet+run.magma,0,'unsafe full-stick start on map '+m);
    assert.equal(run.short,0,'blocked full-stick start on map '+m);
    assert(run.closer>coverage*.27,'misdirected full-stick start on map '+m);
  }
  assert.equal(sharedColumns,0,'shared first dig column on map '+m);
  assert.equal(flooded,0,'underwater first target on map '+m);
  assert.equal(far,0,'distant first target on map '+m);
  assert(meanGap<3.6,'wide starting distance gap on map '+m);
  assert(digP90<=7.01,'slow first dig on map '+m);
  assert.equal(coverage,worlds*players.length);
}
assert.equal(totals.ore,totals.starts);
console.log(totals);

// Joining a running game must not move anyone already mining.
for(let m=0;m<5;m++){
  seed=367901+m;
  const roster=[players[0]];
  const g=game.create({...api,players:()=>roster});
  try {
    g.start();
    g.handle(1,'map',{m},{isHost:true});
    const v=g.view(1), w=baGen(v.seed,m);
    for(const action of ['loaded','go']) g.handle(1,action,{seed:v.seed},{isHost:true});
    assert.equal(g.view(1).phase,'play');
    for(const player of players.slice(1)){
      const before=g.view(1).ps;
      roster.push(player);
      g.playerJoined(player.id);
      const joined=g.view(player.id);
      assert.deepEqual(joined.ps.slice(0,-1),before);
      checkSpawns(joined,w);
      assert.equal(joined.players[joined.me].s,0);
    }
  } finally {g.dispose();}
}
console.log('PASS late joins on all five maps');

// Replay the built-in bots with an idle host. Advance the game clock and
// server ticks together without changing the process-wide clock or RNG.
function playBots(m,worldSeed,signals){
  let now=1000,state=worldSeed,playing=false,loop,end;
  const rng=Object.create(Math);
  rng.random=()=>{
    if(!playing) return worldSeed/2e9;
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  };
  const sim=build(loadModule,stubShared,rng,{now:()=>now},(fn,ms)=>{
    assert.equal(ms,120);
    loop=fn;
    return 1;
  },()=>{loop=null;});
  const group=players.slice(0,5);
  const g=sim.create({...api,players:()=>group,setTimer(fn,ms){
    assert.equal(ms,180000);
    end=fn;
    return 1;
  }});
  const host=(action,payload)=>g.handle(1,action,payload,{isHost:true});
  try {
    g.start();
    host('map',{m});
    host('dur',{m:3});
    const bots=group.slice(1);
    for(const bot of bots) g.markBot(bot.id);
    const {seed}=g.view(1);
    playing=true;
    host('loaded',{seed});
    host('go',{seed});
    const {startAt,endsAt,ps:starts}=g.view(1);
    if(signals){
      const w=baGen(seed,m), sites=oreIndex(w.b);
      for(const [x,y,z] of starts.slice(1)){
        const hit=findSignal(w.b,sites,{x,y,z},null,m===3);
        assert(hit && hit.type!==14);
        signals.count++;
        for(let j=hit.i+4096;j<w.b.length;j+=4096){
          if(w.b[j]===38){signals.capped++; break}
        }
      }
    }
    const moved=new Set(),first=new Map();
    assert.equal(endsAt-startAt,180000);
    // Water and room updates run every 120 ms, bot movement every 280 ms.
    for(now=startAt+40;now<endsAt;now+=40){
      const elapsed=now-startAt;
      if(elapsed%120===0) loop();
      if(elapsed%280===0){
        for(const bot of bots) g.botStep(bot.id);
        if(first.size<bots.length){
          for(const p of g.view(1).players){
            if(p.s>0 && !first.has(p.id))first.set(p.id,elapsed);
          }
        }
      }
      // A canopy used to strand bot 4 on Takımadalar (fixture 18086044).
      // Check horizontal movement independently of mining or scoring in place.
      if(elapsed%2800===0 && moved.size<bots.length){
        const {ps}=g.view(1);
        for(let k=1;k<ps.length;k++){
          if(Math.hypot(ps[k][0]-starts[k][0],ps[k][2]-starts[k][2])>=1) moved.add(k);
        }
      }
    }
    const live=g.view(1);
    end();
    const results=g.view(1).results;
    assert.equal(results.length,group.length);
    for(const bot of bots){
      const k=group.indexOf(bot);
      assert(moved.has(k),'stuck bot '+bot.id+' map '+m+' fixture '+worldSeed);
    }
    assert.equal(results[0].total,Math.max(...live.players.map(p=>p.s)));
    for(const r of results){
      assert.equal(r.total,r.coal+2*r.iron+4*r.gold+7*r.emer+12*r.dia+5*r.chest);
      assert.equal(r.total,live.players.find(p=>p.id===r.id).s);
    }
    return results.filter(r=>r.id!==1).map(r=>({...r,first:first.get(r.id)}));
  } finally {g.dispose();}
}
function measure(m,count,firstSeed,step,signals){
  const times=[];
  const stats={map:m,bots:0,scored:0,points:0,dug:0};
  for(let i=0;i<count;i++){
    for(const r of playBots(m,firstSeed+i*step,signals)){
      stats.bots++;
      if(r.total>0){
        stats.scored++;
        assert(r.first>0 && r.first<180000);
        times.push(r.first);
      }
      stats.points+=r.total;
      stats.dug+=r.dug;
    }
  }
  assert.equal(stats.scored,stats.bots);
  times.sort((a,b)=>a-b);
  const median=(times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2;
  stats.firstMedianMs=median;
  stats.firstP90Ms=times[Math.ceil(times.length*.9)-1];
  console.log(JSON.stringify({...stats,signals}));
  return stats;
}
for(let m=0;m<5;m++)measure(m,20,194813,17891231);
if(process.env.EXTRA_SEEDS){
  // Separate the compass seen by a player from actual bot scores at those starts.
  for(const m of [0,3]){
    const signals={count:0,capped:0};
    const stats=measure(m,80,704081001,15387101,signals);
    assert.equal(signals.count,320);
    assert.equal(signals.capped,0);
    if(m===3)assert(stats.firstP90Ms<36000,'volcanic route regression on fixed seeds');
  }
}
