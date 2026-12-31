// node tools/depth/chapter44.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {race}=await load('racedesk'),{borders}=await load('overlapword');
const {names,n,steps,values}=race('HHTH','HTHH'),counts=Array(n+2).fill(0);
let sum=0;
for(let i=0;i<256;i++){
 let s='',k=0;
 for(let d of i.toString(2).padStart(8,'0')){
   sum++;s+=d==='0'?'H':'T';k=steps[k][+d];
   assert.equal(names[k],names.filter(v=>s.endsWith(v)).at(-1));
   if(k>=n)break;
 }
 counts[k]++;
}
assert.deepEqual(counts,[45,25,31,20,17,11,63,44]);assert.equal(sum,1792);
for(const j of [0,1])near(((j?sum:63)+counts.slice(0,n).reduce((s,v,i)=>s+v*values[i][j],0))/256,values[0][j]);
near(values[0][0],.6);near(values[0][1],13.2);near(race('HHT','HTH').values[0][0],2/3);
assert.deepEqual(borders('ABRACADABRA'),[11,4,1]);
for(let i=2;i<2048;i++){
 const s=i.toString(2).slice(1),a=[];
 for(let k=s.length;k>0;k--)if(s.endsWith(s.slice(0,k)))a.push(k);
 assert.deepEqual(a,borders(s));
}
console.log('Eight-toss enumeration and all 2,046 binary words through length ten passed.');
