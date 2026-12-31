import {exhibit} from '../waymarks.js';
import {label,ruleLine,pointTo,tile} from '../explore.js';

export function capacity(g,live){
  const resident=128/g,peak=resident+4+2*live;
  return {resident,peak,traffic:48*(g-1)/g+(g===4?4:0)};
}
export default function(fig){
  exhibit(fig,319,(c,w,h,[live],[group])=>{
    const g=+group,{resident,peak,traffic}=capacity(g,live),m=w/2;
    label(c,'Eight ranks   ·   two hosts',m,14);
    const gap=Math.min((w-16)/4,92);
    for(let col=0;col<4;col++){
      const x=m+(col-1.5)*gap;
      if(g===4)ruleLine(c,[x,79],[x,136],'two',2,true);
      for(let row=0;row<2;row++){
        const y=59+100*row,rank=4*row+col;
        label(c,'R'+rank,x,y-18);
        for(let j=0;j<8;j++){
          const owned=Math.floor(j*g/8)===rank%g;
          tile(c,x-gap*.42+gap*.105*j,y,gap*.105-1,20,owned?'one':'ink-3',owned?.94:.14,1);
        }
      }
    }
    if(g===8)pointTo(c,[m-1.5*gap,83],[m+1.5*gap,129],'one',2);
    label(c,g===8?'One ring across hosts':'Pairs synchronise like shards',m,204);
    const q=Math.min(13,(w-36)/20);
    for(let i=0;i<40;i++){
      const active=i<peak,ink=i<resident?'one':i<resident+4?'ink-2':'two';
      tile(c,m+q*(i%20-10),232+Math.floor(i/20)*17,q-2,13,active?ink:'ink-3',active?.87:.12);
    }
    label(c,peak+' GB   /   40 GB',m,292,peak>40?'four':'ink-strong',14);
    return 'Per rank <b>'+resident+' GB</b> persistent. '+traffic+' GB sent per update. '+(peak>40?'Over budget by '+(peak-40)+' GB.':(40-peak)+' GB left after materialisation.');
  },{format:[String]});
}
