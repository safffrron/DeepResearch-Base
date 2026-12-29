import { tile } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { pct } from '../press.js';
import { power } from '../efficient.js';
export default function(fig){
  let mergedMode=false;
  exhibit(fig,288,(c,w,h,[j,k,n])=>{
    const d=2**j,r=2**k,base=d*d*2/2**20,extra=4*d*r*n/2**20,all=base+extra,merged=base*n;
    const side=Math.min(55,(w-24)/4), thin=Math.max(2,side*r/d);
    centred(c,'One update   ·   rank '+r,w/2,15);
    for(const [i,ink] of [[0,'one'],[1,'two'],[2,'two']]){
      const x=w*(i+.5)/3, width=i===1?thin:side, height=i===2?thin:side;
      tile(c,x-width/2,64-height/2,width,height,ink,.78,1);
      centred(c,i===0?'Base':i===1?'d × r':'r × d',x,111,ink);
    }
    centred(c,'+',w/3,64);centred(c,'×',w*2/3,64);
    centred(c,mergedMode?'Merged copies':'Base + task adapters',w/2,148,'ink-strong',14);
    const cells=mergedMode?n:n+1, dx=Math.min(39,(w-10)/9);
    for(let i=0;i<cells;i++){
      const left=w/2-dx*Math.min(cells-9*Math.floor(i/9),9)/2+(i%9)*dx, y=171+Math.floor(i/9)*37;
      if(!i||mergedMode) tile(c,left+2,y,dx-4,29,'one',.8);
      else {
        const t=Math.max(2,(dx-5)*r/d);
        tile(c,left+1,y,t,29,'two',.83,1);
        tile(c,left+2,y+28-Math.min(t,28),dx-4,Math.min(29,t),'two',.83,1);
      }
    }
    centred(c,num(mergedMode?merged:all,3)+' MiB   ·   '+n+' tasks',w/2,263);
    return 'Base '+num(base,3)+' MiB, all adapters '+num(extra,3)+'. Shared '+num(all,3)+' vs merged '+num(merged,3)+' MiB. One update uses <b>'+pct(2*r/d)+'</b> of the base parameter count. The shared layout needs '+pct(all/merged)+' as much storage as the merged copies.';
  },{action:i=>{mergedMode=!!i;},format:[power,power,String]});
}
