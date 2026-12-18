// Integration checks for an isolated local game server. npm install --no-save socket.io-client@4
const {io}=require('socket.io-client');
const assert=require('node:assert/strict');
const {setTimeout:sleep}=require('node:timers/promises');
const url='http://localhost:'+(Number(process.env.PORT)||3000);
const clients=[];
const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'client.js'),'utf8');
const {baGen,PTS}=Function(source.slice(source.indexOf('// ==GEN=='),source.indexOf('/* ============================ stil'))+
  ';return {baGen,PTS}')();
function connect(){
  const s=io(url,{forceNew:true,transports:['websocket'],extraHeaders:{Origin:url}});
  clients.push(s);
  s.on('game:state',({view})=>{
    s.view=view;
    if(view?.es && !view.e0 && view.en) s.snapshot=view;
  });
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
  const {seed,map,endsAt}=host.view;
  const blocks=baGen(seed,map).b;
  const [x,y,z]=host.view.ps[0].map(Math.floor);
  const idx=((y-1)*64+z)*64+x;
  const selected=20+host.view.players[0].c;
  await host.act('put',{i:idx+4096,b:selected});
  await host.act('dig',{i:idx,expected:blocks[idx]});
  await until(()=>guest.view.en>0);
  assert.equal(guest.snapshot.es[0],idx);
  assert.equal(host.view.inv[selected],24);
  // Two different sockets reach the same diamond without waiting for either response.
  const diamond=blocks.indexOf(8),coal=blocks.indexOf(17);
  assert(diamond>=0 && coal>=0);
  const near=i=>({x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
  const pair=[host,guest];
  await Promise.all(pair.map(s=>s.act('pos',near(diamond))));
  await Promise.all(pair.map(s=>s.act('dig',{i:diamond,expected:8})));
  const points=v=>v.players.map(p=>p.s);
  await until(()=>pair.every(s=>points(s.view).some(n=>n===PTS[8])));
  assert.deepEqual(points(host.view),points(guest.view));
  assert.deepEqual(points(host.view).sort((a,b)=>a-b),[0,PTS[8]]);
  assert.equal(host.view.ev.filter(e=>e[1]==='o' && e[4]===diamond).length,1);
  // Miss the next edit, then resume using the same identity.
  await host.act('pos',near(coal));
  guest.disconnect();
  await until(()=>!host.view.players[1].on);
  await host.act('dig',{i:coal,expected:17});
  await until(()=>points(host.view).reduce((a,b)=>a+b)===PTS[8]+PTS[17]);
  await sleep(240);
  const resumed=connect();
  const session=await resumed.call('room:resume',{code,token});
  await until(()=>resumed.snapshot?.en===host.view.en);
  const synced=resumed.snapshot;
  assert.equal(synced.phase,'play');
  assert.equal(synced.me,1);
  assert.equal(synced.seed,seed);
  assert.equal(synced.endsAt,endsAt);
  assert.equal(synced.startAt,host.view.startAt);
  assert.deepEqual(points(synced),points(host.view));
  host.snapshot=null;
  await host.act('sync');
  await until(()=>host.snapshot?.en===synced.en);
  assert.deepEqual(synced.es,host.snapshot.es);
  for(let k=0;k<synced.es.length;k+=2)blocks[synced.es[k]]=synced.es[k+1];
  for(const i of [idx,diamond,coal])assert([0,10].includes(blocks[i]));
  const live=host.view.players;
  // Return after the host ends the round, including a delayed retry.
  resumed.disconnect();
  await until(()=>!host.view.players[1].on);
  await host.act('end');
  await until(()=>host.view.phase==='final');
  await sleep(180);
  const returned=connect();
  await returned.call('room:resume',{code,token:session.token||token});
  await until(()=>returned.view?.phase==='final');
  await returned.act('dig',{i:diamond,expected:8});
  assert.deepEqual(returned.view.results,host.view.results);
  assert.equal(returned.view.results.length,2);
  for(const r of returned.view.results)assert.equal(r.total,live.find(p=>p.id===r.id).s);
  console.log('PASS simultaneous diamond, missed coal, timer and edit replay, resume after finish');
  await host.act('restart');
  await host.act('loaded');
  await host.act('go');
  assert(host.view.requested);
  returned.disconnect();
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
