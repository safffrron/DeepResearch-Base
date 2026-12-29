// node tools/depth/chapter6.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=name=>import('../../src/js/figures/'+name+'.js');
const {solve}=await load('solverfork');
const {tent}=await load('passingpeak');
const {through}=await load('tiltflux');
const {entry}=await load('sharepair');
const {rectify}=await load('kinkpaths');
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' differs from '+y);
for(let i=50;i<=200;i++)for(let k=0;k<=48;k++)for(const start of [0,1]){
  const a=i/100,{x,g,r,dr}=solve(a,k,start);
  const fixed=t=>1/t+(start-1/t)*(1-t/4)**k;
  near(x,fixed(a));near(g,(fixed(a+1e-5)-fixed(a-1e-5))/2e-5);
  near(a*(g+1/a**2),r/a-dr);
  if(start===1&&a===1)near(g,.75**k-1);
}
for(let k=2;k<=9;k++)for(const bounded of [true,false]) {
  let area=0;
  for(let i=0;i<1024;i++)area+=tent(k,i/1024,bounded).value/1024;
  near(area,tent(k,0,bounded).area);near(area,bounded?2**-k:1);
  near(tent(k,2**(1-k),bounded).value,bounded?1:2**k);
}
for(let i=-10;i<=10;i++){
  const s=i/10;
  for(const dir of ['up','right','along'])for(const sign of [-1,1]){
    const {area,flux,speed}=through(s,dir,sign);
    near(area**2,1+s*s);near(flux,sign*({up:1,right:-s,along:0}[dir]));near(area*speed,flux);
  }
  for(const dir of ['first','second','shared','skew','unit']){
    const {cost,rate,a,b}=entry(s,dir);
    near(cost,2*(2-3*a)-3*(2*b-3));near(rate,entry(1,dir).cost-entry(0,dir).cost);
  }
  for(const rule of [0,.5,1]){
    const {y,back}=rectify(s,rule);
    near(y,s);near(back,i?1:2*rule);
    near((rectify(s+.01,rule).y-rectify(s-.01,rule).y)/.02,1);
  }
}
console.log('Checked solver sensitivities, concentrated quotients, signed flux, matrix parameter directions and rectifier conventions.');
