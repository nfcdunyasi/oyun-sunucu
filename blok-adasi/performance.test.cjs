// Local server only. LONG=1 runs one real three-minute room per map on a shared host.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

// Drive the WebGL quality controller with fixed timings, independent of the host GPU.
function autoProfile(){
  const g=Object.assign(Object.create(window.__BA._dbg().G),{qualityMode:null,cpu:null,opts:{quality:0,size:100},prepared:true,view:{phase:'play'},
    el:{wrap:{style:{setProperty(){}}},cv:{}},vw:740,vh:360,snd:{levels(){}}});
  g.settings();g.level=3;
  const frames=(count,ms)=>{
    for(let i=0;i<count;i++)g.adapt(ms/1000);
    return g.level;
  };
  const spike=frames(1,900);
  const steady=frames(160,1000/60);
  const thirty=frames(120,1000/30);
  const slow=frames(140,50);
  const lowSize=g.resize();
  g.opts.sounds=50;
  g.settings();
  const volume=g.level;
  const stable=frames(240,1000/30);
  const stableSize=g.resize();
  const recovered=frames(1700,1000/60);
  const recoveredStep=g.pixelStep;
  g.opts.quality=1;
  g.settings();
  frames(150,50);
  const manualSize=g.resize();
  g.opts.quality=4;
  g.settings();
  const manual=frames(140,50);
  g.opts.quality=0;
  g.settings();
  g.level=3;
  let changes=0,elapsed=0;
  // A phone that handles Medium at 60 Hz but only 20 Hz with shadows.
  while(elapsed<120){
    const level=g.level,dt=level===3?1/20:1/60;
    g.adapt(dt);
    if(level!==g.level)changes++;
    elapsed+=dt;
  }
  return {spike,steady,thirty,slow,volume,stable,recovered,manual,changes,
    lowSize,stableSize,recoveredStep,manualSize};
}

// Compare the displayed pixels and depth with a forced redraw on the same scene.
function cachedScene(){
  const live=window.__BA._dbg().G;
  const cpu=document.createElement('canvas').getContext('2d',{alpha:false,willReadFrequently:true});
  const g=Object.assign(Object.create(live),{
    cpu,cpuFrame:null,cpuOverlay:false,cpuPixels:34000,vw:740,vh:360,
    wb:new Uint8Array(live.wb.length),sites:new Set(),R:[],fuses:[],booms:[],
    cam:{ex:4.5,ey:18.5,ez:2.5,tx:4.5,ty:18.5,tz:7},fov:1,dark:0,
    mats:{P:new Float32Array(16),V:new Float32Array(16),VP:new Float32Array(16)},
    hit:null,preview:null,view:{phase:'play',me:0},inv:{20:1},slotT:()=>20
  });
  const i=(18*64+7)*64+4;
  g.setLocal(i,3);
  const pixels=()=>cpu.getImageData(0,0,cpu.canvas.width,cpu.canvas.height).data;
  const equal=(a,b)=>a.length===b.length && a.every((v,k)=>v===b[k]);
  let casts=0,checks=0;
  const cast=g.rasterCPU?'rasterCPU':'drawCPU',raster=g[cast];
  g[cast]=function(...args){casts++;return raster.apply(this,args)};
  g.drawCPU(true);
  const image=g.image,depth=g.depth,initial=pixels();
  for(let n=0;n<120;n++)g.drawCPU(true);
  const idle=casts-1;
  const reused=image===g.image && depth===g.depth && equal(initial,pixels());
  function check(name,expected){
    const old=casts;
    g.drawCPU(true);
    if(casts-old!==expected)throw Error('Unexpected terrain draws: '+name);
    const frame=pixels(),z=g.depth.slice();
    g.drawCPU(false);
    if(!equal(frame,pixels()) || !equal(z,g.depth))throw Error('Stale pixels or depth: '+name);
    checks++;
    return frame;
  }
  g.R=[{}, {on:true,c:2,x:4.5,y:17.5,z:5}];
  const peer=check('peer',0);
  g.R[1].x+=.4;
  const moved=check('moving peer',0);
  g.R.length=1;
  const cleared=check('peer left',0);
  g.preview={tx:4,ty:18,tz:5};
  const preview=check('place preview',0);
  g.preview=null;
  const erased=check('cancel placement',0);
  const overlays=!equal(initial,peer) && !equal(peer,moved) && equal(initial,cleared)
    && !equal(initial,preview) && equal(initial,erased);
  // A visible fuse can pulse over a cached frame. A wall must hide it completely.
  g.setLocal(i,33);
  g.fuses=[{i,t:0}];
  g.time=0;
  const plain=check('dynamite placed',1);
  g.time=.25;
  const bright=check('fuse lit',0);
  g.time=.42;
  const dim=check('fuse dim',0);
  if(equal(plain,bright) || !equal(plain,dim))throw Error('Missing or stuck fuse pulse');
  g.setLocal(i-64,3);
  const wall=check('cover dynamite',1);
  g.time=.6;
  if(!equal(wall,check('hidden fuse',0)))throw Error('Dynamite visible through wall');
  g.fuses=[];
  g.setLocal(i-64,0);
  g.setLocal(i,3);
  g.hit={x:4,y:18,z:7,b:3};g.digI=i;g.digT=0;
  check('aim',1);
  g.digT=.6;
  check('crack',1);
  g.setLocal(i,0);
  check('block removed',1);
  g.hit=null;
  check('no target',1);
  g.setLocal(i,8);
  check('remote placement',1);
  g.dark=.9;
  check('light',1);
  g.cam.tx+=.2;
  check('rotation',1);
  g.cam.ex+=.1;
  check('walking',1);
  g.fov=1.2;
  check('field of view',1);
  g.cpuPixels=19000;
  check('quality',1);
  g.vw=360;g.vh=740;
  check('orientation',1);
  g.view.phase='ready';
  check('menu',1);
  return {idle,reused,overlays,checks};
}

