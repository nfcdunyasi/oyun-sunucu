// Node-only regression test. Run the island module in isolation, without starting the lobby.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const source=readFileSync(join(__dirname,'../server.js'),'utf8');
const client=readFileSync(join(__dirname,'client.js'),'utf8');
const moduleSource=source.slice(source.indexOf('var require_blokAdasi ='),source.indexOf('var require_tahta ='));
const shared=client.slice(client.indexOf('// ==GEN=='),client.indexOf('/* ============================ stil'));
const {baGen,oreIndex,findSignal,bearing,PTS}=Function(shared+';return {baGen,oreIndex,findSignal,bearing,PTS}')();
const build=Function('__commonJS','require_shared','Math',moduleSource+';return require_blokAdasi;');
let seed;
const game=build(def=>{
  const m={};
  Object.values(def)[0]({},m);
  return m.exports;
},()=>({Scoreboard:class{add(){} list(){return [];}}}),
Object.assign(Object.create(Math),{random:()=>seed/2e9}));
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
const totals={starts:0,signals:0,ore:0,scored:0};
for(let m=0;m<5;m++){
  let coverage=0;
  for(let i=0;i<20;i++){
    seed=194813+i*17891231;
    const g=game.create(api);
    const send=(id,action,p={})=>g.handle(id,action,p,{isHost:id===1});
    try {
      g.start();
      send(1,'map',{m});
      const v=g.view(1),w=baGen(v.seed,m),sites=oreIndex(w.b);
      const selected=new Map();
      for(const [x,y,z] of v.ps){
        const hit=findSignal(w.b,sites,{x,y,z});
        totals.starts++;
        if (hit) {
          assert.equal(w.b[hit.i],hit.type);
          assert(hit.distance<=15);
          totals.signals++;
          coverage++;
          if(hit.type!==14) totals.ore++;
        }
      }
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
          send(id,'pos',pos);
          send(id,'dig',{i:idx});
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
  console.log('Map',m,coverage,'/ 240');
  assert.equal(coverage,240);
}
assert.equal(totals.ore,totals.starts);
console.log(totals);
