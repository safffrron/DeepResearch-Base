import { ruleLine, tile, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { cache, power } from '../efficient.js';
export default function(fig){
  exhibit(fig,292,(c,w,h,[g,j,n,b])=>{
    const sizes=[32,2**g,1].map(a=>cache(32,a,128,b,2**j,n));
    const heads=2**g, group=32/heads, step=(w-20)/32;
    centred(c,'32 query heads',w/2,14);
    for(let i=0;i<32;i++){
      const x=10+step*(i+.5), k=Math.floor(i/group), u=10+step*group*(k+.5);
      const ink=k%2?'two':'one';
      ruleLine(c,[x,52],[u,125],ink,1.25);
      tile(c,x-step*.4,33,step*.8,19,ink,.77,1);
      if(i%group===0){
        const d=Math.min(46,step*group*.84);
        tile(c,u-d/2,125,d,18,ink,.92,2);
        tile(c,u-d/2,147,d,18,ink,.55,2);
        if(d>16){centred(c,'K',u,134,'paper',11);centred(c,'V',u,156,'paper',11);}
      }
    }
    centred(c,heads+' KV pairs    ·    '+group+' queries per pair',w/2,190,'ink-strong',14);
    for(const [i,title] of ['MHA','Selected','MQA'].entries()){
      centred(c,title,w*(i+.5)/3,224);
      centred(c,num(sizes[i].total/2**30,3),w*(i+.5)/3,245,i===1?'one':'ink-2',13);
    }
    centred(c,'Total cache in GiB',w/2,271);
    return 'MHA, selected, MQA totals '+sizes.map(x=>num(x.total/2**30,3)).join(' / ')+' GiB. Middle design <b>'+sizes[1].per/1024+' KiB per token</b>, '+num(sizes[1].seq/2**30,3)+' GiB per sequence. Each KV head serves '+32/2**g+' queries at a position.';
  },{action:(i,[g])=>setRange(fig,0,[5,g-1,0][i]),format:[power,power,String,String]});
}
