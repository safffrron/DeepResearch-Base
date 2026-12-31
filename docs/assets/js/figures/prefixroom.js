import {exhibit} from '../waymarks.js';
import {label,tag,tile,pin,ruleLine,handle,setRange} from '../explore.js';

export function bytes(N,p){
  const edges=N+p;
  return {sorted:N*(p+1)+4*(N+1),sparse:8*(edges+1)+5*edges,dense:104*(edges+1),block:p+N+8};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,348,(c,w,h,[N,p],[view])=>{
    const costs=bytes(N,p),m=w/2,g=Math.min(12,(w-42)/N),y=107;
    const stem=24+(w-48)*p/64;
    label(c,'Shared prefix   ·   '+p+' bytes',m,15);
    ruleLine(c,[24,45],[w-24,45]);
    drag(c,[stem,45],'two',u=>setRange(fig,1,64*(u-24)/(w-48)));
    if(view==='sorted'){
      const h=Math.min(15,153/N);
      const d=Math.min(12,(w-56)/(p+1)),a=m-(p+1)*d/2;
      for(let i=0;i<N;i++){
        const v=y+49+h*(i-N/2);
        for(let j=0;j<p;j++)tile(c,a+j*d,v,d-.6,h-1,'two',.54,1);
        tile(c,a+p*d,v,d,h-1,'one',.95,1);
      }
    }else{
      const a=19,b=w-19,side=Math.min(5,(w-40)/(p+1)*.37);
      const X=j=>p?a+(b-a)*j/p:m;
      if(p)ruleLine(c,[a,94],[b,94],'two',1.5);
      for(let j=0;j<=p;j++)pin(c,X(j),94,j?'two':'ink-strong',side);
      ruleLine(c,[X(p),94],[m,131],'ink-2',1.4);
      for(let i=0;i<N;i++){
        const x=m+g*(i-(N-1)/2);
        ruleLine(c,[m,131],[x,207],'one',1);
        pin(c,x,207,'one',g*.36);
      }
      label(c,N+' final letters',m,230);
    }
    label(c,view==='sorted'? N*(p+1)+' letter bytes in '+N+' keys':(p+N+1)+' nodes   ·   '+(p+N)+' edges',m,258,'ink-strong');
    for(const [j,k] of ['sorted','sparse','dense'].entries()){
      const x=w*(1+2*j)/6;
      label(c,['Sorted','Sparse','Dense'][j],x,289);
      tag(c,costs[k]+' B',x,316,Math.min(88,w/3-4),k===view?'one':'ink-2',26);
    }
    return 'Sorted pool '+costs.sorted+' B. Sparse trie '+costs.sparse+' B. Dense trie '+costs.dense+' B. A single prefix block for this special family needs <b>'+costs.block+' B</b>.';
  },{format:[String,String]});
}
