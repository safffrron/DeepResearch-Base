import {num} from '../kit.js';
import {exhibit,mean} from '../waymarks.js';
import {label,tag,ruleLine,pointTo,tile} from '../explore.js';

import {micros,joules} from './energywindows.js';
export function footprint(method){
  const packed=128*320,full=128*512*4;
  return {weights:method==='dense'?full:packed,workspace:method==='expand'?full:0};
}
export default function(fig){
  exhibit(fig,282,(c,w,h,[],[mode])=>{
    const {weights,workspace}=footprint(mode),m=w/2,mid=mode==='expand'?'Expand entire map':mode==='fused'?'Decode one group':'Read floats';
    label(c,'One request   ·   128 scores',m,17);
    for(let i=0;i<16;i++){
      const x=m+(i-7.5)*(w-30)/16;
      tile(c,x-5,46,10,mode==='dense'?28:13,'one',.69);
      ruleLine(c,[x,80],[m+(x-m)*.3,106],'one',1);
    }
    tag(c,mid,m,124,160,'one');
    if(workspace){
      for(let j=0;j<16;j++)tile(c,m+(j-8)*(w-32)/16,153,(w-32)/16-2,23,'two',.8);
    }else pointTo(c,[m,144],[m,180],'three',2);
    tag(c,'Dot products',m,201,135,'three');
    label(c,num(mean(micros(mode)),2)+' µs   ·   '+num(mean(joules(mode)),2)+' µJ',m,252,'ink-strong',15);
    return 'Active weight format <b>'+weights/1024+' KiB</b>. Full expansion buffer '+workspace/1024+' KiB. All tested labels agree.';
  });
}
