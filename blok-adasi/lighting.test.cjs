// Compare actual rendered pixels on identical faces, without changing the server's world.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const cpu=!!process.env.CPU;
async function run(){
  const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:cpu?['--disable-webgl']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try {
    const page=await browser.newPage({viewport:{width:640,height:360},isMobile:true,hasTouch:true});
    await page.goto('http://localhost:'+(Number(process.env.PORT)||3000)+'/oyun/',{waitUntil:'domcontentloaded'});
    await page.fill('#nick','Kaya');
    await page.locator('[data-act="create"]').click({force:true});
    await page.getByRole('button',{name:/Blok Adası/}).click();
    await page.waitForFunction(()=>window.__BA._dbg().G?.view?.loaded);
    const result=await page.evaluate(level=>{
      const base=window.__BA._dbg().G, g=Object.create(base);
      Object.assign(g,{view:{...base.view,phase:'play'},wb:new Uint8Array(base.wb.length),
        me:{x:4.5,y:17,z:2.5,f:0},cam:{ex:4.5,ey:18.5,ez:2.5,tx:4.5,ty:18.5,tz:7,fp:true},
        hgt:new Uint8Array(4096),level,cpuPixels:34000,dirty:new Set(),chunks:[],R:[],inv:{},
        visible:[],hit:null,fov:1,time:0,shake:0});
      const gl=g.X?.gl;
      const index=(y,z)=>(y*64+z)*64+4;
      // Only one chunk fits in a slow frame. Removing or replacing the
      // block at z=7 must not show sky through the gold at z=8.
      const boundary=[],flooded=[],waterline=[],occlusion=[];
      {
        const s=Object.assign(Object.create(g),{prepared:true,level:1,map:0,dark:.6,
          wb:g.wb.slice(),dirty:new Set(),chunks:[],cam:{...g.cam,yaw:0,pitch:0}});
        const center=()=>{
          if(!gl){
            s.drawCPU();
            const {width,height}=s.image;
            return s.cpu.getImageData((width>>1)-8,(height>>1)-8,16,16).data;
          }
          s.draw();
          const pixels=new Uint8Array(16*16*4);
          gl.readPixels((gl.drawingBufferWidth>>1)-8,(gl.drawingBufferHeight>>1)-8,16,16,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return pixels;
        };
        if(gl){
          const front=index(18,7);
          s.wb[front]=8;s.wb[front+64]=7;
          s.markDirty(front);
          while(s.dirty.size)s.flushMesh();
          s.hit=s.ray();
          const sample=()=>{
            const pixels=center();
            return [0,1,2].map(c=>Math.round(pixels.reduce((sum,v,i)=>sum+(i%4===c?v:0),0)/256));
          };
          for(const t of [0,21,0]){
            const prior=s.hit;
            s.wb[front]=t;s.markDirty(front);
            s.hit=s.ray();
            s.flushMesh(1,prior);
            const first=sample(),pending=s.dirty.size;
            s.flushMesh(1);
            boundary.push({first,pending,settled:sample()});
          }
          s.remeshAll();
        }
        // A single water cell next to stone can generate fully opaque foam.
        // Compare the same pixels with stone, a diamond and a cracked diamond.
        s.dirty.clear();s.wb.fill(0);
        s.me={x:4.5,y:9,z:3.5};
        Object.assign(s.cam,{ey:10.5,ty:10.5,ez:3.5,tz:7.5});
        const hole=index(10,6),ore=hole+64;
        for(let z=1;z<=7;z++)for(const d of [1,-1,4096,-4096])s.wb[index(10,z)+d]=3;
        s.wb[hole+1]=10;
        const distance=(a,b)=>Math.sqrt(a.reduce((sum,v,i)=>sum+(v-b[i])**2,0)/(a.length*.75));
        const contrast=water=>{
          s.wb[hole]=water;s.wb[ore]=3;s.digT=0;
          s.dirty.add(0);s.flushMesh();s.hit=s.ray();
          const stone=center();
          s.wb[ore]=8;s.dirty.add(0);s.flushMesh();s.hit=s.ray();
          const diamond=center();
          s.digI=ore;s.digT=.95;
          return [distance(stone,diamond),distance(diamond,center())];
        };
        for(s.time of [0,3,4,8])flooded.push({dry:contrast(0),wet:contrast(10)});
        // Look across separated water columns, starting in air and then underwater.
        s.me.z=s.cam.ez=1.5;
        const dry=contrast(0);
        for(const columns of [[2],[2,4,6],[1,3,5],[1,2,3,4,5,6]]){
          for(let z=1;z<6;z++)s.wb[index(10,z)]=columns.includes(z)?10:0;
          const wet=contrast(columns.includes(6)?10:0);
          flooded.push({dry,wet,columns,faces:s.hit.waterFaces});
        }
        if(gl){
          // Keep aiming down at the same cracked diamond as the eye rises.
          // Both sides of y=13 are above the highest wave in the cell below.
          s.wb.fill(0);
          s.dark=0;
          s.digI=hole;s.digT=.95;
          const at=ey=>{
            s.me.y=ey-1.5;
            Object.assign(s.cam,{ey,tz:6.5,pitch:Math.atan2(10.5-ey,5)});
            s.hit=s.ray();
            if(s.hit?.b!==8)throw Error('lost submerged diamond');
            return center();
          };
          for(const gap of [false,true]){
            for(let y=10;y<=12;y++)for(let z=0;z<7;z++)for(let x=0;x<8;x++)
              s.wb[index(y,z)+x-4]=gap && z===3 ? 0 : 10;
            s.wb[hole]=8;
            s.dirty.add(0);s.flushMesh();
            for(s.time of [0,3,6]){
              const above=distance(at(12.9999),at(13.0001));
              // A moving crack can cross a pixel edge. Track the patch's
              // mean RGB to isolate abrupt changes in the water layer.
              const color=ey=>{
                const pixels=at(ey);
                return [0,1,2].map(c=>pixels.reduce((sum,v,i)=>sum+(i%4===c?v:0),0)/256);
              };
              let peak=0,prev=color(12.76);
              for(let n=1;n<=20;n++){
                const cur=color(12.76+n*.01);
                for(let k=0;k<3;k++)peak=Math.max(peak,Math.abs(prev[k]-cur[k]));
                prev=cur;
              }
              waterline.push({gap,above,peak});
            }
          }
          // Compare the center with and without the local swimmer as the
          // camera clears the wall and the third-person model reappears.
          s.wb.fill(0);
          for(let y=6;y<=12;y++)for(let z=0;z<=10;z++)for(let x=0;x<8;x++)
            s.wb[index(y,z)+x-4]=z===10?3:10;
          s.wb[index(10,10)]=8;
          s.markDirty(index(10,7));
          while(s.dirty.size)s.flushMesh();
          s.cam={fp:false,dist:5.2,yaw:0,pitch:0};
          s.me={x:4.5,y:8.9,z:6.5,f:8,water:true,ph:0,walk:false};
          s.view={...s.view,me:0};
          s.R=[{on:true,c:0}];s.time=0;s.eyeY=null;s.landK=0;s.digT=0;
          s.stepRemote(0);
          const checkCenter=()=>{
            s.stepCam(0);s.hit=s.ray();
            const flags=s.me.f;
            s.me.f=0;
            s.R[0].on=false;
            const clear=center();
            s.me.f=flags;
            s.R[0].on=true;
            const visible=center();
            let covered=0;
            for(let y=3;y<13;y++)for(let x=3;x<13;x++){
              const i=4*(y*16+x);
              if([0,1,2].some(k=>clear[i+k]!==visible[i+k]))covered++;
            }
            occlusion.push([s.hit?.b,covered]);
          };
          for(const distance of [1.8,2.5,4,5.2]){
            s.cam.cur=distance;
            checkCenter();
          }
          // A block directly below the miner or overhead must remain
          // visible even when the camera has room to pull back.
          s.wb.fill(0);
          s.me={x:4.5,y:9,z:6.5,f:2,ground:true,ph:0,walk:false};
          s.stepRemote(0);s.eyeY=null;
          for(const direction of [-1,1]){
            const gem=index(direction<0?8:12,6);
            s.wb[gem]=8;s.markDirty(gem);
            while(s.dirty.size)s.flushMesh();
            s.cam.pitch=direction*1.569;
            for(const yaw of [0,Math.PI/4]){
              s.cam.yaw=yaw;
              s.cam.cur=null;
              checkCenter();
            }
            s.wb[gem]=0;
          }
          s.remeshAll();
        }
      }
      const clips=[],tones=[],canopy=[];
      function render(type,covered,distance=4.5,side){
        g.me.z=g.cam.ez=7-distance;
        if(side==='x') Object.assign(g.cam,{ex:5+distance,ez:7.5,tz:7.5});
        if(side==='z') g.cam.ez=8+distance;
        g.wb[index(18,7)]=type;
        for(let y=20;y<=27;y++)for(let z=0;z<8;z++)g.wb[index(y,z)]=covered?3:0;
        g.hgt.fill(covered?27:17);
        g.dark=covered?0:1;
        for(let i=0;i<120;i++) g.stepLight(1/30);
        g.dirty.add(0);g.flushMesh();
        if(gl)g.draw();else g.drawCPU();
        const {width,height}=gl?g.el.cv:g.cpu.canvas;
        const pixels=gl?new Uint8Array(width*height*4):g.image.data;
        if(gl)gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        const values=[],sum=[0,0,0];
        const radius=Math.floor(height*.48/(2*Math.tan(.5)*distance));
        for(let y=-radius;y<radius;y++)for(let x=-radius;x<radius;x++){
          const i=((Math.floor(height/2)+y)*width+Math.floor(width/2)+x)*4;
          for(let c=0;c<3;c++)sum[c]+=pixels[i+c];
          values.push(Math.max(pixels[i],pixels[i+1],pixels[i+2]));
        }
        if(type===6)canopy.push(sum.map(v=>Math.round(v/values.length)));
        if(covered && distance===4.5 && type!==3){
          clips.push(+((values.filter(v=>v===255).length/values.length).toFixed(3)));
          tones.push(sum.map(v=>Math.round(v/values.length)));
        }
        values.sort((a,b)=>a-b);
        return [values[0],values[values.length>>1],values.at(-1)];
      }
      for(g.map=0;g.map<5;g.map++)render(6,false);
      g.map=0;
      const surface=render(3,false);
      // Same stone, same camera. A floor touches the bottom of the exposed face.
      g.wb[index(17,6)]=3;
      const contact=render(3,false);
      g.wb[index(17,6)]=0;
      const restored=render(3,false);
      const sunZ=render(3,false,4.5,'z');
      const sunX=render(3,false,4.5,'x');
      Object.assign(g.cam,{ex:4.5,tz:7});
      const cave=[3,17,18,7,19,8].map(t=>render(t,true));
      const near=render(3,true,2.5),far=render(3,true,6.5);
      const adaptation=[20,60,120].map(fps=>{
        g.dark=0;
        for(let i=0;i<fps;i++) g.stepLight(1/fps);
        return g.dark;
      });
      // Open the roof without touching the original height map.
      for(let y=20;y<=27;y++)g.wb[index(y,Math.floor(g.me.z))]=0;
      for(let i=0;i<60;i++)g.stepLight(1/60);
      const open=g.dark;
      // Same pool, camera and light for each biome. Sample the water above stone.
      g.wb.fill(0);
      g.hgt.fill(16);
      Object.assign(g.cam,{ey:21,ty:16,ez:4,tz:5,fp:false});
      for(let z=0;z<8;z++)for(let x=0;x<8;x++){
        g.wb[(16*64+z)*64+x]=3;
        g.wb[(17*64+z)*64+x]=10;
      }
      g.dirty.add(0);g.flushMesh();
      const pools=[];
      for(g.map=0;g.map<5;g.map++){
        if(gl)g.draw();else g.drawCPU();
        const {width,height}=gl?g.el.cv:g.cpu.canvas;
        const x=width>>1,y=height>>1,offset=(y*width+x)*4;
        const pixel=gl?new Uint8Array(4):g.image.data.subarray(offset,offset+4);
        if(gl)gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        pools.push(Array.from(pixel.slice(0,3)));
      }
      let reflection=0;
      if(gl){
        // At t=0 the cloud at (36,2) is above the pool after its -20 offset.
        for(let z=0;z<8;z++)for(let x=16;x<24;x++){
          g.wb[(16*64+z)*64+x]=3;
          g.wb[(17*64+z)*64+x]=10;
        }
        g.map=0;g.level=3;g.reduced=false;g.dirty.add(2);g.flushMesh();
        g.cam.ex=g.cam.tx=20;g.cam.tz=4.1;
        const sample=()=>{
          g.draw();
          const pixels=new Uint8Array(64*64*4);
          gl.readPixels((gl.drawingBufferWidth>>1)-32,(gl.drawingBufferHeight>>1)-32,64,64,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return pixels;
        };
        const withCloud=sample();
        const blank=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,blank);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
        g.cloudTex=blank;
        const clear=sample();
        for(let i=0;i<clear.length;i+=4)if(withCloud[i]>clear[i]+4)reflection++;
        gl.deleteTexture(blank);
        delete g.cloudTex;
        g.level=1;g.cam.ex=g.cam.tx=4.5;
      }
      g.wb.fill(0);
      g.map=2;g.amb=[];g.ambT=0;g.reduced=false;
      for(let i=0;i<60;i++)g.ambient(1/60);
      const snow=g.amb.length;
      g.reduced=true;g.ambient(1/20);
      const reduced=g.amb.length;
      g.reduced=false;g.dark=1;g.cam.ey=4;
      g.wb[index(15,4)]=3;
      for(let i=0;i<60;i++)g.ambient(1/60);
      const underground=g.amb.length;
      g.wb[index(15,4)]=0;
      g.ambient(.05);
      const reopened=g.amb.length;
      g.map=3;g.amb=[];g.ambT=0;
      g.magTop=[index(5,4)];g.wb[g.magTop[0]]=38;
      for(let i=0;i<30;i++)g.ambient(1/60);
      const sparks=g.amb.length;
      g.reduced=true;g.ambient(.05);
      return {boundary,flooded,waterline,occlusion,canopy,clips,tones,reflection,gl:!!gl,surface,contact,restored,sunX,sunZ,cave,near,far,adaptation,open,pools,snow,reduced,underground,
        reopened,sparks,reducedSparks:g.amb.length};
    },Number(process.env.LIGHT_LEVEL||1));
    console.log(JSON.stringify(result));
    assert.equal(result.gl,!cpu);
    if(!cpu){
      for(const {first,pending,settled} of result.boundary){
        assert.equal(pending,1,'second chunk stays within the normal queue');
        assert.deepEqual(first,settled,'target face visible before the adjacent chunk rebuild');
      }
      assert.notDeepEqual(result.boundary[0].first,result.boundary[1].first);
      for(const [target,covered] of result.occlusion){
        assert.equal(target,8);
        assert(covered<10,'local player obscures the reticle');
      }
      for(const {above,peak} of result.waterline){
        assert(above<3,'no underwater tint above the crest');
        assert(peak<12,'no abrupt change as the water crosses the near plane');
      }
    }
    assert.deepEqual(result.flooded.slice(-4).map(r=>r.faces),[2,5,5,0]);
    for(const {dry,wet,columns} of result.flooded){
      assert(dry.every(v=>v>0));
      // The underwater camera also applies fog and a blue tint in WebGL.
      const floor=!cpu && columns?.includes(1) ? .32 : .45;
      assert(wet.every((v,i)=>v>=dry[i]*floor && v<dry[i]*.8),
        'water preserves both ore and crack contrast at z='+(columns||6));
    }
    const [grove,palm,pine,ash,tropical]=result.canopy;
    assert(palm[0]>grove[0]+15 && pine[2]>grove[2]+15);
    assert(ash[0]>ash[1] && tropical[2]>grove[2]+10);
    assert(result.clips.every(r=>r<.01),'clipped ore highlights');
    const [coal,iron,gold,emerald,diamond]=result.tones;
    assert(coal[2]>coal[0] && iron[0]>iron[1] && gold[1]>iron[1]);
    assert(emerald[1]>emerald[2] && diamond[2]>diamond[1]);
    if(!cpu)assert(result.reflection>20,'cloud reflection visible on water');
    assert(result.contact[1]<result.surface[1]-2,'floor casts contact shade');
    assert.deepEqual(result.restored,result.surface,'mining clears contact shade');
    assert(result.sunX[1]>result.sunZ[1]+5,'stronger sunlight from positive X');
    assert.equal(new Set(result.pools.map(String)).size,5);
    assert(result.pools[2][2]>result.pools[2][1],'cold blue mountain water');
    assert(result.pools[4][1]>result.pools[3][1]+20,'brighter tropical shallows');
    if(!cpu)assert(result.snow>0 && result.reopened>0 && result.sparks>0);
    assert.equal(result.reducedSparks,0);
    assert.equal(result.reduced,0);
    assert.equal(result.underground,0);
    const {surface,cave,near,far,adaptation,open}=result;
    const [stone,...ores]=cave;
    assert(surface[1]>stone[1]+5,'roof reduces daylight');
    assert(near[1]>stone[1]+15 && stone[1]>far[1]+15,'lamp falls off with distance');
    for(const ore of ores){
      assert(ore[2]>stone[2]+30,'veins stand out');
      assert(Math.abs(ore[1]-stone[1])<15,'rock around veins stays dark');
    }
    for(const level of adaptation)assert(Math.abs(level-(1-Math.exp(-3)))<1e-6);
    assert(open<.05,'digging through the roof restores daylight');
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1});
