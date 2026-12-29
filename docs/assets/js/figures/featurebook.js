import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, series, tile, handle, setRange, pin, curve } from '../explore.js';
import { bell } from '../waves.js';
import { definite } from '../numerics.js';
import { samples, kernel, rbf, rngFor, rmse } from './edgeblind.js';

const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export function compact(train,m,seed){
  const rng=rngFor(seed),freq=series(m,()=>bell(rng)/.35);
  const phi=x=>freq.flatMap(v=>[Math.cos(x*v)/Math.sqrt(m),Math.sin(x*v)/Math.sqrt(m)]);
  const z=train.map(([x])=>phi(x)),dual=definite(z.map((p,i)=>z.map((q,j)=>dot(p,q)+(i===j?.02:0))),train.map(p=>p[1]));
  const weights=series(2*m,j=>dot(dual,z.map(a=>a[j])));
  return {freq,weights,predict:x=>dot(weights,phi(x)),similarity:x=>dot(phi(0),phi(x))};
}

export default function(fig) {
  const drag=handle(fig);
  let seed=712;
  const {train,mid,end}=samples(),exact=kernel(train,rbf);
  exhibit(fig,360,(c,w,h,[m,u])=>{
    const f=compact(train,m,seed),step=(w-32)/42,x=v=>16+(w-32)*(v+1)/3;
    for(const [j,count] of [21,m].entries()){
      const r=2+j;
      for(let i=0;i<42;i++)tile(c,16+i*step,34+j*18,step-.8,13,i>=count*r?'ink-3':i%r?'one':'two',i>=count*r?.2:i%r===2?.58:.86);
    }
    label(c,'Stored numbers · exact / Fourier',w/2,14);
    label(c,'Similarity to the input 0',w/2,91);
    const y=v=>155-41*v;
    ruleLine(c,[x(-1),y(0)],[x(2),y(0)]);
    label(c,'Fitted functions',w/2,212);
    const xx=series(241,i=>i/80-1),max=Math.max(2,...xx.map(v=>Math.abs(f.predict(v)))),z=v=>278-48*v/max;
    tile(c,x(1),224,x(2)-x(1),108,'two',.1);
    for(const [g,ink,scale] of [[v=>rbf(0,v),'one',y],[f.similarity,'two',y],[exact,'one',z],[f.predict,'two',z]]){
      curve(c,xx.map(v=>[x(v),scale(g(v))]),ink,2);
    }
    const t=u/10;
    ruleLine(c,[x(t),107],[x(t),331],'ink-3',1,true);
    train.forEach(([v,target])=>pin(c,x(v),z(target),'ink-strong',2));
    drag(c,[x(t),z(f.predict(t))],'two',q=>setRange(fig,1,Math.round((q-16)*30/(w-32)-10)));
    for(const v of [-1,0,1,2])label(c,v,x(v),346);
    const scores=g=>[mid,end].map(a=>num(rmse(g,a),3)).join(' / ');
    return 'Exact 42 scalars, Fourier <b>'+(m*3)+'</b>. At x = '+num(t,1)+' the predictions are '+num(exact(t),3)+' and '+num(f.predict(t),3)+
      '. RMSE inside / beyond, exact <b>'+scores(exact)+'</b>, Fourier <b>'+scores(f.predict)+'</b>.';
  },{format:[String,v=>num(v/10,1)],action(i){seed=i?712:seed+311;}});
}
