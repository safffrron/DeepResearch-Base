// node tools/depth/chapter42.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {limit,village}=await load('unfinished'),{exact}=await load('childrenrows');
for(const mode of ['lead','girl']){
 const a=limit(mode,12),b=exact(mode);
 near(a.len,b.children);near(a.share,b.mean);near(b.all,.5);
 const one=village(4,64,mode,4),two=village(4,64,mode,100);
 one.lines.forEach(({path},i)=>assert.deepEqual(path,two.lines[i].path.slice(0,path.length)));
}
near(limit('lead',100).open,.079589237387);
near(limit('girl',4).share,131/192);
const {wait,album}=await load('rarebox');
for(let m of [2,9,49]){
 near(wait(m,m+1),(m+1)*Array.from({length:m+1},(_,i)=>1/(i+1)).reduce((a,b)=>a+b));
 for(const d of [50,491,5000]){
   for(let seed=1;seed<=50;seed++){
    const a=album(m,d,seed);assert.equal(a.order[0],1);assert.equal(new Set(a.order).size,m+1);
   }
   const p=(1-1/d)/m;assert.ok(wait(m,d)-d<=m/d/(p*(p+1/d)));
 }
}
near(wait(49,491),536.0963695647);
console.log('Capped dynamic program agrees with the original enumeration. Album controls and bounds passed.');
