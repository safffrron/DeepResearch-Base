// node tools/depth/chapter15.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const {repeat,table}=await load('sparseinfo'),{code}=await load('bitworkshop');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
const ids=Array.from({length:16},(_,i)=>i);
near(table(ids,ids.slice().reverse(),16).info,4);
for(const linked of [true,false]){
  let last=0;
  for(const [i,k] of [2,4,8,16,32].entries()){
    const {obs,draws,p}=repeat(816,64,k,linked);
    assert.ok(obs.info>=last);last=obs.info;
    for(const d of draws){
      assert.deepEqual(d.rows,obs.rows);assert.deepEqual(d.cols,obs.cols);
    }
    near(p,(linked?[.005,.005,.005,.05,.215]:[.185,.225,.22,.42,.36])[i]);
    if(!linked){
      assert.equal(obs.info.toFixed(3),['0.020','0.156','0.731','1.846','3.114'][i]);
      assert.equal((draws.reduce((s,z)=>s+z.info,0)/199).toFixed(3),['0.011','0.116','0.658','1.832','3.091'][i]);
    }
  }
}
for(let i=0;i<16;i++)for(let j=0;j<i;j++)assert.ok(code([j,i],1,false).errors>=20);
near(code([0,15],1,false).d,5/16);
const book=[0,7,8,15];
near(code(book,4,true).d,3/16);near(code(book,4,true).total,28);
near(code(book,10,true).total,40);near(code(book,11,true).total,42);
near(code(ids,4,false).limit,1);
for(let m=1;m<=16;m++){
  const a=code(ids.slice(0,m),11,true);
  assert.ok(a.limit<=a.payload/4+1e-9);
}
console.log('Permutation counts and margins, all 120 pairs of codewords and message lengths passed.');
