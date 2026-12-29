// node tools/depth/chapter9.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=name=>import('../../src/js/figures/'+name+'.js');
const {local,loss}=await load('residualbend');
const {projection}=await load('wallstep');
const {bound}=await load('priceturn');
const {certificate}=await load('certifypair');
const {split}=await load('twocopies');
const {batch,tail}=await load('batchdeck');
const {response}=await load('scaleecho');
const {update}=await load('rectupdate');
const {run}=await load('samebudget');
const near=(x,y,t=1e-8)=>assert.ok(Math.abs(x-y)<t,x+' differs from '+y);
for(let i=-120;i<=120;i++){
  const x=i/100,{gn,extra,h}=local(x,0);
  near(gn+extra,h);
  near(h,(loss(x+.001)+loss(x-.001)-2*loss(x))/1e-6,2e-6);
}
near(local(.25,0).next,17/8);near(local(.25,1).next,5/8);
assert.equal(local(0,0).next,null);
for(let i=0;i<=20;i++)for(const eta of [.25,.5,1]){
  const x=i/10,{step,mapping}=projection(x,eta);
  near(mapping,Math.min(x+2,x/eta));assert.ok(step<=x);
}
for(let j=0;j<=40;j++)for(let k=0;k<=40;k++){
  const u=j/10,v=k/10,{price,x,cost}=bound(u);
  near(price*(x+u),0);near(cost,(x+2)**2/2);
  assert.ok(bound(v).cost>=cost-price*(v-u)-1e-10);
}
for(let i=-10;i<=20;i++)for(let j=-10;j<=40;j++){
  const x=i/10,l=j/10,{gap,checks}=certificate(x,l);
  assert.equal(checks.every(v=>v<1e-10),x===0&&l===2);
  if(l>=0&&x>=0)near(gap,(x+2-l)**2/2+x*l);else assert.equal(gap,null);
}
near(certificate(.01,2).gap,.02005);
for(const rho of [.25,1,4]){
  const a=split(rho,16);
  for(const {x,z,u,r,s} of a.slice(1)){
    near(r,x-z);near(x-3+rho*u+s,0);
    if(z>0)near(rho*u,1);else assert.ok(Math.abs(rho*u)<=1);
  }
}
near(split(1,2)[2].r,0);near(split(1,2)[2].s,.75);
for(const mode of ['shared','independent','unique'])for(let n=1;n<=8;n++){
  for(let t=1;t<=200;t++){
    const {ids,share,mean}=batch(n,mode,t);
    if(share)assert.equal(new Set(ids).size,1);
    if(mode==='unique'){assert.equal(new Set(ids).size,n);if(n===8)near(mean,0)}
  }
}
near(tail(8,'shared'),.25+1/512);near(batch(8,'shared',1).variance,9/16);
for(const b of [.5,.9,.99])for(let m=1;m<=30;m++){
  for(const [i,{v}] of response(b,m).entries())near(v,i<=m?100-99*b**i:1+99*(1-b**m)*b**(i-m));
}
near(Math.ceil(Math.log((1/.81-1)/(response(.9,10)[10].v-1))/Math.log(.9)),54);
near(Math.ceil(Math.log(3/999.9)/Math.log(.9)),56);
for(const delta of [0,.01,1])for(let i=0;i<=50;i++)for(let j=-180;j<=180;j+=5){
  const {matrix,input,x,y,b,d}=update(i/10,delta,j);
  const times=r=>input.reduce((t,v,k)=>t+v*r[k],0);
  near(times(matrix[0]),x*b);near(times(matrix[1]),y*d);
  near(3*matrix[0][1]-4*matrix[0][0],0);near(Math.hypot(...input),1);
  if(!delta)near(d,i===0?0:1);
}
for(const budget of [1,3,5])for(let s=0;s<=12;s++){
  const a=run(budget,s,false),b=run(budget,s,true);
  assert.deepEqual(a.targets,b.targets);
  for(const {rate,path,targets,retained} of [a,b]){
    near(rate.reduce((p,t)=>p+t),budget);
    near(path[12],2*retained+targets.reduce((p,v,i)=>p+v*rate[i]*rate.slice(i+1).reduce((x,y)=>x*(1-y),1),0));
  }
}
near(run(3,6,true).path[12],.55718020697);near(run(3,12,false).path[12],.813352704);
console.log('All nine optimisation experiments passed, including feasibility, stationarity, dual gaps, both ADMM residuals and matched schedules.');
