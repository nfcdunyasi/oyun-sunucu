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
    if(s.skipDuration && view?.dur===s.skipDuration){s.skipDuration=null;return}
    s.view=view;
    if(view?.es && !view.e0 && view.en) s.snapshot=view;
    const r=s.replica;
    if(!r || view.seed!==r.seed || !view.es?.length || r.skip)return;
    r.last=view.es.length/2;
    if(view.e0>r.n)return;
    for(let k=(r.n-view.e0)*2;k<view.es.length;k+=2){
      r.wb[view.es[k]]=view.es[k+1];
      r.n++;
    }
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
// Avoid a second edit from water or a plant above the ore.
function isolatedOre(blocks,type){
  return blocks.findIndex((t,i)=>t===type && blocks[i+4096]===3 &&
    [1,-1,64,-64,4096,-4096].every(d=>blocks[i+d]!==10));
}
// Reconstruct each socket's world from its own stream, including new sockets
// after room:resume. Delay actions in the harness, not in the game server.
async function stressRound(party,code){
  const host=party[0];
  const {seed,map,startAt,endsAt,players}=host.view;
  const blocks=baGen(seed,map).b,expected=blocks.slice();
  const scores=Array(12).fill(0),missing=[3,7,11];
  const watch=s=>{s.replica={seed,wb:blocks.slice(),n:0}};
  party.forEach(watch);
  const pick=type=>{
    const i=isolatedOre(expected,type);
    assert(i>=0,'missing ore '+type+' in map '+map+' seed '+seed);
    expected[i]=0;
    return i;
  };
  const dig=async(s,i,delay)=>{
    await s.act('pos',{x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5});
    await sleep(delay);
    await s.act('dig',{i,expected:blocks[i]});
  };
  const diamond=pick(8);
  await Promise.all(party.map(s=>dig(s,diamond,0)));
  await until(()=>party.every(s=>s.replica.n===1));
  const awards=host.view.ev.filter(e=>e[1]==='o' && e[4]===diamond);
  assert.equal(awards.length,1);
  scores[awards[0][2]]=PTS[8];
  const wave=async(type,ids)=>Promise.all(ids.map(k=>{
    scores[k]+=PTS[type];
    return dig(party[k],pick(type),(k%6)*45);
  }));
  const ids=party.map((_,k)=>k);
  await wave(17,ids);
  await until(()=>party.every(s=>s.replica.n===13));
  for(const k of missing)party[k].disconnect();
  await until(()=>missing.every(k=>!host.view.players[k].on));
  // One connected client also misses the nine changes while others reconnect.
  const lag=party[1];
  lag.replica.skip=true;
  await wave(7,ids.filter(k=>!missing.includes(k)));
  await until(()=>lag.view.en===22);
  lag.replica.skip=false;
  await lag.act('sync',{from:lag.replica.n});
  await Promise.all(missing.map(async k=>{
    const s=connect();
    watch(s);
    const token=party[k].token;
    const session=await s.call('room:resume',{code,token});
    s.token=session.token||token;
    party[k]=s;
  }));
  await until(()=>party.every(s=>s.replica.n===22 && s.view.players.every(p=>p.on)));
  for(const [k,s] of party.entries()){
    const v=s.view;
    assert.equal(v.me,k);
    assert.equal(v.players[k].id,players[k].id);
    assert.deepEqual([v.seed,v.map,v.startAt,v.endsAt],[seed,map,startAt,endsAt]);
    assert.deepEqual(v.players.map(p=>p.s),scores);
    assert.deepEqual(s.replica.wb,expected);
    assert.equal(v.got[0],k===awards[0][2]?1:0);
    assert.equal(v.got[4],1);
    assert.equal(v.got[2],missing.includes(k)?0:1);
  }
  const boards=party.map(s=>s.view.leaders.map(i=>s.view.players[i].id));
  await host.act('end');
  await until(()=>party.every(s=>s.view.phase==='final'));
  for(const board of boards)assert.deepEqual(board,host.view.results.slice(0,4).map(r=>r.id));
  for(const s of party)assert.deepEqual(s.view.results,host.view.results);
  assert.equal(host.view.results.length,12);
  for(const [k,p] of players.entries())assert.equal(host.view.results.find(r=>r.id===p.id).total,scores[k]);
  console.log({map,seed,clients:12,resumed:missing.length,edits:22,replayed:lag.replica.last,
    total:scores.reduce((a,b)=>a+b)});
  const replayed=lag.replica.last;
  for(const s of party)s.replica=null;
  return replayed;
}
async function checkHostHandoff(){
  const owner=connect(),next=connect(),slow=connect();
  const {code,token}=await owner.call('room:create',{nickname:'Ada'});
  await next.call('room:join',{code,nickname:'Kaya'});
  await slow.call('room:join',{code,nickname:'Deniz'});
  await owner.call('game:select',{gameId:'blok-adasi'});
  await until(()=>slow.view?.phase==='ready');
  const start=s=>({startVersion:s.view.startVersion,durVersion:s.view.durVersion});
  await owner.act('loaded');
  await next.act('loaded');
  await owner.act('go',start(owner));
  await until(()=>next.view.requested);
  const {seed,startVersion}=next.view;
  owner.disconnect();
  await until(()=>!next.view.players[0].on);
  assert(!next.view.requested && next.view.startVersion>startVersion);
  assert.deepEqual(next.view.waiting,['Deniz']);
  // A fresh request belongs to the new owner, even when the old one rejoins.
  await next.act('go',start(next));
  const confirmation=start(next);
  const back=connect();
  await back.call('room:resume',{code,token});
  await until(()=>back.view?.phase==='ready');
  await back.act('loaded');
  await slow.act('loaded');
  await until(()=>!next.view.waiting.length);
  assert(next.view.requested);
  assert.deepEqual(start(next),confirmation);
  await next.act('go',confirmation);
  const party=[next,back,slow];
  await until(()=>party.every(s=>s.view.phase==='play'));
  for(const s of party)assert.deepEqual([s.view.seed,s.view.startAt,s.view.endsAt],
    [seed,next.view.startAt,next.view.startAt+300000]);
  await next.call('game:exit');
  party.forEach(s=>s.disconnect());
  console.log('PASS host handoff and new start while the previous host reconnects');
}
async function checkHostResumeDuringPlay(){
  const owner=connect(),rival=connect();
  const {code,token}=await owner.call('room:create',{nickname:'Ada'});
  await rival.call('room:join',{code,nickname:'Kaya'});
  await owner.call('game:select',{gameId:'blok-adasi'});
  await until(()=>rival.view?.phase==='ready' && owner.view?.phase==='ready');
  await owner.act('loaded');
  await rival.act('loaded');
  await owner.act('go');
  await until(()=>rival.view.phase==='play');
  const {seed,map,startAt,endsAt}=rival.view;
  const blocks=baGen(seed,map).b;
  const diamond=isolatedOre(blocks,8),gold=isolatedOre(blocks,7);
  assert(diamond>=0 && gold>=0);
  const mining=i=>({x:i%64+.5,y:Math.floor(i/4096)+1,z:Math.floor(i/64)%64+.5,r:1,f:2});
  await owner.act('pos',mining(diamond));
  await owner.act('dig',{i:diamond,expected:8});
  await until(()=>rival.view.players[0].s===12);
  const pose=rival.view.ps[0].slice();
  assert.equal(pose[4],2);
  owner.disconnect();
  await until(()=>!rival.view.players[0].on);
  await rival.act('pos',mining(gold));
  await rival.act('dig',{i:gold,expected:7});
  await until(()=>rival.view.players[1].s===4);
  let first;
  rival.on('game:state',({view})=>{
    if(!first && view?.phase==='play' && view.players[0].on)first=view;
  });
  const back=connect();
  await back.call('room:resume',{code,token});
  await until(()=>first && back.snapshot?.en===2);
  assert.deepEqual(back.snapshot.es,[diamond,0,gold,0]);
  for(const v of [first,back.snapshot]){
    assert.deepEqual([v.seed,v.map,v.startAt,v.endsAt],[seed,map,startAt,endsAt]);
    assert.deepEqual(v.players.map(p=>p.s),[12,4]);
    assert.deepEqual(v.ps[0],[...pose.slice(0,4),0]);
    assert.equal(v.ps[1][4],2);
  }
  await back.act('pos',mining(diamond));
  await until(()=>rival.view.ps[0][4]===2);
  await rival.call('game:exit');
  rival.disconnect();
  back.disconnect();
  console.log('PASS host resume preserves both ores, points and clock without replaying a held dig');
}
async function main(){
  await checkHostResumeDuringPlay();
  await checkHostHandoff();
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
  // Rotation and a fixed choice can share both the island and its seed.
  await host.act('map',{m:-1});
  await until(()=>guest.view.mapOpt===-1);
  const rotation=guest.view;
  await host.act('map',{m:rotation.map,fromMap:-1});
  await until(()=>guest.view.mapOpt===rotation.map);
  assert.equal(guest.view.seed,rotation.seed);
  await host.act('map',{m:(rotation.map+1)%5,fromMap:-1});
  await host.act('dur',{m:5}); // make the authoritative selection visible
  assert.equal(host.view.mapOpt,rotation.map);
  assert.equal(host.view.seed,rotation.seed);
  await host.act('map',{m:0});
  await until(()=>guest.view.map===0);
  const old=guest.view.seed;
  await host.act('map',{m:2});
  await until(()=>guest.view.map===2);
  assert(!guest.view.loaded);
  await guest.act('loaded',{seed:old});
  await host.act('dur',{m:3});
  await host.act('loaded');
  const start=()=>({startVersion:host.view.startVersion,durVersion:host.view.durVersion});
  const first=start();
  await host.act('go',first);
  assert.equal(host.view.phase,'ready');
  assert.deepEqual(host.view.waiting,['Deniz']);
  const stop=start();
  // The guest arrives before the cancellation. A duplicate go is not a confirmation.
  await guest.act('loaded');
  await until(()=>!host.view.waiting.length);
  await host.act('go',first);
  assert.equal(host.view.phase,'ready');
  assert(host.view.requested);
  await host.act('cancel',stop);
  await until(()=>!guest.view.requested);
  await host.act('go',first);
  assert.equal(host.view.phase,'ready');
  assert(!host.view.requested);
  // Both players are loaded. No further loading event can repair a missed duration.
  guest.skipDuration=8;
  const previous={m:8,durVersion:host.view.durVersion};
  await host.act('dur',previous);
  await until(()=>guest.view.dur===8);
  assert.equal(guest.skipDuration,null);
  assert.equal(guest.view.durVersion,host.view.durVersion);
  await host.act('dur',{m:3,durVersion:host.view.durVersion});
  await until(()=>guest.view.dur===3);
  await host.act('dur',previous);
  await host.act('go',{durVersion:host.view.durVersion});
  await until(()=>guest.view.phase==='play');
  assert.equal(guest.view.endsAt-host.view.startAt,180000);
  assert.equal(guest.view.startAt,host.view.startAt);
  assert.equal(guest.view.endsAt,host.view.endsAt);
  console.log('PASS lost guest duration and delayed duplicate on both clocks');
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
    const joined=await s.call('room:join',{code:full.code,nickname:'Ada'+i});
    s.token=joined.token;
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
  console.log('PASS synchronized, separated starts on all 12 clients');
  const party=[group,...guests],replayed=[];
  for(let map=0;map<5;map++){
    if(map){
      await group.act('restart');
      await until(()=>party.every(s=>s.view.phase==='ready'));
      await group.act('map',{m:map});
      await until(()=>party.every(s=>s.view.map===map));
      await Promise.all(party.map(s=>s.act('loaded')));
      await group.act('go');
      await until(()=>party.every(s=>s.view.phase==='play'));
    }
    replayed.push(await stressRound(party,full.code));
  }
  await group.call('game:exit');
  assert.deepEqual(replayed,[9,9,9,9,9]);
  console.log('PASS delayed digs, 15 resumes, world replicas and results across all five maps');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>clients.forEach(s=>s.disconnect()));
