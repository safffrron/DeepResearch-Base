// node tools/depth/chapter50.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {required,simulate,pair}=await load('simdeal');
for(const eps of [1,2,5]){
 const n=required(eps),bound=k=>2*Math.exp(-2*k*(eps/100)**2);
 assert.ok(bound(n)<=.05&&bound(n-1)>.05);
 const [a,b]=simulate(1,n);
 assert.equal(a[0]+a[4]+a[8],0);assert.ok(b[0]+b[4]+b[8]>0);
 for(const grid of [a,b])assert.equal(grid.reduce((s,t)=>s+t),n);
}
assert.equal(required(2),4612);
for(const replace of [false,true]){
 const grid=Array(9).fill(0);
 for(let i=0;i<3;i++)for(let k=0;k<6;k++)grid[pair(i,(k+.5)/6,replace)]++;
 assert.deepEqual(grid,replace?Array(9).fill(2):[0,3,3,3,0,3,3,3,0]);
}
const {blank,agreement}=await load('scorepaper');
const a=blank();assert.equal(agreement(a),null);a[0].fill(2);a[1].fill(2);a[1][3]=0;assert.equal(agreement(a),3);
const {cards}=await load('shiftcase');assert.equal(cards.length,6);
for(let target=7;target<=12;target++){
 let V=Array(6).fill(0);
 for(let k=0;k<3000;k++)V=V.map((_,i)=>1+V.reduce((s,t,j)=>s+(i+j+2===target?0:t/6),0));
 near(1+V.reduce((s,t)=>s+t/6,0),42/(13-target));
}
near(10/13.5,20/27);near(9/.75,12);
console.log('Precision minima, an exact pair oracle, score isolation and all six dice targets passed.');
