import { color, num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { label, ruleLine, handle, setRange, series, tile, tag, pin } from '../explore.js';

// All boxes have the same height and vertical extent. Work in horizontal pixels.
const centres=[10,47,84,121];
export const overlap=(x,u)=>Math.max(0,20-Math.abs(x-u))/(20+Math.abs(x-u));
export function score(rows,n) {
  if(!n)return null;
  let hits=0;
  const path=rows.map((hit,i)=>{
    hits+=Number(hit);
    return {hit,p:hits/(i+1),r:hits/n};
  });
  let best=0;
  for(let j=path.length-1;j>=0;j--)path[j].env=best=Math.max(best,path[j].p);
  const area=k=>path.reduce((s,a)=>s+(a.hit?a[k]/n:0),0);
  const grid=series(101,i=>path.find(a=>a.r>=i/100)?.env??0);
  return {path,raw:area('p'),env:area('env'),sampled:mean(grid),grid};
}
export function harbour(dx,tau,duplicate) {
  const boxes=[10,...(duplicate?[11]:[]),47+dx,86,null];
  const taken=new Set();
  const events=boxes.map(x=>{
    if(x===null)return {x,hit:false,name:'Empty sea'};
    const ious=centres.map(a=>overlap(a,x));
    let at=-1;
    ious.forEach((j,i)=>{if(!taken.has(i)&&j>=tau&&(at<0||j>ious[at]))at=i;});
    if(at>=0)taken.add(at);
    const name=at>=0?'Hit '+'ABCD'[at]:Math.max(...ious)>=tau?'Duplicate':'Poor fit';
    return {x,name,hit:at>=0};
  });
  return {events,...score(events.map(a=>a.hit),4)};
}

export default function(fig) {
  const drag=handle(fig);
  let duplicate=true;
  exhibit(fig,333,(c,w,h,[dx],[threshold])=>{
    const tau=Number(threshold), r=harbour(dx,tau,duplicate);
    const unit=(w-22)/131, X=u=>11+unit*u;
    label(c,'True boxes  ·  four boats',w/2,13);
    for(let j=0;j<4;j++){
      const x=X(centres[j]);
      tile(c,x-unit*10,32,20*unit,48,'three',.12);
      label(c,'ABCD'[j],x,56,'three');
      c.strokeStyle=color('three'); c.lineWidth=1.2;c.strokeRect(x-10*unit-2,30,20*unit+4,52);
    }
    for(const [i,e] of r.events.entries()){
      if(e.x===null)continue;
      const x=X(e.x);
      c.save();c.strokeStyle=color(e.hit?'one':'four');c.lineWidth=1.9;
      if(!e.hit)c.setLineDash([4,3]);
      c.strokeRect(x-10*unit,32,20*unit,48);c.restore();
      if(e.name!=='Duplicate')label(c,'#'+(i+1),x,95,'ink-2',11);
    }
    drag(c,[X(47+dx),32],'one',u=>setRange(fig,0,(u-11)/unit-47));
    const col=w/r.path.length;
    r.path.forEach((a,i)=>{
      const mid=col*(i+.5), ink=a.hit?'three':'four';
      tile(c,mid-col*.47,115,col*.94,66,ink,.1);
      label(c,'#'+(i+1),mid,127,ink,11);
      const name=r.events[i].name;
      const short={'Empty sea':'Sea','Poor fit':'Low IoU','Duplicate':'Copy'};
      label(c,(col<76?short[name]:null)??name,mid,147,ink,11);
      label(c,num(a.p,2),mid,168,'ink-strong',11);
    });
    const x=v=>12+(w-24)*v, y=v=>267-59*v;
    label(c,'Precision at each recall',w/2,196,'ink-2',11);
    ruleLine(c,[x(0),y(0)],[x(1),y(0)]);
    for(let i=0;i<4;i++){
      const a=r.path.filter(d=>d.hit)[i], u=x(i/4), v=x((i+1)/4);
      if(a){
        tile(c,u,y(a.p),v-u-1,y(0)-y(a.p),'one',.2,0);
        ruleLine(c,[u,y(a.env)],[v,y(a.env)],'two',2.5);
        pin(c,v,y(a.p),'one',3);
      } else label(c,'miss',.5*(u+v),y(.35),'four',11);
      label(c,(i+1)+'/4',.5*(u+v),280,'ink-2',11);
    }
    tag(c,'Raw '+num(r.raw,3),w*.24,311,Math.min(w*.46,130));
    tag(c,'Envelope '+num(r.env,3),w*.74,311,Math.min(w*.49,155),'two');
    return 'Box B · IoU <b>'+num(overlap(47,47+dx),3)+'</b> · Boat AP at 101 recalls <b>'+num(r.sampled,3)+'</b>. Buoy 0 · Whale skipped · Mean over two eligible classes <b>'+num(r.sampled/2,3)+'</b>.';
  },{format:[x=>x+' px'],action:i=>{
    if(i===0)duplicate=!duplicate;
    else {duplicate=true;setRange(fig,0,4);}
  }});
}
