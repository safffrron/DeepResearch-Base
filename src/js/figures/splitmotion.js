import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { series, handle, setRange, label, ruleLine, curve, pin, tag } from '../explore.js';

export function pairing(r,u){
  const V=1-2*(1-r)*u*(1-u),cov=(2*u-1)*(1-r);
  const variance=(1-r*r)/V,energy=cov*cov/V;
  const confusion=Math.sqrt(1-r*r)*Math.acos(r);
  return {V,variance,energy,confusion,bending:2*(1-r)-confusion};
}
export default function(fig){
  const grip=handle(fig);
  exhibit(fig,w=>w<490?451:288,(c,w,h,[rho,t])=>{
    const r=rho/100,u=t/100,at=pairing(r,u),narrow=w<490;
    const mid=narrow?w/2:w*.245, rw=narrow?w/2-19:w*.245-15;
    const X=v=>mid+(2*v-1)*rw,Y=y=>116-36*y;
    const times=series(121,i=>i/120);
    label(c,'Velocity at one position',mid,13,'ink-strong');
    ruleLine(c,[X(0),Y(0)],[X(1),Y(0)]);
    const a=Math.sqrt(at.V), speed=(2*u-1)*(1-r)/a;
    for(const k of [-1,0,1]){
      const v=speed+k*Math.sqrt(at.variance);
      ruleLine(c,[X(0),Y(a-u*v)],[X(1),Y(a+(1-u)*v)],'two',k?1.6:1,true);
    }
    for(const z of [-1,1])curve(c,times.map(s=>[X(s),Y(z*Math.sqrt(pairing(r,s).V))]),'one',z===1?3:1.3);
    ruleLine(c,[X(u),37],[X(u),194],'ink-3',1,true);
    grip(c,[X(u),Y(a)],'one',x=>setRange(fig,1,100*(x-X(0))/(2*rw)));
    label(c,'Source',X(0)+15,206,'ink-2',11);label(c,'Target',X(1)-14,206,'ink-2',11);
    const x0=narrow?w/2:w*.75, y0=narrow?223:0;
    const x=s=>x0+(2*s-1)*rw,y=v=>y0+150-29*v;
    label(c,'Squared speeds over time',x0,y0+13,'ink-strong');
    ruleLine(c,[x(0),y(0)],[x(1),y(0)]);
    for(const [k,ink] of [['variance','two'],['energy','one']]){
      curve(c,times.map(s=>[x(s),y(pairing(r,s)[k])]),ink);
      pin(c,x(u),y(at[k]),ink,3.8);
    }
    ruleLine(c,[x(u),y(4)],[x(u),y(0)],'ink-3',1,true);
    label(c,'Conditional variance  '+num(at.variance,3),x0,y0+171,'two',11);
    label(c,'Mean squared field  '+num(at.energy,3),x0,y0+190,'one',11);
    if(!narrow){
      tag(c,'Integrated variance  '+num(at.confusion,3),mid,249,198,'two');
      tag(c,'Path cost  '+num(at.bending,3),x0,249,174,'one');
    }
    return 'Correlation '+num(r,2)+' · Time '+num(u,2)+' · Integrated conditional variance <b>'+num(at.confusion,4)+'</b> + departure from constant velocity <b>'+num(at.bending,4)+'</b> = '+num(2*(1-r),4)+'.';
  },{format:[v=>num(v/100,2),v=>num(v/100,2)],action:i=>{setRange(fig,0,[0,90,100][i]);setRange(fig,1,50);}});
}
