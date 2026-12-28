import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { bits, info, plot, spot, stroke } from '../press.js';

export function decomposition(a,q) {
  const distortion=bits(q,a),rate=info(q,.5);
  return {distortion,rate,gap:info(q,a)};
}
export default function(fig) {
  exhibit(fig,218,(c,w,h,[u,v])=>{
    const a=u/100,q=v/100,{x,y,trace}=plot(c,w,h,[0,1,0,7],'q = 0','q = 1');
    const {distortion:d,rate:r,gap:g}=decomposition(a,q);
    trace(t=>bits(t,a),'two'); trace(t=>info(t,.5),'three');trace(t=>1+info(t,a),'one');
    stroke(c,[x(a),y(0)],[x(a),y(1)],'ink-3',1,true);spot(c,x(a),y(1),'ink-strong');
    spot(c,x(q),y(1+g),'one',5);
    return 'Reconstruction <b>'+num(d,3)+'</b> + rate <b>'+num(r,3)+'</b> = '+num(d+r,3)+' bits. The observation costs one bit. The gap is <b>'+num(g,3)+'</b>.';
  },{format:[v=>v+'%',v=>v+'%']});
}
