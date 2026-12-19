// Local mobile browser only. Observe Web Audio scheduling, not speaker loudness.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');

// Render a repeatable cave mix before the master volume and limiter.
async function blastMetrics({mixed=false,single=false,ground=3}={}){
  const live=window.__BA._dbg().G;
  const ctx=new OfflineAudioContext(1,44100,44100);
  const noise=ctx.createBuffer(1,88200,44100);
  let seed=123;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=random()*2-1;
  const s=Object.assign(Object.create(live.snd),{
    k:{ctx,noise,bus:ctx.destination},ab:null,fxOut:null,live:()=>true,fx:.85,cave:true
  });
  const es=[],ev=[],voices={},scores=[];
  const g=Object.assign(Object.create(live),{
    wb:new Uint8Array(live.wb.length),sites:new Set(),pend:new Map(),me:{x:20.5,y:15,z:16.5},
    fuses:[],parts:[],booms:[],evSeen:0,evFirst:false,applied:0,evFirstEdits:false,snd:s,
    burst(){},markDirty(){},pop(label){scores.push(label)},pulse(){},sparkle(){}
  });
  for(const name of ['tone','noise']){
    s[name]=(...args)=>{
      voices[name]=(voices[name]||0)+1;
      return live.snd[name].apply(s,args);
    };
  }
  // Same radius and traversal as boom() on the server. No mutation of the live world.
  const center=(15*64+20)*64+20;
  const put=(i,t)=>{g.wb[i]=t;es.push(i,0)};
  if(single)put(center,ground);
  else {
    put(center,33);
    const ore=mixed?[17,18,7,19,8]:[];
    for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++){
      if(x*x+y*y*1.3+z*z>7.4 || !(x||y||z))continue;
      const i=center+y*4096+z*64+x;
      if(ore.length && es.length%14===0){
        const t=ore.shift();
        put(i,t);
        ev.push([ev.length+1,'o',0,t,i]);
      }else put(i,ground);
    }
    ev.push([ev.length+1,'x',0,center]);
  }
  const saved=Math.random;
  try{
    Math.random=random;
    g.applyEdits({e0:0,es});
    g.onEvents({me:0,players:[{}],ev});
  }finally{Math.random=saved}
  const buffer=await ctx.startRendering();
  let peak=0,over=0,sum=0;
  for(const sample of buffer.getChannelData(0)){
    peak=Math.max(peak,Math.abs(sample));
    if(Math.abs(sample)>1)over++;
    sum+=sample*sample;
  }
  return {blocks:es.length/2,applied:g.applied,remaining:g.wb.some(Boolean),voices,peak:+peak.toFixed(4),over,rms:+Math.sqrt(sum/44100).toFixed(4),scores};
}

async function run(){
  const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
  try {
    const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    await page.goto('http://localhost:'+Number(process.env.PORT||3000)+'/oyun/');
    await page.fill('#nick','Kaya');
    await page.locator('[data-act="create"]').click({force:true});
    await page.getByRole('button',{name:/Blok Adası/}).tap();
    await page.waitForFunction(()=>window.__BA._dbg().G?.view?.loaded);
    await page.waitForFunction(()=>window.__BA._dbg().G.snd.on());
    for(const options of [{single:true},{},{mixed:true},{ground:2}]){
      const mix=await page.evaluate(blastMetrics,options);
      console.log(options,mix);
      assert.equal(mix.blocks,options.single?1:81);
      assert.equal(mix.applied,mix.blocks);
      assert.equal(mix.remaining,false);
      assert.deepEqual(mix.scores,options.mixed?['+26  💎×1 🟢×1 🪙×1 🟠×1 ⚫×1']:[]);
      assert(mix.voices.noise+mix.voices.tone<=(options.mixed?15:8));
      assert(mix.peak>(options.single?.01:.1) && mix.peak<1);
      assert.equal(mix.over,0);
    }
    const result=await page.evaluate(()=>{
      const game=window.__BA._dbg().G,s=game.snd;
      const scene={view:{phase:'play'},me:{y:23},time:100,map:0,dark:0};
      const events=[];
      for(const method of ['noise','tone']){
        const original=s[method];
        s[method]=function(...args){
          events.push(method==='noise'?[args[3].freq,args[0],args[2]]:[args[0],args[1],args[4]]);
          return original.apply(this,args);
        };
      }
      function hit(material,action='hit'){
        events.length=0;
        s.play(action,material);
        const start=Math.min(...events.map(e=>e[1]));
        return events.map(([f,t,gain])=>[f,Math.round((t-start)*1000),gain]);
      }
      s.nextBird=Infinity;
      const amb=()=>{s.landscape(scene);return s.ab?.kind||null};
      const surface=amb(),stone=hit('stone'),dirt=hit('dirt'),ore=hit('ore');
      scene.dark=.9;
      const cave=amb(),echo=hit('ore');
      const reflections=['ore','stone','wood','block','dirt','sand','snow','leaf']
        .map(m=>hit(m).filter(e=>e[1]>=100));
      const strength=['step','hit','break'].map(a=>hit('stone',a).find(e=>e[1]===105)[2]);
      const bed=s.ab,dryVolume=bed.vol;
      scene.me.water=true;
      const flooded=[amb(),s.ab.vol===dryVolume];
      scene.me.water=false;
      scene.dark=.51;
      const edge=amb();
      const single=bed===s.ab && bed.srcs.length===1;
      scene.dark=0;
      const outside=amb(),dry=hit('ore');
      scene.me.water=true;
      const sea=amb();
      scene.map=3;
      const swimming=amb();
      scene.me.water=false;
      const lava=amb();
      s.play('fuse');
      const old=s.fxOut;
      s.levels({...game.opts,sounds:0});
      const muted=[amb(),hit('ore').length,!!old && !s.fxOut];
      s.levels({...game.opts,sounds:85});
      amb();
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      game.visibility();
      const hidden=[!!s.ab,hit('stone').length];
      delete document.hidden;
      game.visibility();
      const restored=[amb(),hit('ore').length,!!s.fxOut && s.fxOut!==old];
      return {single,surface,stone,dirt,ore,cave,echo,edge,outside,dry,sea,lava,muted,hidden,restored,
        reflections,strength,flooded,swimming};
    });
    console.log(result);
    assert(result.single);
    assert.equal(result.stone[0][0],2300);
    assert.equal(result.dirt[0][0],700);
    assert.equal(result.ore[0][0],3100);
    assert.deepEqual(result.echo.map(e=>e[1]),[105,210,0,0]);
    for(const [early,late] of result.reflections){
      assert.deepEqual([early[1],late[1]],[105,210]);
      assert(early[0]>late[0] && early[2]>late[2] && late[2]>0);
    }
    const [metal,rock,,,soil]=result.reflections;
    assert(metal[0][0]>rock[0][0] && rock[0][0]>soil[0][0]);
    assert(rock[0][2]>soil[0][2]);
    const [step,strike,fracture]=result.strength;
    assert(step<strike && strike<fracture);
    assert.deepEqual(result.flooded,['cave',true]);
    assert.equal(result.swimming,'wind+sea');
    assert.equal(result.dry.length,2);
    assert.equal(result.edge,result.cave);
    assert.equal(result.cave,'cave');
    assert.deepEqual([result.surface,result.outside,result.sea,result.lava],['wind','wind','wind+sea','wind+fire']);
    assert.deepEqual(result.muted,[null,0,true]);
    assert.deepEqual(result.hidden,[false,0]);
    assert.deepEqual(result.restored,['wind+fire',2,true]);
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
