import {exhibit} from '../waymarks.js';
import {label,ruleLine,pin,pointTo,handle,setRange,tile} from '../explore.js';

export function edge(R,C,by,bx){
  const rows=Math.min(32,R-by*32),cols=Math.min(32,C-bx*32);
  const moves=[];
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    if(y<cols&&x<rows){
      const r=32*by+x,c=32*bx+y;
      moves.push({r,c,src:r*C+c,dst:c*R+r});
    }
  }
  return {rows,cols,moves};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,360,(c,w,h,[n],[mode])=>{
    const [by,bx]=({corner:[1,2],right:[0,2],bottom:[1,0],full:[0,0]})[mode];
    const {rows,cols,moves}=edge(35,67,by,bx),m=w/2;
    const idx=Math.round(n*(moves.length-1)/100),{r,c:col,src,dst}=moves[idx];
    const side=Math.min(144,(w-44)/2),step=side/32;
    label(c,'Tile ('+by+', '+bx+')   ·   '+rows+' × '+cols+' live',m,18);
    for(const j of [0,1]){
      const left=j?m+14:m-14-side,top=56;
      const X=j?r%32:col%32,Y=j?col%32:r%32;
      const ink=j?'two':'one';
      tile(c,left,top,side,side,'ink-3',.11);
      tile(c,left,top,step*(j?rows:cols),step*(j?cols:rows),ink,.42,0);
      for(let i=0;i<32;i+=8)ruleLine(c,[left,top+i*step],[left+side,top+i*step],'ink-3',.5,true);
      pin(c,left+(X+.5)*step,top+(Y+.5)*step,ink,4.6);
      label(c,j?'Output':'Input',left+side/2,39,ink);
      label(c,j?'('+col+', '+r+')':'('+r+', '+col+')',left+side/2,top+side+20,ink);
    }
    pointTo(c,[m-10,56+side/2],[m+10,56+side/2],'ink-2');
    label(c,'A['+src+']   →   B['+dst+']',m,249,'ink-strong',14);
    ruleLine(c,[23,286],[w-23,286]);
    drag(c,[23+(w-46)*n/100,286],'two',x=>setRange(fig,0,100*(x-23)/(w-46)));
    label(c,'Producer ('+(col%32)+', '+r%8+')    consumer ('+r%32+', '+col%8+')',m,328,'ink-2',11);
    return '<b>'+moves.length+' writes</b> out of 1,024 positions. All 256 threads reach the barrier. Thread pairs are (x, y) within a 32 × 8 block.';
  },{format:[v=>v+'%'],action:i=>setRange(fig,0,i?0:100)});
}
