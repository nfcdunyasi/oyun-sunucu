// Exercise the actual mining methods with a fixed target and a simulated phone.
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'client.js'),'utf8');
const section=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const pulses=[],device={vibrate:pattern=>pulses.push(pattern)};
let now=10000;
const document={hidden:false};
const Miner=Function('pcol','esc','navigator','vibrate','clamp','performance','damp','document',
  section('// ==GEN==','/* ============================ stil')+
  section('const PW =','const icons =')+
  'return class Miner {static crackStage=crackStage;static hardness=HARD;'+section('  onEvents(','  onPhase(prev, v)')+
  section('  syncing() {','  newWorld(v) {')+
  section('  hint(t, ms)','  // maden toplandı:')+
  section('  sparkle(x, y, z, t)','  explode(')+section('  setLocal(i, t)','  syncPlayers(v)')+
  section('  blk(x, y, z) {','\n')+section('  camDir() {','  burst(x, y, z, t, n, nrm)')+
  section('  tryTnt() {','  detect() {')+section('  sendPosition() {','  loop(now) {')+
  section('  burst(x, y, z, t, n, nrm)','  ambient(dt)')+'}')(String,String,device,device.vibrate,
    (x,a,b)=>Math.min(b,Math.max(a,x)),{now:()=>now},(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t)),document);
