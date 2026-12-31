// node tools/depth/chapter47.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {plan}=await load('pancode'),{decode}=await load('coinscale');
const good=plan('good'),fail=plan('flip'),swap=plan('swap');
assert.equal(good.distinct,24);assert.equal(fail.distinct,9);
assert.deepEqual(fail.baseline,[-20,0,0]);
assert.deepEqual(swap.baseline,[0,0,0]);assert.deepEqual(swap.columns[0],swap.columns[5]);
for(const t of good.cases)assert.deepEqual(decode(t.code.replaceAll('–','-')),[t.j+1,t.d>0]);
for(const s of ['---','LLL','RRR'])assert.equal(decode(s),null);
for(let k=0;k<=6;k++)assert.ok(2*k>9||2*(13-2*k)>9);
console.log('All 24 diagnoses agree with the original. Failures and 13-coin impossibility verified.');
