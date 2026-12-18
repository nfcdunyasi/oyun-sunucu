// Local mobile browser only. Observe Web Audio scheduling, not speaker loudness.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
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
    const result=await page.evaluate(()=>{
      const game=window.__BA._dbg().G,s=game.snd;
      const scene={view:{phase:'play'},me:{y:23},time:100,map:0,dark:0};
      const events=[];
      for(const method of ['noise','tone']){
        const original=s[method];
        s[method]=function(...args){
          events.push(method==='noise'?[args[3].freq,args[0]]:[args[0],args[1]]);
          return original.apply(this,args);
        };
      }
      function hit(material){
        events.length=0;
        s.play('hit',material);
        return events.map(([f,t])=>[f,Math.round((t-events.at(-1)[1])*1000)]);
      }
      s.nextBird=Infinity;
      const amb=()=>{s.landscape(scene);return s.ab?.kind||null};
      const surface=amb(),stone=hit('stone'),dirt=hit('dirt'),ore=hit('ore');
      scene.dark=.9;
      const cave=amb(),echo=hit('ore');
      const bed=s.ab;
      scene.dark=.51;
      const edge=amb();
      const single=bed===s.ab && bed.srcs.length===1;
      scene.dark=0;
      const outside=amb(),dry=hit('ore');
      scene.me.water=true;
      const sea=amb();
      scene.me.water=false;scene.map=3;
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
      return {single,surface,stone,dirt,ore,cave,echo,edge,outside,dry,sea,lava,muted,hidden,restored};
    });
    console.log(result);
    assert(result.single);
    assert.equal(result.stone[0][0],2300);
    assert.equal(result.dirt[0][0],700);
    assert.equal(result.ore[0][0],3100);
    assert.deepEqual(result.echo.map(e=>e[1]),[105,210,0,0]);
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
