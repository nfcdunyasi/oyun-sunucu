// Exercise the actual mining methods with a fixed target and a simulated phone.
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'client.js'),'utf8');
const section=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const pulses=[],device={vibrate:pattern=>pulses.push(pattern)};
const Miner=Function('navigator','vibrate',
  section('// ==GEN==','/* ============================ stil')+
  'return class Miner {'+section('  pulse(pattern)','  placement(h)')+
  section('  burst(x, y, z, t, n, nrm)','  ambient(dt)')+'}')(device,device.vibrate);
const el={style:{setProperty(){}},classList:{toggle(){}}};
function fixture(tool=0){
  const sounds=[],sent=[];
  const g=Object.assign(new Miner(),{
    el:{x:el,tgt:el},playing:()=>true,reachOk:()=>true,blk:()=>0,
    ray:()=>({x:5,y:18,z:7,b:3,n:[1,0,0]}),digging:true,dugOnce:true,
    view:{tool},opts:{haptics:100},X:true,level:1,parts:[],pend:new Map(),
    snd:{play:s=>sounds.push(s)},ctx:{send:s=>sent.push(s)},setLocal(){}
  });
  return {g,sounds,sent};
}
for(const dt of [1/120,1/60,1/30,.091]){
  for(const tool of [0,1,2]){
    const {g,sounds,sent}=fixture(tool);
    pulses.length=0;
    let elapsed=0;
    while(!sent.length && elapsed<2){
      g.stepTarget(dt);
      elapsed+=dt;
    }
    const duration=.9/(1+.4*tool);
    const hits=Math.round(duration/.32)-1;
    assert(Math.abs(elapsed-duration)<=dt+1e-6);
    assert.deepEqual(sent,['dig']);
    assert.deepEqual(sounds,[...Array(hits).fill('hit'),'break']);
    assert.deepEqual(pulses,[...Array(hits).fill(6),10]);
    assert.equal(g.parts.length,hits*3+12);
    assert(g.parts.slice(0,hits*3).every(q=>q.vx>0));
  }
}
const {g}=fixture();
g.stepTarget(.2);
g.ray=()=>({x:6,y:18,z:7,b:3,n:[0,1,0]});
g.stepTarget(.01);
assert(g.digT<.02);
g.digging=false;
g.stepTarget(.1);
assert.equal(g.digT,0);
g.reduced=true;
g.digging=true;
g.opts.haptics=0;
pulses.length=0;
for(let i=0;i<30;i++)g.stepTarget(.03);
assert.equal(g.stroke,0);
assert.deepEqual(pulses,[]);
assert(g.parts.length<=6);
g.opts.haptics=50;
g.pulse([20,40,30]);
assert.deepEqual(pulses,[[10,40,15]]);
delete device.vibrate;
g.pulse(10);
assert.equal(pulses.length,1);
console.log('PASS mining timing, target change, debris, motion and vibration');
for (const [b,expected] of [[2,'dirt'],[3,'stone'],[14,'wood'],...[7,8,17,18,19].map(t=>[t,'ore'])]) {
  const {g,sent}=fixture(), materials=[];
  g.ray=()=>({x:5,y:18,z:7,b,n:[1,0,0]});
  g.snd.play=(name,material)=>materials.push([name,material]);
  for(let i=0;i<100 && !sent.length;i++)g.stepTarget(.05);
  assert.deepEqual(materials.at(-1),['break',expected]);
  assert(materials.every(([,material])=>material===expected));
}
console.log('PASS mining materials including all five ores');
