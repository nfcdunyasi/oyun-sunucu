// Compare a distant face at each nearest-neighbour sampling offset and a 4x4 mip level.
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'client.js'),'utf8');
let pixels;
const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:img=>pixels=img.data};
const doc={createElement:()=>({getContext:()=>ctx})};
const atlas=src.slice(src.indexOf('const T = { grassTop'),src.indexOf('const UV ='));
const {T,FACE_T}=Function('document','clamp','TAU','hexRGB','pcol',atlas+';drawAtlas();return {T,FACE_T}')(
  doc,(x,a,b)=>Math.min(b,Math.max(a,x)),2*Math.PI,()=>[1,1,1],()=>0);
function rgba(tile){
  return Array.from({length:256},(_,i)=>{
    const j=4*(tile%8*16+i%16+128*((tile>>3)*16+(i>>4)));
    return Array.from(pixels.slice(j,j+4));
  });
}
function face(name){
  return rgba(T[name]).map(([r,g,b,a])=>{
    assert.equal(a,255);
    return [r,g,b];
  });
}
const leaves=[0,1,2,3,4].map(m=>rgba(FACE_T(6,4,m)));
const mask=tile=>tile.map(px=>px[3]);
assert(mask(leaves[0]).includes(0));
for(const tile of leaves)assert.deepEqual(mask(tile),mask(leaves[0]));
const colors=leaves.map(tile=>{
  const p=tile.filter(px=>px[3]);
  return [0,1,2].map(i=>Math.round(p.reduce((sum,px)=>sum+px[i],0)/p.length));
});
console.log('canopy RGB',colors);
for(const [i,a] of colors.entries())for(const b of colors.slice(0,i))
  assert(Math.hypot(...a.map((v,j)=>v-b[j]))>35,'similar canopy colors');
const boards=face('planks');
for(const name of ['chestSide','chestFront','chestTop']){
  const pixels=face(name);
  assert(pixels.filter(([r,g],i)=>r>boards[i][0]+30 && g>boards[i][1]+30).length>=20,
    name+' lost its brass trim');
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