async function run(){
  const webgl=!!process.env.WEBGL;
  const renderer=webgl?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:['--disable-webgl'];
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:[...renderer,'--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});
  try {
    const maps=process.env.LONG && !webgl ? [0,1,2,3,4] : [0];
    await Promise.all(maps.map(async map=>{
      const page=await browser.newPage({viewport:{width:740,height:360},isMobile:true,hasTouch:true});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(m.text().includes('[blok]'))errors.push(m.text())});
      await page.goto('http://localhost:'+Number(process.env.PORT||3000)+'/oyun/',{waitUntil:'domcontentloaded'});
      await page.fill('#nick','Kaya'+map);
      await page.locator('[data-act="create"]').click({force:true});
      await page.getByRole('button',{name:/Blok Adası/}).click();
      const loaded=()=>page.waitForFunction(i=>{
        const g=window.__BA._dbg().G;
        return g?.view?.loaded && g.view.map===i && g.prepared;
      },map);
      await page.waitForFunction(()=>window.__BA._dbg().G?.view?.loaded);
      const tap=s=>page.locator(s).tap();
      await tap('[data-page="duration"]');
      await tap('[data-dur="3"]');
      await tap('[data-page="maps"]');
      await tap('[data-map="'+map+'"]');
      await loaded();
      await page.evaluate(quality=>{
        const g=window.__BA._dbg().G;
        g.opts.quality=quality;g.settings();
      },webgl?0:1);
      await tap('[data-ba="go"]');
      await page.waitForFunction(()=>window.__BA._dbg().G.playing());
      if(webgl){
        // Give automatic quality 12 seconds to settle before measuring the moving view.
        const stats=await page.evaluate(async()=>{
          const g=window.__BA._dbg().G,loop=g.loop,start=performance.now()+12000;
          const sizes={},samples=[];
          let last;
          g.loop=function(now){
            const t=performance.now()-start;
            this.cam.yaw=.7+.25*Math.sin(t/1000);
            if(t>=0){
              if(last!==undefined)samples.push(t-last);
              last=t;
              const size=this.el.cv.width+'x'+this.el.cv.height;
              sizes[size]=(sizes[size]||0)+1;
            }
            loop.call(this,now);
          };
          await new Promise(r=>setTimeout(r,30000));
          g.loop=loop;
          const fps=samples.length*1000/(performance.now()-start);
          samples.sort((a,b)=>a-b);
          return {seed:g.seed,active:!!g.X && g.playing(),sizes,fps,
            median:samples[Math.floor(samples.length*.5)],p95:samples[Math.floor(samples.length*.95)]};
        });
        console.log(stats);
        assert(stats.active && stats.fps>0 && stats.p95>=stats.median);
      } else if(!process.env.LONG){
        const auto=await page.evaluate(autoProfile),cache=await page.evaluate(cachedScene);
        console.log({auto,cache});
        assert.equal(auto.spike,3);
        assert.equal(auto.steady,3);
        assert.equal(auto.thirty,2);
        assert.equal(auto.slow,1);
        assert.equal(auto.volume,1);
        assert.equal(auto.stable,1);
        assert.deepEqual(auto.lowSize,[444,216,740/360]);
        assert.deepEqual(auto.stableSize,auto.lowSize);
        assert.deepEqual(auto.manualSize,[740,360,740/360]);
        assert.equal(auto.recoveredStep,0);
        assert.equal(auto.recovered,3);
        assert.equal(auto.manual,4);
        assert(auto.changes>1 && auto.changes<=10);
        assert.deepEqual(cache,{idle:0,reused:true,overlays:true,checks:22});
        const result=await page.evaluate(async()=>{
          const g=window.__BA._dbg().G;
          let draws=0,calls=0;
          const draw=g.drawCPU,loop=g.loop;
          g.drawCPU=function(...args){draws++;return draw.apply(this,args)};
          g.loop=function(now){calls++;loop.call(this,now)};
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          g.visibility();
          await new Promise(resolve=>setTimeout(resolve,250));
          const hidden=[calls,draws];
          delete document.hidden;
          g.visibility();
          await new Promise(resolve=>setTimeout(resolve,250));
          const resumed=draws;
          // Exercise the real loop with controlled frame intervals, skipping raster work.
          g.drawCPU=()=>{};
          let t=g.lastT;
          function frames(n,ms){
            for(let i=0;i<n;i++){
              cancelAnimationFrame(g.raf);
              g.loop(t+=ms);
            }
            return g.cpuPixels||34000;
          }
          frames(100,16);
          frames(1,900);
          const spike=frames(100,16);
          const medium=frames(16,100),slow=frames(24,100),stable=frames(120,33);
          g.drawCPU=()=>false;
          const idle=frames(500,16);
          g.drawCPU=()=>true;
          const recovery=frames(400,16),fast=frames(500,16);
          return {hidden,resumed,spike,medium,slow,stable,idle,recovery,fast};
        });
        console.log(result);
        assert.deepEqual(result.hidden,[0,0]);
        assert(result.resumed>0);
        assert.equal(result.spike,34000);
        assert.equal(result.medium,26000);
        assert.equal(result.slow,19000);
        assert.equal(result.recovery,26000);
        assert.equal(result.stable,result.slow);
        assert.equal(result.idle,result.slow);
        assert.equal(result.fast,34000);
      } else {
        const cdp=await page.context().newCDPSession(page);
        const memory=async()=>{
          await cdp.send('HeapProfiler.collectGarbage');
          const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage');
          return {heapKiB:Math.round(usedSize/1024),buffersKiB:Math.round(backingStorageSize/1024)};
        };
        const before=await memory();
        const result=await page.evaluate(async()=>{
          const g=window.__BA._dbg().G;
          const samples=[],budgets={},start=performance.now(),seed=g.seed;
          let last,breaks=0,casts=0,drawMs=0,buffers=0;
          // Older clients do the ray casting directly inside drawCPU.
          const cast=g.rasterCPU?'rasterCPU':'drawCPU',raster=g[cast];
          g[cast]=function(...args){casts++;return raster.apply(this,args)};
          const draw=g.drawCPU;
          g.drawCPU=function(...args){
            const t=performance.now(),old=this.depth;
            const painted=draw.apply(this,args);
            drawMs+=performance.now()-t;
            if(old!==this.depth)buffers++;
            return painted;
          };
          const play=g.snd.play;
          g.snd.play=function(...args){
            if(args[0]==='break')breaks++;
            return play.apply(this,args);
          };
          const loop=g.loop;
          g.loop=function(now){
            const stamp=performance.now();
            const t=(stamp-start)/1000;
            if(this.playing()){
              const phase=t%6;
              this.cam.yaw=Math.floor(t/6)*.76+Math.min(phase,2)*.38;
              this.cam.pitch=phase<2 ? -.35-.45*phase : -1.25;
              this.digging=phase>=2 && phase<5;
              if(last!==undefined)samples.push(stamp-last);
              last=stamp;
              const n=this.cpuPixels||34000;
              budgets[n]=(budgets[n]||0)+1;
            }
            loop.call(this,now);
          };
          while(g.view.phase==='play' && performance.now()-start<190000)
            await new Promise(r=>setTimeout(r,150));
          samples.sort((a,b)=>a-b);
          const pct=p=>+samples[Math.floor(samples.length*p)].toFixed(2);
          return {map:g.map,seed,cpu:!!g.cpu,level:g.level,seconds:Math.round((performance.now()-start)/1000),
            frames:samples.length,median:pct(.5),p95:pct(.95),over:samples.filter(t=>t>33.3+1e-6).length,
            breaks,budgets,casts,drawMs:Math.round(drawMs),buffers,phase:g.view.phase};
        });
        const after=await memory();
        console.log(JSON.stringify({...result,before,after}));
        assert.equal(result.map,map);
        assert(result.cpu && result.level===1 && result.seconds>=175 && result.breaks>0);
        assert(result.casts>0 && result.casts<result.frames);
        assert.equal(result.phase,'final');
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }));
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
