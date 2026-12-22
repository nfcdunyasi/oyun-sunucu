// Run against a local test server only. Requires Playwright installed in the test environment.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const cpu=!!process.env.CPU, safari=!!process.env.WEBKIT;
const url='http://localhost:'+(Number(process.env.PORT)||3000)+'/oyun/';
const prefix=safari?'wk':cpu?'cpu':'gl';

async function run(){
  const browser=await (safari?webkit:chromium).launch(safari?{}:{
    executablePath:process.env.CHROMIUM_PATH||undefined,
    args:cpu?['--disable-webgl']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
  });
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  let transport;
  await page.routeWebSocket(/\/socket\.io\//,socket=>{
    transport={socket,peer:socket.connectToServer()};
  });
  const errors=[];
  page.setDefaultTimeout(18000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{
    if (/\[blok\]|GL_INVALID|GL_ERROR|WebGL: INVALID/.test(msg.text())) errors.push(msg.text());
  });
  const snap=async name=>{
    if(process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/'+prefix+name+'.png'});
  };
  const tap=selector=>page.locator(selector).tap();
  const waitLoaded=()=>page.waitForFunction(()=>window.__BA._dbg().G?.view?.loaded);
  const close=()=>tap('[aria-label="Kapat"]');
  try {
    // The lobby can replace the nickname input during its initial connection.
    await page.goto(url,{waitUntil:'networkidle'});
    await page.fill('#nick','Kaya');
    await page.locator('[data-act="create"]').waitFor({state:"visible"});
    await page.locator('[data-act="create"]').click({force:true});
    await page.getByRole('button',{name:/Blok Adası/}).click();
    await waitLoaded();
    const renderer=await page.evaluate(()=>!!window.__BA._dbg().G.X);
    console.log(prefix,'WebGL',renderer);
    if(!safari)assert.equal(renderer,!cpu);
    await snap('menu');
    await tap('[data-page="help"]');
    await page.locator('.sheet').waitFor();
    await close();
    await tap('[data-page="settings"]');
    if(renderer)await tap('[data-quality="4"]');
    await page.locator('[data-opt="sense"]').fill('104');
    await close();
    const initial=transport;
    let mapCommands=0,durationCommands=0,startCommands=0;
    initial.socket.onMessage(data=>{
      if(typeof data==='string'){
        if(data.includes('"action":"dur"') && ++durationCommands<=3)return;
        if(data.includes('"action":"go"') && ++startCommands<=3)return;
        if(data.includes('"action":"map"') && ++mapCommands<=3)return;
      }
      initial.peer.send(data);
    });
    await tap('[data-page="duration"]');
    await tap('[data-dur="8"]');
    assert(await page.locator('.dock .gold').isDisabled());
    assert(await page.locator('.dock .chooser').isDisabled());
    assert.equal(await page.locator('[data-ba="go"]').count(),0);
    await page.locator('.dock .gold[data-page="duration"]').waitFor();
    assert.equal(durationCommands,2);
    assert.equal(await page.evaluate(()=>window.__BA._dbg().G.view.dur),5);
    await tap('.dock .gold[data-page="duration"]');
    await tap('[data-dur="3"]');
    await page.waitForFunction(()=>window.__BA._dbg().G.view.dur===3);
    assert.equal(durationCommands,4);
    console.log('PASS lost duration, bounded retry and reselect');
    await tap('[data-page="maps"]');
    const previews=await page.evaluate(()=>{
      const src=selector=>[...document.querySelectorAll(selector)].map(img=>img.src);
      const maps=src('.maps button>img'),rotation=src('.maps .ba-cycle img');
      return [new Set(maps).size,rotation.length,rotation.every((url,i)=>url===maps[i])];
    });
    assert.deepEqual(previews,[5,5,true]);
    // Lose both attempts for one selection. Never start the old map.
    await tap('[data-map="3"]');
    assert(await page.locator('.dock .gold').isDisabled());
    assert.equal(await page.locator('[data-ba="go"]').count(),0);
    await page.locator('.dock .gold[data-page="maps"]').waitFor();
    assert.equal(mapCommands,2);
    assert.equal(await page.evaluate(()=>window.__BA._dbg().G.view.mapOpt),0);
    await tap('.dock .gold[data-page="maps"]');
    // The first request for rotation is lost too. Its one retry should suffice.
    await tap('[data-map="-1"]');
    await page.waitForFunction(()=>window.__BA._dbg().G.view.mapOpt===-1);
    await waitLoaded();
    assert.equal(mapCommands,4);
    console.log('PASS lost map choice, bounded retry, explicit reselect and rotation');
    // If the other screen missed the selection the host should request
    // one fresh room view, even if the host has already finished loading.
    const refresh=await page.evaluate(()=>{
      const g=Object.create(window.__BA._dbg().G),sent=[];
      g.signal=action=>sent.push(action);
      const v={loaded:true,waiting:['Kaya']};
      g.checkMenuChoice(v,100);
      g.checkMenuChoice(v,1599);
      const early=sent.length;
      g.checkMenuChoice(v,1600);
      g.checkMenuChoice(v,4000);
      return {early,sent};
    });
    assert.deepEqual(refresh,{early:0,sent:['sync']});
    for(const map of [1,2,3,4,0]){
      await tap('[data-page="maps"]');
      if(map===1) await snap('maps');
      await tap('[data-map="'+map+'"]');
      await page.waitForFunction(i=>window.__BA._dbg().G.view.mapOpt===i,map);
      await waitLoaded();
      assert.equal(await page.evaluate(()=>window.__BA._dbg().G.view.phase),'ready');
      console.log('map',map);
      if(map===3) await snap('volcano');
      if(map===4){
        await page.setViewportSize({width:480,height:270});
        await page.waitForFunction(()=>document.querySelector('#ky').clientWidth===480);
        assert(await page.locator('.dock .chooser').evaluate(b=>b.scrollWidth<=b.clientWidth+1),
          'Takımadalar exceeds map selector');
        await page.setViewportSize({width:844,height:390});
      }
    }
    if(renderer) {
      await tap('[data-page="settings"]');
      await tap('[data-quality="2"]');
      await close();
    }
    for(const [width,height] of [[320,568],[375,667],[390,844],[568,320],[740,360],[844,390]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>document.querySelector('#ky').clientWidth===w,width);
      assert(await page.evaluate(()=>[...document.querySelectorAll('.dock button,.nav button')].every(el=>{
        const b=el.getBoundingClientRect();
        return b.x>=0 && b.y>=0 && b.bottom<=innerHeight+1 && b.right<=innerWidth+1;
      })), 'menu outside '+width);
      if (width===320 || width===568) await snap(width);
    }
    // The guest completes loading while the cancel message is in flight.
    const actions=await page.evaluate(()=>{
      const g=Object.create(window.__BA._dbg().G),sent=[];
      const v=g.view={...g.view,startVersion:2,requested:true,waiting:['Ada']};
      g.ctx={...g.ctx,serverNow:()=>0,sendQuiet:(action,p)=>sent.push([action,p.startVersion])};
      g.panel=()=>{};
      g.autoStart=2;
      g.requestStart('cancel');
      v.waiting=[];
      for(const now of [100,1500,3000,4500])g.checkMenuChoice(v,now);
      const failed=g.menuRequest.failed;
      // A confirmed start proceeds once without another tap.
      g.menuRequest=null;
      g.autoStart=2;
      g.checkMenuChoice(v,0);
      g.checkMenuChoice(v,100);
      return {failed,sent};
    });
    assert.deepEqual(actions,{failed:true,sent:[['cancel',2],['cancel',2],['go',2]]});
    await tap('[data-ba="go"]');
    assert(await page.locator('.dock .gold').isDisabled());
    await page.locator('[data-ba="go"]').waitFor();
    assert.equal(startCommands,2);
    assert.equal(await page.locator('.dock .gold').textContent(),'Tekrar dene');
    const menuPress=await page.evaluateHandle(()=>new PointerEvent('pointerdown',{pointerType:'touch',pointerId:75}));
    await tap('[data-ba="go"]');
    await page.waitForFunction(()=>window.__BA._dbg().G.playing());
    // Deliver presses only after play starts, including one from the gap
    // between a direct rejoin into play and the first completed frame.
    const firstPress=await page.evaluate(async menuPress=>{
      const g=window.__BA._dbg().G,button=g.el.btns.querySelector('[data-b="dig"]');
      const test=(target,down)=>{
        target.dispatchEvent(down);
        const active=g.digging || g.mouseDig || !!g.look || !!button.dataset.pointer;
        target.dispatchEvent(new PointerEvent('pointercancel',{pointerId:down.pointerId,pointerType:down.pointerType}));
        return active;
      };
      const menu=test(button,menuPress);
      await new Promise(requestAnimationFrame);
      g.prepared=false;
      const mouse={pointerId:1,pointerType:'mouse',button:0};
      const duringLoad=new PointerEvent('pointerdown',mouse);
      await new Promise(requestAnimationFrame);
      const loading=test(g.el.cv,duringLoad);
      const fresh=test(g.el.cv,new PointerEvent('pointerdown',mouse));
      // A tab switch can fire blur alone, or hide the page and deliver
      // queued input after the page becomes visible again.
      const touch=()=>new PointerEvent('pointerdown',{pointerType:'touch',pointerId:76});
      const beforeBlur=touch();
      await new Promise(requestAnimationFrame);
      window.dispatchEvent(new Event('blur'));
      const blurred=test(button,beforeBlur);
      let hidden,queued;
      try {
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        g.visibility();
        hidden=test(button,touch());
        queued=new PointerEvent('pointerdown',mouse);
        await new Promise(resolve=>setTimeout(resolve,20));
      } finally {
        delete document.hidden;
        g.visibility();
      }
      const delayed=test(g.el.cv,queued);
      const resumed=test(button,touch());
      return {menu,loading,fresh,blurred,hidden,delayed,resumed};
    },menuPress);
    await menuPress.dispose();
    assert.deepEqual(firstPress,{menu:false,loading:false,fresh:true,blurred:false,hidden:false,delayed:false,resumed:true});
    assert.equal(startCommands,4);
    console.log('PASS lost start, explicit retry and cancellation while the last guest loads');
    assert.equal(await page.evaluate(()=>{
      const {startAt,endsAt}=window.__BA._dbg().G.view;
      return endsAt-startAt;
    }),180000);
    await page.locator('.ba-det.on').waitFor();
    await page.locator('.ba-lb .me').waitFor({state:'attached'});
    assert((await page.locator('.ba-det b').innerText()).length>0);
    if (!renderer) {
      // Render a known stone face on an isolated canvas using the fallback renderer.
      const [early,late]=await page.evaluate(()=>{
        const game=window.__BA._dbg().G;
        const g=Object.create(game);
        const i=(18*64+7)*64+5;
        Object.assign(g,{
          cpu:document.createElement('canvas').getContext('2d'), image:null,
          cam:{ex:5.5,ey:18.5,ez:5.5,tx:5.5,ty:18.5,tz:7.5},
          hit:{x:5,y:18,z:7},digI:i,wb:new Uint8Array(game.wb.length),
          R:[],preview:null
        });
        g.wb[i]=3;
        g.digT=0;
        g.drawCPU();
        const clean=g.image.data.slice();
        return [.1,.95].map(progress=>{
          g.digT=progress;
          g.drawCPU();
          return g.image.data.reduce((n,c,j)=>n+(c<clean[j]?1:0),0);
        });
      });
      assert(early>0 && late>early,'progressive cracks on CPU');
      console.log('CPU crack shading',early,late);
    }
    // Replay a contested ore and a late final packet without changing the live world.
    const race=await page.evaluate(()=>{
      const live=window.__BA._dbg().G;
      const i=[...live.sites].find(i=>live.wb[i]===8);
      let now=live.view.endsAt-1;
      const copy=Object.assign(Object.create(live),{
        wb:live.wb.slice(),sites:new Set(live.sites),digI:i,digT:.85,
        applied:0,pend:new Map(),evFirstEdits:true,markDirty(){},
        ctx:{serverNow:()=>now}
      });
      const before=copy.playing();
      copy.applyEdits({e0:0,es:[i,0,i,20]});
      now++;
      return [before,copy.playing(),copy.wb[i],copy.digT,copy.sites.has(i),live.wb[i]];
    });
    assert.deepEqual(race,[true,false,20,0,false,8]);
    console.log('play, contested block and deadline');
    // Both players finish the same diamond. The compass must move on the
    // break frame, but only the server's reply can change the score.
    const feedback=await page.evaluate(()=>{
      const live=window.__BA._dbg().G,front=18*4096+7*64+5;
      function setup(other){
        const digs=[];
        const el=Object.fromEntries(Object.entries(live.el).map(([key,n])=>[key,n.cloneNode(true)]));
        Object.defineProperties(el.wrap,{clientWidth:{value:320},clientHeight:{value:568}});
        el.wrap.querySelector('.ba-pop')?.remove();
        el.feed.replaceChildren();
        const players=[{id:1,c:0,n:'A',s:0},{id:2,c:1,n:'B',s:0}];
        const view={...live.view,me:0,en:0,ev:[],players,got:[0,0,0,0,0,0],tool:0};
        const g=Object.assign(Object.create(live),{
          el,view,failure:{hidden:true},net:live.net.cloneNode(),
          ctx:{serverNow:()=>view.startAt+1000,send(action,p){if(action==='dig')digs.push(p)},sendQuiet(){}},
          X:null,cpu:false,emo:{sync(){},frame(){}},wb:new Uint8Array(live.wb.length),sites:new Set([front,other]),
          cam:{fp:true,yaw:0,pitch:0,ex:5.5,ey:18.5,ez:5.5},me:{x:5.5,y:17,z:5.5},
          applied:0,evFirst:false,evSeen:0,finds:null,pend:new Map(),fuses:[],signalTarget:null,signalEdge:[],detT:1,
          digI:front,digT:.999,digging:true,dugOnce:true,digStart:null,digPlacements:new Map(),uiT:0,lastT:1000,lbKey:null,
          advancePlayer(){},stepCam(){},stepLight(){},stepParts(){},ambient(){},stepRemote(){},placeTags(){},
          flushMesh(){},adapt(){},draw(){},syncPlayers(){},renderBar(){},panel(){},sparkle(){},burst(){},pulse(){},
          snd:{play(){},silenceEffects(){}}
        });
        const frame=t=>{g.loop(t);cancelAnimationFrame(g.raf)};
        return {g,el,view,players,frame,digs};
      }
      // The clock can refresh before a reward, after it, or while edits are pending.
      const countdown=['awardFirst','clockFirst','pending'].map(order=>{
        const {g,el,view,players}=setup(front+1);
        let left=30001;
        g.ctx.serverNow=()=>view.endsAt-left;
        g.hintT=null;
        g.hint('',0);
        const clock=()=>{
          g.ui();
          return el.tm.classList.contains('ba-last30');
        };
        const before=clock();
        left=30000;
        if(order==='clockFirst')clock();
        players[0].s=29; // Previous diamond plus 12 for the second and 5 for the chest.
        Object.assign(view,{tool:2,tnt:4,got:[2,0,0,0,0,1],
          ev:[[1,'o',0,8,front],[2,'t',0,2],[3,'o',0,14,front+1,2]]});
        g.onEvents(view,g.ctx.serverNow(),order==='pending');
        const warning=clock();
        if(order==='pending')g.showFinds();
        const timer=g.hintT;
        g.onEvents(view);
        clock();
        const hint=el.hint.textContent,score=el.posB.textContent;
        left=26001;
        const still=clock();
        left=26000;
        const after=clock();
        clearTimeout(g.hintT);
        return {order,hint,score,unchanged:timer===g.hintT,states:[before,warning,still,after]};
      });
      // Five distant edits precede removal of the diamond under the reticle.
      // Check actual WebGL geometry on the first frame, even with no next hit.
      const redraw=live.X && [7,0].map(next=>{
        const gem=front-128,behind=gem+64;
        const {g,frame}=setup(behind);
        Object.assign(g,{X:live.X,chunks:[],dirty:new Set([0]),parts:[],evFirstEdits:false,
          sites:new Set(next?[gem,behind]:[gem]),digging:false,digI:-1,digT:0});
        delete g.flushMesh;
        delete g.burst;
        g.cam.ez=g.me.z=2.5;
        g.wb[gem]=8;g.wb[behind]=next;
        const far=[3,4,5,6,7].map(k=>18*4096+4*64+8*k+4);
        for(const i of far)g.wb[i]=3;
        frame(1016);
        const before=[g.hit?.b,g.signalTarget?.type,g.chunks[0].op.n];
        try{
          Object.defineProperty(document,'hidden',{configurable:true,value:true});
          g.applyEdits({e0:0,en:6,es:[...far,gem].flatMap(i=>[i,0])});
        }finally{delete document.hidden}
        frame(1032);
        const after=[g.hit?.b||0,g.signalTarget?.type||0,g.chunks[0].op?.n||0];
        const pending=[...g.dirty];
        g.remeshAll();
        return {before,after,pending,particles:g.parts.length};
      });
      // Water can enter a predicted opening and then drain on server confirmation.
      const hole=front-8*4096,gem=hole+64;
      const wet=setup(gem);
      wet.g.me.y=9;wet.g.cam.ey=10.5;
      wet.g.wb[hole]=3;wet.g.wb[hole+1]=10;wet.g.wb[gem]=8;
      wet.g.digI=hole;
      wet.frame(1050);
      const flooded=[wet.g.wb[hole],wet.g.hit?.throughWater,wet.g.hit?.through?.[0]===hole,
        wet.g.hit?.b,wet.g.signalTarget?.i===gem,wet.el.tgt.textContent,wet.g.digT];
      wet.g.applyEdits({e0:0,en:1,es:[hole,0]});
      wet.frame(1100);
      const drained=[wet.g.hit?.throughWater,wet.g.hit?.b,wet.g.digT>0,wet.digs.length];
      // A wall behind the swimmer disappears while the dig button is held.
      // The camera can pull back, but the stone beside the diamond must not
      // receive the strike. Cover both orientations and a mid-dig rotation.
      const shoulder=[844,390,0].map(width=>{
        const diamond=hole+64,wall=diamond-5*64;
        const {g,el,digs}=setup(diamond);
        delete g.stepCam;
        Object.assign(g,{eyeY:null,landK:0,digI:-1,digT:0,me:{x:5.5,y:8.9,z:4.5,water:true},
          cam:{fp:false,dist:5.2,yaw:0,pitch:0}});
        for(let z=0;z<8;z++)for(let x=4;x<=5;x++)g.wb[10*4096+z*64+x]=10;
        g.wb[diamond]=8;g.wb[diamond-1]=3;g.wb[wall]=3;
        let stable=true,near,far;
        for(let n=0;n<90;n++){
          g.vw=width || (n<45?390:844);g.vh=1234-g.vw;
          if(n===9)g.setLocal(wall,10);
          g.lastT+=1000/60;
          g.stepCam(1/60);
          if(!n)near=g.cam.cur;
          far=g.cam.cur;
          g.stepCompass(1/60);
          g.stepTarget(1/60);
          if(n<89 && (g.signalTarget?.i!==diamond || g.digI!==diamond ||
              el.tgt.textContent!=='Elmas  +12 puan' || digs.length))stable=false;
        }
        return [near<1,far>5,stable,digs.length,digs[0]?.i===diamond];
      });
      // Rotate beside a wall while digging straight through the floor.
      // Losing the ore for even one frame restarts the 1.5 s diamond dig.
      const vertical=[30,60,120].map(hz=>{
        const diamond=9*4096+5*64+5;
        const {g,digs}=setup(diamond);
        delete g.stepCam;
        Object.assign(g,{eyeY:null,landK:0,digI:-1,digT:0,me:{x:5.5,y:10,z:5.5,ground:true,ph:0},
          cam:{fp:false,dist:5.2,pitch:-1.3,yaw:0}});
        g.wb.fill(3,9*4096,10*4096);
        g.wb[diamond]=8;
        for(let y=10;y<19;y++)for(let z=3;z<=7;z++)g.wb[y*4096+z*64+4]=3;
        for(let n=1;n<=1.5*hz;n++){
          g.cam.yaw=3*Math.PI/4-1.5*n/hz;
          g.lastT+=1000/hz;
          g.stepCam(1/hz);
          g.stepTarget(1/hz);
          if(digs.length)return [n/hz,digs[0].i===diamond,g.cam.fp];
        }
        return null;
      });
      // The score can arrive behind settings, while hidden, or before
      // the lost edit or the last page of a reconnect has reached the client.
      const deferredRewards=['hidden','settings','gap','pages'].map(mode=>{
        const {g,el,view,players,frame}=setup(front+3),effects=[];
        Object.assign(g,{digging:false,digI:-1,digT:0,flash:0,rewardSnapshot:null,
          offline:mode==='gap'||mode==='pages',onBlur(){},ambientAt:Infinity,
          pulse:p=>effects.push(p),sparkle:()=>effects.push('spark')});
        g.snd.play=t=>{if(t==='gem')effects.push(t)};
        g.wb[front]=8;
        const packet={...view,e0:0,en:2,es:[front+3,0,front,0],ev:[[1,'o',0,8,front]],
          players:[{...players[0],s:12},players[1]],got:[1,0,0,0,0,0]};
        const send=(v=packet)=>g.update(null,{...g.ctx,view:v});
        const pop=()=>el.wrap.querySelector('.ba-pop');
        if(mode==='hidden'){
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          try {send();send()} finally {delete document.hidden}
        }else if(mode==='settings'){
          g.page='settings';
          send();send();frame(1150);
        }else{
          const incomplete=mode==='gap'?{...packet,e0:2,es:[]}:{...packet,es:[front+3,0]};
          send(incomplete);send(incomplete);frame(1150);
        }
        const waiting=[g.wb[front],g.syncing(),!!pop(),effects.length,g.flash];
        if(mode==='settings'){
          waiting.push(el.posB.textContent);
          g.page='';
        }
        if(mode==='gap')send();
        if(mode==='pages')send({...packet,e0:1,es:[front,0]});
        frame(1200);
        const first=[g.playing(),g.wb[front],el.posB.textContent,pop()?.textContent];
        pop()?.remove();
        send();frame(1216);
        return {mode,waiting,first,replay:!!pop(),effects};
      });
      const races=[0,1].map(winner=>{
        const diamond=front,iron=front+3;
        const {g,el,view,players,frame}=setup(iron);
        g.wb[diamond]=8;g.wb[iron]=18;
        g.ui();g.stepCompass(0);
        const before=g.signalTarget.i;
        frame(1050);
        const switched=before===diamond && g.signalTarget?.i===iron && el.ore.textContent==='Demir +2';
        const pending=!el.wrap.querySelector('.ba-pop') && el.posB.textContent==='0';
        g.digging=false;
        frame(1100);frame(1150);
        const packet={...view,e0:0,en:1,es:[diamond,0],ev:[[1,'o',winner,8,diamond]],
          players:players.map((p,j)=>({...p,s:j===winner?12:0})),got:[winner?0:1,0,0,0,0,0]};
        g.update(null,{...g.ctx,view:packet});
        frame(1200);
        const pop=el.wrap.querySelector('.ba-pop');
        const paid=el.posB.textContent==='12' && el.got.textContent.includes('💎1') && pop?.textContent.startsWith('+12 ');
        const rival=el.posB.textContent==='0' && !pop && el.feed.textContent.includes('+12') && el.lb.textContent.includes('Fark · 12');
        return {switched,pending,score:!!(winner?rival:paid),confirmed:g.signalTarget?.i===iron && !g.pend.size};
      });
      // Drop the first dig while the socket stays up. The last strike on
      // the gold behind the iron coincides with the prediction timeout.
      const back=front+64;
      const {g,el,frame,digs}=setup(back);
      g.wb[front]=18;g.wb[back]=7;
      const t=performance.now();
      g.lastT=t-150;
      g.ui();g.stepCompass(0);
      frame(t-100);
      const exposed=g.hit?.b===7 && g.signalTarget?.i===back && el.tgt.textContent.startsWith('Altın ') &&
        g.digT===0 && digs.length===1;
      frame(t-50);
      g.digT=.999;
      g.pend.get(front).t=performance.now()-3501;
      frame(t);
      const restored=g.wb[front]===18 && g.hit?.b===18 && g.signalTarget?.i===front &&
        el.tgt.textContent.startsWith('Demir ') && el.ore.textContent==='Demir +2';
      const clean=g.wb[back]===7 && !g.pend.size && g.digI===front && g.digT===0 &&
        digs.length===1 && digs[0].i===front && el.posB.textContent==='0';
      // Finish both ores before the first timeout. A pending dig to the
      // side must neither join the line of sight nor get rolled back with it.
      const chains=[false,true].map(replaced=>{
        const chain=setup(back),c=chain.g,side=front+1;
        c.wb[front]=18;c.wb[back]=7;c.wb[side]=3;
        c.predictBlock(side,0);
        c.ui();c.stepCompass(0);
        chain.frame(1050);chain.frame(1100);
        c.digT=.999;
        chain.frame(1150);
        const [first,second]=chain.digs;
        const path=first.i===front && !first.through && second.i===back &&
          second.through?.length===1 && second.through[0]===front && !c.wb[back];
        if(replaced){
          const packet={...chain.view,e0:0,en:2,es:[front,0,front,21],ev:[[1,'o',1,18,front]],
            players:chain.players.map((p,j)=>({...p,s:j*2}))};
          c.update(null,{...c.ctx,view:packet});
        }else c.pend.get(front).t=performance.now()-3501;
        chain.frame(1200);
        const recovered=c.wb[front]===(replaced?21:18) && c.wb[back]===7 &&
          c.pend.size===1 && c.pend.has(side) && !c.wb[side];
        const hud=c.signalTarget?.i===(replaced?back:front) && c.hit?.b===c.wb[front] &&
          chain.el.ore.textContent===(replaced?'Altın +4':'Demir +2') && chain.el.posB.textContent==='0';
        return {path,recovered,hud};
      });
      // The last strike was queued before the rival closed and reopened
      // the passage. Both updates arrive before that frame is drawn.
      const gap=setup(back),miner=gap.g;
      miner.wb[back]=8;
      miner.sites.delete(front);
      const queued=performance.now()-1;
      miner.lastT=queued-100;
      gap.frame(queued-50);
      miner.digT=.99;
      miner.applyEdits({e0:0,es:[front,21]});
      miner.applyEdits({e0:1,es:[front,0]});
      gap.frame(queued);
      const interrupted=miner.digI===back && miner.digT===0 && miner.wb[back]===8 && !gap.digs.length;
      const reopened=miner.digStart;
      gap.frame(reopened+1);
      const resumed=Math.abs(miner.digT-1/1500)<1e-9 && miner.hit?.b===8 && !gap.digs.length;
      // A finger released before the obstruction. The next press was queued
      // before the server update, even if its handler runs afterwards.
      const paused=[];
      for(const replace of [false,true]){
        const {g,frame,digs}=setup(back);
        g.wb[back]=8;
        g.sites.delete(front);
        const start=performance.now()-50;
        g.lastT=start-50;
        frame(start);
        g.digT=.8;
        g.endDig({timeStamp:start});
        g.applyEdits({e0:0,es:replace?[back,0,back,21]:[front,21,front,0]});
        g.beginDig({timeStamp:start+10});
        frame(start+45);
        paused.push([g.hit?.b,g.digT,digs.length]);
      }
      // A zero-point dig can break a tie without a new ore event.
      const tied=setup(front);
      tied.g.digging=false;
      const draw={...tied.view,players:tied.players.map(p=>({...p,s:5})),leaders:[0,1]};
      tied.g.view=draw;
      tied.g.ui();
      const order=()=>[...tied.el.lb.querySelectorAll('span')].map(e=>e.textContent);
      const before=order();
      tied.g.scoreDirty=false;
      tied.g.update(null,{...tied.g.ctx,view:{...draw,leaders:[1,0]}});
      tied.frame(1016);
      const board=[before,order(),tied.el.lb.querySelector('.me span').textContent];
      // After reconnect the previous leader may no longer be in the top four.
      const returning=setup(front);
      const {g:rejoined,el:panel}=returning;
      const players=[4,0,0,0,0,0].map((s,i)=>({id:'p'+i,n:'P'+i,c:i,s}));
      rejoined.digging=false;
      rejoined.view={...returning.view,players,leaders:[0,1,2,3]};
      rejoined.ui();
      const standing=[panel.lb.querySelector('.me span').textContent];
      const backInPlay={...rejoined.view,leaders:[5,4,3,2],
        players:players.map((p,i)=>i ? {...p,s:i*12} : p)};
      rejoined.scoreDirty=false;
      rejoined.update(null,{...rejoined.ctx,view:backInPlay});
      returning.frame(1016);
      standing.push(panel.posB.textContent,panel.lb.querySelector('.gap')?.textContent,
        [...panel.lb.querySelectorAll('span')].map(e=>e.textContent));
      return {redraw,flooded,drained,shoulder,vertical,countdown,deferredRewards,races,board,standing,rollback:{exposed,restored,clean},chains,interrupted,resumed,paused};
    });
    if(renderer){
      for(const [i,r] of feedback.redraw.entries()){
        assert.deepEqual(r.before,i?[8,8,36]:[8,8,60]);
        assert.deepEqual(r.after,i?[0,0,0]:[7,7,36]);
        assert(r.pending.length>=3 && r.pending.length<=5);
        assert.deepEqual(r.pending,[3,4,5,6,7].slice(-r.pending.length));
        assert.equal(r.particles,0);
      }
      console.log('PASS first visible frame matches the rival edit and preserves the mesh budget');
    }
    for(const r of feedback.countdown){
      assert.match(r.hint,r.order==='pending'?/Elmas kazma.*4 dinamitin var/:/Elmas kazma.*2 dinamit eklendi/);
      assert.equal(r.score,'29');
      assert(r.unchanged);
      assert.deepEqual(r.states,[false,true,true,false],r.order);
    }
    console.log('PASS countdown preserves active and deferred mining rewards');
    for(const r of feedback.deferredRewards){
      const syncing=r.mode==='gap'||r.mode==='pages';
      const expected=[syncing?8:0,syncing,false,0,0];
      if(r.mode==='settings')expected.push('12');
      assert.deepEqual(r.waiting,expected,r.mode);
      assert.deepEqual(r.first,[true,0,'12','+12 💎 Elmas!'],r.mode);
      assert.deepEqual(r.effects,[[20,40,30],'gem'],r.mode);
      assert(!r.replay,r.mode);
    }
    assert.deepEqual(feedback.flooded,[10,true,true,8,true,'Elmas  +12 puan',0]);
    assert.deepEqual(feedback.drained,[false,8,true,1]);
    for(const aim of feedback.shoulder)assert.deepEqual(aim,[true,true,true,1,true]);
    for(const dig of feedback.vertical)assert.deepEqual(dig,[1.5,true,false]);
    assert.deepEqual(feedback.board,[['A','B'],['B','A'],'A']);
    assert.deepEqual(feedback.standing,['P0','4','Fark · 56',['P5','P4','P3','P2']]);
    assert.deepEqual(feedback.rollback,{exposed:true,restored:true,clean:true});
    for(const chain of feedback.chains)assert.deepEqual(chain,{path:true,recovered:true,hud:true});
    assert(feedback.interrupted && feedback.resumed,'reopening between frames restarts the diamond strike');
    assert.deepEqual(feedback.paused,[[8,0,0],[21,0,0]],'queued press cannot predate an edit during a pause');
    console.log('PASS consecutive digs, timeout, rival replacement and compass');
    console.log('PASS unconfirmed dig restored before the next strike, label and compass');
    for(const result of feedback.races)assert.deepEqual(result,{switched:true,pending:true,score:true,confirmed:true});
    console.log('PASS contested diamond, immediate compass and confirmed score on the same frame as the notice');
    // Rejoin directly into play without receiving the final or ready screens.
    // Use the real incoming world, but keep the old HUD and clock off the live page.
    const rejoin=await page.evaluate(()=>{
      const live=window.__BA._dbg().G;
      const el=Object.fromEntries(Object.entries(live.el).map(([k,n])=>[k,n.cloneNode(true)]));
      let now=live.view.startAt,ticks=0;
      const g=Object.assign(Object.create(live),{
        el,net:live.net.cloneNode(),cam:{...live.cam},R:[],pend:new Map(),X:null,emo:null,
        onBlur(){},renderBar(){},snd:{play(t){if(t==='tick')ticks++}},
        page:'settings',offline:true,warned:true,lastS:10,hintT:null,flash:.25
      });
      const receive=()=>g.update(null,{...live.ctx,view:{...live.view},serverNow:()=>now});
      g.hint('Önceki tur',0);
      g.feed('Eski buluntu');
      g.pop('+12 Elmas');
      el.flashEl.style.opacity='.25';
      el.posB.textContent='12';
      receive();
      const same=g.page==='settings' && g.warned;
      g.offline=true;
      g.seed=live.seed+1;
      g.view={...live.view,seed:g.seed};
      receive();
      g.prepared=true;
      g.panel();
      const clean=!el.hint.textContent && !el.feed.childElementCount && !el.wrap.querySelector('.ba-pop') &&
        !g.flash && !Number(el.flashEl.style.opacity) && el.posB.textContent==='0';
      now=g.view.endsAt-29900;
      g.ui();
      const warned=el.hint.textContent.startsWith('Son 30');
      clearTimeout(g.hintT);
      now=g.view.endsAt-9990;
      g.ui();g.ui();
      const playing=g.playing(),requests=[];
      g.ctx.sendQuiet=(action,p)=>requests.push([action,p.seed===g.seed,now-g.view.endsAt]);
      // The final view and the first reply both go missing. No polling after the retry.
      for(const ms of [0,1499,1500,2999,3000,6000,12000]){
        now=g.view.endsAt+ms;
        g.ui();
      }
      // A reconnect sends immediately. The game still awaits its first fresh packet.
      g.offline=true;
      g.syncOnReturn();
      for(const ms of [12001,13499,13500,16000,30000]){
        now=g.view.endsAt+ms;
        g.ui();
      }
      const waiting=g.offline && !g.playing();
      g.update(null,{...g.ctx,view:{phase:'final',results:[]}});
      return {same,clean,playing,warned,ticks,requests,waiting,finalStatus:g.net.textContent};
    });
    assert.deepEqual(rejoin,{same:true,clean:true,playing:true,warned:true,ticks:1,waiting:true,finalStatus:'',
      requests:[['sync',true,1500],['sync',true,3000],['sync',true,12000],['sync',true,13500]]});
    console.log('PASS bounded result retries at the deadline and on reconnect');
    console.log('PASS same-round settings and clean direct rejoin across rounds');
    // The timer reaches zero while the final packet is missing and three fingers are down.
    const deadline=await page.evaluate(()=>{
      const g=window.__BA._dbg().G,ctx=g.ctx,cv=g.el.cv,dig=g.el.btns.querySelector('[data-b="dig"]');
      const send=(type,pointerId,clientX,clientY,target=cv)=>target.dispatchEvent(
        new PointerEvent(type,{pointerType:'touch',pointerId,clientX,clientY}));
      const yaw=g.cam.yaw,score=g.el.posB.textContent,{lastS,resultSync}=g;
      let now=g.view.endsAt-1;
      g.ctx={...ctx,serverNow:()=>now,sendQuiet(){}};
      try {
        send('pointerdown',71,570,185);
        send('pointerdown',72,95,281);
        send('pointerdown',73,0,0,dig);
        g.ui();
        const held=!!(g.look && g.joy && g.digging);
        now++;
        g.ui();
        g.stepCompass(0);
        const atZero=[g.el.tm.textContent,g.net.textContent,g.el.det.hidden];
        send('pointermove',71,690,185);
        now+=800;
        g.ui();
        const released=!g.look && !g.joy && !g.digging && !g.el.btns.querySelector('[data-pointer]') &&
          g.el.joy.style.display==='none' && g.cam.yaw===yaw && g.el.posB.textContent===score;
        return {held,atZero,released,status:g.net.textContent};
      } finally {
        g.cam.yaw=yaw;
        g.onBlur();
        g.lastS=lastS;
        g.resultSync=resultSync;
        g.ctx=ctx;
        g.ui();
        g.stepCompass(0);
      }
    });
    assert.deepEqual(deadline,{held:true,atZero:['⏱ 0:00','',true],released:true,status:'Sonuçlar bekleniyor…'});
    console.log('PASS held controls stop at zero while waiting for results');
    // The world can already be prepared when play starts, before the next HUD refresh.
    const startHud=await page.evaluate(()=>{
      const live=window.__BA._dbg().G;
      const {startAt}=live.view;
      return [3,5,8].flatMap(dur=>[-24,0,3100].map(offset=>{
        const el=Object.fromEntries(Object.entries(live.el).map(([k,n])=>[k,n.cloneNode(true)]));
        const view={...live.view,dur,endsAt:startAt+dur*60000};
        let now=startAt+offset;
        const g=Object.assign(Object.create(live),{
          el,net:live.net.cloneNode(),cam:{...live.cam},R:[],pend:new Map(),X:null,emo:null,
          view:{...view,phase:'ready'},hintT:null,lbKey:null,
          onBlur(){},renderBar(){},snd:{play(){},music(){}}
        });
        el.tm.textContent='⏱ 0:00';
        el.tm.classList.add('warn');
        el.posB.textContent='12';
        el.got.textContent='💎1';
        g.update(null,{...live.ctx,view,serverNow:()=>now});
        const first=[el.tm.textContent,el.tm.classList.contains('warn'),el.posB.textContent,
          el.got.textContent,el.lb.querySelector('.me b')?.textContent];
        g.ui();
        const refresh=el.tm.textContent;
        now=startAt+4100;
        g.ui();
        clearTimeout(g.hintT);
        return {dur,offset,first,refresh,later:el.tm.textContent};
      }));
    });
    for(const r of startHud){
      const label='⏱ '+(r.offset>0?(r.dur-1)+':57':r.dur+':00');
      assert.deepEqual(r.first,[label,false,'0','','0']);
      assert.equal(r.refresh,label);
      assert.equal(r.later,'⏱ '+(r.dur-1)+':56');
    }
    console.log('PASS first play packet refreshes the prepared HUD with bounded remaining time');
    // Press 1 ms before the next 50 ms frame. Replay on a copy so no real dig is sent.
    const held=await page.evaluate(()=>{
      const live=window.__BA._dbg().G,el=document.createElement('div');
      return ['touch','mouse'].map(pointerType=>{
        const target=pointerType==='touch'?live.el.btns.querySelector('[data-b="dig"]'):live.el.cv;
        const event=type=>new PointerEvent(type,{pointerType,pointerId:81,button:0,bubbles:true,cancelable:true});
        const press=event('pointerdown'),sent=[];
        target.dispatchEvent(press);
        try {
          const copy=Object.assign(Object.create(live),{
            el:{x:el,tgt:el},view:{tool:0},playing:()=>true,ctx:{send:a=>sent.push(a)},
            ray:()=>({x:5,y:18,z:7,b:8,n:[1,0,0]}),reachOk:()=>true,blk:()=>0,
            digT:0,digI:-1,dugOnce:true,predictBlock(){},pulse(){},burst(){},snd:{play(){}}
          });
          for(let n=0;n<30;n++){
            copy.lastT=press.timeStamp+1+n*50;
            copy.stepTarget(.05);
          }
          const early=sent.length;
          copy.lastT=press.timeStamp+1500;
          copy.stepTarget(.049);
          return [early,sent];
        } finally {target.dispatchEvent(event('pointercancel'));}
      });
    });
    assert.deepEqual(held,[[0,['dig']],[0,['dig']]],'diamond needs 1500 ms after pointerdown');
    // Drag out and press again during a single 50 ms frame. The later up
    // belongs to the cancelled finger and must not end the new press.
    // Keep the entire simulated 700 ms timeline inside the active round.
    await page.waitForFunction(()=>performance.now()-window.__BA._dbg().G.resumedAt>=700);
    const resumedDig=await page.evaluate(()=>{
      const g=window.__BA._dbg().G,btn=g.el.btns.querySelector('[data-b="dig"]');
      const r=btn.getBoundingClientRect(),base=performance.now()-700;
      const saved={lastT:g.lastT,hit:g.hit,digI:g.digI,digT:g.digT,
        digStart:g.digStart,digPausedAt:g.digPausedAt,digTurn:g.digTurn,cam:g.cam,wb:g.wb,me:g.me,view:g.view};
      const send=(type,pointerId,ms,dx=0)=>{
        const e=new PointerEvent(type,{pointerType:'touch',pointerId,
          clientX:r.left+r.width/2+dx,clientY:r.top+r.height/2});
        Object.defineProperty(e,'timeStamp',{value:base+ms});
        btn.dispatchEvent(e);
      };
      try {
        send('pointerdown',81,0);
        Object.assign(g,{lastT:base+500,hit:{x:5,y:18,z:7,b:8},digI:(18*64+7)*64+5,digT:1/3,
          digStart:null,digTurn:null});
        send('pointermove',81,500,-170);
        const stopped=!g.digging;
        // Turn from diamond to coal during the pause. The final move back
        // arrives only on pointerup, before the next animation frame.
        g.cam={ex:5.5,ey:18.5,ez:4.5,fp:true,yaw:0,pitch:0};
        g.wb=new Uint8Array(g.wb.length);
        g.wb[g.digI]=8;
        g.wb[g.digI+1]=17;
        const look=(type,x,ms)=>{
          const e=new PointerEvent(type,{pointerType:'touch',pointerId:83,clientX:x,clientY:80});
          Object.defineProperty(e,'timeStamp',{value:base+ms});
          g.el.cv.dispatchEvent(e);
        };
        look('pointerdown',240,505);
        look('pointermove',190,510);
        const other=g.ray()?.b;
        look('pointerup',240,530);
        send('pointerdown',82,534);
        send('pointerup',81,540);
        const el=document.createElement('div');
        const sample=ms=>{
          const copy=Object.assign(Object.create(g),{lastT:base+ms,view:{tool:0},digTurn:{...g.digTurn},
            el:{x:el,tgt:el},playing:()=>true,reachOk:()=>true,ctx:{send(){}}});
          copy.stepTarget(.05);
          return [copy.hit?.b,Math.round(copy.digT*15000)/10];
        };
        const paused=[stopped,g.digging,Math.round((1/3-g.digT)*1000),other,...sample(550)];
        // This time release 30 ms after returning, with no frame in between.
        Object.assign(g,{lastT:base+550,digT:.6,digStart:null,digTurn:null,
          me:{x:5.5,y:17,z:4.5},view:{...g.view,tool:0}});
        look('pointerdown',240,552);
        look('pointermove',190,555);
        look('pointerup',240,560);
        send('pointerup',82,590);
        const held=Math.round(g.digT*1500);
        send('pointerdown',84,595);
        const released=[held,...sample(600)];
        send('pointerup',84,600);
        // First contact on a fresh target starts and ends between frames.
        Object.assign(g,{lastT:base+600,digI:-1,digT:0,digStart:null,digPausedAt:null});
        send('pointerdown',85,605);
        send('pointerup',85,640);
        const first=Math.round(g.digT*1500);
        send('pointerdown',86,645);
        return {paused,released,tap:[first,...sample(650)]};
      } finally {
        send('pointercancel',86,651);
        send('pointercancel',85,641);
        send('pointercancel',84,601);
        send('pointercancel',82,541);
        send('pointercancel',81,541);
        Object.assign(g,saved);
      }
    });
    assert.deepEqual(resumedDig.paused,[true,true,102,17,8,16],'34 ms pause and 16 ms back on diamond');
    assert.deepEqual(resumedDig.released,[30,8,12.5],'30 ms on diamond, 5 ms idle, 5 ms held again');
    assert.deepEqual(resumedDig.tap,[35,8,17.5],'first 35 ms tap counts without an intermediate frame');
    // A final release can fall between two position updates. The observer
    // must see one stop even when the local action flag has already cleared.
    const pause=await page.evaluate(()=>{
      const g=window.__BA._dbg().G,button=g.el.btns.querySelector('[data-b="dig"]');
      const saved={me:g.me,ctx:g.ctx,lastPos:g.lastPos,posAt:g.posAt};
      const press=(type,id)=>button.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:id}));
      const flags=[];
      try {
        g.ctx={...g.ctx,sendQuiet(action,p){if(action==='pos')flags.push(p.f)}};
        g.lastPos=null;
        g.me={...g.me,f:10}; // underwater, digging
        press('pointerdown',87);
        g.digT=.95;
        g.sendPosition();
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        g.visibility();
        g.onBlur();
        const stopped=!g.digging && !g.digT && g.me.f===8 && !button.dataset.pointer;
        delete document.hidden;
        g.visibility();
        press('pointerup',87);
        const idle=!g.digging && !g.digT;
        press('pointerdown',88);
        const fresh=g.digging;
        g.me.f=10;
        g.sendPosition();
        press('pointerup',88);
        g.me.f=8;
        g.el.wrap.querySelector('.ba-gear').click();
        g.el.panel.querySelector('[aria-label="Kapat"]').click();
        return {flags,stopped,idle,fresh};
      } finally {
        delete document.hidden;
        Object.assign(g,saved);
      }
    });
    assert.deepEqual(pause,{flags:[10,8,10,8],stopped:true,idle:true,fresh:true});
    console.log('PASS hidden tab and settings stop remote mining, fresh press after resume');
    // A queued release can share its pointer ID with a new contact after resume.
    const resumedControls=await page.evaluate(async()=>{
      const g=window.__BA._dbg().G,{view,btns,cv,bar}=g.el;
      const dig=btns.querySelector('[data-b="dig"]'),fp=g.cam.fp,slot=g.sel,yaw=g.cam.yaw;
      const pointer=(type,id,target,dx=0)=>{
        const r=target.getBoundingClientRect();
        return new PointerEvent(type,{pointerType:'touch',pointerId:id,bubbles:true,
          clientX:r.left+r.width*.7+dx,clientY:r.top+r.height/2});
      };
      const contacts=[[dig,81],[view,82],[cv,83]];
      const press=()=>contacts.forEach(([el,id])=>el.dispatchEvent(pointer('pointerdown',id,el)));
      const otherSlot=()=>bar.querySelector('[data-k="'+((slot+1)%6)+'"]');
      press();
      const queued=contacts.flatMap(([el,id])=>[
        [el,pointer('pointermove',id,el,150)],
        [el,pointer('pointerup',id,el,el===cv?60:0)],
        [el,pointer('lostpointercapture',id,el)]
      ]);
      const oldSlot=pointer('pointerdown',84,otherSlot());
      const key=new KeyboardEvent('keydown',{key:'v'});
      const click=new MouseEvent('click',{detail:0});
      const wheel=new WheelEvent('wheel',{deltaY:12});
      let hidden;
      try {
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        g.visibility();
        otherSlot().dispatchEvent(pointer('pointerdown',84,otherSlot()));
        hidden=!g.digging && !view.dataset.pointer && !g.look && g.sel===slot;
        await new Promise(resolve=>setTimeout(resolve,20));
      } finally {
        delete document.hidden;
        g.visibility();
      }
      press();
      for(const [el,e] of queued)el.dispatchEvent(e);
      view.dispatchEvent(click);
      const held=g.digging && view.dataset.pointer==='82' && g.look?.id===83 &&
        g.cam.fp===fp && g.cam.yaw===yaw;
      otherSlot().dispatchEvent(oldSlot);
      const sameSlot=g.sel===slot;
      cv.dispatchEvent(wheel);
      window.dispatchEvent(key);
      window.dispatchEvent(new KeyboardEvent('keydown',{key:'w',repeat:true}));
      const idle=g.cam.fp===fp && !g.keys.has('w') && g.sel===slot;
      for(const [el,id] of contacts)el.dispatchEvent(pointer('pointercancel',id,el));
      const released=!g.digging && !view.dataset.pointer && !g.look && g.cam.fp===fp;
      g.onBlur();
      return {hidden,held,sameSlot,idle,released};
    });
    assert.deepEqual(resumedControls,{hidden:true,held:true,sameSlot:true,idle:true,released:true});
    console.log('PASS delayed controls cannot interrupt a new dig or change view after resume');
    await tap('.ba-gear');
    await page.locator('.sheet').waitFor();
    assert.equal(await page.inputValue('[data-opt="sense"]'),'104');
    assert(await page.locator('[data-opt="size"]').evaluate(el=>el.offsetHeight>=40));
    await page.locator('[data-opt="size"]').fill('120');
    await snap('settings');
    if (!safari) {
      const cdp=await page.context().newCDPSession(page);
      const drag=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      await drag('touchStart',[{x:215,y:310}]);
      for(let y=290;y>=116;y-=28) await drag('touchMove',[{x:215,y}]);
      await drag('touchEnd',[]);
      await page.waitForFunction(()=>document.querySelector('.ba-scroll').scrollTop>5);
      assert.equal(await page.evaluate(()=>scrollY),0);
    }
    // A late result must not cover a slider or leave "Tur devam ediyor" in the sheet.
    for(const [width,height] of [[320,480],[480,270],[844,390]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>document.querySelector('#ky').clientWidth===w,width);
      const state=await page.evaluate(()=>{
        const g=window.__BA._dbg().G,{ctx,resultSync,offline}=g;
        const panel=g.el.panel,scroll=panel.querySelector('.ba-scroll'),input=scroll.querySelector('input');
        scroll.scrollTop=scroll.scrollHeight;
        const top=scroll.scrollTop;
        let now=g.view.endsAt;
        g.ctx={...ctx,serverNow:()=>now,sendQuiet(){}};
        try {
          g.ui();
          const stale=panel.textContent.includes('Tur devam ediyor.');
          now+=800;
          g.ui();
          const label=panel.querySelector('.sheet-head [role="status"]');
          const box=label?.getBoundingClientRect(),close=panel.querySelector('[aria-label="Kapat"]').getBoundingClientRect();
          const fits=!!box && box.width>0 && box.top>=0 && box.right<=close.left &&
            box.bottom<=scroll.getBoundingClientRect().top && !g.net.offsetWidth;
          const waiting=label?.textContent;
          g.offline=true;
          g.ui();
          return {stale,fits,waiting,disconnected:label?.textContent,stable:input.isConnected && scroll.scrollTop===top};
        } finally {
          Object.assign(g,{ctx,resultSync,offline});
          g.ui();
        }
      });
      assert.deepEqual(state,{stale:false,fits:true,waiting:'Sonuçlar bekleniyor…',
        disconnected:'Bağlantı bekleniyor…',stable:true},'settings at '+width);
    }
    console.log('PASS delayed results and disconnect stay above the scrolled settings');
    await close();
    const safeArea=safari ? null : await page.context().newCDPSession(page);
    for(const [width,height,left=0,right=0,bottom=0] of [
      [320,480],[320,568],[375,667],[390,844],[440,785],[480,270],[480,320],[480,375],[568,320],[667,375],
      [320,568,0,0,34],[480,270,24,24,16],[480,320,44,44,21],[480,320,0,44,21],[568,320,44,0,21],
      [568,320,44,44,21],[667,375,44,44,21],[852,393,59,59,21],[844,390]
    ]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>document.querySelector('#ky').clientWidth===w,width);
      const insets={top:0,left,right,bottom};
      let override;
      if(bottom){
        // WebKit has no CDP inset override. Substitute only the game's environment values.
        if(safeArea)await safeArea.send('Emulation.setSafeAreaInsetsOverride',{insets});
        else{
          const css=await page.locator('#ba-style').textContent();
          override=await page.addStyleTag({content:css.replace(/env\(safe-area-inset-(\w+),0px\)/g,(_,k)=>insets[k]+'px')});
        }
      }
      if(width===320){
        for(const k of [5,0]){
          await tap('[data-k="'+k+'"]');
          assert.equal(await page.getAttribute('.ba-slot[aria-pressed="true"]','data-k'),String(k));
        }
      }
      // Dispatch synchronously so movement, cancellation and tiny drags can
      // also be checked on WebKit without relying on Chromium's touch driver.
      const gestures=await page.evaluate(()=>{
        const g=window.__BA._dbg().G, cv=g.el.cv;
        const send=(type,x,y,target=cv)=>target.dispatchEvent(new PointerEvent(type,{
          bubbles:true,cancelable:true,pointerType:'touch',pointerId:91,clientX:x,clientY:y
        }));
        const x=Math.round(innerWidth*.6),y=Math.round(innerHeight*.5);
        const yaw=g.cam.yaw, pitch=g.cam.pitch;
        send('pointerdown',x,y);
        send('pointermove',x+1,y+1);
        const stable=yaw===g.cam.yaw && pitch===g.cam.pitch;
        send('pointermove',x+40,y);
        const turn=yaw-g.cam.yaw;
        send('pointermove',x,y);
        send('pointerup',x,y);
        send('pointerdown',70,y);
        const states=[5,42,45,42,37].map(d=>{
          send('pointermove',70,y-d);
          return [g.joy.y, g.joy.run];
        });
        send('pointercancel',70,y-37);
        const jump=g.el.btns.querySelector('[data-b="jump"]');
        send('pointerdown',x,y,jump);
        const buffered=g.jumpBuffer>0;
        send('pointercancel',x,y,jump);
        return {stable,turn,states,buffered,clean:!g.jumpBuffer&&!g.jumpHeld&&!g.joy&&!g.look};
      });
      assert(gestures.stable && gestures.buffered && gestures.clean);
      assert(Math.abs(gestures.turn-40*.0062*1.04)<1e-6);
      assert(gestures.states[0][0]===0);
      assert.deepEqual(gestures.states.map(s=>s[1]),[false,false,true,true,false]);
      const collisions=await page.evaluate(({left,right,bottom})=>{
        // Stress the widest compass labels alongside another player's score.
        const det=document.querySelector('.ba-det'), lb=document.querySelector('.ba-lb');
        const saved=[...det.childNodes];
        const digits=document.querySelector('.hud .pos b'),score=digits.textContent;
        if(innerWidth<=500)digits.textContent='1234';
        const example=lb.firstElementChild.cloneNode(true);
        example.className='';
        example.querySelector('span').textContent='UzunOyuncuAdı';
        example.querySelector('b').textContent='123';
        const gap=document.createElement('div');
        gap.className='gap';
        gap.textContent='Fark · 119';
        lb.prepend(gap,example);
        det.innerHTML='<i>➤</i><b>Zümrüt +7</b><span>14 blok · Aynı seviye</span>';
        const rects=[...document.querySelectorAll('.ba-b,.ba-bar,.ba-view,.ba-gear,.ba-det,.hud .ib,.hud .tm,.hud .pos,.ba-lb div')].filter(e=>e.offsetWidth);
        const bad=[];
        const g=window.__BA._dbg().G;
        const labels=[g.el.got,g.el.tool,g.el.hint,g.el.tgt];
        const old=labels.map(el=>el.textContent);
        g.el.tgt.textContent='Zümrüt  +7 puan';
        const joyDisplay=g.el.joyhint.style.display;
        g.el.joyhint.style.display='';
        g.el.got.textContent='💎99  🟢87  🪙123  🟠90  ⚫234  🎁12';
        g.el.tool.textContent='💎 Elmas kazma · çok hızlı';
        g.el.hint.textContent='↑ ile yüksel. Dalmak için aşağı bakıp ilerle.';
        const event=document.createElement('div');
        event.style.animationDelay='-1s'; // Measure after the entry slide, while visible.
        event.innerHTML='<b>UzunOyuncuAdı</b> 💎 elmas buldu (+12)';
        g.el.feed.append(event);
        if(event.scrollWidth>event.clientWidth+1 || event.offsetWidth>g.el.feed.clientWidth+1)
          bad.push('rival score overflow');
        rects.push(g.el.x,g.el.joyhint,event,...labels.filter(e=>e.offsetWidth));
        if(gap.scrollWidth>gap.clientWidth+1 || example.scrollWidth>example.clientWidth+1)
          bad.push('leader score clipped');
        for(const el of document.querySelectorAll('.ba-slot,.ba-b')){
          const r=el.getBoundingClientRect();
          if(r.left<left-1 || r.right>innerWidth-right+1 || r.bottom>innerHeight-bottom+1 ||
            !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
            bad.push('blocked control '+(el.dataset.b || el.dataset.k));
        }
        const minSlot=innerWidth<430 ? 44 : innerWidth-left-right<550 ? 34 : 40;
        if([...document.querySelectorAll('.ba-slot')].some(b=>Math.min(b.offsetWidth,b.offsetHeight)<minSlot))
          bad.push('small inventory button');
        const box=digits.parentNode.getBoundingClientRect(),value=digits.getBoundingClientRect();
        if(value.left<box.left || value.right>box.right)bad.push('score overflow');
        const aim=document.querySelector('.ba-x').getBoundingClientRect();
        if(Math.abs(aim.x+aim.width/2-innerWidth/2)>1 || Math.abs(aim.y+aim.height/2-innerHeight/2)>1)
          bad.push('aim off center');
        rects.forEach((el,i)=>{
          const r=el.getBoundingClientRect();
          if(r.left<0||r.top<0||r.bottom>innerHeight+1||r.right>innerWidth+1)bad.push(el.className);
          for(const prev of rects.slice(0,i)){
            const s=prev.getBoundingClientRect();
            if(s.left<r.right-1&&s.right>r.left+1&&s.top<r.bottom-1&&s.bottom>r.top+1)bad.push([el.className,prev.className]);
          }
        });
        // Replay a real six-ore blast and the tool upgrade it earned. Keep the
        // live game and its hint timer untouched while measuring its HUD.
        const copy=Object.assign(Object.create(g),{
          finds:null,evSeen:0,evFirst:false,snd:{play(){}},pulse(){},sparkle(){},
          hint(text){g.el.hint.textContent=text}
        });
        const packet={me:0,players:[{}],ev:[
          [1,'o',0,8,4239],[2,'o',0,8,4303],[3,'t',0,2],[4,'o',0,18,8272],
          [5,'o',0,18,8335],[6,'o',0,18,8336],[7,'o',0,18,12431]
        ]};
        copy.onEvents(packet);
        copy.onEvents(packet);
        const pops=g.el.wrap.querySelectorAll('.ba-pop');
        if(pops.length!==1 || pops[0].textContent!=='+32  💎×2 🟠×4' || !g.el.hint.textContent.includes('Elmas kazma'))
          bad.push('blast total or tool upgrade');
        for(const pop of pops){
          pop.style.animation='none';
          const r=pop.getBoundingClientRect();
          if(r.left<0 || r.right>innerWidth)bad.push('blast overflow');
          for(const other of rects){
            const s=other.getBoundingClientRect();
            if(s.left<r.right && s.right>r.left && s.top<r.bottom && s.bottom>r.top)
              bad.push(['blast',other.className||other.parentElement.className]);
          }
          pop.remove();
        }
        event.remove();
        g.el.joyhint.style.display=joyDisplay;
        labels.forEach((el,i)=>el.textContent=old[i]);
        gap.remove();
        example.remove();
        digits.textContent=score;
        det.replaceChildren(...saved);
        return bad;
      },insets);
      if(bottom){
        if(safeArea)await safeArea.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
        else await override.evaluate(el=>el.remove());
      }else if(width===320 || width===568 || width===844) await snap('game'+width);
      assert.deepEqual(collisions,[],[width,height,left,right,bottom].join(' ')+' '+JSON.stringify(collisions));
    }
    await safeArea?.detach();
    // Replay pointer packets, including an up event with no matching last move.
    const input=await page.evaluate(async()=>{
      const g=window.__BA._dbg().G, cv=g.el.cv, c=g.cam;
      const send=(type,pointerId,clientX,clientY=180,target=cv)=>target.dispatchEvent(new PointerEvent(type,{
        pointerType:'touch',pointerId,clientX,clientY,bubbles:true,cancelable:true
      }));
      const yaw=c.yaw, pitch=c.pitch, k=.0062*g.opts.sense/100;
      send('pointerdown',71,500);
      send('pointermove',71,505);
      send('pointerup',71,545,170);
      const dx=(yaw-c.yaw)/k, dy=(pitch-c.pitch)/(.85*k);
      await new Promise(requestAnimationFrame);
      const bearing=Math.atan2(c.tx-c.ex,c.tz-c.ez);
      const firstFrame=Math.atan2(Math.sin(yaw-bearing),Math.cos(yaw-bearing))/k;
      const fixed=[c.yaw,c.pitch];
      // A pinch and normal release must neither rotate nor transfer control.
      for(const ownerFirst of [true,false]){
        send('pointerdown',71,500);
        send('pointerdown',72,600);
        send('pointermove',71,455,156);
        send('pointermove',72,660,210);
        send('pointerup',ownerFirst?71:72,655);
        if(ownerFirst)send('pointermove',72,645,210);
        send('pointerup',ownerFirst?72:71,450);
      }
      for(const cancel of ['pointercancel','lostpointercapture']){
        send('pointerdown',71,500);
        send(cancel,71,630);
      }
      send('pointerdown',71,500);
      send('pointerup',71,501,181);
      const stable=c.yaw===fixed[0] && c.pitch===fixed[1] && !g.look;
      send('pointerdown',71,500);
      send('pointerdown',72,600);
      send('pointermove',71,455);
      send('pointercancel',72,600);
      send('pointermove',71,465);
      send('pointerup',71,465);
      const resumed=(fixed[0]-c.yaw)/k;
      // If the system cancels the original look contact, only a new swipe
      // from the surviving finger's last position should move the camera.
      const dig=g.el.btns.querySelector('[data-b="dig"]'), interruptions=[];
      for(const cancel of ['pointercancel','lostpointercapture']){
        const start=c.yaw;
        send('pointerdown',73,75,280);
        send('pointermove',73,75,222);
        send('pointerdown',74,750,300,dig);
        send('pointerdown',71,480);
        send('pointerdown',72,600);
        send('pointermove',71,440);
        send('pointermove',72,640,160);
        send(cancel,71,0,0);
        if(cancel==='pointercancel')send('lostpointercapture',71,0,0);
        const still=c.yaw===start && c.pitch===fixed[1];
        send('pointermove',72,675,160);
        send('pointerup',72,675,160);
        interruptions.push([still,Math.round((start-c.yaw)/k),c.pitch===fixed[1],
          !!g.joy?.run,g.digging,!g.look]);
        send('pointercancel',73,0,0);
        send('pointercancel',74,0,0,dig);
      }
      const wheel=(deltaY,ctrlKey=false)=>{
        const e=new WheelEvent('wheel',{ctrlKey,deltaY,deltaX:10,bubbles:true,cancelable:true});
        cv.dispatchEvent(e);
        return [e.defaultPrevented,g.sel];
      };
      const slots=[wheel(14,true),wheel(0),wheel(14),wheel(-14)];
      c.yaw=yaw; c.pitch=pitch;
      return {dx,dy,firstFrame,stable,resumed,interruptions,slots};
    });
    assert(Math.abs(input.dx-45)<1e-6 && Math.abs(input.dy+10)<1e-6);
    assert(Math.abs(input.firstFrame-45)<1e-6,'camera did not apply the full swipe on the next frame');
    assert(input.stable && Math.abs(input.resumed-10)<1e-6);
    for(const state of input.interruptions)assert.deepEqual(state,[true,35,true,true,true,true]);
    assert.deepEqual(input.slots,[[true,0],[true,0],[true,1],[true,0]]);
    console.log('touch release, competing fingers, cancellation and wheel',input.dx,input.dy);

    const firstPerson=()=>page.evaluate(()=>window.__BA._dbg().G.cam.fp);
    if(renderer){
      const start=await firstPerson();
      await tap('.ba-view');
      assert.equal(await firstPerson(),!start,'one tap must switch the view exactly once');
      await page.keyboard.press('v');
      assert.equal(await firstPerson(),start,'keyboard view shortcut');
    }
    // Device-like multi-touch through Chromium's test driver.
    if(!safari){
      const cdp=await page.context().newCDPSession(page);
      const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      const center=async selector=>{
        const b=await page.locator(selector).boundingBox();
        return {id:3,x:b.x+b.width/2,y:b.y+b.height/2};
      };
      const a={x:95,y:281,id:1}, b={x:570,y:185,id:2}, dig=await center('[data-b="dig"]');
      if(renderer){
        // Chromium omits click when a second finger joins before release.
        const view={...await center('.ba-view'),id:1};
        const start=await firstPerson();
        for(const [first,second,expected] of [[dig,view,!start],[view,dig,start]]){
          await touch('touchStart',[first]);
          await touch('touchStart',[first,second]);
          await touch('touchEnd',[]);
          assert.equal(await firstPerson(),expected,'view and dig together');
          assert(!await page.evaluate(()=>window.__BA._dbg().G.digging));
        }
        await touch('touchStart',[view]);
        await touch('touchMove',[{...view,x:view.x-110}]);
        await touch('touchEnd',[]);
        assert.equal(await firstPerson(),start,'dragging off cancels the view change');
      }
      // A second contact in the walking zone must not steal the camera.
      const extra={x:140,y:270,id:4};
      const yaw=()=>page.evaluate(()=>window.__BA._dbg().G.cam.yaw);
      await touch('touchStart',[a]);
      const initial=await yaw();
      await touch('touchStart',[a,extra]);
      extra.x+=80;
      await touch('touchMove',[a,extra]);
      assert.equal(await yaw(),initial);
      await touch('touchStart',[a,extra,b]);
      b.x+=80;
      await touch('touchMove',[a,extra,b]);
      // Chromium can coalesce pointermove until the next frame. Check the
      // angle only after the right-hand contact reaches its final coordinate.
      await page.waitForFunction(x=>window.__BA._dbg().G.look?.x===x,b.x,{timeout:2500});
      assert(Math.abs((await yaw())-initial+80*.0062*1.04)<1e-5);
      await touch('touchCancel',[]);
      b.x-=80;
      await touch('touchStart',[a]);
      await touch('touchStart',[a,b]);
      a.y-=53; b.x-=65;
      await touch('touchMove',[a,b]);
      await touch('touchStart',[a,b,dig]);
      await page.waitForFunction(()=>{const g=window.__BA._dbg().G;return g.joy?.y<-.8 && g.look && g.digging;});
      // Browser chrome can change the height mid-drag without rotating the phone.
      await page.setViewportSize({width:844,height:352});
      await page.waitForFunction(()=>window.__BA._dbg().G.vh===352);
      assert(await page.evaluate(()=>{
        const g=window.__BA._dbg().G;
        return g.joy?.run && !!g.look && g.digging;
      }),'height change dropped an active finger');
      const afterResize=await yaw();
      b.x+=25;
      await touch('touchMove',[a,b,dig]);
      await page.waitForFunction(x=>window.__BA._dbg().G.look?.x===x,b.x,{timeout:2500});
      assert(Math.abs((await yaw())-afterResize+25*.0062*1.04)<1e-5);
      await touch('touchCancel',[]);
      await page.setViewportSize({width:844,height:390});
      await page.waitForFunction(()=>window.__BA._dbg().G.vh===390);
      await page.waitForFunction(()=>{const g=window.__BA._dbg().G;return !g.joy && !g.look && !g.digging;});
      assert.deepEqual(await page.evaluate(()=>[scrollY,scrollX,visualViewport.scale]),[0,0,1]);
      const beforePinch=await yaw();
      await touch('touchStart',[{id:1,x:425,y:166},{id:2,x:500,y:155}]);
      await touch('touchMove',[{id:1,x:370,y:166},{id:2,x:720,y:155}]);
      await touch('touchEnd',[]);
      await page.touchscreen.tap(515,175);
      await page.touchscreen.tap(515,175);
      assert.equal(await yaw(),beforePinch,'pinch or double-tap rotated camera');
      assert.deepEqual(await page.evaluate(()=>[scrollY,scrollX,visualViewport.scale]),[0,0,1]);
      const put=await center('[data-b="put"]');
      await touch('touchStart',[put]);
      await page.waitForFunction(()=>window.__BA._dbg().G.placing);
      await touch('touchMove',[{...put,x:put.x-140}]);
      await touch('touchEnd',[]);
      assert.equal(await page.evaluate(()=>window.__BA._dbg().G.placing),false);
      // Unlike a toolbar resize, rotation changes the layout under every finger.
      await touch('touchStart',[a,b,dig]);
      await page.waitForFunction(()=>{const g=window.__BA._dbg().G;return g.joy && g.look && g.digging;});
      await page.setViewportSize({width:390,height:844});
      await page.waitForFunction(()=>window.__BA._dbg().G.vw===390);
      assert(await page.evaluate(()=>{
        const g=window.__BA._dbg().G;
        return !g.joy && !g.look && !g.digging && !g.el.btns.querySelector('[data-pointer]');
      }),'stale controls after rotation');
      await touch('touchCancel',[]);
      await page.setViewportSize({width:844,height:390});
      await page.waitForFunction(()=>window.__BA._dbg().G.vw===844);
      // A half-turn changes the screen angle without changing the viewport.
      const rotate=angle=>cdp.send('Emulation.setDeviceMetricsOverride',{
        width:844,height:390,deviceScaleFactor:1,mobile:true,
        screenOrientation:{angle,type:angle===90?'landscapePrimary':'landscapeSecondary'}
      });
      await rotate(90);
      await touch('touchStart',[a,b,dig]);
      a.y-=55;
      await touch('touchMove',[a,b,dig]);
      await page.waitForFunction(()=>{
        const g=window.__BA._dbg().G;
        return g.joy?.run && g.look && g.digging && (g.lastPos?.f&2);
      });
      await rotate(270);
      await page.waitForFunction(()=>{
        const g=window.__BA._dbg().G;
        return screen.orientation.angle===270 && !g.joy && !g.look && !g.digging &&
          !g.digT && !(g.lastPos.f&3) && !g.el.btns.querySelector('[data-pointer]');
      },null,{timeout:2500});
      await touch('touchCancel',[]);
      await rotate(90);
      console.log('touch, resize, rotation, scroll and zoom ok');
    }
    // Drop one update on this local client. The next heartbeat exposes the gap.
    const recovered=await page.evaluate(async()=>{
      const g=window.__BA._dbg().G;
      const ore=t=>[...g.sites].find(i=>g.wb[i]===t && g.wb[i+4096]===3 &&
        [1,-1,64,-64,4096,-4096].every(d=>g.wb[i+d]!==10));
      const coal=ore(17),diamond=ore(8),seed=g.seed;
      const start=g.applied,points=g.view.players[g.view.me].s;
      const mine=i=>{
        const x=i%64+.5,y=Math.floor(i/4096)+1,z=Math.floor(i/64)%64+.5;
        g.ctx.sendQuiet('pos',{seed,x,y,z});
        g.ctx.sendQuiet('dig',{seed,i,expected:g.wb[i]});
      };
      const update=g.update;
      let stage=0,gap,queuedMouse;
      try {
        return await new Promise((resolve,reject)=>{
          const timeout=setTimeout(()=>reject(Error('sync timeout at stage '+stage)),8000);
          g.update=function(root,ctx){
            const v=ctx.view;
            if(stage===1 && v.es?.[0]===diamond){
              queuedMouse=new PointerEvent('pointerdown',{pointerId:1,pointerType:'mouse',button:0});
              stage=2;
              return;
            }
            if(stage===2 && v.e0>this.applied)this.digging=true; // held at the gap
            update.call(this,root,ctx);
            if(stage===0 && this.wb[coal]===0){
              stage=1;
              mine(diamond);
            }else if(stage===2 && this.syncing()){
              this.stepCompass(0);
              gap=[this.playing(),this.wb[diamond],this.digging,getComputedStyle(this.el.det).display];
              stage=3;
            }else if(stage===3 && !this.syncing()){
              clearTimeout(timeout);
              this.stepCompass(0);
              // A press targeting the old world arrives after the missing edit.
              this.el.cv.dispatchEvent(queuedMouse);
              const staleDig=this.mouseDig || !!this.look;
              this.el.cv.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1,pointerType:'mouse'}));
              resolve({gap,staleDig,offset:v.e0-start,count:v.es.length/2,block:this.wb[diamond],
                playing:this.playing(),points:v.players[v.me].s-points,
                compass:getComputedStyle(this.el.det).display!=='none' && this.signalTarget?.i!==diamond});
            }
          };
          mine(coal);
        });
      } finally {g.update=update}
    });
    assert.deepEqual(recovered,{gap:[false,8,false,'none'],staleDig:false,offset:1,count:1,block:0,playing:true,points:13,compass:true});
    console.log('PASS missing diamond delta, sync and resumed play');
    // Lose only the game connection. The browser stays online and the finger stays down.
    const before=await page.evaluate(()=>{
      const g=window.__BA._dbg().G;
      g.cam.pitch=-1.56;
      const button=g.el.btns.querySelector('[data-b="dig"]');
      button.dispatchEvent(new PointerEvent('pointerdown',{pointerId:92,pointerType:'touch'}));
      return [g.seed,g.view.endsAt,g.view.players[g.view.me].s];
    });
    await page.waitForFunction(()=>window.__BA._dbg().G.digT>0);
    const {socket,peer}=transport;
    await socket.close({code:1001});
    await peer.close();
    await page.waitForFunction(()=>window.__BA._dbg().G.offline,null,{timeout:4000});
    assert.deepEqual(await page.evaluate(()=>{
      const g=window.__BA._dbg().G;
      g.update(null,g.ctx); // Repainting the cached view is not a new packet.
      return [navigator.onLine,g.playing(),g.digging,g.digT,!!g.el.btns.querySelector('[data-pointer]')];
    }),[true,false,false,0,false]);
    const delayedPress=await page.evaluateHandle(()=>new PointerEvent('pointerdown',{pointerId:94,pointerType:'touch'}));
    await page.waitForFunction(()=>window.__BA._dbg().G?.playing());
    assert.notEqual(transport.socket,socket);
    const resumed=await page.evaluate(delayed=>{
      const g=window.__BA._dbg().G,button=g.el.btns.querySelector('[data-b="dig"]');
      const press=(type,id)=>button.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch'}));
      const state=[g.seed,g.view.endsAt,g.view.players[g.view.me].s,g.digging,g.digT];
      press('pointerup',92);
      button.dispatchEvent(delayed);
      const staleDig=g.digging || !!button.dataset.pointer;
      press('pointerup',94);
      const progress=g.digT;
      press('pointerdown',93);
      const freshDig=g.digging;
      press('pointercancel',93);
      return {state,staleDig,progress,freshDig};
    },delayedPress);
    await delayedPress.dispose();
    assert.deepEqual(resumed,{state:[...before,false,0],staleDig:false,progress:0,freshDig:true});
    console.log('PASS socket loss cancels mining until a fresh press');
    if(renderer && !safari){
      await page.evaluate(()=>window.__BA._dbg().G.X.gl.getExtension('WEBGL_lose_context').loseContext());
      await page.waitForFunction(()=>!!window.__BA._dbg().G.cpu && window.__BA._dbg().G.playing());
      await snap('lost');
    }
    // Drop the first final view without disconnecting or triggering room:resume.
    const finalScore=await page.evaluate(async()=>{
      const g=window.__BA._dbg().G,update=g.update;
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      g.visibility();
      try {
        return await new Promise((resolve,reject)=>{
          const timeout=setTimeout(()=>reject(Error('missing final view')),5000);
          g.update=function(root,ctx){
            if(ctx.view?.phase!=='final')return update.call(this,root,ctx);
            clearTimeout(timeout);
            resolve(ctx.view.results.find(r=>r.id===ctx.me).total);
          };
          g.ctx.send('end',{});
        });
      } finally {
        g.update=update;
        delete document.hidden;
        g.visibility();
      }
    });
    await page.waitForFunction(()=>window.__BA._dbg().G.view.phase==='final');
    await page.locator('.mine-score').waitFor();
    assert(finalScore>=13);
    assert.equal(await page.locator('.ba-summary b').innerText(),finalScore+' puan');
    assert.equal(await page.locator('.ba-res tr.me .t').innerText(),String(finalScore));
    console.log('PASS missed final while hidden, restored score on return');
    assert.doesNotMatch(await page.locator('.card .tt').innerText(),/kazandı/);
    // A guest on the results screen may have missed the host's restart.
    const resumeRequests=await page.evaluate(()=>{
      const g=window.__BA._dbg().G,ctx=g.ctx,requests=[];
      try {
        g.ctx={...ctx,sendQuiet(action,p){requests.push([action,p.seed===g.seed])}};
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        g.visibility();
        delete document.hidden;
        g.visibility();
        g.onOnline();
        return requests;
      } finally {delete document.hidden;g.ctx=ctx}
    });
    assert.deepEqual(resumeRequests,[['sync',true],['sync',true]]);
    // Render a populated twelve-player result using only local fixture data.
    await page.evaluate(()=>{
      const g=window.__BA._dbg().G, mine=g.view.results.find(r=>r.id===g.ctx.me);
      g.view.results=Array.from({length:12},(_,i)=>({
        ...mine,id:i===5?mine.id:'test-'+i,nickname:i===5?'Kaya':'UzunOyuncuAdı'+i,
        place:i+1,c:i,total:1320-i,dia:98,emer:8,gold:10,iron:8,coal:12-i,chest:4
      }));
      g.panel();
    });
    for(const [width,height] of [[480,270],[568,320],[844,390],[390,844],[320,568]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>document.querySelector('#ky').clientWidth===w,width);
      const result=await page.evaluate(()=>{
        const sheet=document.querySelector('.ba-results'),list=sheet.querySelector('.ba-scroll');
        const inView=el=>{
          const b=el.getBoundingClientRect();
          return b.left>=0 && b.right<=innerWidth+1 && b.top>=0 && b.bottom<=innerHeight+1 &&
            el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
        };
        const buttons=[...sheet.querySelectorAll('footer button')];
        const ready=buttons.length===2 && buttons.every(b=>inView(b) && b.offsetHeight>=44);
        const names=sheet.querySelectorAll('tbody .n');
        const summary=sheet.querySelector('.ba-summary');
        list.scrollTop=list.scrollHeight;
        const last=inView(sheet.querySelector('tbody tr:last-child .t'));
        list.scrollTop=0;
        return [ready,last,names.length,inView(summary),summary.querySelector('b').textContent,
          sheet.querySelector('.me .t').textContent,list.scrollWidth-list.clientWidth];
      });
      assert.deepEqual(result,[true,true,12,true,'1315 puan','1315',0],'scoreboard '+width);
    }
    if(!safari){
      const cdp=await page.context().newCDPSession(page);
      const drag=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      await drag('touchStart',[{x:160,y:410}]);
      for(let y=380;y>=160;y-=25)await drag('touchMove',[{x:160,y}]);
      await drag('touchEnd',[]);
      const list=page.locator('.ba-results .ba-scroll');
      await page.waitForFunction(()=>document.querySelector('.ba-results .ba-scroll').scrollTop>40);
      // A tap during a native fling only stops the fling in Chromium.
      await list.evaluate(async el=>{
        let y=el.scrollTop, still=0;
        for(let i=0;i<150 && still<4;i++){
          await new Promise(requestAnimationFrame);
          still=y===el.scrollTop ? still+1 : 0;
          y=el.scrollTop;
        }
      });
      assert.deepEqual(await page.evaluate(()=>[scrollY,scrollX,visualViewport.scale]),[0,0,1]);
    }
    console.log('12-player standings, fixed actions and personal score');
    // Lose both the first island and the first confirmation of its load.
    const {socket:active,peer:server}=transport;
    let lostIsland=false,lostAck=false;
    server.onMessage(data=>{
      if(typeof data==='string' && data.includes('game:state') && data.includes('"phase":"ready"')){
        if(!lostIsland){lostIsland=true;return}
        if(!lostAck && data.includes('"loaded":true')){lostAck=true;return}
      }
      active.send(data);
    });
    await tap('[data-game-action="restart"]');
    await waitLoaded();
    assert(lostIsland && lostAck);
    await page.locator('[data-ba="go"]').waitFor();
    assert(await page.evaluate(()=>{
      const g=window.__BA._dbg().G;
      return g.view.players[g.view.me].s===0 && g.resultSync==null && !document.querySelector('.ba-results');
    }));
    console.log('PASS restart despite missing ready and load confirmation');
    await tap('[aria-label="Lobiye dön"]');
    await page.waitForFunction(()=>!document.querySelector('#ky')&&!document.documentElement.classList.contains('ba-active'));
    assert.deepEqual(errors,[]);
    console.log(prefix,'PASS');
  } catch(e){
    console.log(errors,await page.evaluate(()=>document.querySelector('#ky')?.innerText.slice(-220)));
    await snap('error');
    throw e;
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
