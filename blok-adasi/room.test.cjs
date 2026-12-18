// Integration checks for an isolated local game server. npm install --no-save socket.io-client@4
const {io}=require('socket.io-client');
const assert=require('node:assert/strict');
const {setTimeout:sleep}=require('node:timers/promises');
const url='http://localhost:'+(Number(process.env.PORT)||3000);
const clients=[];
function connect(){
  const s=io(url,{forceNew:true,transports:['websocket'],extraHeaders:{Origin:url}});
  clients.push(s);
  s.on('game:state',msg=>{s.view=msg.view;});
  s.call=async(name,payload={})=>{
    const r=await s.timeout(5000).emitWithAck(name,payload);
    assert(r.ok,r.error);
    return r;
  };
  s.act=(action,payload={})=>s.call('game:action',{action,payload:{seed:s.view.seed,...payload}});
  return s;
}
async function until(fn){
  for(let i=0;i<220;i++){
    if(fn())return;
    await sleep(40);
  }
  assert.fail('Timeout: '+fn.toString());
}
async function main(){
  const host=connect(), guest=connect();
  const {code}=await host.call('room:create',{nickname:'Ada'});
  const {token}=await guest.call('room:join',{code,nickname:'Deniz'});
  await host.call('game:select',{gameId:'blok-adasi'});
  await until(()=>guest.view?.phase==='ready');
  assert.equal(guest.view.seed,host.view.seed);
  assert.equal(host.view.startAt,undefined);
  await guest.act('map',{m:3});
  await guest.act('dur',{m:3});
  await guest.act('loaded');
  await guest.act('go');
  assert.equal(guest.view.phase,'ready');
  assert.equal(guest.view.map,0);
  assert.equal(guest.view.dur,5);
  const old=guest.view.seed;
  await host.act('map',{m:2});
  await until(()=>guest.view.map===2);
  assert(!guest.view.loaded);
  await guest.act('loaded',{seed:old});
  await host.act('dur',{m:3});
  await host.act('loaded');
  await host.act('go');
  assert.equal(host.view.phase,'ready');
  assert.deepEqual(host.view.waiting,['Deniz']);
  await host.act('cancel');
  await guest.act('loaded');
  await until(()=>!host.view.waiting.length);
  assert.equal(host.view.phase,'ready');
  await host.act('go');
  await until(()=>guest.view.phase==='play');
  assert.equal(guest.view.endsAt-host.view.startAt,180000);
  const [x,y,z]=host.view.ps[0].map(Math.floor);
  const idx=((y-1)*64+z)*64+x;
  const selected=20+host.view.players[0].c;
  await host.act('put',{i:idx+4096,b:selected});
  await host.act('dig',{i:idx});
  await until(()=>guest.view.en>0);
  assert.equal(guest.view.es[0],idx);
  assert.equal(host.view.inv[selected],24);
  guest.disconnect();
  await until(()=>!host.view.players[1].on);
  const resumed=connect();
  await resumed.call('room:resume',{code,token});
  await until(()=>resumed.view?.phase==='play');
  assert.equal(resumed.view.seed,host.view.seed);
  assert.equal(resumed.view.en,host.view.en);
  assert.equal(resumed.view.e0,0);
  await host.act('end');
  await until(()=>resumed.view.phase==='final');
  assert.equal(resumed.view.results.length,2);
  await host.act('restart');
  await host.act('loaded');
  await host.act('go');
  assert(host.view.requested);
  resumed.disconnect();
  await until(()=>host.view.phase==='play');
  await host.call('game:exit');
  console.log('PASS host, barrier, map, time, dig, body collision, resume, results, restart, disconnect');
  const solo=connect();
  await solo.call('room:create',{nickname:'Ege',bots:true});
  await solo.call('game:select',{gameId:'blok-adasi'});
  await solo.act('loaded');
  await solo.act('go');
  await until(()=>solo.view.phase==='play');
  assert.equal(solo.view.players.length,5);
  console.log('PASS host plus four bots');
  await solo.call('game:exit');
  const group=connect();
  const full=await group.call('room:create',{nickname:'Toprak'});
  const guests=[];
  for(let i=0;i<11;i++){
    const s=connect();
    await s.call('room:join',{code:full.code,nickname:'Ada'+i});
    guests.push(s);
  }
  await group.call('game:select',{gameId:'blok-adasi'});
  await until(()=>guests.every(s=>s.view?.phase==='ready'));
  const starts=group.view.ps;
  assert.equal(starts.length,12);
  for(const [k,[x,,z]] of starts.entries()){
    for(const [otherX,,otherZ] of starts.slice(0,k)){
      assert(Math.hypot(x-otherX,z-otherZ)>=6,'initial players too close');
    }
  }
  for(const guest of guests) assert.deepEqual(guest.view.ps,starts);
  await group.act('loaded');
  await group.act('go');
  await Promise.all(guests.slice(0,10).map(s=>s.act('loaded')));
  await until(()=>group.view.waiting?.length===1);
  assert.equal(group.view.phase,'ready');
  await guests[10].act('loaded');
  await until(()=>guests.every(s=>s.view.phase==='play'));
  assert.equal(group.view.players.length,12);
  assert(guests.every(s=>s.view.startAt===group.view.startAt));
  for(const guest of guests) assert.deepEqual(guest.view.ps,starts);
  await group.call('game:exit');
  console.log('PASS synchronized, separated starts on all 12 clients');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>clients.forEach(s=>s.disconnect()));
