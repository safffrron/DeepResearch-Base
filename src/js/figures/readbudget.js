import {exhibit} from '../waymarks.js';
import {label,ruleLine,tile} from '../explore.js';

export function work(mode,k){
  const n=1024,d=64;
  const selected=mode==='latent'?n:k;
  const width=mode==='latent'?16:d;
  const index=mode==='route'?4*n:mode==='scan'?2*n*d:0;
  const fetch=mode==='latent'?2*n*width:selected*2*2*d;
  return {index,fetch,mac:2*selected*width,store:mode==='latent'?fetch:mode==='window'?fetch:4*n*d+(mode==='route'?4*n:0)};
}
export default function(fig){
  exhibit(fig,285,(c,w,h,[k],[mode])=>{
    const {store,index,fetch,mac}=work(mode,k),m=w/2;
    label(c,'1,024 past positions   ·   one query',m,15);
    const gap=(w-32)/32;
    for(let j=0;j<32;j++){
      const u=16+(j+.5)*gap;
      const used=mode==='latent'||(mode==='window'?j>=32-k/32:(j*13)%32<k/32);
      if(index)ruleLine(c,[m,58],[u,108],'two',.85);
      tile(c,u-gap*.4,110,.8*gap,mode==='latent'?9:30,used?'one':'ink-3',used?.82:.13,1);
      if(used)ruleLine(c,[u,143],[m,200],'one',1.3);
    }
    label(c,index?'Read to choose':'No content scan',m,43,index?'two':'ink-2');
    label(c,'Read to attend',m,219,'one');
    label(c,'Selection '+index/1024+' KiB    ·    fetch '+fetch/1024+' KiB',m,258);
    return 'Persistent '+store/1024+' KiB. Query reads <b>'+(index+fetch)/1024+' KiB</b>. Attention dot products and weighted sums '+mac+' MACs. Selector arithmetic excluded.';
  },{format:[String]});
}
