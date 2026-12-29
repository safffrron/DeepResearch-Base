import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function split(rho,m){
  const path=[{x:0,z:0,u:0,r:null,s:null}];
  for(let j=1;j<=m;j++){
    const prev=path.at(-1);
    const x=(3+rho*(prev.z-prev.u))/(1+rho),w=x+prev.u;
    const z=Math.sign(w)*Math.max(0,Math.abs(w)-1/rho);
    path.push({x,z,u:prev.u+x-z,r:x-z,s:rho*(z-prev.z)});
  }
  return path;
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,327,(c,w,h,[k],[value])=>{
    const rho=Number(value),path=split(rho,16),{x,z,u,r,s}=path[k];
    const X=t=>23+(w-46)*t/16,Y=v=>178-48*v;
    label(c,'Two estimates of one answer',w/2,17,'ink-strong',14);
    for(const t of [0,1,2,3]){
      ruleLine(c,[X(0),Y(t)],[X(16),Y(t)],t===2?'three':'panel-2',1,t===2);
      label(c,String(t),10,Y(t),'ink-3',11);
    }
    for(const j of [0,4,8,12,16])label(c,String(j),X(j),199,'ink-3',11);
    for(const [key,ink] of [['x','one'],['z','two']]){
      const pts=path.map((v,j)=>[X(j),Y(v[key])]);
      curve(c,pts,ink,2);
      for(const [j,p] of pts.entries())pin(c,...p,ink,j===k?4.6:2);
    }
    ruleLine(c,[X(k),Y(x)],[X(k),Y(z)],'four',2.4);
    drag(c,[X(k),Y(x)],'one',a=>setRange(fig,0,16*(a-23)/(w-46)));
    tag(c,'x   '+num(x,4),w/2-57,235,109,'one');
    tag(c,'z   '+num(z,4),w/2+57,235,109,'two');
    label(c,'Mismatch   '+num(r,5),w/2,273,'four',13);
    label(c,'Scaled z change   '+num(s,5),w/2,301,'ink-strong',13);
    return 'Step '+k+'. Scaled multiplier u = '+num(u,5)+'. '+(Math.abs(r)<1e-8&&Math.abs(s)>1e-4?'The copies agree but the second optimality check still fails.':
      'Largest absolute residual <b>'+num(Math.max(Math.abs(r),Math.abs(s)),6)+'</b>.');
  },{action:(i,[k])=>setRange(fig,0,i===0?1:i===1?Math.max(1,k-1):Math.min(16,k+1))});
}
