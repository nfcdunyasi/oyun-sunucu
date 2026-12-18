// Local server only. LONG=1 runs one real three-minute room per map on a shared host.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--disable-webgl','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});
  try {
    const maps=process.env.LONG ? [0,1,2,3,4] : [0];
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
      await page.evaluate(()=>{
        const g=window.__BA._dbg().G;
        g.opts.quality=1;g.settings();
      });
      await tap('[data-ba="go"]');
      await page.waitForFunction(()=>window.__BA._dbg().G.playing());
      if(!process.env.LONG){
        const result=await page.evaluate(async()=>{
          const g=window.__BA._dbg().G;
          let draws=0,calls=0;
          const draw=g.drawCPU,loop=g.loop;
          g.drawCPU=function(){draws++;draw.call(this)};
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
          const recovery=frames(400,16),fast=frames(500,16);
          return {hidden,resumed,spike,medium,slow,stable,recovery,fast};
        });
        console.log(result);
        assert.deepEqual(result.hidden,[0,0]);
        assert(result.resumed>0);
        assert.equal(result.spike,34000);
        assert.equal(result.medium,26000);
        assert.equal(result.slow,19000);
        assert.equal(result.recovery,26000);
        assert.equal(result.stable,result.slow);
        assert.equal(result.fast,34000);
      } else {
        const result=await page.evaluate(async()=>{
          const g=window.__BA._dbg().G;
          const samples=[],budgets={},start=performance.now(),seed=g.seed;
          let last,breaks=0;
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
            breaks,budgets,phase:g.view.phase};
        });
        console.log(JSON.stringify(result));
        assert.equal(result.map,map);
        assert(result.cpu && result.level===1 && result.seconds>=175 && result.breaks>0);
        assert.equal(result.phase,'final');
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }));
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
