import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, curve, pin, ruleLine, series, handle, setRange } from '../explore.js';

export const loss=(x,m)=>1+x**3+m*Math.max(0,x);
export function probe(x,h,mode){
  const left=loss(x-h,mode==='flip'?0:2),right=loss(x+h,2),mid=loss(x,2);
  const slope=3*x*x+(x>0?2:0);
  return {left,right,fd:(right-left)/(2*h),back:mode==='bug'?3*x*x:slope,
    below:(mid-loss(x-h,2))/h,above:(right-mid)/h};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,314,(c,w,h,[u,k],[mode])=>{
    const x=u/100,d=10**(-k),q=probe(x,d,mode);
    const X=v=>18+(w-36)*(v+.5),Y=v=>181-105*(v-.8);
    label(c,'Two probes · one derivative',w/2,14);
    ruleLine(c,[X(0),32],[X(0),190],'ink-3',1,true);
    for(const m of [0,2])curve(c,series(151,i=>[X(i/150-.5),Y(loss(i/150-.5,m))]),m?'one':'ink-3',2.1);
    const a=[X(x-d),Y(q.left)],b=[X(x+d),Y(q.right)];
    ruleLine(c,a,b,'two',2.6);
    for(const p of [a,b])pin(c,...p,'two',4);
    const tangent=t=>[X(x+t),Y(loss(x,2)+q.back*t)];
    ruleLine(c,tangent(-.08),tangent(.08),'three',2);
    drag(c,[X(x),Y(loss(x,2))],'one',s=>setRange(fig,0,Math.round(100*((s-18)/(w-36)-.5))));
    label(c,'Mismatch over step size',w/2,208);
    const scale=i=>21+(w-42)*(i-1)/11;
    ruleLine(c,[scale(1),278],[scale(12),278]);
    for(let j=1;j<=12;j++){
      const z=probe(x,10**-j,mode),err=Math.abs(z.fd-z.back);
      pin(c,scale(j),275-3.8*(Math.log10(Math.min(1e3,Math.max(1e-10,err)))+10),j===k?'two':'one',j===k?5:2.6);
    }
    for(const v of [1,5,9,12])label(c,'10⁻'+String(v).replace(/\d/g,a=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[a]),scale(v),296);
    const fmt=v=>Math.abs(v)>999?v.toExponential(2):num(v,6);
    return 'Central '+fmt(q.fd)+' · backward <b>'+fmt(q.back)+'</b>. One-sided slopes on the kept branch, left '+fmt(q.below)+
      ', right '+fmt(q.above)+'. '+(x===0?'At the corner the two one-sided derivatives differ.':'Absolute gap '+Math.abs(q.fd-q.back).toExponential(2)+'.');
  },{format:[u=>num(u/100),v=>'1e−'+v],action(i){setRange(fig,0,[0,20,-20][i]);}});
}
