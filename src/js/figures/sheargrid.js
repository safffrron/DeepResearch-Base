import { num } from '../kit.js';
import { exhibit, seq, centred } from '../waymarks.js';
import { path, spot, scaled } from '../press.js';
export function coupling(u,v,a,b) {return [u,v*Math.exp(a*u)+b*u*u];}
export function inverse(x,y,a,b) {return [x,(y-b*x*x)*Math.exp(-a*x)];}
export default function(fig) {
  exhibit(fig,w=>w<440?426:238,(c,w,h,[s,t,z])=>{
    const a=s/100,b=t/100,u=z/100,wide=w>=440;
    const S=Math.min(202,wide?w/2-12:w-12);
    for(const j of [0,1]){
      const cx=wide?w*(.25+.5*j):w/2,cy=wide?121:114+j*210;
      const p=(x,y)=>{
        const [r,k]=j?coupling(x,y,a,b):[x,y];
        return [cx+.45*S*r,cy-.145*S*k];
      };
      centred(c,j?'After':'Before',cx,cy-102);
      for(let i=-5;i<=5;i++){
        path(c,seq(81,k=>p(k/40-1,i/5)),i===0?'one':'ink-3',i===0?2:1);
        path(c,[p(i/5,-1),p(i/5,1)],'ink-3',1);
      }
      path(c,[p(u,-1),p(u,1)],'two',3);
      spot(c,...p(u,.6),'two',5);
    }
    const [x,y]=coupling(u,.6,a,b);
    return 'At <b>u = '+num(u)+'</b> the slice changes height by a factor of <b>'+num(Math.exp(a*u),3)+'</b>. The dot moves to ('+num(x)+', '+num(y)+'). Log determinant '+num(a*u,3)+'.';
  },{format:[scaled,scaled,scaled]});
}
