import {num,arrow,color} from '../kit.js';
import {exhibit,centred,seq} from '../waymarks.js';
import {stroke,path,spot} from '../press.js';
export function ellipse(n,m,k){
  const a=n+1,b=m+1,mu=[.6*n/a,.4*m/b],t=k*Math.PI/180,u=Math.cos(t),v=Math.sin(t);
  const mean=u*mu[0]+v*mu[1],r=Math.sqrt(u*u/a+v*v/b);
  return {mu,mean,r,tip:[mu[0]+u/(a*r),mu[1]+v/(b*r)],u,v};
}
export default function(fig) {
  exhibit(fig,268,(c,w,h,[n,m,k])=>{
    const {mu,mean,r,tip,u,v}=ellipse(n,m,k);
    const d=Math.min(w-34,204)/2,x=a=>w/2+a*d,y=b=>135-b*d;
    stroke(c,[x(-1),y(0)],[x(1),y(0)]);
    stroke(c,[x(0),y(-1)],[x(0),y(1)]);
    centred(c,'Context direction and uncertainty',w/2,12);
    path(c,seq(181,i=>{
      const t=2*Math.PI*i/180;
      return [x(mu[0]+Math.cos(t)/Math.sqrt(n+1)),y(mu[1]+Math.sin(t)/Math.sqrt(m+1))];
    }),'one',2);
    arrow(c,[x(0),y(0)],[x(.88*u),y(.88*v)],color('three'));
    spot(c,x(mu[0]),y(mu[1]),'one',4);spot(c,x(tip[0]),y(tip[1]),'two',5);
    centred(c,'Blue estimate, amber optimiser',w/2,255);
    return 'Prediction <b>'+num(mean,3)+'</b> plus directional bonus '+num(r,3)+' gives index <b>'+num(mean+r,3)+'</b>.';
  },{format:[String,String,v=>v+'°']});
}
