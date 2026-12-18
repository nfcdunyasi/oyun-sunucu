// Compare a distant face at each nearest-neighbour sampling offset and a 4x4 mip level.
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'client.js'),'utf8');
let pixels;
const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:img=>pixels=img.data};
const doc={createElement:()=>({getContext:()=>ctx})};
const atlas=src.slice(src.indexOf('const T = { grassTop'),src.indexOf('const UV ='));
const T=Function('document','clamp','TAU','hexRGB','pcol',atlas+';drawAtlas();return T')(
  doc,(x,a,b)=>Math.min(b,Math.max(a,x)),2*Math.PI,()=>[1,1,1],()=>0);
function face(name){
  const tile=T[name];
  return Array.from({length:256},(_,i)=>{
    const j=4*(tile%8*16+i%16+128*((tile>>3)*16+(i>>4)));
    assert.equal(pixels[j+3],255);
    return Array.from(pixels.slice(j,j+3));
  });
}
const names=['stone','dirt','grassTop','coal','iron','gold','emer','gem'];
const samples=names.map(name=>{
  const p=face(name);
  const phases=Array.from({length:16},(_,k)=>p.filter((_,i)=>i%4+4*((i>>4)%4)===k));
  const mip=phases[0].flatMap((_,i)=>[0,1,2].map(c=>phases.reduce((v,q)=>v+q[i][c],0)/16));
  const coverage=phases.map(q=>q.filter(rgb=>Math.max(...rgb)-Math.min(...rgb)>19).length);
  if(name==="stone")assert.equal(Math.max(...coverage),0);
  if(names.indexOf(name)>=3)assert(Math.min(...coverage)>=2,name+" disappears at distance");
  console.log(name,Math.min(...coverage),Math.max(...coverage));
  return mip;
});
let min=Infinity;
for(const [i,a] of samples.entries())for(const b of samples.slice(0,i)){
  min=Math.min(min,Math.hypot(...a.map((v,j)=>v-b[j]))/Math.sqrt(a.length));
}
console.log('minimum pairwise RMS',min);
assert(min>=20,'distant block faces are too similar');
