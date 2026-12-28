import {num} from '../kit.js';
import {centred,exhibit} from '../waymarks.js';
import {plot,spot,stroke} from '../press.js';
import {power} from '../letters.js';
export const dot=(r,j,scale=1)=>Math.cos(r*10000**(-j/8)/scale);
export default function(fig) {
  exhibit(fig,223,(c,w,h,[j,k,m])=>{
    const scale=2**k, d=m/100*scale*16,n=16*scale,{x,y,trace}=plot(c,w,h,[0,n,-1,1],'Same place',n+' places');
    trace(t=>dot(t,j),'one');trace(t=>dot(t,j,scale),'two');
    stroke(c,[x(16),y(-1)],[x(16),y(1)],'ink-3',1,true);
    for(const [v,ink] of [[1,'one'],[scale,'two']]) spot(c,x(d),y(dot(d,j,v)),ink,4);
    centred(c,'Rotated dot product',w/2,10);
    return 'At distance <b>'+num(d,2)+'</b>, ordinary '+num(dot(d,j),3)+', compressed '+num(dot(d,j,scale),3)+'. Adjacent phase change falls from '+num(10000**(-j/8),5)+' to '+num(10000**(-j/8)/scale,5)+' radians.';
  },{format:[String,power,String]});
}
