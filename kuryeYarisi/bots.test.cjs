// node kuryeYarisi/bots.test.cjs — Kurye modülünü gerçek ağ ve oda açmadan çalıştır.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const src = require('node:fs').readFileSync(require.resolve('../server.js'),'utf8');
const start = src.indexOf('var require_kuryeYarisi =');
const end = src.indexOf('var require_sumoTepsisi =',start);
const policy = src.indexOf('POLICY["kurye-yarisi"] =');
const next = src.indexOf('POLICY["sumo-tepsisi"] =',policy);
assert.ok(start>0 && end>start && policy>end && next>policy);
let now = 1000, pending;
const intervals = new Set();
class Scoreboard {
  points = new Map();
  add(id,n) {this.points.set(id,(this.points.get(id)||0)+n);}
  list() {return [...this.points].map(([id,score])=>({id,score}));}
}
const ctx = {
  __commonJS: entry => {
    const mod = {exports:{}};
    Object.values(entry)[0](mod.exports,mod);
    return ()=>mod.exports;
  },
  require_shared:()=>({Scoreboard}), require_utils:()=>({shuffle:xs=>xs}),
  require:require('node:module').createRequire(require.resolve('../server.js')),
  Date:{now:()=>now}, Math:Object.assign(Object.create(Math),{random:()=>.7}),
  setInterval:fn=>{intervals.add(fn);return fn;}, clearInterval:fn=>intervals.delete(fn),
  setTimeout:()=>1, clearTimeout(){}, POLICY:{}, S:c=>c.b.skill,
};
vm.runInNewContext(src.slice(start,end)+'\n'+src.slice(policy,next),ctx);
const game = ctx.require_kuryeYarisi();
// The room only receives lane, distance, state and score. Both styles
// must work on the server's KY without extending the progress payload.
const policyBots = require('./bots.cjs')(game.KY);
const sampleTrack=game.KY.track(124);
for (let i=0;i<12;i++) {
  const grid=game.KY.grid(i);
  const driver=policyBots.create(124,i,.45,grid.lane,grid.d);
  assert.equal(driver.style,i%2 ? 'collector' : 'acrobat');
  const direct=policyBots.create(124,i,.45,grid.lane,grid.d,driver.style);
  direct.advance(sampleTrack,85,5100);
  for (let n=1;n<=567;n++) driver.advance(sampleTrack,n*.15);
  assert.ok(driver.r.done && driver.r.items===driver.r.got.size);
  assert.deepEqual(driver.r,direct.r);
}
const riders = Array.from({length:12},(_,i)=>({
  id:String(i), nickname:'P'+i, bot:i>0, skill:.55+.03*i, kyAdj:-.2,
}));
const g = game.create({
  players:()=>riders, nickname:id=>'P'+id, isConnected:()=>true, update(){},
  setTimer(fn,ms){pending={fn,time:now+ms};return pending;}, clearTimer(){pending=null;},
});
const room = {game:g,players:new Map(riders.map(r=>[r.id,r]))};
const notify = b=>ctx.POLICY['kurye-yarisi'](g.view(b.id),{b,g,room});
g.start();
const bots = riders.slice(1);
for (const b of bots) {
  notify(b); notify(b);
  assert.equal(b.kyAdj,0);
}
assert.equal(intervals.size,11);
now=pending.time;
pending.fn();
assert.equal(g.view('0').phase,'race');
for (let tick=1;tick<=450;tick++) {
  now+=150;
  for (const fn of intervals) fn();
  g.handle('0','progress',{d:Math.min(1000,tick*3),l:1,f:tick>=334,ft:50100},{isHost:true});
  if (tick===20) {
    for (const r of g.view('0').racers) assert.ok(r.d>0 && r.d<100);
  }
  if (pending.time<=now) {pending.fn();break;}
}
const result=g.view('0');
assert.equal(result.phase,'result');
assert.equal(result.results.length,12);
assert.ok(result.results.every(x=>x.t>=30000 && x.t<85000 && x.d===1000));
assert.equal(intervals.size,0);
for (const b of bots) {
  notify(b);
  const adjustment=b.kyAdj;
  assert.ok(adjustment>=-.12 && adjustment<=.09);
  notify(b);
  assert.equal(b.kyAdj,adjustment);
}
assert.ok(bots.some(b=>b.kyAdj<0));
g.dispose();
console.log('OK Kurye room, 11 bots, human progress, finish validation, adaptation and timer cleanup');
