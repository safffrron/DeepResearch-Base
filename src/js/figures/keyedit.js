import { num } from '../kit.js';
import { reader } from '../recall-reader.js';
import { randomFrom } from '../maze.js';
import { normal } from '../chance.js';
import { exhibit, mean } from '../waymarks.js';
import { softmax, sum, sigmoid, softplus } from '../letters.js';
import { label, ruleLine, pin, series, tile } from '../explore.js';

const dot=(a,b)=>sum(a.map((v,i)=>v*b[i]));
const unit=a=>a.map(v=>v/Math.hypot(...a));
const scale=(a,t)=>a.map(x=>x*t);
function encode(h,D){
  const act=D.map(d=>Math.max(0,dot(h,d))),z=Math.max(...act);
  return {j:act.indexOf(z),z};
}
// Tied positive top-one dictionary. Update each unit atom from its assigned keys.
export function learn(keys){
  let D=[0,2,4].map(i=>unit(keys[i]));
  for(let t=0;t<24;t++){
    const codes=keys.map(h=>encode(h,D));
    D=D.map((d,j)=>{
      const v=d.map((_,k)=>sum(codes.map((q,i)=>q.j===j?q.z*keys[i][k]:0)));
      return Math.hypot(...v)>0?unit(v):d;
    });
  }
  return D;
}
export function intervention(run,query){
  const [Q,K,V]=reader.rotary[run],D=learn(K),rng=randomFrom('key intervention');
  const which=encode(K[0],D).j;
  const tests=series(64,i=>{
    const t=series(16,()=>rng()<.5?4:5),a=i%16,b=(a+7)%16;
    t[a]=(i>>4)&1;t[b]=2+((i>>5)&1);
    const y=t[query?b:a]%2,h=K[t[a]],{j,z}=encode(h,D);
    const proj=scale(D[j],z),change=j===which?proj:h.map(()=>0);
    const unrelated=series(32,()=>scale(unit(series(16,()=>normal(rng))),Math.hypot(...change)));
    const score=(key,i)=>sum(series(8,p=>{
      const a=(i-16)*10000**(-p/8),x=key[2*p],y=key[2*p+1];
      return (Q[query][2*p]*(x*Math.cos(a)-y*Math.sin(a))+Q[query][2*p+1]*(x*Math.sin(a)+y*Math.cos(a)))/4;
    }));
    const base=t.map((v,i)=>score(K[v],i));
    const read=u=>{
      const row=base.slice();row[a]=score(u,a);
      const logit=sum(softmax(row).map((w,i)=>w*V[t[i]][0]));
      return [softplus((1-2*y)*logit),Number((logit>0)===!!y),sigmoid(logit)];
    };
    const edit=d=>read(h.map((v,l)=>v-d[l]));
    const clean=read(h);
    const take=qs=>[mean(qs.map(q=>q[0])),mean(qs.map(q=>q[1])),mean(qs.map(q=>Math.abs(q[2]-clean[2])))];
    return [[clean],[read(proj)],[edit(change)],unrelated.map(edit)].map(take);
  });
  const rows=series(4,j=>series(3,k=>mean(tests.map(t=>t[j][k]))));
  return {rows,D,ids:K.map(h=>encode(h,D).j)};
}
export default function(fig){
  const results=new Map();
  exhibit(fig,289,(c,w,h,[run],[mode])=>{
    const id=run+mode;
    if(!results.has(id))results.set(id,intervention(run-1,Number(mode==='amber')));
    const {rows,D,ids}=results.get(id),v=D[ids[0]],dx=(w-22)/v.length;
    label(c,'Learned key direction',w/2,13);
    ruleLine(c,[11,59],[w-11,59]);
    v.forEach((x,i)=>{
      const u=11+dx*(i+.5),y=59-x*63;
      ruleLine(c,[u,59],[u,y],x>0?'one':'two',2);
      pin(c,u,y,x>0?'one':'two',3);
    });
    const X=i=>92+(i+.5)*(w-96)/3;
    ['Loss','Right','|Δp|'].forEach((s,j)=>label(c,s,X(j),116,'ink-2',11));
    ['Original','Rebuild','Remove','Random'].forEach((s,i)=>{
      const y=144+i*31;
      if(i===2)tile(c,4,y-13,w-8,26,'one',.09);
      label(c,s,43,y,'ink-strong',11);
      rows[i].forEach((v,j)=>label(c,j===1?num(100*v,1)+'%':num(v,3),X(j),y,i===2?'one':'ink-2',11));
    });
    label(c,'Blue · amber · grey    '+ids.join('').match(/../g).join('  '),w/2,273,'ink-2',11);
    return 'Reader '+run+' · Asked about '+mode+' · Increase in loss after removal <b>'+num(rows[2][0]-rows[0][0],4)+'</b> nats. Mean over 32 matched random directions per prompt <b>'+num(rows[3][0]-rows[0][0],4)+'</b>.';
  });
}
