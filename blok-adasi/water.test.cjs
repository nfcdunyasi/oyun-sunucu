// Shared corners must have the same depth even across an 8-block mesh boundary.
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'client.js'),'utf8');
const section=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const {meshChunk,I}=Function('norm3',
  section('// ==GEN==','/* ============================ stil')+
  section('const T = { grassTop','function drawAtlas')+
  section('const UV =','const VOX_V')+
  section('const SUN =','function cubeArr')+'return {meshChunk,I}')(
  v=>v.map(n=>n/Math.hypot(...v)));
const wb=new Uint8Array(64*64*40);
for(let z=6;z<10;z++)for(let x=6;x<10;x++){
  for(let d=0;d<(x<8?1:7);d++)wb[I(x,12-d,z)]=10;
}
function corner(){
  const values=[];
  for(let z=0;z<2;z++)for(let x=0;x<2;x++){
    const {wa}=meshChunk(wb,x,z);
    const found=[];
    for(let j=0;j<wa.length;j+=7){
      if(wa[j]===8 && wa[j+2]===8 && wa[j+1]===12.88 && wa[j+6]===1)found.push(wa[j+5]);
    }
    if(wb[I(7,12,7)]===10)assert(found.length);
    values.push(...new Set(found));
  }
  return values;
}
const edge=corner();
console.log('shared depth',edge);
assert.equal(edge.length,4);
assert(edge.every(v=>Math.abs(v-.64)<1e-6));
wb[I(7,12,7)]=3;
assert.deepEqual(corner(),[0,0,0]);
const drift=Function(section('function cloudOffset','function cloudMask')+';return cloudOffset')();
assert(Math.abs(drift(150,false)-drift(149.99,false))<.01);
assert.equal(drift(0,true),drift(150,true));
