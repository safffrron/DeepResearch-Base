// node tools/depth/chapter5.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=name=>import('../../src/js/figures/'+name+'.js');
const {flight}=await load('signalturn');
const {factor}=await load('pivotfloor');
const {phase,mul}=await load('phasefoot');
const {cut}=await load('tiecut');
const {match}=await load('properturn');
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' differs from '+y);
for(const reverse of [false,true]) for(let a=-180;a<=180;a++){
  let x=Math.cos(a*Math.PI/180),y=Math.sin(a*Math.PI/180);
  for(let t=0;t<=60;t++){
    const g=flight(t,a,reverse);
    near(x,g.x);near(y,g.y);assert.ok(g.gain<=g.ceiling+1e-10);
    const q=Math.atan2(1.8,5*t)*90/Math.PI;
    near(flight(t,reverse?q:90-q,reverse).gain,g.ceiling);
    [x,y]=[.9*x+(reverse?0:5*y),.9*y+(reverse?5*x:0)];
  }
}
for(let r=65;r<=120;r++)for(let j=0;j<=30;j++) {
  const {a,b,p,d,h}=factor(r/100,j/100);
  assert.equal(Math.sign(p),Math.sign(100+j-r));
  if(r>100+j){assert.equal(h,null);continue}
  near(a*a,d);near(a*b,r/100);near(b*b+h*h,d);
}
for(let a=-180;a<=180;a++) {
  const {foot,u,den,error}=phase(a,'correct');
  near(foot[0],1.5);near(foot[1],-.5);near(error,0);
  const second=mul(u,[0,1]),square=mul(second,second);
  near(den[0]+square[0],0);near(den[1]+square[1],0);
  near(phase(a,'fixed').error,Math.sqrt(40)*Math.abs(Math.sin(Math.PI*a/360)));
  for(let m=-50;m<=50;m++){
    const {p,q,s,r,loss,best}=cut(m/100,a);
    near(loss,Math.hypot(s-s*p*p,s*p*q,r*p*q,r-r*q*q));
    assert.ok(loss>=best-1e-10);
    if(!m)near(loss,2);
  }
  for(const mirror of [false,true])for(let j=0;j<=20;j++){
    const {cost,min}=match(j/10,a,mirror);
    const d=2*(j/10)**2;
    near(cost,2*(8+d)-2*(8+(mirror?d:-d))*Math.cos(Math.PI*a/180));
    assert.ok(cost>=min-1e-10);
    if(!a)near(cost,min);
  }
}
console.log('Passed forward and adjoint powers, the covariance boundary, phase cancellation, low-rank residuals and proper rotations.');
