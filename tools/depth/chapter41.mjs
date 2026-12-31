// node tools/depth/chapter41.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {trial,masses}=await load('orderedpairs');
for(let p=0;p<=10;p++)for(let q=0;q<=10;q++){
 const grid=Array.from({length:100},(_,i)=>trial(i%10,Math.floor(i/10),p,q));
 for(const r of [0,.5,1]){
   const {a,b,win}=masses(p/10,q/10,r);
   near(a,grid.filter(x=>x==='HT').length/100*(1-r));
   near(b,grid.filter(x=>x==='TH').length/100*(1-r));
   if(win!==null){near(win,a+(1-a-b)*win);if(p===q)near(win,.5)}
   else near(a+b,0);
 }
}
near(masses(.8,.2,0).win,16/17);
console.log('All 363 grid and copy settings agree with the restart law.');
