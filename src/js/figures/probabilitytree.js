import { color, num, say } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { boards, board, stroke, spot, pct } from '../press.js';
import { randomFrom } from '../maze.js';

export default function(fig) {
  let seed=11;
  exhibit(fig,300,(c,w,h,[f],[mode])=>{
    const rand=randomFrom('draw'+seed),d=rand()<.5?-1:1,k=rand()<.5?1:-1;
    const e=mode==='free' ? .5 : f/100, bad=rand()<e;
    const r=Math.min(w/18,24);
    const pos=(n,i,j)=>[w*(i+.5)/n,22+j*76];
    const tag=(name,[x,y],ink)=>{
      c.fillStyle=color('panel');c.fillRect(x-21,y-26,42,17);
      centred(c,name,x,y-17,ink);
    };
    centred(c,'Start',w/2,10);
    for (let i=0;i<2;i++){
      const a=pos(2,i,1),on=i===(d===1?1:0);
      stroke(c,[w/2,25],a,on?'one':'ink-3',on?2.6:1);spot(c,...a,on?'one':'ink-3');
      tag(i?'Right':'Left',a,'ink-strong');
    }
    boards.forEach(([u,v,s])=>{
      const ix=(u===1?2:0)+(v===1?0:1),a=pos(4,ix,2),on=u===d&&v===k;
      stroke(c,pos(2,ix>>1,1),a,on?'one':'ink-3',on?2.6:1);
      for(let j=0;j<2;j++){
        const b=pos(8,ix*2+j,3),hot=on&&(!!j===bad);
        stroke(c,a,b,hot?'one':'ink-3',hot?2.6:1);
        board(c,[u,v,j?-s:s],...b,r);
        centred(c,num(25*(j?e:1-e),1),b[0],b[1]+r*.7+15,hot?'one':'ink-2',w<400?10:12);
      }
      spot(c,...a,on?'one':'ink-3'); tag(v>0?'Blue':'Amber',a,v>0?'one':'two');
    });
    say(c,'Probability of each finished sign (%)',w/2,h-9,{align:'center',size:12});
    return 'This draw gives <b>'+(k>0?'blue':'amber')+', '+(d>0?'right':'left')+', '+((bad?-1:1)*d*k>0?'solid':'broken')+'</b>. The chance of this exact sign is '+pct((bad?e:1-e)/4)+'.';
  },{format:[v=>v+'%'],action:()=>{seed++;}});
}
