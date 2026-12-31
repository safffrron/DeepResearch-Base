// node tools/depth/chapter37.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {trace}=await load('launchtrail');
assert.equal(trace('shape',false).accepted,false);
assert.ok(!trace('fault',true).ok&&trace('fault',false).accepted);
assert.ok(trace('ok',true).ok&&!trace('ok',false).done);
const {paths}=await load('wherewords');
assert.equal(paths('reg')[0],paths('spill')[0]);assert.notEqual(paths('spill')[2],paths('reg')[2]);
const {budgets}=await load('regfit');
assert.deepEqual([0,1,2].map(c=>budgets(256,c).blocks),[3,4,5]);
assert.equal(budgets(512,0).threads,512);
const {arena}=await load('bytealign');
for(let n=1;n<=15;n++)for(let k=1;k<=8;k++){
  const {raw,offset,total}=arena(n,k);
  assert.equal(offset%8,0);assert.ok(raw<=offset&&offset-raw<8);assert.equal(total,offset+8*k);
}
const {orders,add}=await load('atomicturn');
assert.deepEqual(orders.map(o=>add(o).at(-1)),[0,1,0,1,1,1]);
const {tolerance}=await load('sumtest');
near(tolerance(128,256,'small').limit,127*256/(2**24-127));
assert.ok(!tolerance(1024,65536,'bad').pass);
const {summary}=await load('firstsample');
near(summary(0).avg,87.2);near(summary(2).mid,52);near(summary(2).p90,54);
const {timeline}=await load('hostgap');
assert.deepEqual([timeline(100,40).elapsed,timeline(100,20).elapsed,timeline(10,40).elapsed],[150,130,90]);
const {counters}=await load('sectorcase');
for(const k of ['direct','tile','pad']){
  const {sectors,busy}=counters(k);
  assert.equal(new Set(sectors).size,k==='direct'?32:4);
  assert.equal(busy,k==='direct'?0:k==='pad'?1:32);
  assert.equal(new Set(counters(k,1).sectors).size,k==='direct'?32:5);
}
const {edge}=await load('turnedge');
for(const [R,C] of [[1,1],[32,32],[32,33],[33,32],[35,67],[67,35],[65,97]]){
  const output=new Array(R*C).fill(-1);
  for(let by=0;by*32<R;by++)for(let bx=0;bx*32<C;bx++){
    const tile=new Array(32*33).fill(-1);
    const baseR=by*32,baseC=bx*32;
    for(let y=0;y<8;y++)for(let x=0;x<32;x++)for(let j=0;j<32;j+=8){
      const r=baseR+y+j,c=baseC+x;
      if(r<R&&c<C)tile[(y+j)*33+x]=r*C+c;
    }
    const pairs=edge(R,C,by,bx).moves;
    const destinations=new Set(pairs.map(a=>a.dst));
    for(let y=0;y<8;y++)for(let x=0;x<32;x++)for(let j=0;j<32;j+=8){
      const c=baseC+y+j,r=baseR+x;
      if(c<C&&r<R){
        const v=tile[x*33+y+j],dst=c*R+r;
        assert.equal(v,r*C+c);assert.equal(output[dst],-1);
        output[dst]=v;assert.ok(destinations.delete(dst));
      }
    }
    assert.equal(destinations.size,0);
  }
  for(let j=0;j<R*C;j++)assert.equal(output[j],j%R*C+Math.floor(j/R));
}
const {mat}=await load('batchslab');
for(let b=0;b<2;b++)for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const {sum,dst}=mat(b,i,j);
  assert.equal(dst,b*6+2*i+j);
  assert.equal(sum,(!b?[[4,5],[10,11]]:[[23,16],[32,22]])[i][j]);
}
assert.equal(mat(1,0,0,true).sum,16);
const {dotRound}=await load('dotround');
assert.equal(dotRound(1,true,true).states.at(-1),0);
assert.equal(dotRound(1,true,false).states.at(-1),1);
assert.equal(dotRound(1,false,false).states.at(-1),2);
const {rebuild}=await load('attnledger');
for(let n=1;n<=4;n++){
  const {ds,p}=rebuild(n);
  near(p.reduce((a,b)=>a+b),1);near(ds.reduce((a,b)=>a+b),0);
  for(let j=0;j<4;j++){
    const f=t=>{
      const w=[1,2,.5,4].slice(0,n).map((v,i)=>v*Math.exp(i===j?t:0));
      return w.reduce((s,v,i)=>s+v*[1,3,-2,4][i],0)/w.reduce((a,b)=>a+b);
    };
    near((f(1e-5)-f(-1e-5))/2e-5,ds[j]);
  }
}
near(rebuild(4).ds[2],-74/225);
const {contract}=await load('opcontract');
for(const test of ['layout','dtype','stream','grad'])assert.equal(contract(test).length,4);
const {tail}=await load('tailview');
const positions=[0,1,2,3].flatMap(k=>tail(k>>1,k&1,false)).filter(a=>a.live);
assert.equal(new Set(positions.map(a=>a.dst)).size,35);
for(const t of positions)assert.equal(t.offset,1+Math.floor(t.dst/5)*2+15*(t.dst%5));
assert.deepEqual(positions.slice(-3).map(a=>a.offset),[69,71,73]);
console.log('GPU chapter models passed. 7 tiled shapes, counter predictions, masks, strides, signed sums and attention finite differences.');
