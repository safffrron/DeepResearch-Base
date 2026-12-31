// node tools/depth/chapter49.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {paired,width90,score}=await load('sharedclock');
near(width90(0),.23263813101);near(width90(.8),.31211680506);near(width90(1),.329);
for(const rho of [0,.8,1]){
 const a=paired('independent verification',rho,60000);
 const cov=a.reduce((s,[x,y])=>s+x*y,0)/a.length;
 assert.ok(Math.abs(cov-.04*rho)<.001);
 assert.ok(Math.abs(score(a,width90(rho))/a.length-.9)<.009);
 if(rho===1)assert.ok(a.every(([x,y])=>x===y));
 if(rho===.8)assert.ok(Math.abs(score(a,width90(0))/a.length-.78)<.009);
}
console.log('Checked covariance, calibrated widths and undercoverage on 180,000 seeded paired jobs.');

// Exercise the tolerances attached to the actual questions with the page's grader.
const {judge}=await import('../../src/js/guess.js');
const page=await readFile(new URL('../../content/chapters/quant-puzzles/quick-thinking.html',import.meta.url),'utf8');
const questions=[...page.matchAll(/<p class="guess"[^>]*>/g)].map(m=>m[0]);
function check(answer,attempts){
 const tag=questions.find(t=>t.includes(`data-answer="${answer}"`));
 assert.ok(tag,`Missing question for ${answer}`);
 const within=Number(tag.match(/data-within="([^"]+)"/)?.[1]);
 for(const [input,expected] of attempts){
  assert.equal(judge(String(input),String(answer),within),expected,`${input} against ${answer}`);
 }
}
check(2500,[[2488,'small'],[2499,'small'],[2500,'right'],[2501,'large'],[2512,'large']]);
check(312211,[[312210,'small'],[312211,'right'],[312212,'large']]);
check(60,[[19,'small'],[20,'right'],[180,'right'],[181,'large']]);
console.log('Checked exact counts, the sequence rule and the room estimate.');
