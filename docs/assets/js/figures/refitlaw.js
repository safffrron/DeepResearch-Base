import { num } from '../kit.js';
import { randomFrom } from '../maze.js';
import { normal } from '../chance.js';
import { exhibit, mean } from '../waymarks.js';
import { series, label, ruleLine, tile, pin, curve, tag } from '../explore.js';

const dot=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0);
const variance=.015;
export const loss=(q,n,d)=>q.E+q.A*n**(-q.a)+q.B*d**(-q.b);
const truth={E:1.7,A:1.4,B:1.1,a:.34,b:.28};
export function data(seed){
  const rng=randomFrom('scale-'+seed);
  return series(5,i=>series(5,j=>loss(truth,2**i,2**j)+variance*normal(rng)));
}
// On a rectangular grid the centred size and data regressors are orthogonal.
// Profile the linear coefficient at each exponent, then recover the intercept.
export function fit(grid){
  const m=grid.length,mu=mean(grid.flat());
  function component(ys){
    let best;
    for(let k=10;k<=80;k++){
      const x=series(m,i=>2**(-k*i/100)),avg=mean(x),z=x.map(u=>u-avg);
      const w=Math.max(0,dot(ys,z)/dot(z,z));
      const err=mean(ys.map((v,i)=>(v-mu-w*z[i])**2));
      if(!best||err<best.err)best={err,w,s:k/100,offset:w*avg};
    }
    return best;
  }
  const l=component(grid.map(mean)),r=component(series(m,j=>mean(grid.map(row=>row[j]))));
  return {a:l.s,b:r.s,A:l.w,B:r.w,E:mu-l.offset-r.offset};
}
export const best=(q,K)=>(q.a*q.A/(q.b*q.B)*K**q.b)**(1/(q.a+q.b));
export function study(drop){
  const full=data(1),m=drop?4:5,grid=full.slice(0,m).map(row=>row.slice(0,m));
  const central=fit(grid),rng=randomFrom('refit');
  const sims=series(100,()=>fit(series(m,i=>series(m,j=>loss(central,2**i,2**j)+variance*normal(rng)))));
  const held=Math.sqrt(mean(full.flatMap((row,i)=>row.flatMap((v,j)=>i===4||j===4?[(v-loss(central,2**i,2**j))**2]:[]))));
  return {central,sims,held};
}
export default function(fig){
  const fits=[study(false),study(true)];
  exhibit(fig,327,(c,w,h,[k],[mode])=>{
    const drop=mode==='cut', {central:q,sims,held}=fits[+drop], K=2**k;
    const samples=sims.map(u=>best(u,K)).sort((a,b)=>a-b);
    const x=i=>w*.24+(i-2)*19,y=j=>109-19*j;
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const gone=drop&&(i===4||j===4);
      tile(c,x(i)-8,y(j)-8,16,16,gone?'four':'one',gone?.13:.3+.07*(i+j));
      if(gone)ruleLine(c,[x(i)-6,y(j)+6],[x(i)+6,y(j)-6],'four');
    }
    label(c,'D ↑     N →',w*.24,139,'ink-2',11);
    label(c,(drop?16:25)+' runs',w*.24,12);
    const u=a=>w*.75+(a-.45)*135,v=b=>118-(b-.1)*131;
    label(c,'100 refits',w*.75,12);
    ruleLine(c,[u(.1),v(.1)],[u(.8),v(.1)]);
    ruleLine(c,[u(.1),v(.1)],[u(.1),v(.8)]);
    c.save();c.globalAlpha=.37;
    for(const p of sims)pin(c,u(p.a),v(p.b),'two',2.3);
    c.restore();pin(c,u(q.a),v(q.b),'one',4);
    label(c,'b ↑      a →',w*.75,139,'ink-2',11);
    const X=s=>14+(w-28)*s/k, Y=l=>259-91*(l-1.65)/2;
    const ls=p=>series(81,i=>[X(i*k/80),Y(loss(p,2**(k*i/80),2**(k*(1-i/80))))]);
    c.save();c.beginPath();c.rect(0,153,w,114);c.clip();
    c.globalAlpha=.14;for(const p of sims)curve(c,ls(p),'two',1);
    c.globalAlpha=1;curve(c,ls(q),'one',2.4);c.restore();
    const n=best(q,K);
    pin(c,X(Math.log2(n)),Y(loss(q,n,K/n)),'one',4.5);
    label(c,'More tokens',51,276,'ink-2',11);label(c,'Larger model',w-54,276,'ink-2',11);
    tag(c,'N*   '+num(n,1)+'    D*   '+num(K/n,1),w/2,307,201);
    return 'ND = '+K+' · a '+num(q.a,2)+' · b '+num(q.b,2)+' · Central 90 refits by N* <b>'+num(samples[5],1)+' to '+num(samples[94],1)+'</b>. Outer nine RMS '+num(held,4)+(drop?' held out.':' in fit.');
  },{format:[k=>String(2**k)]});
}
