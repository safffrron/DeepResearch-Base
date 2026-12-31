// node tools/depth/chapter46.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {worlds}=await load('receipts'),{block}=await load('hatblocks');
for(const mode of ['public','sure']){
 assert.equal(worlds(mode,0).possible.length,2);
 assert.deepEqual(worlds(mode,1).possible,[{c:3,r:3}]);
 assert.equal(worlds(mode,2).possible.length,0);
}
const one=worlds('loss',1);
assert.equal(one.live.length,9);assert.equal(one.possible.length,3);
assert.deepEqual(one,worlds('loss',2));
for(let i=0;i<12;i++){
 for(let rule of ['next','parity','branch']){
   const [g,x,y,z]=block(rule,i);
   assert.equal(g,rule==='next'?x:rule==='parity'?(x+y+z)%2:x?y:z);
 }
}
console.log('All receipt worlds, simultaneous updates, fixed point and three query rules verified.');
