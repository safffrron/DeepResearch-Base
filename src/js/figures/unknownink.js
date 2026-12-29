import { tile, handle, setRange, series, ruleLine, label, curve, pin } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { predictive } from '../dispatch.js';
export default function(fig){
  const drag = handle(fig);
  exhibit(fig,291,(c,w,h,[k,n])=>{
    const m=(k+1)/22,est=[(k/20)**n,m**n,predictive(k,20,n)];
    const dx = Math.min(22,(w-18)/20);
    for(let j=0;j<20;j++) tile(c,w/2+(j-10)*dx,13,dx-1,17,j<k?'one':'ink-3',j<k ? .8 : .18);
    drag(c,[w/2+(k-10)*dx,36],'one',x=>setRange(fig,0,10+(x-w/2)/dx));
    const X = j=>22+(w-44)*(j-1)/11, Y = p=>203-139*p;
    for(const p of [0,.5,1]) ruleLine(c,[X(1),Y(p)],[X(12),Y(p)],'panel-2',1.5);
    ruleLine(c,[X(n),55],[X(n),206],'ink-3',1,true);
    for (let i=1;i<=12;i++) label(c,String(i),X(i),218,i===n?'ink-strong':'ink-3',11);
    for(const [i,name,ink] of [[0,'Observed','two'],[1,'Mean','one'],[2,'Integrated','three']]){
      curve(c,series(12,j=>[X(j+1),Y([(k/20)**(j+1),m**(j+1),predictive(k,20,j+1)][i])]),ink);
      pin(c,X(n),Y(est[i]),ink,4);
      label(c,name,w*(i+.5)/3,247,ink);
      label(c,num(est[i],4),w*(i+.5)/3,267,ink,14);
    }
    return 'Predictions '+est.map(x=>num(x,4)).join(', ')+'. Posterior Beta('+(k+1)+', '+(21-k)+'). Integrating adds <b>'+num(est[2]-est[1],5)+'</b> to the mean-based prediction.';
  },{format:[String,String]});
}
