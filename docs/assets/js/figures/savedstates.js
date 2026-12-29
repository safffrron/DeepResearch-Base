import { tile, tag, curve } from '../explore.js';
import { exhibit, centred } from '../waymarks.js';
export const records=[[0,24,2359296,8,48,8],[1,8,262144,16,64,16],[2,4,131072,16,64,16],[4,2,65536,16,64,16],[8,1,32768,16,64,16]];
export default function(fig){
  let replay=0, previous;
  exhibit(fig,261,(c,w,h,_,[i])=>{
    if (i!==previous) { previous=i;replay=0; }
    const [,n,b,z,m]=records[+i];
    const group=records[+i][0], d=Math.min(53,(w-12)/8);
    const x=j=>w/2+(j-3.5)*d;
    centred(c,'What survives the forward pass?',w/2,15);
    for(let j=0;j<8;j++){
      const left=x(j)-d*.4;
      tag(c,''+(j+1),x(j),54,d*.81,'ink-2');
      if(!group||j%group===0) tile(c,left,84,d*.8,10,'one');
      if(!group) for(let t=0;t<2;t++)tile(c,left,98+44*t,d*.8,40,'one',.47);
    }
    if(group){
      const divisions=8/group, active=divisions-1-(replay%divisions);
      for(let j=0;j<divisions;j++){
        const start=x(j*group)-d*.41, end=x(j*group+group-1)+d*.41;
        curve(c,[[start,108],[start,116],[end,116],[end,108]],'ink-3',1);
        if(j===active) for(let l=0;l<group;l++) tile(c,x(j*group+l)-d*.4,132,d*.8,25,'two',.65);
      }
      centred(c,'Replaying segment '+(active+1)+' of '+divisions,w/2,178,'two');
    }
    fig.querySelector('.button').disabled = !group || group===8;
    centred(c,'Retained   '+b/1024+' KiB',w/2,213,'one',14);
    centred(c,m+' matrix products   ·   '+z+' block entries',w/2,239,'ink-strong');
    return 'Forward retained <b>'+n+' storages</b>, '+b/1024+' KiB. '+m+' matrix products. Block entries including replay '+z+'. Maximum absolute gradient difference 0 in this run.';
  },{action:()=>{replay++;}});
}
