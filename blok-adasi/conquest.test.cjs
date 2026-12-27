// Yerel sunucuda iki farklı işletme odası. Canlı veriye bağlanmaz.
const assert=require('node:assert/strict');
const {io}=require('socket.io-client');
const {createWorld}=require('./conquest.cjs');
const {expandAtlas}=require('./client.js');
const {setTimeout:wait}=require('node:timers/promises');

function rules() {
  let now=100000;
  const world=createWorld(()=>now);
  const join=team=>world.join(team,0,2,()=>{});
  const a=join('fried-chiko'),b=join('chicken-rice-crush'),ally=join('fried-chiko');
  function step(n) { for(let i=0;i<n;i++) {now+=50;world.tick();} }
  const move=(q,x,z,attack=false)=>world.input(q,{ticket:q.id,x,z,yaw:Math.PI,attack});
  const base=()=>world.view(a).sites[0];
  try {
    const start=a.z;
    world.input(a,{ticket:b.id,x:0,z:-1,yaw:0});
    step(1);
    assert.equal(a.z,start);
    move(a,0,-999);
    step(20);
    assert(Math.abs(a.z-start-(-2.16))<.01);
    assert(base()[5]>0);
    move(b,0,1);
    step(10);
    assert.equal(base()[6],1);
    const progress=base()[5];
    step(65);
    assert.equal(base()[5],progress);
    move(b,0,-1);
    step(66);
    assert.equal(base()[3],a.team);
    const [,,z]=base();
    ally.x=a.x;
    ally.z=z+.5;
    b.z=z+.1;
    for(let i=0;i<3;i++){ move(a,0,0,true);step(11); }
    assert.equal(ally.hp,100);
    assert.equal(b.hp,0);
    assert.equal(a.kills,1);
    step(75);
    assert.equal(b.hp,100);
    world.leave(a);world.leave(ally);
    move(b,0,1);
    step(74);
    assert.equal(base()[3],b.team);
    console.log('PASS travel cap, contested flag, friendly fire, respawn, recapture');
  } finally { for(const p of [a,b,ally])world.leave(p); }
}
function crowd() {
  let now=10000;
  const world=createWorld(()=>now);
  const players=Array.from({length:12},(_,i)=>world.join('direkt',i%2,i,()=>{}));
  const [name,x,z]=world.view(players[0]).sites[0];
  for(const a of players) {
    assert(Math.abs(Math.hypot(a.x-x,a.z-z)-4.3)<.001);
    for(const b of players)if(a!==b)assert(Math.hypot(a.x-b.x,a.z-b.z)>1);
  }
  let hits=0;
  for(let i=0;i<1200;i++) {
    if(i%4===0)for(const a of players) {
      const yaw=Math.atan2(x-a.x,z-a.z);
      const walk=Math.hypot(x-a.x,z-a.z)>.7;
      world.input(a,{ticket:a.id,x:walk?Math.sin(yaw):0,z:walk?Math.cos(yaw):0,yaw,attack:!walk});
    }
    now+=50;
    world.tick();
    if(i%2===0) {
      const views=players.map(p=>world.view(p));
      for(const v of views) {
        assert.deepEqual(v.sites,views[0].sites);
        assert.deepEqual(v.units,views[0].units);
      }
      if(views[0].units.some(u=>u[6]<100))hits++;
    }
  }
  assert(hits>0);
  const kills=players.reduce((sum,a)=>sum+a.kills,0);
  assert(kills>0);
  for(const p of players)world.leave(p);
  console.log('PASS',name,'12 distinct spawns, 600 shared snapshots, defeats',kills);
}
function singleTeam() {
  let now=10000;
  const world=createWorld(()=>now);
  const tick=n=>{for(let i=0;i<n;i++) {now+=50;world.tick();}};
  const player=world.join('direkt',1,1,()=>{});
  const view=()=>world.view(player);
  const foes=()=>view().units.filter(u=>u[10]);
  assert.equal(player.team,'chicken-rice-crush');
  const sites=view().sites;
  assert.equal(sites.length,202);
  const {width,depth}=view();
  assert.deepEqual([width,depth],[5184,2304]);
  assert.equal(new Set(sites.map(s=>s[0])).size,sites.length);
  for(const [name,x,z] of sites) {
    assert(x>4 && x<width-4 && z>4 && z<depth-4,name);
    for(const [other,ox,oz] of sites)if(other!==name)
      assert(Math.max(Math.abs(ox-x),Math.abs(oz-z))>=32,name+' '+other);
  }
  tick(92);
  assert.equal(foes().length,1);
  tick(80);
  assert(player.hp<100);
  assert(view().sites.every(s=>!s[3]));
  const rival=world.join('direkt',0,2,()=>{});
  tick(1);
  assert.equal(foes().length,0);
  world.leave(player);world.leave(rival);
  console.log('PASS 202 separate capture zones, solo guard withdraws on PvP');
}
const url='http://localhost:'+(Number(process.env.PORT)||3000);
const clients=[];
async function until(fn){
  for(let i=0;i<240;i++){if(fn())return;await wait(50);}
  assert.fail(String(fn));
}
async function room(source,session) {
  const s=io(url,{forceNew:true,transports:['websocket'],extraHeaders:{Origin:url}});
  clients.push(s);
  s.on('game:state',({view})=>{
    if(view.front?.atlas) {
      assert(!view.front.sites);
      s.wireBytes=Buffer.byteLength(JSON.stringify(view.front));
      view.front.sites=expandAtlas(view.front.atlas);
    }
    s.v=view;
  });
  const call=async(event,payload)=>{
    const r=await s.timeout(3000).emitWithAck(event,payload);
    assert(r.ok,r.error);
    return r;
  };
  s.session=session?await call('room:resume',session):await call('room:create',{source,nickname:'Deniz'});
  const {code}=s.session;
  if(!session)await call('game:select',{gameId:'blok-adasi'});
  await until(()=>s.v?.phase==='ready');
  s.act=(action,payload={})=>call('game:action',{action,payload:{seed:s.v.seed,...payload}});
  await s.act('loaded');
  await until(()=>s.v.loaded);
  await s.act('frontJoin',{code,choice:1,team:'fake',atlas:process.env.FRONT_STRESS?1:0});
  await until(()=>s.v.front);
  s.unit=()=>s.v.front.units.find(u=>u[0]===s.v.front.ticket);
  return s;
}
function cadence() {
  let now=10000,packets=0;
  const world=createWorld(()=>now);
  const players=Array.from({length:12},(_,i)=>world.join('direkt',i%2,i,()=>packets++));
  const tick=n=>{for(let i=0;i<n;i++){now+=50;world.tick();}};
  try {
    tick(80);
    packets=0;
    tick(1200);
    assert.equal(packets,1440);
    const a=players[0];
    packets=0;
    for(let i=0;i<10;i++) {
      world.input(a,{ticket:a.id,x:0,z:0,yaw:0,guard:true});
      tick(4);
    }
    assert.equal(packets,240);
    assert(a.guard);
    tick(6);
    assert(!a.guard);
    packets=0;
    world.input(a,{ticket:a.id,x:1,z:0,yaw:0});
    tick(2);
    assert.equal(packets,12);
    console.log('PASS 12 clients, 1440 idle updates/min, guard 10 Hz, movement within 100 ms');
  } finally { for(const p of players)world.leave(p); }
}

