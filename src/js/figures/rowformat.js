import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,ruleLine,handle,setRange,tile} from '../explore.js';

export function format(n){
  const groups=Math.ceil(n/32);
  return {groups,size:groups*20,pad:32*groups-n};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,310,(c,w,h,[n])=>{
    const {groups,size,pad}=format(n),m=w/2;
    label(c,'One row   ·   '+groups+' groups',m,17);
    const g=Math.min((w-16)/8,48);
    for(let i=0;i<groups;i++){
      const x=m+(i%8-4)*g,y=45+Math.floor(i/8)*26;
      tile(c,x,y,(g-2)/5,20,'two',.85);
      tile(c,x+(g-2)/5,y,.8*(g-2),20,'one',i===groups-1?1:.3);
    }
    label(c,'Inside the last group',m,143);
    const q=Math.min((w-24)/16,20);
    for(let i=0;i<32;i++){
      const x=m+(Math.floor(i/2)-8)*q;
      tile(c,x,162+18*(i%2),q-2,16,i<32-pad?'one':'four',i<32-pad?.85:.32);
    }
    label(c,'Each vertical pair   ·   one byte',m,222);
    ruleLine(c,[18,251],[w-18,251]);
    drag(c,[18+(w-36)*(n-449)/95,251],'two',u=>setRange(fig,0,449+95*(u-18)/(w-36)));
    label(c,pad+' padded weights   ·   '+size+' bytes',m,285);
    return 'Data '+groups*16+' B including padding. Scales '+groups*4+' B. Effective <b>'+num(8*size/n,3)+' bits</b> per useful weight.';
  },{format:[String]});
}
