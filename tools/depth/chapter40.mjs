// node tools/depth/chapter40.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {cards}=await load('hourpairs'),{update}=await load('guardrule');
for(let d=0;d<=24;d+=2){
 const a=cards(d);
 assert.equal(a.filter(Boolean).length,24);
 for(const bit of [1,2])assert.equal(a.filter(k=>k&bit).length,12+d/2);
 assert.equal(a.filter(k=>k===3).length,d);
}
for(let i=0;i<=100;i++)near(update(i/100),i/(100+i));
near(update(.25),.2);near(update(.75),3/7);
console.log('Checked every hour deck and all guard biases in hundredths.');
