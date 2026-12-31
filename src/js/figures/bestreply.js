import {num,color} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,ruleLine,pointTo,pin,handle,setRange,tile} from '../explore.js';

export function gains(x,y,team){
  const v=2*x*y+(1-x)*(1-y);
  const lo=Math.min(2*x,1-x),hi=Math.max(2*y,1-y);
  return {v,lo,hi,row:hi-v,col:team?Math.max(2*x,1-x)-v:v-lo};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig, w=>Math.min(w-56,304)+107,(c,w,h,[a,b],[kind])=>{
    const team=kind==='team',x=a/60,y=b/60,{v,row,col,lo}=gains(x,y,team);
    const s=h-107,X=t=>(w-s)/2+t*s,Y=t=>41+s-t*s;
    label(c,'Buyer chooses Blue   ↑',w/2,13);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      tile(c,X(i/3),Y(j?1:1/3),s*(i+1)/3,s*(j+1)/3,i===j?'three':'two',.065);
      const u=X(i?2/3:1/6),t=Y(j?2/3:1/6),r=Math.min(19,s/10);
      const dx=j?1:-1,dy=(i?1:-1)*(team?-1:1);
      pointTo(c,[u-dx*r,t],[u+dx*r,t],'one',1.7);
      pointTo(c,[u,t-dy*r],[u,t+dy*r],'two',1.7);
    }
    for(const v of [0,1/3,1]){
      ruleLine(c,[X(v),Y(0)],[X(v),Y(1)],'ink-3',1,v===1/3);
      ruleLine(c,[X(0),Y(v)],[X(1),Y(v)],'ink-3',1,v===1/3);
      const t=v===1/3?'⅓':String(v);
      label(c,t,X(v),Y(0)+18);
      label(c,t,X(0)-17,Y(v));
    }
    for(const t of team?[0,1/3,1]:[1/3]){
      c.beginPath();c.arc(X(t),Y(t),12,0,2*Math.PI);c.lineWidth=2;c.strokeStyle=color('three');c.stroke();
    }
    const u=X(x),t=Y(y);
    if(row>1e-8)ruleLine(c,[u,t],[X(y>1/3?1:0),t],'one',3);
    if(col>1e-8)ruleLine(c,[u,t],[u,Y((x>1/3)===team?1:0)],'two',3);
    drag(c,[u,t],'ink-strong',(m,n)=>{
      setRange(fig,0,60*(m-X(0))/s);setRange(fig,1,60*(Y(0)-n)/s);
    });
    label(c,'Shop chooses Blue   →',w/2,h-21,'one');
    return 'Shop earns <b>'+num(v,3)+'</b>. Buyer earns '+num(team?v:-v,3)+'. Possible gains from switching alone are '+num(row,3)+' and '+num(col,3)+'. '+(row+col<1e-8?'<b>Nash equilibrium.</b> ':'')+'Shop’s guaranteed floor '+num(lo,3)+'.';
  },{format:[0,1].map(()=>v=>v===20?'⅓':num(v/60)),action:i=>{
    const [x,y]=[[60,60],[0,0],[20,20],[60,0]][i];
    setRange(fig,0,x);setRange(fig,1,y);
  }});
}
