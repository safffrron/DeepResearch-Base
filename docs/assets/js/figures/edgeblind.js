import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { label, series, tile, curve, ruleLine, pin, tag } from '../explore.js';
import { definite } from '../numerics.js';
import { bell } from '../waves.js';

export const rngFor = seed => () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296;
export const truth=x=>.25+1.1*x+.18*Math.sin(4*x);
export function samples(seed=812){
  const rng=rngFor(seed), at=x=>[x,truth(x)+.06*bell(rng)];
  return {train:series(21,i=>at((i-10)/10)),mid:series(20,i=>at((i-9.5)/10)),end:series(10,i=>at(1.07+.07*i))};
}
export const rmse=(f,data)=>Math.sqrt(mean(data.map(([x,y])=>(y-f(x))**2)));
const dot=(u,v)=>u.reduce((s,a,i)=>s+a*v[i],0);
export function kernel(train,k,lambda=.02) {
  const a=definite(train.map(([x],i)=>train.map(([v],j)=>k(x,v)+(i===j?lambda:0))),train.map(p=>p[1]));
  return x=>dot(a,train.map(([v])=>k(x,v)));
}
export const rbf=(x,z)=>Math.exp(-.5*((x-z)/.35)**2);
export function polynomial(train,d) {
  // Chebyshev basis, same polynomial space with a better conditioned design.
  const features=x=>{
    const v=[1,x];for(let j=2;j<=d;j++)v.push(2*x*v[j-1]-v[j-2]);return v;
  };
  const z=train.map(([x])=>features(x)),y=train.map(a=>a[1]);
  const cols=series(d+1,j=>z.map(v=>v[j]));
  const w=definite(cols.map(v=>cols.map(u=>dot(u,v))),cols.map(v=>dot(v,y)));
  return x=>dot(w,features(x));
}
export function stump(xs,r){
  let best;
  for(let j=1;j<xs.length;j++){
    const a=mean(r.slice(0,j)),b=mean(r.slice(j)),cut=(xs[j-1]+xs[j])/2;
    const loss=r.reduce((s,v,i)=>s+(v-(i<j?a:b))**2,0);
    if(!best||loss<best.loss)best={cut,a,b,loss,at:x=>x<cut?a:b};
  }
  return best;
}
export function forest(train,n=30){
  const base=mean(train.map(p=>p[1])),xs=train.map(p=>p[0]),steps=[];
  const f=x=>steps.reduce((s,h)=>s+.25*h.at(x),base);
  for(let i=0;i<n;i++)steps.push(stump(xs,train.map(([x,y])=>y-f(x))));
  return f;
}
export function fitted(train,kind){
  if(kind==='tree')return forest(train);
  if(kind==='rbf')return kernel(train,rbf);
  return polynomial(train,+kind);
}
export default function(fig){
  let guess='',seed=812,round=0,model='';
  exhibit(fig,312,(c,w,h,_,[kind])=>{
    if(model!==kind){guess='';model=kind;}
    const {train,mid,end}=samples(seed),f=fitted(train,kind),show=!!guess;
    const x=u=>17+(u+1)*(w-34)/2.7;
    const grid=series(271,i=>i/100-1),pred=grid.map(f);
    const lo=Math.min(-1.25,...(show?pred:[])),hi=Math.max(2.65,...(show?pred:[]));
    const y=v=>242-(v-lo)*194/(hi-lo);
    tile(c,x(1),37,x(1.7)-x(1),216,'two',.1);
    ruleLine(c,[x(1),35],[x(1),256],'two',1.5,true);
    ruleLine(c,[x(-1),y(0)],[x(1.7),y(0)]);
    label(c,'Training span',x(0),18,'one');label(c,'Test',x(1.35),18,'two');
    curve(c,grid.slice(0,show?271:201).map((v,i)=>[x(v),y(pred[i])]),'one',2.5);
    train.forEach(([u,v])=>pin(c,x(u),y(v),'ink-strong',3));
    if(show){
      for(const [u,v] of mid)pin(c,x(u),y(v),'three',2.7);
      for(const [u,v] of end){
        ruleLine(c,[x(u),y(f(u))],[x(u),y(v)],'two',1.3);
        pin(c,x(u),y(v),'two',3.4);
      }
    }else tag(c,'?',x(1.35),145,38,'two',45);
    for(const u of [-1,0,1,1.7])label(c,u,x(u),267);
    label(c,show?'Green inside · amber outside':'Predict the fit at x = 1.7',w/2,294);
    const change=f(1.7)-f(1),answer=change>.0001?'higher':change<-.0001?'lower':'flat';
    return 'Sample '+(round+1)+'. Training RMSE '+num(rmse(f,train),3)+'. '+
      (show?'You chose '+guess+'. The fitted value is <b>'+answer+'</b>, from '+num(f(1))+' to '+num(f(1.7))+
        '. RMSE inside <b>'+num(rmse(f,mid),3)+'</b>, outside <b>'+num(rmse(f,end),3)+'</b>.':
        'Compare the unseen prediction with the fitted value at x = 1. Choose a direction to uncover the test points.');
  },{action(i){
    guess=['higher','flat','lower'][i]||'';
    if(i===4){seed+=337;round++;}
    if(i===5){seed=812;round=0;}
  }});
}
