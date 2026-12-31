import {exhibit} from '../waymarks.js';
import {label,series,tag,pin,ruleLine,handle,setRange,tile} from '../explore.js';

export function replay(kind){
  // A, B and C begin with the same live predictions. Labels arrive seven days later.
  const rows=series(20,j=>{
    const i=(j*7)%20,mid=i>=4&&i<8;
    const raw=i<4?90:mid?(kind==='bug'?45:90):24;
    const live=kind==='bug'&&mid?raw*2:raw;
    const truth=i<4||(mid&&kind==='new');
    return {raw,live,truth,pred:live>=60,fixed:raw>=60};
  });
  const n=field=>rows.filter(field).length;
  return {rows,pos:n(a=>a.pred),mismatch:n(a=>a.raw!==a.live),bad:n(a=>a.pred!==a.truth),old:n(a=>a.fixed!==a.truth)};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,343,(c,w,h,[idx],[world,phase])=>{
    const {rows,pos,mismatch,bad,old}=replay(world),m=w/2;
    const end=phase==='late',paired=phase!=='now',selected=rows[idx-1];
    const gap=Math.min(28,(w-32)/20),X=i=>m+(i-9.5)*gap;
    label(c,'High scores   ·   4 before, '+pos+' today',m,18);
    const lines=[['As served',true,'pred'],['Replay at event time',paired,'fixed'],['Labels after 7 days',end,'truth']];
    lines.forEach(([t,shown,key],j)=>{
      const y=71+j*70;
      label(c,t,m,y-24,shown?'ink-strong':'ink-3');
      rows.forEach((a,i)=>{
        const ink=!shown?'ink-3':a[key]?'one':'ink-2';
        tile(c,X(i)-gap*.4,y-11,gap*.8,22,ink,shown&&a[key]?.9:.16);
        if(shown&&j&&a[key]!==a.pred)pin(c,X(i),y,'four',3.2);
      });
    });
    const u=X(idx-1);
    ruleLine(c,[u,58],[u,249],'two',1.4);
    drag(c,[u,250],'two',a=>setRange(fig,0,1+(a-X(0))/gap));
    label(c,'Request '+idx+'   ·   served '+selected.live+(paired?'   ·   replay '+selected.raw:''),m,285);
    tag(c,end?'Label   '+(selected.truth?'yes':'no'):paired?'Replay available':'Labels pending',m,316,164,end?'one':'two');
    return 'Today’s positive rate is <b>'+5*pos+'%</b>. '+(paired?mismatch+' feature mismatches. ':'Replay the same requests to test preprocessing. ')+(end?'Live errors <b>'+bad+'/20</b>. Old transform errors '+old+'/20.':'No outcome comparison yet.');
  },{format:[String]});
}
