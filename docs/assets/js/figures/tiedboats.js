import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { series, handle, setRange, label, ruleLine, tile, tag } from '../explore.js';

// Two four-column hulls side by side. The seam changes the ID and nothing else.
export const hulls=series(40,i=>{
  const x=i%8, y=Math.floor(i/8);
  return (y===0||y===4)&&(x%4===0||x%4===3)?0:1+(x>=4);
});
export function fleet(seam,rescue,ghost) {
  const pred=hulls.map((v,i)=>v?1+(i%8>=seam):0);
  const ids=[...new Set(pred.filter(Boolean))];
  const iou=[1,2].map(a=>ids.map(b=>{
    let both=0,either=0;
    hulls.forEach((v,i)=>{both+=Number(v===a&&pred[i]===b);either+=Number(v===a||pred[i]===b);});
    return both/either;
  }));
  // Above half, two disjoint masks cannot both match the same mask.
  const hits=iou.flat().filter(v=>v>.5).length;
  const rows=[[32,32,32],[4,rescue?4:0,rescue?4:0],[0,0,0],[0,ghost?4:0,0]];
  const dice=rows.map(([a,b,u])=>a+b?2*u/(a+b):null);
  const pooled=2*rows.reduce((s,v)=>s+v[2],0)/rows.reduce((s,[a,b])=>s+a+b,0);
  return {pred,ids,iou,hits,rows,dice,pooled,all:mean(dice.map(v=>v??1)),skip:mean(dice.filter(v=>v!==null))};
}
export default function(fig) {
  const drag=handle(fig);
  let rescue=false, ghost=true;
  exhibit(fig,323,(c,w,h,[seam])=>{
    const q=fleet(seam,rescue,ghost), size=Math.min((w-40)/16,24);
    const y=33, bottom=y+5*size, left=w*.75-size*4;
    [hulls,q.pred].forEach((grid,j)=>{
      const mid=w*(.25+j*.5);
      label(c,j?'Your partition':'Two boats',mid,14,'ink-strong');
      grid.forEach((v,i)=>{
        const x=mid+(i%8-4)*size,b=y+Math.floor(i/8)*size;
        tile(c,x+1,b+1,size-2,size-2,['ink-3','one','two'][v],v?.85:.12,2);
        if(v && size>17) label(c,String(v),x+size/2,b+size/2,'paper',10);
      });
    });
    const x=left+seam*size;
    ruleLine(c,[x,y-5],[x,bottom+11],'ink-strong',2);
    drag(c,[x,bottom+10],'one',u=>setRange(fig,0,(u-left)/size));
    const b=(bottom+215)/2+4;
    tag(c,'Dice  1.00',w*.25,b,Math.min(130,w*.44),'three');
    tag(c,q.hits+' of 2 matched',w*.75,b,Math.min(146,w*.48),'one');
    label(c,'Four scenes  ·  foreground Dice',w/2,226);
    q.rows.forEach(([a,p],i)=>{
      const mid=(i+.5)*w/4;
      for(const d of [-1,1])for(let k=0;k<4;k++){
        const on=d<0?a:p;
        tile(c,mid+d*12+(k%2-1)*9,245+Math.floor(k/2)*9,8,8,
          !on?'ink-3':d===1&&a!==p?'four':'one',on?.82:.16,1);
      }
      label(c,['Pair','Dinghy','Sea','Buoy'][i],mid,279,'ink-2',11);
      label(c,q.dice[i]===null?'0 / 0':num(q.dice[i],2),mid,300,q.dice[i]===0?'four':'ink-strong');
    });
    return 'Seam '+seam+' · '+q.ids.length+' proposed · Best IoU per boat <b>'+q.iou.map(row=>num(Math.max(...row),3)).join(' / ')+'</b>. Pooled <b>'+num(q.pooled,3)+'</b> · Mean with empty = 1 <b>'+num(q.all,3)+'</b> · Skip empty pairs <b>'+num(q.skip,3)+'</b>.';
  },{action:i=>{
    if(i===0)setRange(fig,0,4);
    if(i===1)rescue=!rescue;
    if(i===2)ghost=!ghost;
  }});
}
