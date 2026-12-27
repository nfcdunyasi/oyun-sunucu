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
  async function lobby(source,width,height,link) {
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(30000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/\[blok\]|GL_INVALID|GL_ERROR/.test(m.text()))errors.push(m.text());});
    await p.route('**/*',r=>r.request().url().startsWith(new URL(url).origin+'/')?r.continue():r.abort());
    // Oda isteği ilk Socket.IO bağlantısından önce kaybolmasın.
    let connected;
    if(link) {
      let ready;
      connected=new Promise((resolve,reject)=>{
        const deadline=setTimeout(()=>reject(new Error('Socket.IO timeout')),30000);
        ready=()=>{clearTimeout(deadline);resolve();};
      });
      await p.routeWebSocket(/\/socket\.io\//,socket=>{
        const peer=socket.connectToServer();
        peer.onMessage(data=>{
          if(typeof data==='string') {
            if(data.startsWith('40'))ready();
            if(link.paused && data.includes('game:state')){link.dropped++;return;}
          }
          socket.send(data);
        });
      });
    } else connected=p.waitForEvent('websocket',{predicate:s=>s.url().includes('/socket.io/')})
      .then(s=>s.waitForEvent('framereceived',{predicate:e=>typeof e.payload==='string' && e.payload.startsWith('40')}));
    await p.goto(url+source,{waitUntil:'domcontentloaded'});
    await connected;
    await p.fill('#nick','Deniz');
    // Animasyonlu ortak oda düğmesini doğrudan etkinleştir.
    // Blok Adası'na girişten itibaren tarayıcı girdileri kullanılır.
    await p.locator('#nick').blur();
    await p.locator('[data-act="create"]').evaluate(el=>el.click());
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
    assert.deepEqual(state,[team,202,safari?state[2]:!cpu,true]);
  }
  // FRONT_AUDIO=1 ile boş sunucuda iki ekranda aynı bildirimleri üst üste getir.
  async function checkAudio(page) {
    await page.waitForFunction(()=>window.__BA._dbg().G.snd.frontBank);
    const mix=await page.evaluate(async()=>{
      const {front:f,snd:s}=window.__BA._dbg().G;
      const b=s.frontBank,pcm=b.getChannelData(0);
      const onset=pcm.findIndex(x=>Math.abs(x)>.03)/b.sampleRate-s.frontOffset;
      const ctx=new OfflineAudioContext(1,96000,48000);
      const radio=Object.create(f.radio);
      radio.snd={k:{ctx},frontBank:b,frontOffset:s.frontOffset,fx:1,on:()=>true,out:()=>ctx.destination};
      radio.voice=radio.clip('alarm',.88);
      radio.strike(1,true,true);
      const samples=(await ctx.startRendering()).getChannelData(0);
      let peak=0;
      for(const value of samples)peak=Math.max(peak,Math.abs(value));
      return {onset,offset:s.frontOffset,peak};
    });
    assert(Math.abs(mix.onset-.056)<.001);
    assert(mix.peak>.05 && mix.peak<1);
    await page.tap('[data-wf=map]');
    const button=page.locator('[data-wf=voice]');
    assert((await button.boundingBox()).width>=44);
    const events=await page.evaluate(swim=>{
      const g=window.__BA._dbg().G,f=g.front,s=g.snd,r=f.radio;
      const v=structuredClone(g.view.front),team=f.me.team;
      const other=v.units.find(u=>u[1]!==team)[1];
      const calls=[],notes=[],clip=r.clip,notify=f.notify;
      r.clip=function(...args){calls.push(args);return clip.apply(this,args);};
      f.notify=function(...args){notes.push(args[0]);return notify.apply(this,args);};
      const claim=(i,owner,rival='')=>v.sites[i].splice(3,4,owner,rival,rival?10:0,0);
      claim(0,team);f.sync(v);
      r.stopVoice();
      r.ambient();
      const land=[s.ab.kind,s.ab.vol];
      claim(0,team,other);claim(1,team);f.sync(v);
      for(let i=0;i<5;i++){
        claim(0,team);f.sync(v);
        claim(0,team,other);f.sync(v);
      }
      r.ambient();
      const duck=s.ab.vol;
      r.strike(1,true,true);
      claim(0,other);f.sync(v);
      r.stopVoice();
      r.say('alarm');
      const repeated=!!r.voice;
      f.me.pace=swim;r.ambient();
      const sea=[s.ab.kind,s.ab.vol];
      r.strike(0,true,true);
      r.clip=clip;f.notify=notify;
      // Gerçek durum gelince yapay fetihlerin tersi yeni bir uyarı üretmesin.
      f.sync(g.view.front);
      r.recent={};r.say('alarm');
      return {calls,notes,land,duck,sea,repeated,active:!!r.voice};
    },PACE.swim);
    assert.deepEqual(events.notes,['Anadolu · Sancağı aldık!','Anadolu · Kalemiz saldırı altında!','Anadolu · Kaleyi kaybettik.']);
    assert.deepEqual(events.calls.map(c=>c[0]),['win','alarm','swing','shield','loss','swing','shield']);
    assert(events.calls[3][1]<events.calls[6][1] && events.calls[3][2]<events.calls[6][2]);
    assert(!events.repeated && events.active);
    assert.equal(events.land[0],'wind');
    assert.equal(events.sea[0],'wind+sea');
    assert(events.duck<events.land[1] && events.land[1]<events.sea[1]);
    await button.tap();
    assert.equal(await button.getAttribute('aria-pressed'),'false');
    assert.deepEqual(await page.evaluate(()=>{
      const g=window.__BA._dbg().G,f=g.front,r=f.radio;
      let effects=0;
      const clip=r.clip;
      r.clip=function(...args){effects++;return clip.apply(this,args);};
      const v=structuredClone(g.view.front);
      v.sites[0][3]=f.me.team;
      r.recent={};f.sync(v);r.strike(0,false,false);
      r.clip=clip;
      return [!!r.voice,f.note.textContent,effects];
    }),[false,'Anadolu · Sancağı aldık!',1]);
    await button.tap();
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    assert.deepEqual(await page.evaluate(()=>{
      const g=window.__BA._dbg().G,s=g.snd,r=g.front.radio;
      s.levels({...g.opts,sounds:0});
      r.say('win');r.strike(0,true,false);
      const silent=!s.fxOut && !r.voice;
      s.levels(g.opts);
      r.recent={};r.say('alarm');
      const playing=!!r.voice;
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      const paused=!r.voice && !s.ab && !s.fxOut;
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
      return [silent,playing,paused];
    }),[true,true,true]);
    await page.waitForFunction(()=>{
      const g=window.__BA._dbg().G;
      return g.snd.ab && g.snd.on() && !g.front.radio.voice;
    });
    assert(await page.evaluate(()=>{
      const r=window.__BA._dbg().G.front.radio;
      r.recent={};r.say('loss');
      return !!r.voice;
    }));
    await page.waitForFunction(()=>!window.__BA._dbg().G.front.radio.voice);
    console.log('PASS announcement priority, levels, captions, mute, resume',page.viewportSize(),mix);
  }
  // FRONT_VISUAL=1 ile aynı sabit kamerada yalnız sancağın çizildiği pikselleri say.
  async function checkVisuals(page) {
    await page.waitForFunction(()=>window.__BA._dbg().G.front.people.size===2);
    // Ağ paketleri sürerken bir saniyelik çizim duraklaması kalkanı indirmemeli.
    await page.keyboard.down('f');
    await page.waitForFunction(()=>window.__BA._dbg().G.front.me.guard);
    const guard=await page.evaluate(async()=>{
      const g=window.__BA._dbg().G,f=g.front;
      cancelAnimationFrame(g.raf);
      const start=f.lastPacket;
      await new Promise(r=>setTimeout(r,1000));
      g.raf=requestAnimationFrame(g.frameB);
      return [f.lastPacket-start,!!f.me.guard];
    });
    await page.keyboard.up('f');
    await page.waitForFunction(()=>!window.__BA._dbg().G.front.me.guard);
    console.log('shield during rendering pause',guard);
    assert(guard[0]>420 && guard[1]);
    const result=await page.evaluate(()=>{
      const g=window.__BA._dbg().G,f=g.front,gl=g.X.gl;
      const s=f.sites[0],p=f.me,b=[...f.people.values()].find(a=>a!==p);
      g.reduced=true;
      g.time=f.time=3;
      g.pixelStep=0;
      s.owner=b.team='chicken-rice-crush';
      const place=(a,x,z,r,c)=>{
        x+=s.x;z+=s.z;
        Object.assign(a,{x,z,y:f.cell(x,z).y,r,c,ph:0,hp:100,walk:false,f:0,
          back:0,guard:false,protectedSpawn:false,flash:-99,stroke:-99});
      };
      place(p,0,4.3,Math.PI,0);
      place(b,2.1,2.1,-.82,4);
      Object.assign(f,{boom:null,cameraY:p.y,yaw:p.r,pitch:.36});
      f.hud();
      const {left,right,top,bottom}=f.guide.getBoundingClientRect();
      const banner=f.structure('banner');
      function render() {
        f.drawGL();
        const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
        const pixels=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        return pixels;
      }
      const views=[1,2,4].map(level=>{
        g.level=level;
        do {f.stream();}while(f.pending.length);
        const full=render(),count=banner.n;
        let identical=true;
        if(level<3) {
          const pass=f.landPass;
          f.landPass=null;
          const fallback=render();
          f.landPass=pass;
          identical=!!pass && fallback.every((v,i)=>v===full[i]);
        }
        const tag=b.tag.getBoundingClientRect();
        const readable=!b.tag.hidden && b.tag.lastChild.textContent==='100' &&
          b.tag.scrollWidth<=b.tag.clientWidth && tag.top>=bottom;
        banner.n=0;
        const blank=render();
        banner.n=count;
        f.time+=2;
        const repeat=render();
        const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
        let flag=0,covered=0;
        for(let i=0;i<full.length;i+=4) {
          if(Math.abs(full[i]-blank[i])+Math.abs(full[i+1]-blank[i+1])+Math.abs(full[i+2]-blank[i+2])<=25)continue;
          flag++;
          const x=(i/4%w+.5)*g.vw/w,y=(h-Math.floor(i/4/w)-.5)*g.vh/h;
          if(x>=left && x<right && y>=top && y<bottom)covered++;
        }
        return {level,flag,covered,readable,identical,stable:repeat.every((v,i)=>v===full[i])};
      });
      place(p,0,3,Math.PI,0);
      place(b,5,-9,-.82,4);
      f.boom=null;f.pitch=.26;
      f.drawGL();
      const colors=[[3067,662],[3024,878],[1958,186],[1814,1310]].map(([x,z])=>{
        const e=f.atmosphere(x,z);
        return [e.top,e.deep,e.light].map(v=>v.join());
      });
      // Aynı kalite denetleyicisi bir sıçramaya tepki vermesin, uzun
      // takılmada tek geçiş yapsın ve yük düşünce kademeli toparlansın.
      const auto=Object.assign(Object.create(g),{opts:{quality:0},level:3,pixelStep:0,
        slow:0,fast:0,trial:0,avg:0,upgradeWait:6});
      function frames(n,dt) {
        for(let i=0;i<n;i++)auto.adapt(dt);
        return [auto.level,auto.pixelStep];
      }
      const quality=[frames(1,.2),frames(15,.2),frames(1800,1/60),frames(120,1/30)];
      return {views,hidden:b.tag.hidden,colors,quality};
    });
    assert(result.hidden,'enemy behind wall');
    assert.deepEqual(result.quality,[[3,0],[1,2],[3,0],[2,0]]);
    for(const view of result.views) {
      assert(view.flag>0 && !view.covered && view.readable && view.identical && view.stable,JSON.stringify(view));
    }
    for(let i=0;i<3;i++)assert.equal(new Set(result.colors.map(c=>c[i])).size,4);
    console.log('PASS flag visibility, enemy labels, reduced motion, four climates',result.views);
  }
  // Dünya paketlerini tek yönde kes. Socket açık ve komut gönderebiliyor.
  async function linkLoss(p,link) {
    await p.waitForFunction(()=>window.__BA._dbg().G.front.people.size===2);
    await p.evaluate(()=>{
      const f=window.__BA._dbg().G.front;
      const send=f.send;
      const events=window.commands=[];
      f.send=function(action,data) {
        if(action==='frontMove')events.push({age:performance.now()-this.lastPacket,
          active:!!(data.x||data.z||data.attack||data.guard||data.jump)});
        return send.call(this,action,data);
      };
    });
    const touch=safari?null:await p.context().newCDPSession(p);
    if(touch) {
      const stick=await p.locator('.wf-stick').boundingBox();
      const point={id:1,x:stick.x+stick.width/2,y:stick.y+stick.height/2};
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      point.y-=24;
      await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]});
      await p.waitForFunction(()=>window.__BA._dbg().G.front.move?.v>0);
    }
    await p.keyboard.down('w');
    await p.waitForFunction(()=>window.commands.some(c=>c.active));
    link.paused=true;
    await p.waitForTimeout(2700);
    const stalled=await p.evaluate(()=>{
      const g=window.__BA._dbg().G,f=g.front;
      g.panel();
      return {late:window.commands.filter(c=>c.age>1600 && c.active).length,
        stopped:!f.lastX && !f.lastZ && !f.keys.size && !f.move && !g.offline,notice:f.note.textContent};
    });
    await p.keyboard.down('f');
    link.paused=false;
    await p.waitForFunction(()=>performance.now()-window.__BA._dbg().G.front.lastPacket<400);
    await p.waitForTimeout(500);
    const held=await p.evaluate(()=>{
      const f=window.__BA._dbg().G.front;
      return !!(f.lastGuard || f.lastX || f.lastZ || f.me.guard);
    });
    if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.keyboard.up('f');
    await p.keyboard.up('w');
    console.log('one-way stall',link.dropped,'dropped',stalled,'old input resumed',held);
    assert(link.dropped>0);
    assert(stalled.stopped && !stalled.late && /Bağlantı/.test(stalled.notice));
    assert(!held);
    await p.keyboard.down('f');
    await p.waitForFunction(()=>window.__BA._dbg().G.front.me.guard);
    await p.keyboard.up('f');
    await p.waitForFunction(()=>!window.__BA._dbg().G.front.me.guard);
    console.log('PASS new press after recovery');
  }

  // Aynı 12 kişilik sahnede dört bakış açısı. Okuma, çizimin bitmesini bekler.
  async function bench(p) {
    await p.evaluate(()=>{
      const g=window.__BA._dbg().G,f=g.front;
      cancelAnimationFrame(g.raf);
      g.reduced=true;g.time=f.time=3;g.level=1;g.pixelStep=0;
      const v=structuredClone(g.view.front);
      const x=v.sites[0][1],z=v.sites[0][2]+4.3;
      v.units=Array.from({length:12},(_,i)=>{
        const r=i*2*Math.PI/11;
        const px=i?x+Math.sin(r)*14:x,pz=i?z+Math.cos(r)*14:z;
        return [i?100+i:v.ticket,i?'chicken-rice-crush':'fried-chiko',i%4,px,pz,r,100,0,0,0,0,
          f.cell(px,pz).y,0,0,0,0,null,0,0];
      });
      f.sync(v);
      f.sync=()=>{};
      for(const a of f.people.values())Object.assign(a,{
        x:a.tx,y:a.ty??f.cell(a.tx,a.tz).y,z:a.tz,c:a===f.me?0:a.c,
        f:0,ph:0,slash:0,walk:false,flash:-99,stroke:-99
      });
      for(const tile of f.terrain.tiles.values())f.releaseTile(tile);
      f.regionKey=null;
      do { f.stream(); } while(f.pending.length);
    });
    for(const [width,height] of [[640,360],[360,640]]) {
      await p.setViewportSize({width,height});
      await p.waitForFunction(w=>window.__BA._dbg().G.el.wrap.clientWidth===w,width);
      const result=await p.evaluate(()=>{
        const g=window.__BA._dbg().G,f=g.front,gl=g.X.gl;
        g.vw=g.el.wrap.clientWidth;g.vh=g.el.wrap.clientHeight;
        const times=[],frames=[],draw=gl.drawArrays,buf=new Uint8Array(4);
        let calls=0,vertices=0;
        gl.drawArrays=function(mode,start,n){calls++;vertices+=n;draw.call(this,mode,start,n);};
        for(let i=0;i<4;i++) {
          Object.assign(f,{yaw:Math.PI+i*Math.PI/2,pitch:.36,boom:null,cameraY:f.me.y,sunAt:null});
          for(let j=0;j<8;j++){
            calls=vertices=0;
            const start=performance.now();
            f.drawGL();
            gl.readPixels(5,5,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);
            if(j>=2)times.push(performance.now()-start);
          }
          const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
          const pixels=new Uint8Array(w*h*4);
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          let hash=2166136261;
          for(const b of pixels)hash=Math.imul(hash^b,16777619);
          frames.push({calls,vertices,hash});
        }
        gl.drawArrays=draw;
        times.sort((a,b)=>a-b);
        return {size:[g.vw,g.vh],frames,p50:times[11],p90:times[21]};
      });
      console.log(width,height,JSON.stringify(result));
      assert.deepEqual(result.size,[width,height]);
      assert.equal(new Set(result.frames.map(v=>v.hash)).size,4);
      assert(result.frames.every(v=>v.calls>0 && v.vertices>0));
      // Yalnızca eski sunucuyu ölçerken yeni çizim sınırını arama.
      if(process.env.FRONT_BASELINE==='0136ab3') {
        assert.equal(await p.locator('[data-wf=jump]').count(),0);
      } else assert(result.frames.every(v=>v.calls<140 && v.vertices<130000));
    }
  }

  async function controls(p) {
    const {width,height}=p.viewportSize();
    const [ticket,yaw]=await p.evaluate(()=>{
      const f=window.__BA._dbg().G.front;
      return [f.ticket,f.yaw];
    });
    const moving=()=>{
      const f=window.__BA._dbg().G.front;
      return f.lastAttack && Math.hypot(f.lastX,f.lastZ)>.9;
    };
    const stopped=id=>{
      const f=window.__BA._dbg().G.front;
      return f?.ticket===id && !f.keys.size && !f.turn && !f.move && f.strike==null &&
        f.jumper==null && f.guardPointer==null && !f.lastGuard && !f.lastAttack && !f.lastX && !f.lastZ && !f.attack.classList.contains('held');
    };
    // Chromium gerçek dokunma olayları üretir. WebKit'te aynı eylemleri
    // tuşlarla ve eşzamanlı kamera sürüklemesiyle denetle.
    const x=width*.56,y=height*.5;
    if(!safari) {
      const c=await p.context().newCDPSession(p);
      const points=[{id:1,x:width*.21,y:height*.7},{id:2,x,y}];
      for(const cmd of ['attack','jump']) {
        const r=await p.locator('[data-wf='+cmd+']').boundingBox();
        points.push({id:points.length+1,x:r.x+r.width/2,y:r.y+r.height/2});
      }
      const jump=points.pop();
      await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});
      points[0].y-=36;
      points[1].x+=34;
      await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points});
      await p.waitForFunction(moving);
      // Önce yürüme ve bakış sürüklemesi işlensin. Yavaş yazılımsal WebGL'de
      // sonraki kareyi beklerken kısa uçuşu kaçırmamak için sunucu yanıtını izle.
      await p.waitForFunction(yaw=>{
        const f=window.__BA._dbg().G.front;
        return Math.abs(f.yaw-yaw)>.05 && !f.me.air;
      },yaw);
      await p.evaluate(()=>{
        const f=window.__BA._dbg().G.front,original=f.sync;
        f.sync=function(v) {
          original.call(this,v);
          if(this.me.air && this.lastAttack && Math.hypot(this.lastX,this.lastZ)>.9) {
            this.observedJump=true;
            delete this.sync;
          }
        };
      });
      await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[...points,jump]});
      await p.waitForFunction(()=>window.__BA._dbg().G.front.observedJump);
      await c.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
      await p.waitForFunction(stopped,ticket);
      const shield=await p.locator('[data-wf=guard]').boundingBox();
      await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[
        {x:shield.x+shield.width/2,y:shield.y+shield.height/2,id:1}]});
      await p.waitForFunction(()=>window.__BA._dbg().G.front.me.guard);
      await c.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
      await p.waitForFunction(stopped,ticket);
      await p.waitForFunction(()=>!window.__BA._dbg().G.front.me.guard);
      await c.detach();
    } else {
      await p.keyboard.down('w');
      await p.keyboard.down('Space');
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+34,y);
      await p.keyboard.press('j');
      await p.waitForFunction(moving);
      await p.waitForFunction(yaw=>{
        const f=window.__BA._dbg().G.front;
        return Math.abs(f.yaw-yaw)>.05 && f.me.air;
      },yaw);
      await p.mouse.up();await p.keyboard.up('Space');await p.keyboard.up('w');
    }
    await p.keyboard.down('f');
    await p.waitForFunction(()=>window.__BA._dbg().G.front.me.guard);
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await p.waitForFunction(stopped,ticket);
    await p.keyboard.up('f');
    await p.waitForFunction(()=>!window.__BA._dbg().G.front.me.guard);
    for(const action of ['rotate','blur','hidden']) {
      await p.keyboard.down('w');await p.keyboard.down('Space');
      await p.waitForFunction(moving);
      if(action==='rotate')await p.setViewportSize({width:height,height:width});
      if(action==='blur')await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
      if(action==='hidden') {
        await p.evaluate(()=>{
          Object.defineProperty(document,'hidden',{configurable:true,value:true});
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await p.waitForTimeout(850);
        await p.evaluate(()=>{
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        });
      }
      await p.waitForFunction(stopped,ticket);
      await p.keyboard.up('Space');await p.keyboard.up('w');
    }
    await p.setViewportSize({width,height});
    console.log('PASS combined controls, rotation, blur and visibility',width,height);
  }
  async function advance(p,pixels=14) {
    // Sol hareket alanını ileri sürükle. Sunucunun doğruladığı konumda dur.
    const stick=await p.locator('.wf-stick').boundingBox();
    const x=stick.x+stick.width/2,y=stick.y+stick.height/2;
    await p.mouse.move(x,y);
    await p.mouse.down();
    await p.mouse.move(x,y-pixels);
    await p.waitForFunction(()=>{
      const f=window.__BA._dbg().G.front;
      return Math.hypot(f.me.tx-f.sites[0].x,f.me.tz-f.sites[0].z)<1.1;
    });
    await p.mouse.up();
  }
  async function targetAustralia(p) {
    const picker=p.locator('.wf-dest');
    assert.equal(await picker.locator('optgroup').last().locator('option').count(),202);
    await picker.selectOption('28');
    await p.waitForFunction(()=>window.__BA._dbg().G.front.goal?.name==='İstanbul');
    await p.tap('[data-wf=map]');
    const map=p.locator('.wf-chart canvas'),rect=await map.boundingBox();
    assert(rect.height>0 && rect.y>=0 && rect.y+rect.height<=p.viewportSize().height);
    await map.tap({position:{x:rect.width*314/360,y:rect.height*110/160}});
    await p.waitForFunction(()=>window.__BA._dbg().G.front.goal?.name==='Avustralya');
  }
  // İki yönde de aynı gecikmeyi uygula. Bırakma komutu gönderildikten
  // sonra son sunucu konumunu bekle, geçici bir kareyi başarı sayma.
  async function approach(a,b,delay) {
    const pages=[a,b];
    // Bir önceki odadan son çıkışta muhafız doğmuşsa bilet sırasına
    // göre taraflar yer değiştirebilir. Gerçek başlangıç yönünü koru.
    const [startA,startB]=await Promise.all(pages.map(p=>p.evaluate(()=>window.__BA._dbg().G.front.me.tz)));
    assert(Math.abs(Math.abs(startA-startB)-8.6)<.01);
    await Promise.all(pages.map(p=>p.evaluate(ms=>{
      const f=window.__BA._dbg().G.front,send=f.send,sync=f.sync;
      f.sync=function(v){setTimeout(()=>sync.call(this,v),ms);};
      f.send=function(cmd,d){setTimeout(()=>send.call(this,cmd,d),ms);};
    },delay)));
    await Promise.all(pages.map(p=>advance(p,52)));
    await a.waitForTimeout(780);
    const positions=await Promise.all(pages.map(p=>p.evaluate(()=>{
      const f=window.__BA._dbg().G.front;
      return [...f.people.values()].map(u=>[u.tz,u.pace]);
    })));
    assert.deepEqual(positions[0],positions[1]);
    const [[az,pa],[bz,pb]]=positions[0];
    const gap=(az-bz)*Math.sign(startA-startB);
    console.log('52 px',delay,'ms per direction',startA,startB,'to',az,bz,'gap',gap.toFixed(2));
    assert(gap>0 && gap<=2.85);
    assert.deepEqual([pa,pb],[PACE.walk,PACE.walk]);
    await a.waitForFunction(()=>window.__BA._dbg().G.front.sites[0].contested);
    // İki kılıç, kamerayı çevirmeden aynı yönde tek darbe.
    await a.tap('[data-wf=attack]');
    await Promise.all(pages.map(p=>p.waitForFunction(()=>{
      const [,enemy]=window.__BA._dbg().G.front.people.values();
      return enemy.hp===66;
    })));
    console.log('PASS head-on sprint, contested flag and directional sword hit');
  }
  try {
    const red='fried-chiko',blue='chicken-rice-crush';
    // WebKit'te iki form aynı anda odaklanınca ikinci giriş kaybolabiliyor.
    // Ortak dünyaya katılmadan önce iki ayrı odayı sırayla hazırla.
    if(process.env.FRONT_LINK || process.env.FRONT_BENCH) {
      const link=process.env.FRONT_LINK?{dropped:0}:null;
      const p=await lobby(red,640,360,link);
      await join(p,red);
      if(link)await linkLoss(p,link);
      else await bench(p);
      assert.deepEqual(errors,[]);
      return;
    }
    if(process.env.FRONT_VISUAL) {
      const p=await lobby(red,667,375);
      await join(p,red);
      await checkVisuals(p);
      assert.deepEqual(errors,[]);
      return;
    }
    const a=await lobby(red,844,390);
    const b=await lobby(blue,390,844);
    if(process.env.FRONT_SPRINT) {
      await join(a,red);
      await join(b,blue);
      await a.waitForFunction(()=>window.__BA._dbg().G.front.people.size===2);
      await b.tap('[data-wf=map]');
      await targetAustralia(b);
      await approach(a,b,Number(process.env.DELAY||0));
      assert.deepEqual(errors,[]);
      return;
    }
    const hammer=!!process.env.HAMMER;
    const heavy=hammer?a:b;
    await heavy.tap('[data-page=gear]');
    await heavy.tap('[data-kit="1"]');
    assert.match(await heavy.locator('.wf-kit').textContent(),/Zırhlı/);
    await join(a,red);
    await join(b,blue);
    assert.equal(await heavy.locator('[data-wf=attack]').getAttribute('aria-label'),'Çekiçle saldır');
    await a.waitForFunction(()=>window.__BA._dbg().G.front.people.size===2);
    for(const page of [a,b]) {
      await page.waitForFunction(()=>window.__BA._dbg().G.front.people.size===2);
      const kits=await page.evaluate(()=>[...window.__BA._dbg().G.front.people.values()].map(p=>[p.team,p.kit,p.merit]));
      assert.deepEqual(kits,[[red,+hammer,0],[blue,+!hammer,0]]);
    }
    console.log('PASS separate rooms, two businesses and both kits in one world');
    if(process.env.FRONT_AUDIO) {
      await checkAudio(a);
      await checkAudio(b);
      assert.deepEqual(errors,[]);
      return;
    }
    // Önce normal akışı tamamla, aynı kayıt diziniyle sunucuyu yeniden
    // başlat ve RESTORED=1 ile iki taze odadan önceki sonucu doğrula.
    if(process.env.RESTORED) {
      for(const page of [a,b]) {
        await page.tap('[data-wf=map]');
        await page.waitForFunction(()=>{
          const f=window.__BA._dbg().G.front,s=f.sites[0];
          return f.territory==='saved' && s.owner==='chicken-rice-crush' && !s.claim &&
            !s.progress && !s.contested && f.me.merit===0 && f.me.hp===100 &&
            f.ink?.startsWith('chicken-rice-crush|') && f.cell(s.x+3,s.z+7).gate.owner===s.owner &&
            f.chart.querySelector('strong').textContent.includes('Chicken Rice Crush 1');
        });
        assert.match(await page.locator('.wf-save').textContent(),/Bölgeler kaydedildi/);
        await page.tap('[data-wf=close]');
      }
      assert.deepEqual(errors,[]);
      console.log('PASS restored owner, map, gates and fresh ranks after server restart');
      return;
    }
    for(const page of [a,b]) {
      await page.waitForFunction(()=>window.__BA._dbg().G.snd.frontBank);
      await page.evaluate(()=>{
        const f=window.__BA._dbg().G.front,r=f.radio,clip=r.clip;
        f.heard=[];
        r.clip=function(...args) {
          const result=clip.apply(this,args);
          f.heard.push(args[0]);
          return result;
        };
      });
    }
    // Sancağın çevresindeki yüklü parçalar ve uzaktaki Himalaya ile Amazon.
    const survey=page=>page.evaluate(()=>{
      const terrain=window.__BA._dbg().G.front.terrain,rows=[];
      for(const [x,z,dx,dz] of [[3090,662,1,0],[3067,642,0,-1],[3830,820,1,0],[1728,1266,1,0]]) {
        for(let i=0;i<36;i++) {
          const c=terrain.cell(x+i*dx,z+i*dz);
          rows.push([c.y,c.floor,c.type,!!c.water,!!c.river,!!c.tree]);
        }
      }
      for(const s of terrain.sites)for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]) {
        for(const u of [0,3,7]) {
          const c=terrain.cell(s.x+7*dx+u*dz,s.z+7*dz+u*dx);
          rows.push([c.y,c.floor,c.type,c.building||'road',c.gate?.name]);
        }
      }
      return rows;
    });
    const [left,right]=await Promise.all([survey(a),survey(b)]);
    assert.deepEqual(left,right);
    assert(left.some(row=>row[4]===true) && left.some(row=>row[0]>22) && left.some(row=>row[3]===true && !row[4]));
    for(const type of ['wall','road','tower'])assert.equal(left.filter(row=>row[3]===type).length,808);
    console.log('PASS two clients agree on',left.length,'terrain and settlement samples');
    for(const [p,q] of [[a,b],[b,a]]) {
      const button=p.locator('[data-wf=jump]');
      const r=await button.boundingBox(),attack=await p.locator('[data-wf=attack]').boundingBox();
      assert(r.width>=48 && r.y>=0 && r.y+r.height<attack.y);
      const shield=await p.locator('[data-wf=guard]').boundingBox();
      assert(shield.width>=48 && shield.x+shield.width<attack.x && shield.y+shield.height<p.viewportSize().height);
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
    const voice=b.locator('[data-wf=voice]');
    await voice.tap();
    assert.equal(await voice.getAttribute('aria-pressed'),'false');
    await voice.tap();
    assert.equal(await voice.getAttribute('aria-pressed'),'true');
    assert.equal(await b.locator('.wf-save').getAttribute('data-state'),'ready');
    await targetAustralia(b);
    await Promise.all([advance(a),advance(b)]);
    await a.waitForFunction(()=>window.__BA._dbg().G.front.sites[0].contested);
    console.log('PASS mobile map target, joystick, contested flag');
    // İki oyuncuda da aynı ilk kalkan darbesi ve yeni doğuş görülsün.
    const defender=await b.evaluate(()=>window.__BA._dbg().G.front.ticket);
    for(const page of [a,b])await page.evaluate(id=>{
      const f=window.__BA._dbg().G.front,original=f.sync;
      f.sync=function(v) {
        original.call(this,v);
        const p=this.people.get(id);
        if(!p)return;
        if(p.guard && p.hit && !this.firstBlock)
          this.firstBlock=[p.hit,p.hp,this.impact.textContent];
        if(this.firstBlock && p.hit>this.firstBlock[0] && !this.nextHit)
          this.nextHit=[p.hp,this.impact.textContent];
        if(p.back)this.sawDeath=true;
        if(this.sawDeath && !p.back && p.protectedSpawn) {
          this.respawn=[p.hp,p.hit,p.swing,p.flash,p.stroke,!!p.guard];
          delete this.sync;
        }
      };
    },defender);
    const shield=await b.locator('[data-wf=guard]').boundingBox();
    await b.mouse.move(shield.x+shield.width/2,shield.y+shield.height/2);
    await b.mouse.down();
    await Promise.all([a,b].map(page=>page.waitForFunction(id=>window.__BA._dbg().G.front.people.get(id).guard,defender)));
    const gap=await a.evaluate(id=>{
      const f=window.__BA._dbg().G.front;
      return f.me.tz-f.people.get(id).tz;
    },defender);
    assert(gap>0 && gap<=2.85,'face-to-face separation '+gap);
    console.log('PASS stopped facing each other',gap.toFixed(2));
    const attack=await a.locator('[data-wf=attack]').boundingBox();
    await a.mouse.move(attack.x+attack.width/2,attack.y+attack.height/2);
    await a.mouse.down();
    await Promise.all([a,b].map(page=>page.waitForFunction(()=>window.__BA._dbg().G.front.firstBlock)));
    await b.mouse.up();
    const [dealt,received]=await Promise.all([a,b].map(page=>page.evaluate(()=>window.__BA._dbg().G.front.firstBlock)));
    assert.equal(dealt[0],received[0]);
    const shieldDamage=hammer?17:10;
    assert.deepEqual(dealt.slice(1),[100-shieldDamage,'Kalkan · '+shieldDamage+' hasar']);
    assert.deepEqual(received.slice(1),[100-shieldDamage,'Kalkan · −'+shieldDamage+' can']);
    console.log('PASS same guarded strike and both damage indicators',shieldDamage);
    await b.waitForFunction(()=>window.__BA._dbg().G.front.me.back>0);
    await a.mouse.up();
    const damage=hammer?38:28;
    for(const page of [a,b]) {
      const next=await page.evaluate(()=>window.__BA._dbg().G.front.nextHit);
      assert.deepEqual(next,[100-shieldDamage-damage,page===a?damage+' hasar':(hammer?'':'Zırh · ')+'−'+damage+' can']);
      await page.waitForFunction(()=>window.__BA._dbg().G.front.respawn);
      assert.deepEqual(await page.evaluate(()=>window.__BA._dbg().G.front.respawn),[100,0,0,undefined,undefined,false]);
    }
    await a.waitForFunction(()=>window.__BA._dbg().G.front.sites[0].owner==='fried-chiko');
    await b.waitForFunction(()=>{const f=window.__BA._dbg().G.front;return f.me.hp===100 && f.sites[0].owner==='fried-chiko';});
    for(const page of [a,b])assert(await page.evaluate(()=>{
      const f=window.__BA._dbg().G.front,s=f.sites[0];
      const players=[...f.people.values()];
      return f.cell(s.x+3,s.z+7).gate.owner==='fried-chiko' &&
        players[0].merit===2 && players[0].rank.name==='Onbaşı' && !players[1].merit;
    }));
    await a.tap('[data-wf=map]');
    assert.match(await a.locator('.wf-career').textContent(),/Onbaşı.*2\/3 puan/);
    await a.locator('.wf-save[data-state=saved]').waitFor({state:'visible'});
    await targetAustralia(a);
    console.log('PASS respawn, capture, gate allegiance and rank, unguarded damage',damage);

    // Yeniden doğan oyuncu çembere dönsün. İlk sahibi uzak bir hedef
    // seçmiş olsa da yakındaki savunmayı ve iki takımın sayısını görmeli.
    await advance(b);
    await Promise.all([a,b].map(page=>page.waitForFunction(defender=>{
      const f=window.__BA._dbg().G.front;
      return f.sites[0].contested && f.guide.dataset.state===(defender?'defend':'contest') &&
        f.guide.querySelector('span').textContent.endsWith('1–1');
    },page===a)));
    // Yavaş çizimde de koşu sürerken 3 saniyelik savunma uyarısını örnekle.
    await a.evaluate(()=>{
      const f=window.__BA._dbg().G.front,original=f.hud;
      f.hud=function(){
        original.call(this);
        const s=this.sites[0];
        if(s.claim && !s.contested && this.guide.dataset.state==='defend' &&
           this.guide.querySelector('strong').textContent.startsWith('Anadolu') &&
           this.guide.querySelector('span').textContent==='Savun · %'+s.progress) {
          this.observedDefense=true;
          delete this.hud;
        }
      };
    });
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
      return !f.move && f.me.tz<620 && (f.me.f&8) && f.lastZ===0;
    });
    console.log('PASS sprint, shoreline, swim and remote pace');
    assert(await a.evaluate(()=>window.__BA._dbg().G.front.observedDefense));
    for(const page of [a,b]) {
      await page.waitForFunction(()=>window.__BA._dbg().G.front.sites[0].owner==='chicken-rice-crush');
      await page.waitForFunction(()=>window.__BA._dbg().G.front.guide.textContent.includes('Avustralya'));
      await page.tap('[data-wf=map]');
      await page.locator('.wf-save[data-state=saved]').waitFor({state:'visible'});
      await page.waitForFunction(()=>{
        const f=window.__BA._dbg().G.front,s=f.sites[0];
        return f.ink?.startsWith('chicken-rice-crush|') && f.cell(s.x+3,s.z+7).gate.owner===s.owner &&
          f.chart.querySelector('strong').textContent.includes('Chicken Rice Crush 1');
      });
      await page.tap('[data-wf=close]');
    }
    console.log('PASS nearby defense overrides distant target, then shared recapture on gates and both maps');
    for(const page of [a,b]) {
      const heard=await page.evaluate(()=>window.__BA._dbg().G.front.heard);
      assert(heard.includes('shield') && heard.includes(hammer?'smash':'slice'),JSON.stringify(heard));
      const speech=heard.filter(s=>['alarm','win','loss'].includes(s));
      assert.deepEqual(speech,page===a?['win','alarm','loss']:['win']);
      console.log('PASS battle effects and voice',heard.join(' '));
    }
    await controls(a);
    await controls(b);
    // Dar ekranda bildirim hiçbir dövüş düğmesinin üstüne gelmesin.
    for(const [width,height] of [[320,568],[568,320]]) {
      await b.setViewportSize({width,height});
      const fits=await b.evaluate(()=>{
        const f=window.__BA._dbg().G.front;
        f.notify('Bayrağa yaklaş ve 3 saniye koru');
        const note=f.note.getBoundingClientRect();
        return note.width>0 && [f.shield,f.attack,f.el.querySelector('[data-wf=jump]')].every(button=>{
          const r=button.getBoundingClientRect();
          return r.width>=48 && (r.top>note.bottom || r.left>note.right);
        });
      });
      assert(fits,'mobile controls '+width);
      await b.tap('[data-wf=map]');
      const badge=await b.locator('.wf-save').boundingBox();
      assert(badge && badge.x>=0 && badge.x+badge.width<=width && badge.y+badge.height<=height);
      await b.tap('[data-wf=close]');
    }
    console.log('PASS unobstructed shield, sword and jump at 320 × 568 and 568 × 320');
    await a.tap('[data-wf=back]');
    await b.waitForFunction(()=>!Array.from(window.__BA._dbg().G.front.people.values()).some(p=>p.team==='fried-chiko'));
    // Aynı işletme bağlantısından kaleye dön. Sancak karşı takımda kalmalı.
    await join(a,red);
    const next=await a.evaluate(()=>window.__BA._dbg().G.front.ticket);
    assert.notEqual(next,id);
    for(const page of [a,b])await page.waitForFunction(({id,next,red,blue})=>{
      const f=window.__BA._dbg().G.front,p=f.people.get(next);
      return p?.team===red && p.hp===100 && p.merit===0 && !f.people.has(id) &&
        f.sites[0].owner===blue && f.territory==='saved';
    },{id,next,red,blue});
    console.log('PASS fresh ticket and rank on return, both rooms retain the captured flag');
    await a.tap('[data-wf=back]');
    await b.waitForFunction(ticket=>!window.__BA._dbg().G.front.people.has(ticket),next);
    await a.tap('[data-hub=mine]');
    await a.tap('[data-ba=go]');
    await a.waitForFunction(()=>window.__BA._dbg().G.playing());
    assert(await b.evaluate(()=>!!window.__BA._dbg().G.front));
    assert.deepEqual(errors,[]);
    console.log('PASS return to mining, other room keeps fighting');
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
