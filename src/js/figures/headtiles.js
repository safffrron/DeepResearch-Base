import {exhibit} from '../waymarks.js';
import {label,ruleLine,pin,tile} from '../explore.js';

export function kv(heads,repeat){
  const resident=heads*2*4096*128*2;
  return {resident,extra:repeat&&heads<32?32*2*4096*128*2:0};
}
export default function(fig){
  exhibit(fig,274,(c,w,h,[],[v,path])=>{
    const n=+v,repeat=path==='repeat'&&n<32,{resident,extra}=kv(n,repeat),m=w/2;
    const X=(j,k)=>15+(w-30)*(j+.5)/k;
    label(c,'Stored KV heads   ·   '+n,m,15);
    for(let j=0;j<n;j++)pin(c,X(j,n),48,'one',Math.min(5,(w-30)/n*.4));
    for(let i=0;i<32;i++){
      const a=X(Math.floor(i*n/32),n),b=X(i,32);
      ruleLine(c,[a,56],[b,repeat?117:191],'one',1);
      if(repeat){
        tile(c,b-(w-30)/80,117,(w-30)/40,20,'two',.66);
        ruleLine(c,[b,137],[b,191],'two',1.2);
      }
      pin(c,b,197,'ink-strong',2.6);
    }
    label(c,'32 query heads',m,224);
    label(c,repeat?'Extra materialised keys and values':'No expanded tensor charged',m,251,repeat?'two':'three');
    return 'Stored <b>'+resident/2**20+' MiB</b>. Concurrent expanded copy '+extra/2**20+' MiB. Total '+(resident+extra)/2**20+' MiB, excluding workspace.';
  });
}
