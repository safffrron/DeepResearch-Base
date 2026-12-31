import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,tile} from '../explore.js';

export function budgets(threads,cap){
  const regs=cap===0?80:cap===1?64:48;
  const blocks=Math.min(32,Math.floor(2048/threads),Math.floor(65536/(threads*regs)));
  const spill=[0,2,6][cap],us={128:[92,81,105],256:[96,77,103],512:[127,83,118]}[threads][cap];
  return {blocks,regs,spill,us,threads:blocks*threads};
}
export default function(fig){
  exhibit(fig,271,(c,w,h,[],[t,b])=>{
    const {blocks,regs,spill,us,threads}=budgets(+t,+b),m=w/2;
    label(c,'Illustrative SM   ·   65,536 registers',m,17);
    const g=Math.min(36,(w-24)/8);
    for(let i=0;i<64;i++){
      const active=i<threads/32,block=Math.floor(i*32/t);
      tile(c,m+(i%8-4)*g,43+Math.floor(i/8)*16,g-3,13,active?(block%2?'three':'one'):'ink-3',active?.85:.16);
    }
    label(c,blocks+' blocks   ·   '+threads/32+' of 64 warp slots',m,193);
    label(c,'Synthetic run   '+us+' µs',m,232,'two',15);
    return regs+' registers per thread. '+num(100*threads/2048,1)+'% occupancy. Assumed spill pairs per thread '+spill+', or <b>'+8*spill+' bytes</b> of local instructions. Illustrative data only.';
  });
}
