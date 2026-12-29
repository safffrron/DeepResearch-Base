// One square of the lattice halves a cutoff. Its exact signed area is ±ln 2.
import { color, num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, ruleLine, series, setRange, tile } from '../explore.js';

export const truncated = (m,n) => ({a:2**-m, b:2**-n, value:(n-m)*Math.LN2});
const fraction = n => n ? '1/'+2**n : '1';
const logUnits = d => d ? (d<0?'−':'+')+(Math.abs(d)>1?Math.abs(d)+' ':'')+'ln 2' : '0';

export default function(fig) {
  const drag=handle(fig);
  exhibit(fig, w=>w>=505?285:496,(c,w,h,[m,n])=>{
    const wide=w>=505, {a,b,value}=truncated(m,n);
    const centre=wide?w*.25:w/2, y0=wide?133:110;
    const R=Math.min(centre-14,130), scale=wide?5.3:4.8;
    label(c,'Signed areas',centre,17,'ink-strong',14);
    ruleLine(c,[centre-R-7,y0],[centre+R+7,y0]);
    ruleLine(c,[centre,y0-80],[centre,y0+80],'ink-3',1,true);
    for(const [s,end,ink] of [[-1,m,'two'],[1,n,'one']]){
      const at=v=>[centre+s*R*2**-v,y0-s*scale*2**v];
      for(let i=0;i<end;i++){
        const p=series(41,j=>at(i+j/40));
        const points=[[p[0][0],y0],...p,[p.at(-1)[0],y0]];
        curve(c,points,ink,1.1);
        c.save(); c.globalAlpha=i%2 ? .20 : .42;
        c.fillStyle=color(ink);
        c.fill();c.restore();
      }
      curve(c,series(121,i=>at(i/30)),ink,2);
      label(c,logUnits(s*end),centre+s*R*.6,y0+s*41,ink,14);
    }
    label(c,'Total   '+logUnits(n-m),centre,wide?247:216,'ink-strong',15);
    const x=wide?w*.75:w/2, top=wide?56:276, d=35;
    label(c,'Halvings of the two gaps',x,top-39,'ink-strong',14);
    const cell=(u,v)=>[x+(u-2)*d,top+(4-v)*d];
    for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
      const [u,v]=cell(i,j), ink=i===j?'ink-2':i>j?'two':'one';
      tile(c,u-16,v-16,32,32,ink,i===j ? .14 : .05+.065*Math.abs(j-i));
      label(c,(j>i?'+':'')+(j-i),u,v,ink);
    }
    const [u,v]=cell(m,n);
    ruleLine(c,[u-15,v-15],[u+15,v-15],'ink-strong',2);
    drag(c,[u+12,v-12],'ink-strong',(px,py)=>{
      setRange(fig,0,2+(px-12-x)/d);
      setRange(fig,1,4-(py+12-top)/d);
    });
    label(c,'n',x-99,top+70,'one',14);
    label(c,'↑',x-99,top+48,'one',16);
    label(c,'m   →',x,top+175,'two',14);
    label(c,'Each number multiplies ln 2',x,top+200);
    fig.querySelector('.button').disabled=Math.max(m,n)===4;
    return 'Left gap <b>a = '+fraction(m)+'</b>, right gap <b>b = '+fraction(n)+'</b>. '+
      'Sum <b>'+logUnits(n-m)+' = '+num(value,4)+'</b>. '+
      (m===n?'These cutoffs are symmetric.':'Halving both gaps preserves this discrepancy.');
  },{format:[fraction,fraction],action:(i,[m,n])=>{
    const [a,b]=i===0?[m+1,n+1]:i===1?[1,1]:[1,2];
    setRange(fig,0,a);setRange(fig,1,b);
  }});
}
