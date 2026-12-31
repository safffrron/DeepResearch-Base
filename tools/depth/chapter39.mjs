// node tools/depth/chapter39.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
import {readFileSync} from 'node:fs';
const raw=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const {cal,limits}=await load('cliptransfer');
const opt=n=>limits.slice().sort((a,b)=>cal(a,n).loss-cal(b,n).loss)[0];
assert.equal(opt(0),1.5);assert.equal(opt(4),6);
const {format}=await load('rowformat');
assert.deepEqual(format(490),{groups:16,size:320,pad:22});
const {prune}=await load('channelcut');
for(let j=0;j<4;j++){
  const {keep,a,b}=prune(j,'cut');
  assert.equal(keep.length,3);assert.ok(!keep.includes(j));
  assert.equal(a,30-(j+1)**2);assert.equal(b,-2-(j+1)*(j%2?-1:1));
}
const {kv}=await load('headtiles');
assert.equal(kv(8,true).extra+kv(8,true).resident,80*2**20);
const {findings,kept}=await load('twolookups');
const source=JSON.parse(raw('decoder39.json'));
for(const n of [32,64,128]){
  for(const p of ['full','suffix','mark','only','packed']){
    const d=source[n][p];
    d.trials.forEach((t,i)=>near(t.slice().sort((a,b)=>a-b)[7],d.us[i]));
    delete d.trials;
    const ids=kept(n,p,d.sample.slots);
    assert.equal(new Set(ids).size,ids.length);
    assert.equal(ids.length*(p==='packed'?40:128),d.bytes);
    assert.equal(d.correct,source[n].full.correct-d.lost+d.won);
    assert.equal(d.correct,d.quarters.reduce((a,b)=>a+b));
  }
}
assert.deepEqual(findings,source);
const {work}=await load('readbudget');
assert.equal(work('scan',128).index+work('scan',128).fetch,160*1024);
assert.equal(work('latent',128).mac,32768);
const {memory}=await load('slotreader');
for(const w of [1,2,4,8]){
  const {records,state}=memory(w,8);
  state.forEach((key,i)=>assert.equal(key,records.filter(k=>k%w===i).at(-1)));
}
const {dispatch}=await load('arrivaldesk');
for(let arrival=0;arrival<=8;arrival++)for(const k of [1,2,4,8]){
  const {active,spans}=dispatch(k,arrival);
  assert.equal(spans.filter(e=>!e.decode).reduce((s,v)=>s+v.d,0),11);
  assert.deepEqual(active.map(r=>r.at.length),[5,2,2]);
  for(const s of spans)assert.ok(active[s.j].in<=s.start);
}
assert.deepEqual(dispatch(2,2).active[0].at,[2,5,8,11,14]);
const {windows,interval,joules,micros}=await load('energywindows');
const {footprint}=await load('fusedpath');
const rows=raw('energy39.csv').trim().split('\n').slice(1);
assert.equal(rows.length,36);
for(const line of rows){
  const [i,k,n,h,a,z,t]=line.split(',');
  assert.equal(n,h);assert.ok(+z>+a);
  assert.deepEqual(windows[k][i-1],[+i,+n,z-a,+t]);
}
for(const [k,t,e] of [['fused',12.90,48.01],['dense',5.16,21.62],['expand',23,88.96]]){
  assert.equal(+interval(joules(k)).avg.toFixed(2),e);
  assert.equal(+interval(micros(k)).avg.toFixed(2),t);
  assert.equal(footprint(k).weights,k==='dense'?262144:40960);
}
const net=interval(joules('expand').map((a,j)=>a-joules('fused')[j]));
assert.equal(net.avg.toFixed(2),'40.95');assert.equal(net.half.toFixed(2),'0.59');
console.log('Efficiency passed. Trained decoder, bytes, arrivals, 36 energy windows and paired timing results agree.');
