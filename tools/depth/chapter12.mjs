// node tools/depth/chapter12.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
const {mix}=await load('coinmix'), {profile}=await load('supportedge'), {zoom}=await load('squarezoom');
for(let j=0;j<=100;j++){
  const t=j/100, deals=[0,1,2,3,4].map(k=>mix(k,t));
  near(deals.reduce((s,a)=>s+a.mass*a.raw,0),t);
  near(deals.reduce((s,a)=>s+a.mass*a.fit,0)-t,.5*(deals[0].mass-deals[4].mass));
  deals.forEach(a=>assert.ok(Math.abs(a.fit-t)<=Math.abs(a.raw-t)));
}
const points=[.4,.5,.8];
near(profile(points,.79).height,0);
near(profile(points,.8).height,1);
assert.equal(profile(points,.8).score,null);
near(profile(points,1).score,-3);
for(const n of [4,25,400])for(const z of [-2,-.7,0,.5,1,2])for(const m of ['zero','fixed','local']){
  const a=zoom(n,z,m);
  near(n*((a.theta+z/Math.sqrt(n))**2-a.theta**2),a.actual);
  near(a.actual-a.linear,z*z);
}
const q=await load('pairbench'), {cluster}=await load('clusterpair');
const expected=[[172,190,145],[260,271,238],[244,277,217],[291,295,277]];
for(const [i,method] of ['cells','seeds','items','both'].entries()){
  const rng=q.stream(29), ids=new Uint8Array(100);
  q.draw(rng,method,ids);
  if(method!=='cells')for(let k=0;k<100;k++){
    near(ids[k]%20,ids[k%20]%20);near(Math.floor(ids[k]/20),Math.floor(ids[k-k%20]/20));
    if(method==='seeds')near(ids[k]%20,k%20);
    if(method==='items')near(Math.floor(ids[k]/20),Math.floor(k/20));
  }
  for(const [j,f] of ['seeds','items','both'].entries())assert.equal(q.coverage(f,method).filter(Boolean).length,expected[i][j]);
  for(let k=0;k<100;k++){
    const a=cluster(q.sample.data,method,k);
    near(a.paired.filter(Boolean).length,[1,20,5,24][i]);
    near(a.sum,a.e.reduce((s,e,j)=>s+(a.paired[j]?e:0),0));
    assert.equal(Math.sqrt(a.v).toFixed(3),['0.456','0.822','0.833','1.078'][i]);
  }
}
const {flips}=await load('speakerflip'),{decisions}=await load('falsefamily'),{fit,path}=await load('steplogit');
for(const unit of [false,true]){
  assert.equal(flips(unit,[1,1,1,1]).extreme,2);assert.equal(flips(unit,[1,1,-1,-1]).extreme,unit?16:4096);
}
for(const bh of [true,false])for(let k=1;k<=1000;k++)assert.equal(decisions(Array(8).fill(k/1000),.1,bh).v,k<=(bh?100:10)?8:0);
for(const b of path(12,4))near(fit(b,4).next-b,1+Math.exp(-b));
near(path(7,3).at(-1),Math.log(3));
console.log('Statistics passed. All twelve coverage counts reproduced.');
