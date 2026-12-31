import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,tag,pointTo,ruleLine,pin,handle,setRange} from '../explore.js';

// Nanoseconds, in trial order. Checked against tools/depth/memory35.csv.
export const times={
  dense:[2765750, 2952791, 3342250, 2735291, 3289333, 2721583, 2719292, 2885208, 2735000],
  linear:[2923375, 2854333, 2830708, 2490833, 2411959, 2422250, 2468250, 2391208, 2463458],
  ring1:[135263417, 107423333, 111611917, 107578667, 106897250, 111733500, 112459500, 108081167, 106694166],
  ring16:[8340708, 8248584, 8316875, 8707750, 8198125, 9157500, 8689584, 9081625, 8200167],
  ring2:[64856667, 53393750, 54783167, 54345916, 56936666, 54311875, 54708542, 56731750, 55000708],
  ring4:[33744625, 27854958, 27825666, 27917000, 31086375, 28781166, 27839708, 29535666, 27982209],
  ring8:[15065500, 15019625, 15105542, 15781333, 16457666, 16261625, 16043000, 15805333, 15147500],
  scale:[5684541, 4490583, 5473042, 5727084, 4454000, 5645292, 4799917, 4907750, 5695542],
  triad:[7706042, 8561458, 7396250, 7681750, 8079375, 7706208, 8599292, 8116042, 7673458],
};
export const median=name=>times[name].slice().sort((a,b)=>a-b)[4];
export const traffic=(name,fill=false)=>({dense:1,scale:2,triad:3}[name]+Number(fill&&name!=='dense'))*2**27;

export default function(fig){
  const drag=handle(fig);
  exhibit(fig,330,(c,w,h,[t],[name,assumption])=>{
    const rows=times[name],dt=rows[t-1],bytes=traffic(name),hyp=assumption==='fetch',m=w/2;
    const streams=['x in'];
    if(name==='triad')streams.push('y in');
    if(hyp&&name!=='dense')streams.push('z fill');
    if(name!=='dense')streams.push('z out');
    label(c,'128 MiB per array',m,15);
    const x=48,u=w-48;
    for(const [j,what] of streams.entries()){
      const y=62+j*32+(4-streams.length)*16,out=what==='z out',ink=out?'two':what==='z fill'?'four':'one';
      const a=out?u:x,b=out?x:u;
      const dir=Math.sign(b-a);
      ruleLine(c,[a,y],[m-dir*32,y],ink,2);
      pointTo(c,[m+dir*32,y],[b,y],ink,2);
      label(c,what,m,y,ink);
    }
    tag(c,'RAM',36,41,55,'ink-2',23);tag(c,'Core',w-36,41,55,'ink-2',23);
    label(c,'All nine times   ·   ms',m,199);
    const y=ms=>280-64*ms/10;
    ruleLine(c,[28,y(median(name)/1e6)],[w-28,y(median(name)/1e6)],'ink-3',1,true);
    const X=i=>28+(w-56)*i/8;
    rows.forEach((v,i)=>{
      pin(c,X(i),y(v/1e6),'one',3.7);
      label(c,i+1,X(i),296,'ink-2',10);
    });
    drag(c,[X(t-1),y(dt/1e6)],'two',a=>setRange(fig,0,1+(a-28)*8/(w-56)));
    label(c,'Trial '+t+'   ·   '+num(dt/1e6,3)+' ms   ·   '+num(bytes/dt,2)+' GB/s',m,319);
    return 'At the median, useful bandwidth is <b>'+num(bytes/median(name),2)+' GB/s</b>. '+(hyp&&name!=='dense'?'A full extra read of z would imply '+num(traffic(name,true)/median(name),2)+' GB/s. That is a traffic hypothesis.':'Useful bytes count each input and output once.');
  },{format:[String]});
}
