import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, pin, tile, handle, setRange } from '../explore.js';

export function cohort(sort, gain) {
  const points=[];
  for(let i=0;i<80;i++){
    const original=(i-39.5)/40;
    for(const skilled of [0,1]){
      const moved=sort&&skilled&&original<0&&original>-.2;
      const x=moved?-original:original, pre=6*skilled;
      points.push({x,original,moved,pre,after:4+pre+2*x+3*Math.max(x,0)**2+(x>0?gain:0)});
    }
  }
  return points;
}
export function fitSide(points,h,right,key) {
  const a=points.filter(p=>Math.abs(p.x)<=h&&(p.x>0)===right);
  const mean=f=>a.reduce((s,p)=>s+f(p),0)/a.length;
  const X=mean(p=>p.x), Y=mean(p=>p[key]);
  const b=mean(p=>(p.x-X)*(p[key]-Y))/mean(p=>(p.x-X)**2);
  return {a:Y-X*b,b,n:a.length};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,343,(c,w,h,[width],[sorting,key,gain])=>{
    const pts=cohort(sorting==='move',+gain),d=width/100;
    const x=u=>16+(u+1)*(w-32)/2, y=v=>219-v*9;
    const [l,r]=[false,true].map(a=>fitSide(pts,d,a,key));
    label(c,key==='pre'?'Before treatment':'After treatment',w/2,14);
    tile(c,x(-d),35,x(d)-x(-d),197,'one',.06);
    ruleLine(c,[x(0),32],[x(0),304],'ink-3',1,true);
    for(const [v,s] of [[-d,l],[d,r]]){
      ruleLine(c,[x(v),32],[x(v),232],'one',1,true);
      ruleLine(c,[x(v),y(s.a+s.b*v)],[x(0),y(s.a)],v<0?'one':'two',2.6);
      pin(c,x(0),y(s.a),v<0?'one':'two',4.4);
    }
    pts.forEach(p=>{
      const ink=p.moved?'four':Math.abs(p.x)>d?'ink-3':p.x<0?'one':'two';
      pin(c,x(p.x),y(p[key])-(p.moved?5:0),ink,1.9);
      pin(c,x(p.x),p.moved?259:p.pre?271:283,ink,2.1);
    });
    drag(c,[x(d),236],'one',u=>setRange(fig,0,Math.round(((u-16)*2/(w-32)-1)*20)*5));
    label(c,'Counts within window',w/2,305);
    label(c,'Left '+l.n,w*.25,326,'one');label(c,'Right '+r.n,w*.75,326,'two');
    return 'Right intercept '+num(r.a)+' − left '+num(l.a)+' = <b>'+num(r.a-l.a)+'</b>. '+
      (key==='pre'?'Treatment cannot change this earlier score.':'Individual treatment effect '+gain+'.')+
      (sorting==='move'?' Eight high scorers crossed the line.':' Nobody changed sides.');
  },{format:[t=>num(t/100)]});
}
