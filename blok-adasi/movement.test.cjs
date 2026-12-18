// Test the game physics against small, deterministic voxel scenes.
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'client.js'),'utf8');
const section=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const Actor=Function('clamp','damp',
  section('// ==GEN==','/* ============================ stil')+
  section('const PW =','const icons =')+
  'return class Actor {'+section('  blk(x, y, z) {','  ray() {')+'}')(
    (v,a,b)=>Math.max(a,Math.min(b,v)),(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t)));
function scene(){
  return Object.assign(new Actor(),{
    me:{x:5.5,y:16,z:5.5,ground:true,vx:0,vy:0,vz:0,ph:0,placeT:0},
    cam:{yaw:0,pitch:0,fp:true},time:0,opts:{fov:70},keys:new Set(),
    view:{phase:'play'},stepT:0,blk:(x,y,z)=>y<16?3:0,snd:{play(){}},burst(){}
  });
}
function frame(g,hz){
  const dt=1/hz, n=Math.ceil(dt*90);
  g.time+=dt;
  for(let i=0;i<n;i++)g.stepMe(dt/n);
  g.stepCam(dt);
}
for(const hz of [20,30,60,90,120]){
  const walk=scene();
  walk.keys.add('w');
  for(let i=0;i<hz;i++)frame(walk,hz);
  const distance=walk.me.z-5.5;
  walk.keys.clear();
  for(let i=0;i<hz;i++)frame(walk,hz);
  const drift=walk.me.z-5.5-distance;
  const manual=scene();
  manual.jumpBuffer=.14;
  let apex=0;
  for(let i=0;i<hz;i++){
    frame(manual,hz);
    apex=Math.max(apex,manual.me.y-16);
  }
  const step=scene();
  step.blk=(x,y,z)=>y<16 || (y===16 && z>=6)?3:0;
  step.keys.add('w');
  for(let i=0;i<hz && step.me.ground;i++)frame(step,hz);
  const before=step.me.vy;
  step.jumpBuffer=.14;
  frame(step,hz);
  const boost=step.me.vy-before;
  for(let i=0;i<hz;i++)frame(step,hz);
  const coast=scene();
  coast.me.vz=4.3;
  coast.blk=step.blk;
  frame(coast,hz);
  const wall=scene();
  wall.blk=(x,y,z)=>y<16 || (y===16 && x>=6)?3:0;
  wall.joy={x:-.1,y:-.85};
  for(let i=0;i<hz/2;i++)frame(wall,hz);
  assert(distance>4 && distance<4.03);
  assert(drift>0 && drift<.16,'ground stop distance');
  assert(apex>1.39 && apex<1.43 && manual.me.ground);
  assert(boost<0,'automatic jump cannot be boosted in midair');
  assert(step.me.y===17 && step.me.ground && step.me.z>7);
  assert.equal(coast.me.y,16,'no jump after release');
  assert.equal(wall.me.y,16,'no jump while moving along wall');
  assert(wall.me.z>6.5);
  const ledge=scene();
  ledge.blk=()=>0;
  frame(ledge,hz);
  ledge.jumpBuffer=.14;
  frame(ledge,hz);
  assert(ledge.me.vy>0,'late jump still works after walking off ledge');
  const low=scene();
  low.blk=(x,y,z)=>y===18 ? 3 : step.blk(x,y,z);
  low.keys.add('w');
  for(let i=0;i<hz;i++)frame(low,hz);
  assert(low.me.ground && low.me.y===16 && low.me.z<6);
  const camera=scene();
  camera.shake=.5;
  for(let i=0;i<hz/2;i++)frame(camera,hz);
  assert(Math.abs(camera.shake-.5*Math.exp(-4.5))<1e-7);
  camera.reduced=true;
  camera.landK=1;
  frame(camera,hz);
  assert(camera.roll===0 && camera.cam.ey===17.6);
  console.log('PASS',hz,'Hz', {distance,drift,apex});
}

// A world point on the sight line stays centered when the view rolls.
const rollView=Function(section('function rollView','const icons =')+'return rollView;')();
const view=[1,0,0,0,0,1,0,0,0,0,1,0,-3,-5,-7,1];
rollView(view,.03);
assert(Math.abs(view[1])>.02);
for(const k of [0,1]){
  assert(Math.abs(view[k]*3+view[k+4]*5+view[k+8]*2+view[k+12])<1e-8);
}
console.log('PASS camera roll keeps mining target centered');
