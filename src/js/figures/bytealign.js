import {exhibit} from '../waymarks.js';
import {label,ruleLine,handle,setRange,tile} from '../explore.js';

export function arena(n,k){
  const raw=4*n,offset=8*Math.ceil(raw/8);
  return {raw,offset,total:offset+8*k};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,274,(c,w,h,[n,k],[mode])=>{
    const {raw,offset,total}=arena(n,k),m=w/2,start=mode==='pad'?offset:raw;
    label(c,'Dynamic allocation   ·   byte offsets',m,16);
    const g=Math.min(37,(w-32)/8),u=m-4*g;
    for(let i=0;i<32;i++){
      const a=4*i,x=u+(i%8)*g,y=43+Math.floor(i/8)*36;
      const ink=a<raw?'one':a<start?'two':a<start+8*k?start%8?'four':'three':'ink-3';
      tile(c,x,y,g-2,30,ink,ink==='ink-3'?.06:.2);
      label(c,a,x+g/2,y+15,ink,10);
      if(i%2===0)ruleLine(c,[x,y-2],[x,y+31],'ink-3',1);
    }
    label(c,'int ends at '+raw+'   ·   double starts at '+start,m,201);
    ruleLine(c,[24,239],[w-24,239]);
    drag(c,[24+(w-48)*(n-1)/14,239],'one',x=>setRange(fig,0,1+14*(x-24)/(w-48)));
    return (start%8?'<b>Misaligned.</b>':'<b>Aligned.</b>')+' Safe launch size '+total+' bytes including '+(offset-raw)+' padding bytes. Each box is four bytes.';
  },{format:[String,String]});
}
