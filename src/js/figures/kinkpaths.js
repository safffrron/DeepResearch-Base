// The two negative signs on the lower path cancel in reverse mode.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { handle, label, pin, pointTo, ruleLine, setRange, tag } from '../explore.js';

export function rectify(x,k) {
  const slope=z=>z===0?k:z>0?1:0;
  const a=slope(x),b=slope(-x);
  return {y:Math.max(x,0)-Math.max(-x,0),a,b,back:a+b};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,366,(c,w,h,[raw],[choice])=>{
    const x=raw/10,k=Number(choice),{y,a,b,back}=rectify(x,k);
    const X=t=>w/2+t*(w/2-25),Y=t=>89-52*t;
    label(c,'Same output for every input',w/2,14,'ink-strong',14);
    ruleLine(c,[X(-1),89],[X(1),89]);ruleLine(c,[w/2,29],[w/2,148]);
    ruleLine(c,[X(-1),Y(-1)],[X(1),Y(1)],'one',2);
    // Pivot a short segment around the selected value to show the returned slope.
    const left=Math.max(-1,x-.32),right=Math.min(1,x+.32);
    ruleLine(c,[X(left),Y(y+back*(left-x))],[X(right),Y(y+back*(right-x))],'two',4);
    drag(c,[X(x),Y(y)],'one',px=>setRange(fig,0,10*(px-w/2)/(w/2-25)));
    label(c,'Trace the two paths backwards',w/2,170,'ink-strong',14);
    const leftX=30,rightX=w-30,mid=w/2,cy=242;
    for(const [j,val] of [a,b].entries()){
      const y0=cy+(j?31:-31),ink=val?'two':'ink-3';
      pointTo(c,[rightX-14,cy],[mid+43,y0],ink,1.7);
      pointTo(c,[mid-43,y0],[leftX+14,cy],ink,1.7);
      tag(c,(j?'R′(−x)':'R′(x)')+' = '+num(val,1),mid,y0,82,ink,28);
      if(j){
        label(c,'−1',(mid+43+rightX-14)/2,y0+16,'ink-2',11);
        label(c,'−1',(mid-43+leftX+14)/2,y0+16,'ink-2',11);
      }
    }
    tag(c,num(back,1),leftX,cy,42,back===1?'three':'four');
    tag(c,'1',rightX,cy,42,'one');
    tag(c,'Identity   1',mid-57,334,107,'one');
    tag(c,'Graph   '+num(back,1),mid+57,334,107,back===1?'three':'four');
    return 'x = '+num(x,1)+', output = '+num(y,1)+'. Backward sum '+num(a,1)+' + '+num(b,1)+' = <b>'+num(back,1)+'</b>. '+
      (x!==0?'One path carries the whole derivative.':back===1?'The two chosen halves happen to add to one.':'The function has slope 1 even here.');
  },{format:[a=>num(a/10,1)],action:i=>setRange(fig,0,[-1,0,1][i])});
}
