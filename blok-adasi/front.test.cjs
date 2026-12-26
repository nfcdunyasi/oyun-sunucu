// Boş bir yerel sunucuya iki bağımsız mobil tarayıcı oturumu bağla.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {PACE}=require('./client.js');
const url='http://localhost:'+(Number(process.env.PORT)||3000)+'/oyun/?kaynak=';
const cpu=!!process.env.CPU,safari=!!process.env.WEBKIT;

async function run() {
  const browser=safari?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:cpu?['--disable-webgl']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
  });
  const errors=[];
  async function lobby(source,width,height) {
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(30000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/\[blok\]|GL_INVALID|GL_ERROR/.test(m.text()))errors.push(m.text());});
    await p.goto(url+source,{waitUntil:'domcontentloaded'});
    await p.fill('#nick','Deniz');
    // Sürekli ölçeklenen giriş düğmesinde Playwright kararlı konum bekliyor.
    // Sadece test sayfasında bu düğmenin animasyonunu durdur.
    const create=p.locator('[data-act="create"]');
    await p.locator('#nick').blur();
    await create.evaluate(el=>el.getAnimations().forEach(animation=>animation.pause()));
    // WebKit emülasyonunda form odağını bırakınca ilk dokunuş yutulabiliyor.
    // Yalnız oyun dışındaki oda kurulumunda fareyle tıkla.
    if(safari)await create.click();
    else await create.tap();
    await p.getByRole('button',{name:/Blok Adası/}).tap();
    await p.waitForFunction(()=>window.__BA?._dbg().G?.view?.loaded);
    await p.tap('[data-hub=fort]');
    assert(await p.locator('[data-hub=team]').isDisabled());
    return p;
  }
  async function join(p,team) {
    await p.tap('[data-hub=join]');
    await p.waitForFunction(()=>window.__BA._dbg().G.front?.me?.hp>0);
    const state=await p.evaluate(()=>{
      const g=window.__BA._dbg().G,f=g.front;
      const r=f.small.getBoundingClientRect();
      return [f.me.team,f.sites.length,!!g.X,r.left>innerWidth/2 && r.right<=innerWidth];
    });
    assert.deepEqual(state,[team,28,safari?state[2]:!cpu,true]);
  }
  async function advance(p) {
    // Sol hareket alanını ileri sürükle. Sunucunun doğruladığı konumda dur.
    const stick=await p.locator('.wf-stick').boundingBox();
    const x=stick.x+stick.width/2,y=stick.y+stick.height/2;
    await p.mouse.move(x,y);
    await p.mouse.down();
    await p.mouse.move(x,y-36);
    await p.waitForFunction(()=>{
      const f=window.__BA._dbg().G.front;
      return Math.abs(f.me.tz-f.sites[0].z)<1.1;
    });
    await p.mouse.up();
  }
  try {
    const red='fried-chiko',blue='chicken-rice-crush';
    // WebKit'te iki form aynı anda odaklanınca ikinci giriş kaybolabiliyor.
    // Ortak dünyaya katılmadan önce iki ayrı odayı sırayla hazırla.
    const a=await lobby(red,844,390);
    const b=await lobby(blue,390,844);
    await join(a,red);
    await join(b,blue);
    await a.waitForFunction(()=>window.__BA._dbg().G.front.people.size===2);
    console.log('PASS separate rooms, two businesses in one world');
    for(const [p,q] of [[a,b],[b,a]]) {
      const button=p.locator('[data-wf=jump]');
      const r=await button.boundingBox(),attack=await p.locator('[data-wf=attack]').boundingBox();
      assert(r.width>=48 && r.y>=0 && r.y+r.height<attack.y);
      const id=await p.evaluate(()=>window.__BA._dbg().G.front.me.id);
      const lifted=id=>{
        const player=window.__BA._dbg().G.front.people.get(id);
        return player?.air && player.ty>16.5;
      };
      await Promise.all([p.waitForFunction(lifted,id,{polling:30,timeout:10000}),
        q.waitForFunction(lifted,id,{polling:30,timeout:10000}),button.tap()]);
      await Promise.all([p,q].map(page=>page.waitForFunction(id=>{
        const player=window.__BA._dbg().G.front.people.get(id);
        return !player.air && player.ty===16 && Math.abs(player.y-16)<.1;
      },id)));
    }
    console.log('PASS portrait and landscape jumps, both players see liftoff and landing');
    await b.tap('[data-wf=map]');
    const map=b.locator('.wf-chart canvas');
    const rect=await map.boundingBox();
    await map.tap({position:{x:rect.width*.86,y:rect.height*.69}});
    await b.waitForFunction(()=>window.__BA._dbg().G.front.goal?.name==='Avustralya');
    await Promise.all([advance(a),advance(b)]);
    await a.waitForFunction(()=>window.__BA._dbg().G.front.sites[0].contested);
    console.log('PASS mobile map target, joystick, contested flag');
    const attack=await a.locator('[data-wf=attack]').boundingBox();
    await a.mouse.move(attack.x+attack.width/2,attack.y+attack.height/2);
    await a.mouse.down();
    await b.waitForFunction(()=>window.__BA._dbg().G.front.me.back>0);
    await a.mouse.up();
    await a.waitForFunction(()=>window.__BA._dbg().G.front.sites[0].owner==='fried-chiko');
    await b.waitForFunction(()=>{const f=window.__BA._dbg().G.front;return f.me.hp===100 && f.sites[0].owner==='fried-chiko';});
    console.log('PASS sword, respawn, shared capture');
    // Anadolu'dan kuzeye koş. Kıyıdan denize atlayınca çubuğu
    // bırakmadan yüzmeye geç. İki oyuncu aynı hareketi görmeli.
    const id=await a.evaluate(()=>window.__BA._dbg().G.front.me.id);
    const stick=await a.locator('.wf-stick').boundingBox();
    const x=stick.x+stick.width/2,y=stick.y+stick.height/2;
    await a.mouse.move(x,y);
    await a.mouse.down();
    await a.mouse.move(x,y-56);
    for(const [pace,label] of [[PACE.run,'KOŞ'],[PACE.swim,'YÜZ']]) {
      await Promise.all([a,b].map(page=>page.waitForFunction(({id,pace,label})=>{
        const f=window.__BA._dbg().G.front,p=f.people.get(id);
        return p.pace===pace && !p.air && (p!==f.me || f.stick.dataset.pace===label);
      },{id,pace,label})));
    }
    await a.mouse.up();
    await a.waitForFunction(()=>{
      const f=window.__BA._dbg().G.front;
      return !f.move && f.me.tz<310 && (f.me.f&8) && f.lastZ===0;
    });
    console.log('PASS sprint, shoreline, swim and remote pace');
    await a.tap('[data-wf=back]');
    await b.waitForFunction(()=>!Array.from(window.__BA._dbg().G.front.people.values()).some(p=>p.team==='fried-chiko'));
    await a.tap('[data-hub=mine]');
    await a.tap('[data-ba=go]');
    await a.waitForFunction(()=>window.__BA._dbg().G.playing());
    assert(await b.evaluate(()=>!!window.__BA._dbg().G.front));
    assert.deepEqual(errors,[]);
    console.log('PASS return to mining, other room keeps fighting');
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