const el={style:{setProperty(){}},classList:{toggle(){}}};
function fixture(tool=0){
  const sounds=[],sent=[];
  const g=Object.assign(new Miner(),{
    el:{x:el,tgt:el},playing:()=>true,reachOk:()=>true,blk:()=>0,
    ray:()=>({x:5,y:18,z:7,b:3,n:[1,0,0]}),digging:true,dugOnce:true,
    wb:new Uint8Array(64*64*40),sites:new Set(),markDirty(){},
    view:{tool},opts:{haptics:100},X:true,level:1,parts:[],pend:new Map(),
    snd:{play:s=>sounds.push(s)},ctx:{send:s=>sent.push(s),serverNow:()=>now}
  });
  return {g,sounds,sent};
}
for(const dt of [1/120,1/60,1/30,.091]){
  for(const tool of [0,1,2]){
    const {g,sounds,sent}=fixture(tool);
    pulses.length=0;
    let elapsed=0;
    while(!sent.length && elapsed<2){
      const before=sounds.length;
      g.stepTarget(dt);
      if(!elapsed)assert(g.stroke<0,'wind up before impact');
      if(sounds.length>before)assert.equal(g.stroke,1,'impact aligns with sound');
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
// Finish on the first frame that covers the material's full duration.
// Use integer milliseconds to avoid the game's floating-point accumulation.
for(const [block,seconds] of Object.entries(Miner.hardness)){
  const b=Number(block);
  for(const tool of [0,1,2]){
    for(const hz of [20,25,30,45,60,72,90,120,144]){
      const {g,sent,sounds}=fixture(tool);
      g.ray=()=>({x:5,y:18,z:7,b,n:[1,0,0]});
      const frames=Math.ceil(Math.round(seconds*1000)*hz/(1000+400*tool));
      const label=`block ${b}, tool ${tool}, ${hz} Hz, frame ${frames}`;
      for(let n=1;n<frames;n++)g.stepTarget(1/hz);
      assert.equal(sent.length,0,label);
      g.stepTarget(1/hz);
      assert.deepEqual(sent,['dig'],label);
      assert.equal(sounds.at(-1),'break',label);
      assert.equal(g.digT,0,label);
    }
  }
}
{
  const {g,sent}=fixture();
  g.ray=()=>({x:5,y:18,z:7,b:8,n:[1,0,0]});
  for(let i=0;i<14;i++)g.stepTarget(.1);
  g.stepTarget(.099999);
  assert.equal(sent.length,0,'diamond still needs one microsecond');
  g.stepTarget(.000001);
  assert.deepEqual(sent,['dig']);
}
console.log('PASS mining completion across materials, tools and frame rates');
// Release just after, on, or between frames. Progress drains by 3 per
// second of actual idle time, even if no idle frame was drawn.
for(const [off,on] of [[500,534],[523,561],[541,639]])
for(const b of [8,7,17,18,19])for(const tool of [0,1,2])
for(const hz of [10,20,30,60,90,120,144]){
  const cost=Miner.hardness[b]*1000/(1+.4*tool);
  if(cost<=off)continue; // Already broken before release.
  const {g,sent,sounds}=fixture(tool),base=now;
  g.ray=()=>({x:5,y:18,z:7,b,n:[0,1,0]});
  g.digging=false;
  g.beginDig({timeStamp:base});
  const frameAt=ms=>Math.ceil(ms*hz/1000-1e-8);
  const retained=Math.max(0,off/cost-3*(on-off)/1000);
  const beats=Math.max(1,Math.round(cost/320));
  const next=(Math.floor(retained*beats)+1)/beats;
  const hit=frameAt(on+(next-retained)*cost);
  const finish=frameAt(on+(1-retained)*cost);
  const label=`block ${b}, tool ${tool}, ${hz} Hz, pause ${off}–${on}`;
  let frame=0;
  const tick=()=>{
    g.lastT=now=base+(++frame)*1000/hz;
    g.stepTarget(1/hz);
  };
  while((frame+1)*1000/hz<=off)tick();
  now=base+off;
  g.endDig({timeStamp:now});
  while((frame+1)*1000/hz<=on)tick();
  now=base+on;
  g.beginDig({timeStamp:now});
  assert(Math.abs(g.digT-retained)<1e-9,label);
  const before=sounds.length;
  while(frame<hit-1)tick();
  assert.equal(sounds.length,before,label);
  tick();
  assert.equal(sounds[before],hit===finish?'break':'hit',label);
  while(frame<finish-1)tick();
  if(frame<finish){
    assert.equal(sent.length,0,label);
    tick();
  }
  assert.deepEqual(sent,['dig'],label);
}
{
  const {g,sent}=fixture();
  g.lastT=now;
  g.stepTarget(.45);
  g.beginDig({timeStamp:now},true);
  g.endDig({timeStamp:now});
  assert(g.mouseDig && g.digPausedAt==null,'mouse still held');
  g.noteDigTurn({timeStamp:now}); // Small swipe, still on the same face.
  now+=18;
  g.endDig({timeStamp:now},true);
  g.lastT=now-5;
  g.stepTarget(.013);
  assert(Math.abs(g.digT-.52)<1e-9,'queued frame predates release');
  now+=400;
  g.beginDig({timeStamp:now});
  assert.equal(g.digT,0,'long pause with no frames');
  assert.deepEqual(sent,[]);
}
{
  const {g,sent}=fixture();
  g.lastT=now;
  g.stepTarget(.89);
  now+=15;
  g.endDig({timeStamp:now});
  g.beginDig({timeStamp:now});
  g.lastT=now-1;
  g.stepTarget(.014);
  assert.deepEqual(sent,[],'release and queued frame cannot break a block');
  g.lastT=now+1;
  g.stepTarget(.002);
  assert.deepEqual(sent,['dig']);
}
console.log('PASS release, idle decay and resumed strikes across frame rates');
// At 80% on diamond, 34.4 ms idle costs 154.8 ms of extra mining.
// The exact finish is 34.4 + 300 + 154.8 ms after release, even in an old tab.
for(const base of [10000,7200000,14400000]){
  const {g,sent}=fixture();
  g.ray=()=>({x:5,y:18,z:7,b:8,n:[1,0,0]});
  now=g.lastT=base;
  g.stepTarget(0);
  g.digT=.8;
  g.endDig({timeStamp:base});
  now=base+34.4;
  g.beginDig({timeStamp:now});
  for(const elapsed of [50,100,150,200,250,300,350,400,450,489.199,489.2]){
    const last=g.lastT;
    now=g.lastT=base+elapsed;
    g.stepTarget((now-last)/1000);
    assert.equal(sent.length,elapsed===489.2 ? 1 : 0,`clock ${base}, elapsed ${elapsed}`);
  }
}
// A rival reveals a diamond or places a block in front of it, 1 ms before
// the next frame. Only time spent on the new face counts toward its break.
for(const placing of [false,true])for(const hz of [20,30,60,120])
for(const mouse of [false,true])for(const firstPress of [false,true]){
  const {g,sent}=fixture(),front=(18*64+7)*64+5,back=front+64,dt=1/hz;
  const target=placing ? front : back, hardMs=placing ? 600 : 1500;
  const edit=placing ? 21 : 0, heldMs=placing ? 1200 : 700;
  g.wb[front]=placing ? 0 : 3;
  g.wb[back]=8;
  g.ray=()=>({x:5,y:18,z:g.wb[front]?7:8,b:g.wb[front]||8,n:[0,0,-1]});
  g.applied=0;
  g.evFirstEdits=true;
  g.digging=false;
  g.stepTarget(dt);
  g.beginDig({timeStamp:now-(firstPress ? 1000*dt : heldMs+100)},mouse);
  if(!firstPress){
    g.lastT=now-1000*dt+1;
    for(let n=0;n<Math.round(heldMs*hz/1000);n++)g.stepTarget(dt);
    assert(g.digT>.7);
  }
  const editedAt=now;
  g.applyEdits({e0:0,es:[front,edit]});
  if(!placing)assert.equal(g.digT,0);
  // A second placement beside the face and an unchanged edit arrive later.
  now+=.5;
  g.applyEdits({e0:0,es:[front,edit,front+1,22,front,edit]});
  if(mouse){
    g.lastT=editedAt-2;
    g.stepTarget(dt);
    assert.equal(g.digT,0,'queued frame predates the new face');
  }
  g.lastT=editedAt+1;
  g.stepTarget(mouse ? .003 : dt);
  assert.equal(g.digI,target);
  assert(Math.abs(g.digT-1/hardMs)<1e-10,'only 1 ms on the new face');
  // Replays and nearby edits must not charge a partial frame a second time.
  g.applyEdits({e0:2,es:[front,edit,back+1,3,target,g.wb[target]]});
  assert.equal(g.digStart,null);
  for(let n=1;n<hardMs*hz/1000;n++){
    g.lastT+=1000*dt;
    g.stepTarget(dt);
  }
  assert.deepEqual(sent,[]);
  g.lastT+=1000*dt-1;
  g.stepTarget(dt-.001);
  assert.deepEqual(sent,['dig']);
  assert.equal(g.wb[front],0);
  assert.equal(g.wb[back],placing ? 8 : 0);
}
// A fresh press after placement takes priority over the earlier edit.
{
  const {g}=fixture(),front=(18*64+7)*64+5;
  g.applied=0;
  g.evFirstEdits=true;
  g.ray=()=>({x:5,y:18,z:7,b:g.wb[front]});
  g.applyEdits({e0:0,es:[front,21]});
  g.digging=false;
  now+=10;
  g.beginDig({timeStamp:now});
  g.lastT=now+1;
  g.stepTarget(.05);
  assert(Math.abs(g.digT-1/600)<1e-10,'only 1 ms since the fresh press');
}
console.log('PASS rival removal and placement, held input, fresh press and queued frame');
// A short obstruction can fall entirely between two rendered frames. Use
// the real ray so edits beside or behind the diamond cannot interrupt it.
for(const offset of [-64,1,64])for(const opened of [0,10])for(const queued of [false,true]){
  const {g,sent}=fixture(),back=(18*64+8)*64+5,cell=back+offset;
  delete g.ray;delete g.blk;delete g.reachOk;
  Object.assign(g,{applied:0,evFirstEdits:true,me:{x:5.5,y:17,z:5.5},
    cam:{fp:true,ex:5.5,ey:18.5,ez:5.5,yaw:0,pitch:0},digI:-1,digT:0});
  g.wb[back]=8;
  const frame=ms=>{now+=ms;g.lastT=now;g.stepTarget(ms/1000)};
  for(let n=0;n<12;n++)frame(100);
  now+=5;
  g.applyEdits({e0:0,es:[cell,21]});
  now+=85;
  g.applyEdits({e0:1,es:[cell,opened]});
  // Air and water are both transparent. A later transition between them
  // must not restart the clock, nor may a duplicate of the original edits.
  now+=.5;
  g.applyEdits({e0:0,es:[cell,21,cell,opened,cell,10-opened]});
  if(queued){
    g.lastT=now-1.5;
    g.stepTarget(.089);
    if(offset===-64)assert.equal(g.digT,0);
  }
  now+=.5;
  g.lastT=now;
  g.stepTarget(queued ? .002 : .091);
  assert.equal(g.digI,back);
  const elapsed=offset===-64?1:1291;
  assert(Math.abs(g.digT-elapsed/1500)<1e-10,'only a crossed block restarts the strike');
  for(let left=1499-elapsed;left>0;left-=100)frame(Math.min(left,100));
  assert.deepEqual(sent,[]);
  frame(1);
  assert.deepEqual(sent,['dig']);
}
console.log('PASS obstructions between frames, queued frame and transparent transitions');
// The water mesh has a top and sides but no bottom. Count only crossed
// surfaces, including an exit when the camera itself starts under water.
for(const direction of [-1,1]){
  const {g}=fixture(),start=(7*64+4)*64+4,step=direction*4096;
  delete g.ray;delete g.blk;
  g.cam={fp:true,ex:4.5,ey:7.5,ez:4.5,yaw:0,pitch:direction*Math.PI/2};
  g.wb[start+step*5]=8;
  for(const [water,down,up] of [[[],0,0],[[0],0,1],[[4],1,0],[[1,2,3],1,1],[[1,3],2,2]]){
    for(let k=0;k<5;k++)g.wb[start+k*step]=water.includes(k)?10:0;
    const hit=g.ray();
    assert.equal(hit.b,8);
    assert.equal(hit.throughWater,water.length>0);
    assert.equal(hit.waterFaces,direction<0?down:up);
  }
}
// Edits can interrupt a partially mined ore while the button is up. Compare
// the next stroke with and without a rendered frame during the obstruction.
for(const mode of ['replace','queued','blocked','paused','drawn','waiting','beside','behind'])
for(const b of [8,7,17,18,19])for(const tool of [0,1,2])
for(const hz of [10,20,30,60,90,120,144])for(const mouse of [false,true]){
  const {g,sent}=fixture(tool),ore=(18*64+8)*64+5;
  const replace=mode==='replace'||mode==='queued';
  const unrelated=mode==='beside'||mode==='behind';
  const cell=ore+(mode==='beside'?1:mode==='behind'?64:-64);
  delete g.ray;delete g.blk;delete g.reachOk;
  Object.assign(g,{applied:0,evFirstEdits:true,me:{x:5.5,y:17,z:5.5},
    cam:{fp:true,ex:5.5,ey:18.5,ez:5.5,yaw:0,pitch:0},digI:-1,digT:0,
    digging:!mouse,mouseDig:mouse});
  g.wb[ore]=b;
  const dt=1000/hz,base=now;
  const frame=f=>{
    const t=base+f*dt,elapsed=t-g.lastT;
    g.lastT=t;
    now=Math.max(now,t);
    g.stepTarget(elapsed/1000);
  };
  g.lastT=base-dt;
  frame(0);
  g.digT=.8;
  g.endDig({timeStamp:base},mouse);
  now=base+.25*dt;
  g.applyEdits({e0:0,es:replace?[ore,0]:[cell,21]});
  const press=(mode==='replace'||mode==='paused') ? .9 : .5;
  const delayed=mode==='queued'||mode==='waiting';
  const down=()=>g.beginDig({timeStamp:base+press*dt},mouse);
  now=base+.5*dt;
  if(press===.5 && !delayed)down();
  if(mode==='drawn')frame(.6);
  now=base+.75*dt;
  g.applyEdits({e0:1,es:replace?[ore,21]:[cell,0]});
  if(mode==='waiting')frame(.6); // Queued before reopening, runs after the update.
  now=base+.9*dt;
  if(press===.9 || delayed)down();
  frame(1);
  const cost=(replace?600:1000*Miner.hardness[b])/(1+.4*tool);
  const kept=unrelated ? .8-press*dt*.003 : 0;
  const start=unrelated ? press : Math.max(press,.75);
  const label=`${mode}, ore ${b}, tool ${tool}, ${hz} Hz, mouse ${mouse}`;
  assert(Math.abs(g.digT-kept-(1-start)*dt/cost)<1e-8,label);
  const end=Math.ceil(start+(1-kept)*cost/dt-1e-8);
  for(let n=2;n<end;n++)frame(n);
  assert.deepEqual(sent,[],label);
  frame(end);
  assert.deepEqual(sent,['dig'],label);
  assert.equal(g.wb[ore],0,label);
}
// Once the crack has faded, unrelated edits need no tracking.
{
  const {g}=fixture();
  g.lastT=now;
  g.stepTarget(.09);
  g.endDig({timeStamp:now});
  g.lastT=now+=50;
  g.stepTarget(.05);
  assert.equal(g.digT,0);
  g.reconcileBlock(4097,21);
  assert(!g.digPlacements?.size);
}
console.log('PASS paused dig, same-cell replacement, temporary barriers and queued presses');
// Drag from coal to the adjacent diamond while the other finger holds dig.
// Sample the actual look handler, including multiple moves within a frame.
const swipe=Function('clamp','return function(L,e){const lookTouches=new Set([1]);'+
  section('    const turn = (L,e)',"    cv.addEventListener('pointermove'")+
  'turn(L,e);}')((v,lo,hi)=>Math.max(lo,Math.min(v,hi)));
for(const hz of [20,30,60,120])for(const queued of [false,true])for(const multi of [false,true]){
  const {g,sent}=fixture(),dt=1/hz,coal=(18*64+7)*64+5;
  g.wb[coal]=17;
  g.wb[coal+1]=8;
  g.cam={yaw:-.2,pitch:0};
  g.opts.sense=100;
  g.ray=()=>({x:g.cam.yaw<0?5:6,y:18,z:7,b:g.cam.yaw<0?17:8,n:[0,0,-1]});
  const finger={x:240,y:120};
  const move=(x,timeStamp)=>swipe.call(g,finger,{clientX:x,clientY:120,timeStamp});
  const crossed=now-1;
  g.lastT=crossed+1-2000*dt;
  g.stepTarget(dt);
  g.lastT+=1000*dt;
  move(235,g.lastT-1);
  g.stepTarget(dt);
  assert(Math.abs(g.digT-2*dt/.9)<1e-10,'movement on the same ore keeps progress');
  if(multi)move(230,crossed-4);
  move(175,crossed);
  if(multi)move(170,crossed+.5);
  if(queued){
    g.lastT=crossed-2;
    g.stepTarget(dt);
    assert.equal(g.digT,0,'frame predates the swipe');
  }
  g.lastT=crossed+1;
  g.stepTarget(queued ? .003 : dt);
  assert.equal(g.digI,coal+1);
  assert(Math.abs(g.digT-1/1500)<1e-10,'only 1 ms on the diamond');
  for(let n=1;n<1.5*hz;n++){
    g.lastT+=1000*dt;
    g.stepTarget(dt);
  }
  assert.deepEqual(sent,[]);
  g.lastT+=1000*dt-1;
  g.stepTarget(dt-.001);
  assert.deepEqual(sent,['dig']);
  assert.equal(g.wb[coal],17);
  assert.equal(g.wb[coal+1],0);
}
console.log('PASS held dig across adjacent ores, repeated moves and queued frames');
// Swipe and frame times are fractions of a frame, dt is in milliseconds.
function swipeFixture(b,tool,hz,queued){
  const {g,sent}=fixture(tool),i=(18*64+7)*64+5,dt=1000/hz;
  delete g.ray;
  delete g.blk;
  delete g.reachOk;
  g.me={x:5.5,y:17,z:4.5};
  g.wb[i]=b;
  g.wb[i+1]=b===8 ? 17 : 8;
  g.cam={ex:5.5,ey:18.5,ez:4.5,yaw:0,pitch:0,fp:true};
  g.opts.sense=100;
  const finger={x:240,y:120},base=queued ? 7200000 : 10000;
  now=base;
  const event=k=>{
    now=base+dt*k;
    return {timeStamp:now};
  };
  const move=(x,k)=>swipe.call(g,finger,{clientX:x,clientY:120,...event(k)});
  const frame=k=>{
    const last=g.lastT;
    g.lastT=base+dt*k;
    now=Math.max(now,g.lastT);
    g.stepTarget((g.lastT-last)/1000);
  };
  g.lastT=base;
  g.stepTarget(0);
  return {g,sent,i,dt,move,event,frame,queued};
}
// The same short swipe stays on an open face but catches the side of
// a narrow cave. Compare both with and without a frame mid-gesture.
for(const hz of [30,60,120])for(const cave of [false,true])for(const release of [false,true]){
  for(const drawn of [false,true]){
    const {g,dt,move,event,frame}=swipeFixture(8,0,hz,false);
    const at=(x,z)=>18*4096+z*64+x;
    const target=at(cave?7:9,5);
    g.wb.fill(0);
    g.wb[target]=8;
    g.wb[target-64]=17;
    if(cave)g.wb[at(2,6)]=g.wb[at(5,6)]=3;
    g.me={x:5.5,y:17,z:5.5,ground:true,ph:0};
    g.opts.fov=70;
    g.cam={yaw:Math.PI/2,pitch:Math.atan2(-.1,cave?2:4),fp:false,dist:5.2};
    g.stepCam(0);
    frame(0);
    assert.equal(g.digI,target);
    g.digT=.8;
    move(226,.2);
    if(drawn){g.stepCam(0);frame(.35)}
    const pose={...g.cam,yaw:Math.PI/2};
    if(release)g.endDig(event(.45));
    move(240,.65);
    assert.deepEqual(g.cam,pose,'sampling a swipe must not move the rendered camera');
    if(release)g.beginDig(event(.85));
    g.stepCam(0);
    frame(1);
    const kept=cave ? 0 : release ? .8+.45*dt/1500-.4*dt*.003 : .8;
    const start=release ? .85 : cave ? .65 : 0;
    assert.equal(g.digI,target);
    assert(Math.abs(g.digT-kept-(1-start)*dt/1500)<1e-9,
      `shoulder camera ${hz} Hz cave=${cave} release=${release} drawn=${drawn}`);
  }
}
console.log('PASS third-person return swipes across open and obstructed sight lines');
// The view button and the mining finger can both be released between frames.
// Both views see the diamond at four blocks. Up close the shoulder sees coal.
for(const hz of [30,60,120])for(const fp of [false,true])for(const close of [false,true]){
  for(const mode of ['resume','held','release']){
    const {g,dt,event,frame,sent}=swipeFixture(8,0,hz,false);
    g.el.view={setAttribute(){}};
    const gem=18*4096+9*64+5,coal=gem-1;
    g.wb.fill(0);
    g.wb[gem]=8;g.wb[coal]=17;
    g.me={x:close?5.12:5.5,y:17,z:close?7.5:5.5,ground:true};
    g.opts.fov=70;
    g.cam={yaw:0,pitch:0,fp,dist:5.2};
    g.stepCam(0);
    frame(0);
    assert.equal(g.digI,close&&!fp?coal:gem);
    g.digT=.8;
    if(mode==='resume'){g.endDig(event(0));g.beginDig(event(.05))}
    g.toggleView(event(.25));
    const target=close&&fp?coal:gem;
    const duration=g.digDuration(g.wb[target])*1000;
    const label=`${hz} Hz fp=${fp} close=${close} ${mode}`;
    let progress=close?0:.8;
    let start=close ? .25 : 0;
    if(!close&&mode==='resume'){progress-=.05*dt*.003;start=.05}
    if(mode!=='held'){
      g.endDig(event(.8));
      assert.equal(g.digI,target,label);
      progress=Math.max(0,progress+(.8-start)*dt/duration-.1*dt*.003);
      g.beginDig(event(.9));
      start=.9;
    }
    g.stepCam(1/hz);
    frame(1);
    assert.equal(g.digI,target,label);
    assert(Math.abs(g.digT-progress-(1-start)*dt/duration)<1e-9,label);
    assert.deepEqual(sent,[]);
  }
}
console.log('PASS mining across view changes, including release before the next frame');
// Leave a partially mined face and return. Drawing a frame on the other
// ore must not change the first strike or the frame that breaks the block.
for(const mode of ['paused','resumeAway','held','waiting','same'])
for(const drawn of [false,true])for(const extra of [false,true])for(const queued of [false,true])
for(const hz of [10,20,30,60,90,120,144])for(const b of [17,18,7,19,8])for(const tool of [0,1,2]){
  const {g,sent,i,dt,move,event,frame}=swipeFixture(b,tool,hz,queued);
  const hard=1000*g.digDuration(b);
  g.digT=.8;
  if(mode!=='held')g.endDig(event(0));
  move(mode==='same' ? 230 : 190,.2);
  assert.equal(g.ray().x,mode==='same' ? 5 : 6);
  if(drawn)frame(.3);
  if(mode==='resumeAway')g.beginDig(event(.4));
  move(240,.6);
  if(extra)move(236,.7);
  if(mode==='paused'||mode==='same')g.beginDig(event(.8));
  if(queued)frame(.5);
  if(mode==='waiting'){frame(.9);g.beginDig(event(.95))}
  frame(1);
  const start={paused:.8,resumeAway:.6,held:.6,waiting:.95,same:.8}[mode];
  const prior=mode==='same' ? .8-.8*dt*.003 : 0;
  const label=`${mode} ${hz} Hz ore ${b} tool ${tool} drawn ${drawn} extra ${extra} queued ${queued}`;
  assert(Math.abs(g.digT-prior-(1-start)*dt/hard)<1e-9,label);
  const end=Math.ceil((1-prior)*hard/dt+start-1e-10);
  for(let n=2;n<end;n++)frame(n);
  assert.deepEqual(sent,[],label);
  frame(end);
  assert.deepEqual(sent,['dig'],label);
  assert.equal(g.wb[i],0);
  assert(g.wb[i+1]);
}
console.log('PASS 4200 return swipes and same-face controls with and without intermediate frames');
// Release 80% of the way through a frame. Check the last held interval,
// idle decay, and the exact completion time after pressing again.
function checkRelease({g,sent,i,dt,event,frame,queued},{target,since,prior=0,press,mouse=false,label}){
  const hard=1000*Miner.hardness[g.wb[target]]/(1+.4*g.view.tool);
  const held=prior+(.8-since)*dt/hard;
  g.endDig(event(.8),mouse);
  assert.equal(g.digI,target,label);
  assert(Math.abs(g.digT-held)<1e-9,label);
  if(queued)frame(.65);
  if(press>1)frame(1);
  g.beginDig(event(press),mouse);
  const kept=Math.max(0,held-(press-.8)*dt*.003);
  const end=press+(1-kept)*hard/dt,justBefore=end-.001/dt;
  for(let t=Math.ceil(press);t<justBefore;t++)frame(t);
  frame(justBefore);
  assert.deepEqual(sent,[],label);
  frame(end);
  assert.deepEqual(sent,['dig'],label);
  assert.equal(g.wb[target],0,label);
  assert(g.wb[target===i ? i+1 : i],label);
}
// The release can land after the final swipe but before the next frame.
for(const mode of ['return','stay','switch','miss','slowResume'])
for(const drawn of ['none','before','after'])for(const extra of [false,true])for(const queued of [false,true])
for(const hz of [10,20,30,60,90,120,144])for(const b of [8,7,17,18,19])for(const tool of [0,1,2]){
  const test=swipeFixture(b,tool,hz,queued),{g,i,move,frame}=test;
  g.digT=.6;
  move(mode==='stay' ? 234 : mode==='miss' ? 300 : 190,.1);
  if(drawn==='before')frame(.18);
  if(mode!=='switch')move(240,.25);
  if(extra)move(mode==='switch' ? 194 : 236,.42);
  if(drawn==='after')frame(.5);
  checkRelease(test,{
    target:mode==='switch' ? i+1 : i, since:mode==='switch' ? .1 : mode==='stay' ? 0 : .25,
    prior:mode==='stay' ? .6 : 0, press:mode==='slowResume' ? 1.6 : .85,
    label:`${mode} ${drawn} ${hz} Hz ore ${b} tool ${tool} extra ${extra} queued ${queued}`
  });
}
console.log('PASS release after final swipe, idle decay and exact break time in 6300 cases');
// A first press may end before stepTarget has associated it with an ore.
// Compare with a frame drawn during the press, including a replaced face.
for(const mode of ['fresh','stale','before','replacement','during','same','expired'])
for(const drawn of [false,true])for(const queued of [false,true])for(const mouse of [false,true])
for(const hz of [10,20,30,60,90,120,144])for(const b of [8,7,17,18,19])for(const tool of [0,1,2]){
  const test=swipeFixture(b,tool,hz,queued),{g,i,move,event,frame}=test;
  g.digging=false;
  g.digI=mode==='stale' ? i+1 : (mode==='same'||mode==='before') ? i : -1;
  if(mode==='before')move(190,.05);
  if(mode==='replacement')g.hit.b=g.wb[i]=3;
  g.beginDig(event(.1),mouse);
  if(mode==='during')move(190,.2);
  if(mode==='replacement'){
    event(.2);
    g.reconcileBlock(i,b);
  }
  if(drawn)frame(.4);
  checkRelease(test,{
    target:mode==='before'||mode==='during' ? i+1 : i, since:mode==='replacement'||mode==='during' ? .2 : .1,
    press:mode==='expired' ? 1.4 : .9, mouse,
    label:`${mode} ${hz} Hz ore ${b} tool ${tool} mouse ${mouse} drawn ${drawn} queued ${queued}`
  });
}
console.log('PASS 5880 first taps with and without an intermediate frame');
for(const block of [0,9,33,38,17]){
  const {g,sent,i,move,event}=swipeFixture(8,0,20,false);
  g.wb[i+1]=block;
  if(block===17)g.me.x=15; // Out of reach.
  g.digT=.9;
  move(190,.1);
  g.endDig(event(.8));
  assert.equal(g.digT,0,'no progress on an invalid face');
  assert.deepEqual(sent,[]);
}
{
  const {g,sent,i,move,event}=swipeFixture(8,0,20,false);
  g.digT=.9;
  move(190,.1);
  move(240,.25);
  event(.4);
  g.reconcileBlock(i-64,21);
  event(.6);
  g.reconcileBlock(i-64,0);
  g.endDig(event(.8));
  assert(Math.abs(g.digT-10/1500)<1e-10,'only time after reopening counts at release');
  assert.deepEqual(sent,[]);
}
// A queued animation frame can have a timestamp older than the pointer event.
{
  const {g,sent}=fixture();
  const start=performance.now();
  g.digging=false;
  g.beginDig({timeStamp:start});
  g.lastT=start-2;
  g.stepTarget(.05);
  assert.equal(g.digT,0);
  g.lastT=start+5;
  g.stepTarget(.007);
  assert(Math.abs(g.digT-.005/.9)<1e-10,'only the held part of the frame counts');
  for(let i=0;i<17;i++){
    g.lastT+=50;
    g.stepTarget(.05);
  }
  assert.equal(sent.length,0);
  g.lastT+=45;
  g.stepTarget(.045);
  assert.deepEqual(sent,['dig']);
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

// Use the last server position even while the avatar is gliding between cells.
// A disconnected player can still return to the reserved cell.
for(const action of ['put','tnt']){
  for(const [drawZ,lastZ,on,allowed] of [[6.5,6.5,1,true],[7.5,6.5,0,true],[6.5,7.5,0,false],[6.5,7.5,1,false],[8.29,8.29,1,false]]){
    const {g,sent,sounds}=fixture(),hints=[];
    Object.assign(g,{view:{phase:'play',me:0,tnt:2},seed:4,me:{x:5.5,y:18,z:9.5},cam:{yaw:0},
      R:[{}, {x:5.5,y:18,z:drawZ,tx:5.5,ty:18,tz:lastZ,on}],
      hit:{x:5,y:17,z:7,n:[0,1,0],b:3},inv:{20:2},slotT:()=>20,renderBar(){},hint:t=>hints.push(t)});
    const place=()=>action==='put'?g.tryPut():g.tryTnt();
    assert.equal(!!g.placement(g.hit),allowed);
    assert.deepEqual([sent,sounds,hints],[[],[],[]],'preview is silent');
    place();
    assert.deepEqual(sent,allowed?['pos',action]:[]);
    assert.deepEqual(sounds,[allowed?'place':'deny']);
    assert.equal(g.pend.size,Number(allowed));
    assert.equal(g.inv[20],allowed && action==='put'?1:2);
    if(!allowed)assert.match(hints[0],/oyuncu/i);
    if(allowed){
      g.sendPosition();
      assert.deepEqual(sent,['pos',action],'no duplicate position after placement');
    }
  }
  const {g,sent}=fixture();
  Object.assign(g,{view:{phase:'play',me:0,tnt:2},me:{x:5.5,y:18,z:8.29},R:[],
    hit:{x:5,y:17,z:7,n:[0,1,0],b:3},inv:{20:1},slotT:()=>20,hint(){}});
  if(action==='put')g.tryPut();else g.tryTnt();
  assert.deepEqual(sent,[]);
  assert.equal(g.pend.size,0);
}
// A step back can happen before the next periodic update. Send it first,
// but never predict a charge under water or spend a block on a failed try.
{
  const {g}=fixture(),order=[];
  Object.assign(g,{view:{phase:'play',me:0,tnt:2},seed:4,me:{x:5.5,y:18,z:8.55},cam:{yaw:0},
    R:[],hit:{x:5,y:17,z:7,n:[0,1,0],b:3},blk:()=>10,hint(){},
    lastPos:{x:5.5,y:18,z:8.05,r:0,f:0,seed:4},posAt:now-90});
  g.ctx.sendQuiet=(a,p)=>order.push([a,p.z]);
  g.ctx.send=(a,p)=>order.push([a,p.i]);
  assert.equal(g.placement(g.hit).cur,10);
  g.tryTnt();
  assert.deepEqual(order,[]);
  assert.equal(g.pend.size,0);
  g.blk=()=>0;
  g.tryTnt();
  assert.deepEqual(order,[['pos',8.55],['tnt',(18*64+7)*64+5]]);
}
console.log('PASS TNT and block placement at player boundaries, disconnect and movement');

// Both clients target the same cell before either receives the winning edit.
function contested(action){
  const {g}=fixture(),i=18*4096+7*64+5;
  const view={seed:4,map:0,phase:'play',me:0,tnt:2,players:[{},{}],ev:[],en:0};
  Object.assign(g,{view,seed:4,map:0,me:{x:5.5,y:18,z:9.5},cam:{yaw:0},R:[],X:null,
    hit:{x:5,y:17,z:7,n:[0,1,0],b:3},inv:{20:2},slotT:()=>20,renderBar(){},
    el:{ex:{style:{}},wrap:el,hint:{}},applied:0,evSeen:0,fuses:[],time:0,
    syncPlayers(){},panel(){},onBlur(){},digging:false,evFirstEdits:true});
  if(action==='put')g.tryPut();else g.tryTnt();
  const receive=patch=>g.update(null,{...g.ctx,view:{...view,e0:0,en:1,es:[i,21],inv:{20:2},...patch}});
  return {g,i,receive,warning:()=>!!g.el.hint.textContent?.includes('Uzaklaş')};
}
for(const action of ['put','tnt'])for(const lit of [true,false]){
  const {g,i,receive,warning}=contested(action);
  assert.equal(warning(),action==='tnt');
  const block=action==='put'?20:21;
  const packet=lit ? {ev:[[1,'f',action==='tnt'?0:1,i,now-50]],es:[i,33],tnt:action==='tnt'?1:2}
                   : {es:[i,block],inv:{20:action==='put'?1:2}};
  receive(packet);
  assert.equal(g.wb[i],lit?33:block);
  assert.equal(g.pend.size,0);
  assert.equal(g.inv[20],!lit && action==='put'?1:2);
  assert.equal(g.view.tnt,lit && action==='tnt'?1:2);
  assert.equal(warning(),lit,action+' vs '+(lit?'TNT':'block'));
  const timer=g.hintT;
  receive(packet);
  assert.equal(g.hintT,timer,'replay cannot restart a warning');
  clearTimeout(g.hintT);
}
{
  const {g,i,receive,warning}=contested('put'),ev=[[1,'f',1,i,now-1500]];
  receive({en:2,es:[i,0],ev});
  assert(!warning(),'wait for the final edit page');
  receive({en:2,e0:1,es:[i,33],ev});
  assert(warning());
  assert.equal(g.tntHintUntil,now+200,'only the remaining fuse time');
  g.hint('Demir kazma',1000);
  receive({e0:2,en:3,es:[i,0]});
  assert.equal(g.el.hint.textContent,'Demir kazma');
  clearTimeout(g.hintT);
}
{
  const {i,receive,warning}=contested('put');
  receive({es:[i,33],ev:[[1,'f',1,i,now-1700]]});
  assert(!warning(),'expired fuse');
}
{
  const {g,i,receive,warning}=contested('put');
  g.explode=()=>false;
  receive({en:2,es:[i,33,i,0],ev:[[1,'f',1,i,now-300],[2,'x',1,i,now]]});
  assert(!warning(),'already exploded in the same packet');
  receive({en:3,e0:2,es:[i+1,33],ev:[[3,'f',1,i+1,now]]});
  assert(!warning(),'uncontested remote charge');
}
{
  const {g,i,receive,warning}=contested('tnt');
  now+=700;
  g.hit.x++;
  g.tryTnt();
  assert.equal(g.pend.size,2);
  receive({es:[i+1,21]});
  assert(warning(),'first charge still pending');
  assert.equal(g.tntHintUntil,now+800);
  receive({e0:1,en:2,es:[i,21]});
  assert(!warning());
}
console.log('PASS contested TNT and block warnings, pagination, expiry, overlapping charges and replay');
// A slow placement can reach the server just before the socket drops. The
// local warning ends while offline, although the fuse is only one second old.
for(const history of ['event','snapshot','paged','expired']){
  const {g,i,receive,warning}=contested('tnt');
  g.offline=true;
  now+=1700;
  clearTimeout(g.hintT);
  g.el.hint.textContent='';
  const start=now-1000;
  const ev=history==='event'?[[1,'f',0,i,start]]:[[32,'x',1,i+10,now-900]];
  const packet={ev,es:[i,33],tnt:1};
  if(history!=='event')packet.lit=[[i,start]];
  if(history==='paged' || history==='expired'){
    receive({...packet,es:[]});
    assert(!warning(),'still waiting for the TNT edit');
    delete packet.lit;
    // No animation frames while the next page is in flight.
    now+=history==='paged'?200:550;
  }
  receive(packet);
  assert.equal(g.view.tnt,1);
  assert.equal(g.fuses.length,1);
  if(history==='expired'){
    assert(!warning(),'do not replay the warning after its original deadline');
    continue;
  }
  assert(warning(),'lost warning on reconnect via '+history);
  assert.equal(g.tntHintUntil,start+1500,'keep the original 1500 ms from ignition');
  const timer=g.hintT;
  now+=100;
  receive(packet);
  assert.equal(g.hintT,timer,'duplicate confirmation must not extend the warning');
  clearTimeout(g.hintT);
}
{
  const {g,i,receive}=contested('tnt');
  g.offline=true;
  now+=650;
  g.hint('Demir kazma',1000);
  receive({es:[i,33],ev:[[1,'f',0,i,now-100]],tnt:1});
  assert.equal(g.el.hint.textContent,'Demir kazma','confirmation must preserve newer hints');
  clearTimeout(g.hintT);
}
console.log('PASS delayed TNT confirmation after disconnect, retained and truncated history');
// Dig a diamond, then place a block before either command is acknowledged.
for(const edits of [[],[0],[0,20]]){
  const {g,sent}=fixture();
  const i=(18*64+7)*64+5;
  Object.assign(g,{
    sites:new Set([i]),applied:0,evFirstEdits:true,
    me:{x:5.5,y:19,z:7.5},cam:{yaw:0},inv:{20:2},slotT:()=>20,putAt:-1000,renderBar(){},
    ray:()=>({x:5,y:18,z:7,b:8,n:[1,0,0]}),
    placement:()=>({tx:5,ty:18,tz:7,cur:g.wb[i]})
  });
  g.wb[i]=8;
  for(let k=0;k<40 && !sent.length;k++)g.stepTarget(.05);
  assert.equal(g.wb[i],0);
  g.tryPut();
  assert.deepEqual(sent,['dig','pos','put']);
  assert.equal(g.wb[i],20);
  for(const pending of g.pend.values())pending.t-=3600;
  g.applyEdits({e0:0,es:edits.flatMap(t=>[i,t])});
  g.stepPending();
  assert.equal(g.wb[i],edits.at(-1)??8,'restore last confirmed block');
  assert.equal(g.sites.has(i),!edits.length);
  assert.equal(g.pend.size,0);
}
console.log('PASS overlapping dig and placement rollback, partial and full confirmation');

// A rival fills the passage before our second strike arrives. Wait for the
// complete edit batch, since it may also confirm the diamond or reopen the path.
for(const result of ['blocked','paid','open','water','local']){
  const {g}=fixture(),front=(18*64+7)*64+5,back=front+64,side=front+1;
  Object.assign(g,{applied:0,evFirstEdits:true,digging:false});
  g.wb[front]=18;g.wb[back]=8;g.wb[side]=3;
  g.predictBlock(front,0);
  g.signalTarget={i:back};
  g.predictBlock(back,0,[front]);
  g.predictBlock(side,0);
  g.signalTarget=null;
  if(result==='local'){
    g.predictBlock(front,21);
    g.stepPending();
    assert(g.pend.has(back),'a speculative placement cannot reject a dig');
    continue;
  }
  const last=result==='paid'?[back,0]:result==='open'?[front,0]:result==='water'?[front,10]:[side+1,3];
  g.view={phase:'play',en:3};
  g.applyEdits({e0:0,es:[front,0,front,21],en:3});
  g.stepPending();
  assert(g.pend.has(back) && !g.wb[back],'do not roll back a partial edit page');
  g.applyEdits({e0:2,es:last,en:3});
  g.stepPending();
  assert.equal(g.pend.has(back),result==='open' || result==='water',result);
  assert.equal(g.wb[back],result==='blocked'?8:0,result);
  assert.equal(g.sites.has(back),result==='blocked',result);
  assert.equal(g.signalTarget?.i,result==='blocked'?back:undefined,result);
  assert(g.pend.has(side) && !g.wb[side]);
}
console.log('PASS rival replacement, confirmed dig, reopened and flooded passages across edit pages');

// Keep both kinds of sounds, selecting the nearest change independently of packet order.
for(const reverse of [false,true]){
  const {g}=fixture(),audio=[],labels=[],bursts=[],vibrations=[];
  Object.assign(g,{
    me:{x:5.5,y:18.5,z:7.5},applied:0,evSeen:0,reduced:true,
    pop:text=>labels.push(text),burst:x=>bursts.push(x),pulse:p=>vibrations.push(p),
    snd:{play:(name,material)=>audio.push([name,material])}
  });
  const i=(18*64+7)*64+5;
  const ores=[[i+3,17],[i+1,8],[i+5,7]];
  for(const [index,t] of ores)g.wb[index]=t;
  g.wb[i+7]=2;
  const edits=[...ores.map(([index])=>[index,0]),[i+7,0],[i+9,3],[i+2,5]];
  if(reverse){edits.reverse();ores.reverse()}
  const packet={e0:0,es:edits.flat(),players:[{}],me:0,ev:ores.map(([index,t],k)=>[k+1,'o',0,t,index])};
  for(let pass=0;pass<2;pass++){
    g.applyEdits(packet);
    g.onEvents(packet);
  }
  assert.deepEqual(bursts.sort((a,b)=>a-b),[6,8,10,12]);
  assert.deepEqual(audio,[['break','ore'],['place','wood'],['gem','stone']]);
  assert.deepEqual(vibrations,[[20,40,30]]);
  assert(!g.flash);
  assert.deepEqual(labels,['+17  💎×1 🪙×1 ⚫×1']);
}
console.log('PASS nearest break and placement, highest reward, no repeats on replay');

// Chain blasts can land in separate packets. Do not count the repeated history,
// the other player's coal or a tool upgrade as points.
{
  const {g,sounds}=fixture(),labels=[],hints=[];
  Object.assign(g,{reduced:true,evSeen:0,pop:(text,style)=>labels.push([text,style]),hint:t=>hints.push(t),pulse(){}});
  const packet={me:0,players:[{},{}],ev:[[1,'o',0,8,521],[2,'o',1,17,522]]};
  g.onEvents(packet);
  now+=220;
  packet.ev.push([3,'o',0,8,523],[4,'t',0,2],[5,'o',0,18,524]);
  g.onEvents(packet);
  g.onEvents(packet);
  now+=500;
  packet.ev.push([6,'o',0,17,525]);
  g.onEvents(packet);
  assert.deepEqual(labels,[['+12 💎 Elmas!','gem'],['+26  💎×2 🟠×1','gem batch'],['+1 ⚫ Kömür!','sm']]);
  assert.equal(hints.length,1);
  assert.match(hints[0],/Elmas kazma/);
  assert.deepEqual(sounds,['gem','chest','gem','gold']);
}
console.log('PASS chain totals, rival exclusion, tool hint and separate later dig');

// The stock can change between opening a chest and receiving the packet.
// Group only new local awards. A missing history cannot tell us the gain.
{
  const {g}=fixture(),hints=[],labels=[];
  Object.assign(g,{evSeen:0,pop:t=>labels.push(t),pulse(){},sparkle(){},feed(){},hint:t=>hints.push(t)});
  const receive=(ev,tnt,chests)=>{
    const packet={me:0,players:[{},{}],ev,tnt,got:[0,0,0,0,0,chests]};
    g.onEvents(packet);
    g.onEvents(packet);
    now+=500;
  };
  receive([[1,'o',0,14,521,2]],8,1);
  receive([[2,'o',0,14,522,1],[3,'o',1,14,523,2]],9,2);
  receive([[4,'o',0,14,524,0]],9,3);
  receive([[5,'o',0,14,525,2],[6,'o',0,14,526,1]],9,5);
  receive([[41,'o',1,17,527]],8,6);
  receive([[42,'o',0,14,528]],9,7);
  assert.deepEqual(labels.map(t=>parseInt(t,10)),[5,5,5,10,5,5]);
  assert.equal(hints.length,6);
  for(const [k,n] of [[0,2],[1,1],[3,3]])assert(hints[k].includes(n+' dinamit'));
  assert.match(hints[2],/dolu/);
  assert.match(hints[4],/8 dinamit/);
  assert.match(hints[5],/9 dinamit/);
}
console.log('PASS chest capacity, grouped rewards, missing history and reconnect replay');

// A chain can open a chest and mine the third iron before the next view.
// Once the log rolls over, use the current stock, not an inferred gain.
for(const mode of ['gain','full','gap','pending']){
  const {g,sounds}=fixture(),labels=[],hints=[];
  Object.assign(g,{evFirst:true,evSeen:0,pop:t=>labels.push(t),hint:t=>hints.push(t),
    feed(){},pulse(){},sparkle(){}});
  const base={me:0,players:[{},{}],ev:[],tool:0,got:[0,0,0,2,0,0]};
  g.onEvents(base);
  const gap=mode==='gap'||mode==='pending';
  const packet={...base,tool:1,tnt:9,got:[0,0,0,3,0,1],
    ev:gap?[[35,'o',1,17,901]]:[[1,'o',0,14,501,mode==='full'?0:1],[2,'o',0,18,502],[3,'t',0,1]]};
  g.view=packet;
  g.onEvents(packet,now,mode==='pending');
  g.onEvents(packet);
  if(mode==='pending'){
    assert.deepEqual([hints,labels,sounds],[[],[],[]]);
    g.view={...packet,tnt:8};
    g.showFinds();
  }
  g.onEvents(g.view);
  assert.deepEqual(labels,['+7  🎁×1 🟠×1']);
  assert.equal(hints.length,1);
  assert.match(hints[0],/Demir kazma/);
  assert.match(hints[0],{gain:/1 dinamit eklendi/,full:/çantası dolu/,
    gap:/9 dinamitin var/,pending:/8 dinamitin var/}[mode]);
  assert.deepEqual(sounds,['chest']);
}
console.log('PASS combined tool and dynamite hint, single chest sound and replay');

// Two blasts 220 ms apart belong to the same score popup. Keep both hints
// in either order, even if settings close halfway through the chain.
for(const resume of [false,true])for(const chestFirst of [false,true]){
  const {g,sounds}=fixture(),hints=[],labels=[];
  Object.assign(g,{evSeen:0,hint:(text,ms)=>hints.push([text,ms]),pop:text=>labels.push(text),
    feed(){},pulse(){},sparkle(){}});
  const packet={me:0,players:[{},{}],ev:[],tnt:6};
  g.view=packet;
  g.page=resume?'settings':'';
  const receive=(...events)=>{
    for(const e of events)packet.ev.push([packet.ev.length+1,...e]);
    g.onEvents(packet);
    g.onEvents(packet);
  };
  const chest=()=>{packet.tnt=8;receive(['o',0,14,540,2])};
  const upgrade=()=>receive(['o',0,18,541],['t',0,1]);
  (chestFirst?chest:upgrade)();
  now+=100;
  if(resume){
    assert.deepEqual([hints,labels,sounds],[[],[],[]]);
    g.page='';
    g.showFinds();
  }
  now+=120;
  (chestFirst?upgrade:chest)();
  assert.equal(hints.length,2);
  const stock=resume && chestFirst;
  assert.match(hints[1][0],stock?/Demir kazma.*8 dinamitin var/:/Demir kazma.*2 dinamit eklendi/);
  assert.equal(hints[1][1],3600);
  assert.equal(parseInt(labels.at(-1),10),7);
  assert.deepEqual(sounds,chestFirst?['chest','chest','gold']:['chest','gold','chest']);
  now+=220;
  packet.tnt=9;
  receive(['o',1,14,542,2],['o',0,14,543,1]);
  assert.match(hints.at(-1)[0],stock?/Demir kazma.*9 dinamitin var/:/Demir kazma.*3 dinamit eklendi/);
  assert.equal(parseInt(labels.at(-1),10),12);
  now+=11; // 451 ms after the first award, outside the popup group.
  receive(['o',0,14,544,0]);
  assert.deepEqual(hints.at(-1),['🧨 Dinamit çantası dolu',2600]);
  assert.equal(parseInt(labels.at(-1),10),5);
}
console.log('PASS split blast hints across settings, grouped chest gains and fresh awards after 450 ms');

// The first explosion was already shown when settings opened. On return
// include it in the label, but only play the deferred reward and upgrade.
for(const first of ['chest','upgrade','diamond']){
  const {g,sounds}=fixture(),labels=[],hints=[],pulses=[];
  Object.assign(g,{evSeen:0,fuses:[],explode(){},pop:t=>labels.push(t),hint:t=>hints.push(t),
    pulse:p=>pulses.push(p),sparkle(){}});
  const packet=g.view={me:0,players:[{}],ev:[],tnt:0};
  const blast=(i,type)=>{
    const add=(...e)=>packet.ev.push([packet.ev.length+1,...e]);
    if(type===14)packet.tnt+=2;
    add('o',0,type,i+64,type===14?2:undefined);
    if(type===18)add('t',0,1);
    add('x',0,i,now);
    g.onEvents(packet);
    g.onEvents(packet);
  };
  blast(530,first==='chest'?14:first==='upgrade'?18:8);
  g.page='settings';
  now+=220;
  blast(531,first==='chest'?18:first==='upgrade'?14:17);
  assert.equal(labels.length,1);
  assert.equal(pulses.length,1);
  now+=1800;
  g.page='';
  g.showFinds();
  g.onEvents(packet);
  assert.equal(labels.length,2);
  assert.equal(labels[1],first==='diamond'?'+13  💎×1 ⚫×1':'+7  🎁×1 🟠×1');
  if(first!=='diamond')assert.match(hints.at(-1),/Demir kazma.*2 dinamitin var/);
  assert.deepEqual(sounds,first==='diamond'?['gem','gold']:
    first==='chest'?['chest','chest','gold']:['chest','gold','chest']);
  assert.deepEqual(pulses,first==='diamond'?[[20,40,30],18]:[18,18]);
  blast(532,17);
  assert.equal(parseInt(labels.at(-1),10),1);
}
console.log('PASS settings open between blasts, only new rewards trigger sound and vibration');

// A replayed explosion in the packet history, an opponent's blast and
// unrelated late packets must not carry a visible award into the next label.
for(const mode of ['dig','rival','late','stale','reversed']){
  const {g}=fixture(),labels=[];
  Object.assign(g,{evSeen:0,fuses:[],explode(){},pulse(){},sparkle(){},pop:t=>labels.push(t)});
  const at=now, ev=[[1,'o',0,8,594],[2,'x',0,530,at]];
  const packet=g.view={me:0,players:[{},{}],ev};
  g.onEvents(packet);
  g.page='settings';
  now+=mode==='late'?451:220;
  ev.push([3,'o',0,17,595]);
  if(mode!=='dig')ev.push([4,'x',mode==='rival'?1:0,531,at+(mode==='stale'?451:mode==='reversed'?-1:220)]);
  g.onEvents(packet);
  g.page='';
  g.showFinds();
  assert.deepEqual(labels.map(parseFloat),[12,1],mode);
}

// A later complete packet cannot restore a missing gain in the same chain.
{
  const {g}=fixture(),hints=[];
  Object.assign(g,{evSeen:0,pop(){},pulse(){},sparkle(){},feed(){},hint:t=>hints.push(t)});
  const receive=(event,tnt,chests)=>g.onEvents({me:0,players:[{},{}],ev:[event],
    tnt,got:[0,0,0,0,0,chests]});
  receive([1,'o',0,14,530,2],4,1);
  now+=220;
  receive([35,'o',1,17,531],6,2);
  now+=220;
  receive([36,'o',0,14,532,2],8,3);
  assert.match(hints[1],/6 dinamitin var/);
  assert.match(hints[2],/8 dinamitin var/);
}

// A late join starts with existing ore counts. Only the difference since the
// last fresh packet belongs in the popup, including a partially retained blast.
{
  const {g,sounds}=fixture(),labels=[],sparks=[],hints=[],vibrations=[];
  Object.assign(g,{evFirst:true,evSeen:0,pop:t=>labels.push(t),sparkle:(x,y,z,t)=>sparks.push(t),
    hint:t=>hints.push(t),flash:0,pulse:p=>vibrations.push(p)});
  const receive=(ev,got,tool)=>g.onEvents({ev,got,tool,me:0,players:[{},{}]});
  const joined=[3,2,1,5,4,0],after=[4,3,2,6,5,1];
  receive([[41,'o',0,8,4201]],joined,2);
  assert.deepEqual([labels,sounds,sparks],[[],[],[]]);
  assert.deepEqual([vibrations,g.flash],[[],0]);
  receive([[76,'o',0,17,4202]],after,2);
  receive([[76,'o',0,17,4202]],after,2);
  receive([[41,'o',0,8,4201]],joined,2);
  receive([[110,'o',1,17,4203]],after,2);
  assert.deepEqual(labels,['+31  💎×1 🟢×1 🎁×1 🪙×1 🟠×1 ⚫×1']);
  assert.deepEqual(sparks,[17]);
  assert.deepEqual(vibrations,[[20,40,30]]);
  assert.equal(g.flash,.25);
  assert.deepEqual(sounds,['gem']);
  assert.equal(hints.length,0);
}
console.log('PASS late-join baseline, retained ore, stale replay and rival-only gap');

// A visible coal precedes the deferred awards by less than the normal
// grouping interval. A second, delayed packet has already lost the iron event.
for(const mode of ['hidden','settings']){
  const {g,sounds}=fixture(),labels=[],hints=[],vibrations=[];
  Object.assign(g,{evSeen:0,pop:t=>labels.push(t),hint:t=>hints.push(t),feed(){},
    fuses:[],explode(){return true},
    pulse:p=>vibrations.push(p),sparkle(){assert(!document.hidden)}});
  const receive=(ev,got,tool=0)=>g.onEvents({ev,got,tool,me:0,players:[{},{}]});
  receive([[1,'o',0,17,111]],[0,0,0,0,1,0]);
  document.hidden=mode==='hidden';
  g.page=mode==='settings'?'settings':'';
  try {
    receive([[2,'o',0,8,222],[3,'x',0,223,now]],[1,0,0,0,1,0]);
    now+=2000;
    for(let i=0;i<2;i++)receive([[36,'o',1,8,333]],[1,0,0,1,1,0],1);
    assert.deepEqual([labels.map(parseFloat),sounds,vibrations,hints],[[1],['gold'],[18],[]]);
    assert(!g.parts.length && !g.flash);
  } finally { document.hidden=false;g.page=''; }
  g.showFinds();
  assert.deepEqual(labels.slice(1),['+14  💎×1 🟠×1']);
  assert.deepEqual(vibrations,[18,[20,40,30]]);
  assert.equal(sounds.filter(s=>s==='gem').length,1);
  assert.match(hints[0],/Demir kazma/);
  receive([[37,'o',0,17,444]],[1,0,0,1,2,0],1);
  assert.deepEqual(labels.map(parseFloat),[1,14,1]);
}
console.log('PASS hidden and settings awards exclude prior and rival ore, recover gaps and reset the group');

// A confirmed diamond keeps its score, sound and optional vibration even
// when the player has disabled motion or the renderer has no particle pass.
device.vibrate=pattern=>pulses.push(pattern);
for(const [reduced,X,initial,expected] of [[true,true,0,0],[false,false,0,0],[false,true,40,45]]){
  const {g,sounds}=fixture(),labels=[];
  Object.assign(g,{reduced,X,evSeen:0,pop:text=>labels.push(text),flash:0});
  g.parts=Array(initial).fill({});
  pulses.length=0;
  const v={players:[{}],me:0,ev:[[1,'o',0,8,521]]};
  g.onEvents(v);
  g.onEvents(v);
  console.log({reduced,X,particles:g.parts.length,flash:g.flash});
  assert.equal(g.parts.length,expected);
  if(reduced)assert.equal(g.flash,0);
  assert.deepEqual(sounds,['gem']);
  assert.deepEqual(pulses,[[20,40,30]]);
  assert.equal(labels.length,1);
  assert.match(labels[0],/^\+12 /);
}

assert.deepEqual([2,3,5].map(t=>Miner.crackStage(t,.5)),[6,5,3]);
for(const t of [2,3,5,8]){
  const stages=Array.from({length:101},(_,i)=>Miner.crackStage(t,i/100));
  assert.deepEqual([...new Set(stages)],[0,1,2,3,4,5,6,7,8,9]);
  assert.deepEqual(stages,[...stages].sort((a,b)=>a-b));
}
for(const t of [2,4,6,34]){
  const {g}=fixture();
  g.burst(1,2,3,t,12);
  assert.equal(g.parts.length,8);
  assert(g.parts.every(p=>p.life<.5 && p.s<.09));
}
console.log('PASS swing, crack stages, soft debris and confirmed diamond effects');
