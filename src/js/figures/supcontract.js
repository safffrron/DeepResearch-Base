import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,spot,scaled} from '../press.js';
import {machine,backup,norm} from '../decisions.js';
export default function(fig){
  exhibit(fig,212,(c,w,h,[u,a,b],[kind])=>{
    const g=u/100,pi=kind==='same'?[1,1]:[0,1],m=machine(),x=t=>w/2+t*(w-36)/10;
    const before=[a,b],base=backup(m,[0,0],g,pi),after=backup(m,before,g,pi).map((v,i)=>v-base[i]);
    for(const [j,vals] of [before,after].entries()){
      const y=j*99+60;
      centred(c,j?'After one step':'Before',w/2,y-41);
      stroke(c,[x(-5),y],[x(5),y]);
      stroke(c,[x(0),y-18],[x(0),y+18]);
      vals.forEach((t,i)=>spot(c,x(t),y-8+16*i,i?'two':'one',5));
      centred(c,'('+vals.map(t=>num(t,2)).join(', ')+')',w/2,y+30);
    }
    return 'Largest error '+num(norm(before))+' → <b>'+num(norm(after))+'</b>. Euclidean length '+num(Math.hypot(...before))+' → <b>'+num(Math.hypot(...after))+'</b>.';
  },{format:[scaled,String,String]});
}