// 12 ayrı işletme oturumunda ağ gecikmesini giriş ve görünümde ayrı uygula.
async function stress() {
  const group=[];
  let packets=0,bytes=0;
  async function enter(i,session) {
    const s=await room(i%2?'chicken-rice-crush':'fried-chiko',session);
    group[i]=s;
    const delay=i%3*80;
    s.on('game:state',({view})=>{
      if(!view.front)return;
      packets++;
      assert(view.front.atlas && view.front.sites.length===202);
      bytes+=s.wireBytes;
      setTimeout(()=>{s.seen=view.front;},delay);
    });
    s.move=async(z,attack=false,ticket=s.v.front.ticket)=>{
      await wait(delay);
      await s.act('frontMove',{ticket,x:0,z,yaw:i%2?0:Math.PI,attack});
    };
    return s;
  }
  for(let i=0;i<12;i++)await enter(i);
  const [a,b]=group;
  const same=()=>{
    const {units,sites}=a.seen;
    for(const s of group) {
      assert.deepEqual(s.seen.units,units);
      assert.deepEqual(s.seen.sites,sites);
    }
  };
  await until(()=>group.every(s=>s.seen?.units.length===12 && s.seen.units.every(u=>!u[15])));
  same();
  packets=bytes=0;
  await wait(3000);
  console.log('12 idle clients, 3 s',packets,'packets',bytes,'front JSON bytes');
  assert(packets>=12 && packets<=96);
  assert(bytes/packets<1600);
  // İki oyuncu merkeze yürür. İkinci istemci ilkine kılıçla vurur.
  await Promise.all([a.move(-1),b.move(1)]);
  await wait(150);
  await Promise.all([a.move(-1),b.move(1)]);
  await until(()=>a.v.front.sites[0][6] && a.unit()[4]-b.unit()[4]<2.8);
  await Promise.all([a.move(0),b.move(0,true)]);
  await until(()=>a.unit()[6]<100);
  await b.move(0);
  await wait(500);
  same();
  const hit=a.unit()[6],old=b.v.front.ticket;
  const {code,token}=b.session;
  b.disconnect();
  group.splice(1,1);
  await until(()=>group.every(s=>s.seen.units.length===11 && s.seen.sites[0][3]==='fried-chiko'));
  const resumed=await enter(11,{code,token});
  await until(()=>group.every(s=>s.seen?.units.length===12));
  assert.notEqual(resumed.v.front.ticket,old);
  assert.equal(resumed.unit()[1],'chicken-rice-crush');
  const z=resumed.unit()[4];
  await resumed.move(1,true,old);
  await until(()=>group.every(s=>s.seen.units.every(u=>!u[15] && u[6]===100)));
  assert.equal(resumed.unit()[4],z);
  assert(!a.seen.units.some(u=>u[0]===old));
  assert.equal(a.seen.sites[0][3],'fried-chiko');
  same();
  console.log('PASS 12 clients, 0/80/160 ms each way, hit',hit,'capture, disconnect, resume, old ticket');
}

