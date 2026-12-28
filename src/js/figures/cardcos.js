import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,scaled,stroke,spot} from '../press.js';
export const cardScores=(mode,s)=>mode==='dot'?[.8*s,.96,.6]:[.8,.96,.6];
export default function(fig) {
  exhibit(fig,276,(c,w,h,[k],[mode])=>{
    const s=k/100,x=30,y=143,r=Math.min(68,(w-55)/2.2);
    const scores=cardScores(mode,s),normal=mode==='cos';
    const v=[[.8*s,.6*s],[.96,.28],[.6,.8]];
    stroke(c,[x,y],[x+2.1*r,y],'ink-3');
    centred(c,'Query',x+1.88*r,y+13);
    v.forEach(([u,t],i)=>{
      const ink=['two','one','three'][i],scale=normal&&i===0?1/s:1;
      stroke(c,[x,y],[x+r*u*scale,y-r*t*scale],ink,2);
      spot(c,x+r*u*scale,y-r*t*scale,ink,4);
      centred(c,'ABC'[i],x+r*u*scale+7,y-r*t*scale-10,ink);
      bar(c,w,180+34*i,['A old','B new','C other'][i],scores[i]/(normal?1:1.6),num(scores[i]),ink);
    });
    centred(c,'Direction and length',w/2,12);
    return 'First <b>'+'ABC'[scores.findIndex(v=>v>=Math.max(...scores)-1e-12)]+'</b>. Card A has norm '+num(s)+'. Query and cards B and C have unit norm. Ties go to A.';
  },{format:[scaled]});
}
