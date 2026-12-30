// node tools/depth/chapter27.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {fit,loss,study,best}=await load('refitlaw'), {dispatch}=await load('deskroute');
const {evaluate}=await load('tworeads'),{compare}=await load('oddschain');
const {contest}=await load('routejudge'),{intervention}=await load('keyedit');
const q={E:1.7,A:1.4,B:1.1,a:.34,b:.28};
const grid=Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>loss(q,2**i,2**j)));
const t=fit(grid);for(const k of Object.keys(t))near(t[k],q[k]);
for(const drop of [true,false]){
 const f=study(drop),n=best(f.central,16384);near(n,drop?845.9927514833502:203.6654579869578);
 for(const r of f.sims){
   const v=best(r,16384);near(r.a*r.A*v**(-r.a),r.b*r.B*(16384/v)**(-r.b));
 }
}
for(let c=1;c<=5;c++){
 const a=dispatch(c,'block'),b=dispatch(c,'swap');
 near(a.balance,b.balance);near(a.dropped,5-c);
 near(a.remote+b.remote,8-a.dropped);
 if(c===2){near(a.remote,1);near(b.remote,4);}
}
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
for(const [n,w] of [[16,1],[128,.875],[256,.675]]){
 const rows=Array.from({length:5},(_,i)=>evaluate(n,0,'full',true,i));
 near(avg(rows.map(a=>a.top)),.9);near(avg(rows.map(a=>a.both)),w);
 near(avg(rows.map(a=>a.packed)),.9);
 if(n===256){near(rows[2].both,.375);near(evaluate(256,0,'zero',true,2).both,1);}
}
for(const n of [2,4,8,10])for(const d of [-.8,0,.4]){
 const a=compare(n,d,1,.2),b=compare(n,d,10,.8);
 near(a.m,.08*n-.48-d);near(a.p,b.p);near(10*a.grad,b.grad);
 near(b.adjusted-a.adjusted,(1/n-1/4)*Math.log(.25));
}
const weak=contest(4,false,1),strong=contest(4,true,1);
for(let i=0;i<2;i++){
 near(64*weak[i].valid,[52,27][i]);near(64*weak[i].reward,[63,64][i]);near(64*strong[i].valid,[61,54][i]);
 near(strong[i].valid,weak[i].any);
 assert.deepEqual(strong[i].tasks.map(q=>q.samples),weak[i].tasks.map(q=>q.samples));
}
const blue=intervention(0,0),amber=intervention(0,1);
for(const d of blue.D)near(Math.hypot(...d),1);
near(blue.rows[2][1],.75);near(blue.rows[3][1],1);near(blue.rows[1][1],1);
assert.ok(blue.rows[2][0]>.36&&amber.rows[2][0]<.006);
assert.equal(intervention(3,0).ids.join(''),'001022');
console.log('Language models passed. Scaling refits, remote counts, trained reader pairs, DPO invariance, route replay and residual edits.');