async function test(){
  if(process.env.FRONT_STRESS)return stress();
  rules();singleTeam();crowd();cadence();
  const a=await room('fried-chiko'),b=await room('chicken-rice-crush');
  await until(()=>a.v.front.units.length===2);
  assert.equal(a.unit()[1],'fried-chiko');
  assert.equal(b.unit()[1],'chicken-rice-crush');
  const ticket=a.v.front.ticket;
  const yaw=a.unit()[5];
  await a.act('frontMove',{ticket,x:0,z:Math.cos(yaw),yaw});
  await until(()=>b.v.front.sites[0][3]==='fried-chiko');
  assert.equal(a.v.players[0].s,0);
  assert.deepEqual(a.v.front.sites[0],b.v.front.sites[0]);
  async function approach(s) {
    const yaw=s.unit()[5];
    await s.act('frontMove',{ticket:s.v.front.ticket,x:Math.sin(yaw),z:Math.cos(yaw),yaw});
    await until(()=>a.v.front.sites[0][6] && s.v.front.sites[0][6]);
    assert.deepEqual(a.v.front.sites[0][7],[ticket,s.v.front.ticket]);
  }
  await approach(b);
  const old=b.v.front.ticket;
  b.disconnect();
  await until(()=>!a.v.front.units.some(u=>u[0]===old));
  assert.deepEqual(a.v.front.sites[0].slice(3),['fried-chiko','',0,0]);
  let back=await room(null,{code:b.session.code,token:b.session.token});
  assert.equal(back.unit()[1],'chicken-rice-crush');
  assert.notEqual(back.v.front.ticket,old);
  assert.equal(back.v.front.sites[0][3],'fried-chiko');
  await approach(back);
  await back.act('frontLeave',{ticket:old});
  a.disconnect();
  await until(()=>back.v.front.units.length===1);
  await until(()=>back.v.front.sites[0][5]>0);
  assert.equal(back.v.front.sites[0][4],'chicken-rice-crush');
  const {code,token}=b.session;
  back.disconnect();
  back=await room(null,{code,token});
  assert.deepEqual(back.v.front.sites[0].slice(3),['fried-chiko','',0,0]);
  const owner=await room(null,{code:a.session.code,token:a.session.token});
  assert.deepEqual(owner.v.front.sites[0],back.v.front.sites[0]);
  console.log('PASS challenger and defender disconnects, both rejoin without stale progress');
  await owner.act('frontLeave',{ticket:owner.v.front.ticket});
  await until(()=>!owner.v.front && back.v.front.units.length===1);
  await owner.act('go');
  await until(()=>owner.v.phase==='play');
  assert.equal(back.v.phase,'ready');
  await back.act('unload');
  await until(()=>!back.v.front && !back.v.loaded);
  await back.act('loaded');
  await until(()=>back.v.loaded);
  await back.act('frontJoin',{code:a.session.code});
  await back.act('sync');
  await wait(350);
  assert(!back.v.front);
  console.log('PASS reconnect, old ticket rejection, unload, cross-room code rejection');
  console.log('PASS shared flag across business rooms, team lock, exit and isolated mining');
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>clients.forEach(s=>s.disconnect()));
