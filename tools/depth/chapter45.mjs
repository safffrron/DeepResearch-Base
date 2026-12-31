// node tools/depth/chapter45.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {sprint}=await load('shoregame'),{ensemble}=await load('coinensemble');
for(let i=350;i<=500;i++){
 const v=i/100,{gap:g,alpha}=sprint(v,'chase');
 near(g,Math.PI-Math.sqrt(v*v-1)+Math.acos(1/v));
 near(g-sprint(v,'known').gap,2*alpha);near(sprint(v,'radial').gap,Math.PI+1-v);
}
assert.ok(sprint(4.60333,'chase').gap>0&&sprint(4.60334,'chase').gap<0);
for(const p of [.5,.54,.6])for(const f of [.2,.1,.08]){
 const {paths,mass,avg,geom}=ensemble(p,f);
 let total=0,log=0;
 paths.forEach((a,k)=>{const m=(1+f)**k*(1-f)**(100-k);total+=a*m;log+=a*Math.log(m);near(a*m/avg,mass[k])});
 near(total,avg);near(Math.exp(log),geom);
}
console.log('Chase thresholds bracketed, short and long arcs and all wealth-weighted binomial laws checked.');
