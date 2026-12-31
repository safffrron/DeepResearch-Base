import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,ruleLine,curve,pin} from '../explore.js';

import {randomFrom} from '../maze.js';
export function limit(mode,cap){
  let alive=[1],len=0,share=0;
  for(let k=1;k<=cap;k++){
    const next=Array(k+1).fill(0);
    alive.forEach((p,g)=>{
      len+=p;
      for(const j of [g,g+1]){
        const done=mode==='girl'?j>0:2*j>k;
        if(!done)next[j]+=p/2;
        if(done||k===cap)share+=j/k*p/2;
      }
    });
    alive=next;
  }
  return {len,share,open:alive.reduce((s,p)=>s+p,0)};
}
export function village(seed,n,mode,cap){
  const lines=[];let births=0,girls=0,left=0,ratios=0;
  for(let i=0;i<n;i++){
    const rand=randomFrom('home '+seed+' '+i),path=[0];let g=0,done=false,k=0;
    while(k<cap&&!done){
      k++;if(rand()<.5)g++;
      path.push(2*g-k);done=mode==='girl'?g>0:2*g>k;
    }
    births+=k;girls+=g;ratios+=g/k;
    if(!done)left++;
    if(i<40)lines.push({path,done});
  }
  return {lines,left,pool:girls/births,share:ratios/n,len:births/n};
}
export default function(fig){
  let seed=2;
  exhibit(fig,292,(c,w,h,[],[mode,C,N])=>{
    const cap=+C, s=village(seed,+N,mode,cap), exact=limit(mode,cap);
    const low=Math.min(-3,...s.lines.flatMap(l=>l.path)),x=k=>25+(w-49)*k/cap,y=v=>44+121*(1-v)/(1-low);
    label(c,'First 40 families   ·   girls minus boys',w/2,15);
    for(let v of [1,0,low]){
      ruleLine(c,[25,y(v)],[w-24,y(v)],'ink-3',1,true);
      if(v!==0||low>-9)label(c,String(v),11,y(v),'ink-2',10);
    }
    ruleLine(c,[x(cap),34],[x(cap),172],'two',1.5);
    for(let {path,done} of s.lines){
      const a=path.map((v,k)=>[x(k),y(v)]),ink=done?'one':'two';
      c.globalAlpha=.53;curve(c,a,ink,1.4);c.globalAlpha=1;
      pin(c,...a.at(-1),ink,3);
    }
    label(c,'After '+cap+' births at most',w/2,193);
    label(c,'Unfinished   '+s.left+' / '+N,w/2,223,'two',14);
    label(c,'Expected   '+(exact.open<.00005?'under 0.005%':num(100*exact.open,2)+'%'),w/2,248);
    label(c,'Length   '+num(s.len,3)+'   vs   '+num(exact.len,3),w/2,273);
    return 'Pooled girls <b>'+num(s.pool,4)+'</b> (limit 0.5000). Mean family fraction <b>'+num(s.share,4)+'</b> (capped limit '+num(exact.share,6)+').';
  },{action:()=>seed++});
}
