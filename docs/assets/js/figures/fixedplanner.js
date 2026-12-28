import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,path,spot,scaled} from '../press.js';
import {machine,backup,solve,gap} from '../decisions.js';
export default function(fig){
  exhibit(fig,242,(c,w,h,[t,n],[key])=>{
    const g=t/100,m=machine(),pi=[0,+key],target=solve(m,pi,g);
    const pts=[[0,0]];
    for(let i=0;i<60;i++)pts.push(backup(m,pts.at(-1),g,pi));
    const x=j=>13+(w-26)*j/60,y=a=>196-154*(a+2)/(target[0]+2);
    centred(c,'Ready and Worn values',w/2,14);
    for(const [i,ink] of [[0,'one'],[1,'two']]){
      stroke(c,[x(0),y(target[i])],[x(60),y(target[i])],ink,1,true);
      path(c,pts.map((a,j)=>[x(j),y(a[i])]),ink);
      spot(c,x(n),y(pts[n][i]),ink,5);
    }
    centred(c,'0 to 60 sweeps',w/2,222);
    const pair=v=>v.map(a=>num(a,2)).join(', ');
    return 'Estimate <b>('+pair(pts[n])+')</b>. Exact ('+pair(target)+'). Largest error '+num(gap(target,pts[n]),4)+'.';
  },{format:[scaled,String]});
}
