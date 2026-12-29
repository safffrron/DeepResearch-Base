// node tools/depth/chapter4.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=name=>import('../../src/js/figures/'+name+'.js');
const {checkPair}=await load('pairmetric');
const {replay,L,U}=await load('twosolves');
const {examples,eliminate}=await load('pivotchoice');
const {project}=await load('skewfoot');
const {fit}=await load('fitslide');
const {rounded}=await load('lostpivot');
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' differs from '+y);
const mv=(a,v)=>a.map(row=>row.reduce((t,x,j)=>t+x*v[j],0));
for(const [g,h] of [[1,2],[2,1],[1,1]]){
  const {wanted}=checkPair(g,h,0,0);
  for (const [x,y] of [[1,0],[0,1],[-1,3]]) near(x*wanted[0]+g*y*wanted[1],x+h*y);
}
for(const b of [[2,12,2],[1,3,5],[9,8,2]]) {
  const steps=replay(b);
  assert.deepEqual(mv(L,steps[3]),b);
  const x=steps.at(-1);
  mv(U,x).forEach((t,j)=>near(t,steps[3][j]));
  mv([[1,2,1],[3,8,1],[0,4,1]],x).forEach((t,j)=>near(t,b[j]));
}
for(const [i,m] of examples.entries()) for(let j=0;j<3;j++) {
  const s=eliminate(m,j);
  if(i===2)assert.equal(s.answer,null);
  else if(j===0||i===1&&j===1)assert.equal(s,null);
  else for(const [a,b,c] of m)near(a*s.answer[0]+b*s.answer[1],c);
}
for(let k=-20;k<=20;k++){
  const v=project([0,1],k/10);
  assert.deepEqual(v,project(v,k/10));near(v[0]**2+1,1+(k/10)**2);
}
for(let k=-10;k<=40;k++) {
  const u=k/10,{v,norm,predict}=fit(u,1);
  near(predict,3); near(fit(u,0).predict,u);
  assert.ok(norm>=Math.hypot(1.5,1.5));
  near([1,7,9].reduce((s,b,j)=>s+((j+1)*u+(j+1)*v-b)**2,0),5);
}
for(let k=1;k<=30;k++)for(const precision of ['32','64']){
  const t=rounded(k,precision);
  near(t.epsilon,2**-k);
  assert.equal(t.gram, k>=(precision==='32'?12:27)?0:t.square);
}
console.log('Linear algebra passed. Two metrics, triangular systems, pivot choices, oblique projectors, prediction families and both precision boundaries agree.');
