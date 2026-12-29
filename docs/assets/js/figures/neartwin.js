import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, pin, tile, handle, setRange } from '../explore.js';

export function twins(s,e) {
  const c=Math.sqrt(1-s*s),total=(c-.2)/(c*c);
  const inside=Math.abs(e)<=s*total;
  const sum=inside?total:c+s*Math.abs(e)-.2;
  const diff=inside?e/s:Math.sign(e)*sum;
  return {sum,diff,w:[(sum+diff)/2,(sum-diff)/2],fit:[c*sum,s*diff],c};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,304,(c,w,h,[offset],[v])=>{
    const s=+v,e=offset/1000,a=twins(s,e),b=twins(s,-e);
    const pos=([u,v])=>[26+(w-52)*u/.92,224-164*v/.92];
    label(c,'Coefficient pairs',w/2,15);
    const origin=pos([0,0]);
    ruleLine(c,origin,pos([.92,0]));ruleLine(c,origin,pos([0,.92]));
    ruleLine(c,pos([a.sum,0]),pos([0,a.sum]),'ink-3',1.5,true);
    label(c,'w₂',25,41);label(c,'w₁',w-19,239);
    pin(c,...pos(b.w),'two',6);
    pin(c,...pos(a.w),'one',4.5);
    const x=t=>w/2+t*(w-48)/.16;
    tile(c,x(-Math.min(.08,s*(a.c-.2)/(a.c*a.c))),257,x(Math.min(.08,s*(a.c-.2)/(a.c*a.c)))-x(-Math.min(.08,s*(a.c-.2)/(a.c*a.c))),14,'three',.18);
    ruleLine(c,[x(-.08),264],[x(.08),264]);
    pin(c,x(-e),264,'two',5);
    drag(c,[x(e),264],'one',u=>setRange(fig,0,Math.round((u-w/2)*160/(w-48))));
    label(c,'Response perturbation ±'+num(Math.abs(e),3),w/2,289);
    return 'Blue fit ('+a.w.map(u=>num(u,3)).join(', ')+'). Amber reverses the perturbation. Distance between coefficients <b>'+
      num(Math.SQRT2*Math.abs(a.diff),3)+'</b>, between fitted vectors <b>'+num(2*Math.abs(a.fit[1]),4)+
      '</b>. Prediction gap on a new row (1, −1) is '+num(2*Math.abs(a.diff),3)+'.';
  },{format:[d=>num(d/1000,3)],action(i,[d]){setRange(fig,0,i===0?-d:0);}});
}
