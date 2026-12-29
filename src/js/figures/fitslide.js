// X has two identical columns. Every point on the fitted line gives Xβ=(3,6,9).
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, setRange } from '../explore.js';

export function fit(u,shift) {
  const v=3-u;
  return {v,norm:Math.hypot(u,v),predict:u+shift*v};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,w=>w>=500?298:479,(c,w,h,[a],[where])=>{
    const u=a/10, shift=Number(where), {v,norm,predict}=fit(u,shift);
    const wide=w>=500,w0=wide?w/2:w;
    const x0=w0/2, R=Math.min((w0-45)/5,34), X=t=>x0+(t-1.5)*R,Y=t=>127-(t-1.5)*R;
    label(c,'All best coefficients',x0,17,'ink-strong',14);
    ruleLine(c,[X(-1.15),Y(0)],[X(4.15),Y(0)]);
    ruleLine(c,[X(0),Y(-1.15)],[X(0),Y(4.15)]);
    label(c,'u',X(4.15),Y(0)+12);label(c,'v',X(0)-14,Y(4));
    ruleLine(c,[X(-1),Y(4)],[X(4),Y(-1)],'one',2);
    ruleLine(c,[X(0),Y(0)],[X(u),Y(v)],'ink-3',1.5,true);
    pin(c,X(1.5),Y(1.5),'three',5);
    drag(c,[X(u),Y(v)],'one',(x,y)=>setRange(fig,0,10*(1.5+((x-x0)+(y-127))/(2*R))));
    label(c,'('+num(u,1)+', '+num(v,1)+')   ·   length '+num(norm,2),x0,244,'one');
    const cx=wide?w*.75:w/2,y0=wide?16:274, step=Math.min(57,(w0-50)/3);
    label(c,'Training predictions',cx,y0,'ink-strong',14);
    const px=i=>cx+(i-1)*step,py=t=>y0+138-12*t;
    curve(c, [3,6,9].map((b,i)=>[px(i),py(b)]),'one',2);
    [1,7,9].forEach((b,i)=>{
      ruleLine(c,[px(i),py(b)],[px(i),py(3+3*i)],'two',2,true);
      pin(c,px(i),py(b),'two',5);pin(c,px(i),py(3+3*i),'one',3);
      label(c,String(3+3*i),px(i),y0+146,'one');
    });
    label(c,'New row (1, '+shift+')   →   '+num(predict,1),cx,y0+184,'ink-strong',15);
    return 'Each fit has squared residual <b>5</b>. The new prediction is <b>'+num(predict,1)+'</b>. '+
      (shift?'Both columns still move together.':'This row distinguishes the two columns.');
  },{format:[x=>num(x/10,1)],action:i=>setRange(fig,0,[0,15,30][i])});
}
