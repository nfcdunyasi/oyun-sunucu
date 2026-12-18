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
    const result=await page.evaluate(()=>{
      const base=window.__BA._dbg().G, g=Object.create(base);
      Object.assign(g,{view:{...base.view,phase:'play'},wb:new Uint8Array(base.wb.length),
        me:{x:4.5,y:17,z:2.5,f:0},cam:{ex:4.5,ey:18.5,ez:2.5,tx:4.5,ty:18.5,tz:7,fp:true},
        hgt:new Uint8Array(4096),level:1,dirty:new Set(),chunks:[],R:[],inv:{},
        visible:[],hit:null,fov:1,time:0,shake:0});
      const gl=g.X?.gl;
      const index=(y,z)=>(y*64+z)*64+4;
      function render(type,covered,distance=4.5){
        g.me.z=g.cam.ez=7-distance;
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
        const values=[];
        const radius=Math.floor(height*.48/(2*Math.tan(.5)*distance));
        for(let y=-radius;y<radius;y++)for(let x=-radius;x<radius;x++){
          const i=((Math.floor(height/2)+y)*width+Math.floor(width/2)+x)*4;
          values.push(Math.max(pixels[i],pixels[i+1],pixels[i+2]));
        }
        values.sort((a,b)=>a-b);
        return [values[0],values[values.length>>1],values.at(-1)];
      }
      const surface=render(3,false);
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
      return {gl:!!gl,surface,cave,near,far,adaptation,open:g.dark};
    });
    console.log(JSON.stringify(result));
    assert.equal(result.gl,!cpu);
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
