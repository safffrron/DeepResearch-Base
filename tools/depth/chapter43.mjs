// node tools/depth/chapter43.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {running}=await load('ratiojumps'),{predictions,radius,needed}=await load('chordcase');
const a=running([[1,1],[.5,1],[.7,.001],[.6,.5]]);
near(a[1].med,.75);near(a[2].avg,701.5/3);near(a[2].med,1);near(a[3].med,1.1);
for(const r of [.1,1/3,.5,.82,.99])predictions(r).forEach((p,i)=>near(radius(i,p),r));
assert.equal(needed(1/3),667);assert.equal(needed(.5),1063);
console.log('Median, single large ratio, three CDF inverses and sample sizes verified.');
