// Yalnızca bağımsız yerel oyun sunucusu. PORT=… [CPU=1 | WEBKIT=1] node blok-adasi/lobby.test.cjs
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');

async function run(){
  const safari=!!process.env.WEBKIT;
  const browser=safari?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||undefined,
    args:process.env.CPU?['--disable-webgl']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
  });
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    page.setDefaultTimeout(22000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{ if(m.text().includes('[blok]'))errors.push(m.text()); });
    await page.goto('http://localhost:'+(Number(process.env.PORT)||3000)+'/oyun/',{waitUntil:'networkidle'});
    await page.fill('#nick','Ada');
    await page.locator('[data-act="create"]').click({force:true});
    await page.getByRole('button',{name:/Blok Adası/}).tap();
    await page.waitForFunction(()=>window.__BA?._dbg().G?.view?.loaded);
    const tap=s=>page.locator(s).tap(),voice='[data-hub="voice"]';
    const state=()=>page.evaluate(()=>{
      const v=window.__BA._dbg().G.view;
      return [v.phase,v.seed,v.map,v.dur,v.players.map(p=>p.s)];
    });
    const before=await state();
    assert(await page.evaluate(()=>{
      const g=window.__BA._dbg().G;
      return g.reduced && g.scene.lastYaw===g.scene.yaw;
    }));
    // Küçük ekranlarda düğmelerin ortasını başka elemanlar örtmemeli.
    async function controls(){
      for(const [width,height] of [[320,568],[480,270],[568,320],[844,390],[390,844]]){
        await page.setViewportSize({width,height});
        await page.waitForFunction(w=>document.querySelector('#ky').clientWidth===w,width);
        assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#ky .panel button:enabled')].filter(el=>{
          const b=el.getBoundingClientRect();
          return b.top<0 || b.bottom>innerHeight+1 || b.left<0 || b.right>innerWidth+1 ||
            !el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
        }).map(el=>[el.outerHTML.slice(0,80),el.getBoundingClientRect().toJSON()])),[],width+'×'+height);
      }
    }
    await controls();
    const stage=page.locator('.ba-stage canvas'),box=await stage.boundingBox();
    await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width*.23,box.y+box.height*.5);
    await page.mouse.up();
    await page.waitForFunction(()=>window.__BA._dbg().G.scene.lastYaw<0);
    console.log('PASS reduced motion, rotation and controls');
    async function narrate(){
      await tap(voice);
      const caption=await page.locator('.ba-caption').textContent();
      const result=await page.evaluate(async()=>{
        const g=window.__BA._dbg().G;
        for(let i=0;i<60 && !g.intro?.source;i++)await new Promise(resolve=>setTimeout(resolve,50));
        const b=g.intro?.source?.buffer;
        return {seconds:b?.duration,signal:b?.getChannelData(0).some(x=>Math.abs(x)>.05),
          codec:document.createElement('audio').canPlayType('audio/mpeg'),active:g.intro?.button.getAttribute('aria-pressed')};
      });
      console.log('narration',result);
      assert.equal(result.active,'true');
      if(result.codec || !safari)assert(result.seconds>7 && result.seconds<9 && result.signal);
      return caption;
    }
    assert.match(await narrate(),/elmasları/);
    await tap(voice);
    assert(await page.evaluate(()=>!window.__BA._dbg().G.intro));
    await page.evaluate(()=>window.__BA._dbg().G.snd.fx=0);
    await tap(voice);
    assert(await page.evaluate(()=>{
      const g=window.__BA._dbg().G;
      g.snd.levels(g.opts);
      return !!g.intro.caption.textContent && !g.intro.source;
    }));
    await tap('[data-hub="fort"]');
    await controls();
    await tap('[data-page="gear"]');
    await controls();
    await tap('[data-kit="1"]');
    assert.match(await page.locator('.wf-kit').textContent(),/Zırhlı/);
    await tap('[data-page="gear"]');
    assert.equal(await page.locator('[data-kit="1"]').getAttribute('aria-pressed'),'true');
    await tap('[data-kit="0"]');
    assert.match(await page.locator('.wf-kit').textContent(),/Akıncı/);
    assert.match(await narrate(),/Sancağını/);
    const team=page.locator('[data-hub="team"]');
    assert.match(await team.textContent(),/Fried Chiko/);
    await team.tap();
    assert.match(await team.textContent(),/Chicken Rice Crush/);
    await tap('[data-hub="train"]');
    assert.match(await page.locator('.ba-front span').first().textContent(),/Chicken Rice Crush/);
    assert.match(await page.locator('.ba-front span').last().textContent(),/Fried Chiko/);
    await page.evaluate(()=>{
      window.__BA._dbg().G.brand={slug:'test',name:'Ada <kale>'};
    });
    await tap('.ba-battle [data-page=""]');
    assert(await team.isDisabled());
    await tap('[data-hub="train"]');
    await controls();
    assert.equal(await page.locator('.ba-front span').first().textContent(),'SENAda <kale>');
    assert(await page.evaluate(()=>{
      const g=window.__BA._dbg().G;
      return !g.intro && !g.scene && !g.battle.move(9) && !g.battle.move(7) && !g.battle.turn;
    }));
    const outcomes=[
      [[8,9,3,0,4,1,2],'Zafer senin!'],
      [[8,4,0,5,13,2,17],'Berabere'],
      [[3,0,1,2,5,6,12],'Rakip kazandı']
    ];
    for(const [moves,outcome] of outcomes){
      if(outcome!==outcomes[0][1])await tap('[data-hub="train"]');
      for(const i of moves)await tap('[data-region="'+i+'"]');
      assert.equal(await page.locator('.ba-front>strong').textContent(),outcome);
      assert.equal(await page.locator('[data-region]:enabled').count(),0);
    }
    await controls();
    await tap('.ba-battle [data-page=""]');
    await tap('[data-hub="mine"]');
    assert.deepEqual(await state(),before);
    await tap('[data-ba="go"]');
    await page.waitForFunction(()=>window.__BA._dbg().G.playing());
    assert(await page.evaluate(()=>{
      const g=window.__BA._dbg().G;
      return !g.battle && !g.scene && !g.intro;
    }));
    assert.deepEqual(errors,[]);
    console.log('PASS local victory, tie, defeat, replay and untouched Maden Avı round');
  } finally { await browser.close(); }
}
run().catch(err=>{console.error(err);process.exitCode=1;});
