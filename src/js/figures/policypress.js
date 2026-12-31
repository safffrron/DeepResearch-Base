import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {randomFrom} from '../maze.js';
import {fitGap} from '../ledger.js';
import {label,series,ruleLine,tag,pin,tile,handle,setRange} from '../explore.js';

export const penalties=[0,.1,.25,.5];
function scoreLog(key,n){
  const r=randomFrom(key),d=series(3,()=>[0,0]);
  for(let i=0;i<n;i++){
    const t=Math.floor(r()*3),a=Number(r()<.25);
    const y=Number(r()<(a?[.2,.75,.9][t]:.5));
    for(const j of [0,1])d[t][j]+=((a===j?1/(a?.25:.75):0)-1)*(y-.5)/n;
  }
  return rule=>rule==='log'?0:[...rule].reduce((s,ch,t)=>s+d[t][Number(ch==='F')],0);
}
export function sweep(seed){
  const select=scoreLog('validation '+seed,512);
  const rows=penalties.map(alpha=>{
    const rule=[.5,.7,.9].map(m=>fitGap(.25,.4,m,alpha).d>0?'F':'S').join('');
    return {alpha,rule,v:select(rule)};
  });
  rows.push({rule:'log',v:0});
  const chosen=rows.reduce((a,b)=>a.v>=b.v?a:b);
  const fresh=scoreLog('test '+seed,1024)(chosen.rule);
  return {rows,chosen,fresh,lower:chosen.rule==='log'?0:fresh-3*Math.sqrt(Math.log(20)/2048)};
}
export default function(fig){
  let seed=0,opened=false;
  const drag=handle(fig);
  exhibit(fig,341,(c,w,h,[row])=>{
    const {rows,chosen,fresh,lower}=sweep(seed);
    const x=i=>16+(w-32)*i/5,y=j=>53+j*37,mid=w/2;
    for(const [i,l] of ['α','A','B','C','Gain'].entries())label(c,l,x(i+.5),19);
    for(const [j,r] of rows.entries()){
      const v=y(j);
      if(r===chosen)tile(c,12,v-16,w-24,32,'three',.12);
      label(c,j===4?'Log':num(r.alpha),x(.5),v);
      for(const [idx,s] of [...(j===4?'μμμ':r.rule)].entries()){
        tag(c,s,x(idx+1.5),v,Math.min(46,(w-36)/5-4),s==='F'?'one':'ink-2',24);
      }
      label(c,num(r.v,3),x(4.5),v,r===chosen?'three':'ink-strong',11);
    }
    label(c,'Foil   ·   never offered   ·   excluded',mid,238,'four',11);
    ruleLine(c,[24,264],[w-24,264]);
    for(let j=0;j<4;j++)pin(c,24+j*(w-48)/3,264,'ink-3',3);
    drag(c,[24+row*(w-48)/3,264],'one',u=>setRange(fig,0,3*(u-24)/(w-48)));
    const fits=[.5,.7,.9].map(m=>fitGap(.25,.4,m,penalties[row]).d);
    label(c,'α '+num(penalties[row])+'   ·   Fine gaps',mid,292,'one');
    label(c,fits.map((d,i)=>'ABC'[i]+' '+num(d,3)).join('     '),mid,318);
    return 'Split '+(seed+1)+'. Validation picks <b>'+chosen.rule+'</b>. '+(opened?'Test gain <b>'+num(fresh,4)+'</b>. Lower limit '+num(lower,4)+'. '+(lower>0?'Deploy '+chosen.rule+'.':'Keep the logger.'):'The test log stays sealed while you inspect the fitted gaps.');
  },{format:[v=>num(penalties[v])],action:i=>{if(!i)opened=true;else{seed=i===1?seed+1:0;opened=false;}}});
}
