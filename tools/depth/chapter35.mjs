// node tools/depth/chapter35.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
import {readFileSync} from 'node:fs';
const {scan}=await load('tiletraffic');
const {ownership}=await load('lineorder');
const {times,median,traffic}=await load('bytepaths');
const {rates}=await load('ringroof');
for(const pitch of [8,9,12]){
  const {sets,log}=scan(pitch,24);
  assert.ok(sets.every(s=>s.length<=2));
  assert.ok(log.slice(0,12).every(a=>!a.hit));
  assert.equal(log.slice(12).filter(a=>a.hit).length,({8:0,9:12,12:4})[pitch]);
}
for(let k=0;k<=6;k++){
  assert.equal(ownership(true,k).transfers,Math.max(0,k-1));assert.equal(ownership(false,k).transfers,0);
}
const lines=readFileSync(new URL('./memory35.csv',import.meta.url),'utf8').trim().split('\n').slice(1);
assert.equal(lines.length,81);
const keys=new Set();
for(const l of lines){
  const [name,i,time]=l.split(',');
  assert.equal(times[name][+i-1],+time);keys.add(name+'-'+i);
}
assert.equal(keys.size,81);
const html=readFileSync(new URL('../../content/chapters/systems/computer-architecture.html',import.meta.url),'utf8');
for(const name of ['dense','scale','triad']){
  const ms=(median(name)/1e6).toFixed(3),bw=(traffic(name)/median(name)).toFixed(2);
  assert.ok(html.includes('<td>'+ms+'</td><td>'+bw+'</td>'),name+' '+ms+' '+bw);
}
for(const name of ['ring1','ring2','ring4','ring8','ring16','linear']){
  const {ns,rate,speed}=rates(name);
  const row=[(median(name)/1e6).toFixed(3),ns.toFixed(2),rate.toFixed(4)];
  assert.ok(html.includes('<td>'+row.join('</td><td>')+'</td>'),name+' '+row);
  near(2/ns,rate);near(rate/rates('ring1').rate,speed);
}
console.log('Architecture passed. LRU, ownership, 81 raw measurements, derived rates and both tables agree.');
