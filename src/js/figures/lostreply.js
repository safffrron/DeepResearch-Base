import {exhibit} from '../waymarks.js';
import {label,pin,pointTo,ruleLine,tag,handle,setRange} from '../explore.js';

export function rpc(deadline,late,policy){
  const reissue=policy!=='stop'&&deadline>=130;
  const debits=Number(late)+Number(reissue&&(!late||policy==='new'));
  return {debits,balance:100-30*debits,reissue,known:reissue,remaining:Math.max(0,deadline-100)};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,324,(c,w,h,[d],[first,mode])=>{
    const {debits,balance,reissue,known,remaining}=rpc(d,first==='reply',mode);
    const x=t=>24+(w-48)*t/180;
    const send=(start,end,from,to,lost)=>{
      const u=x(start),v=x(end);
      if(!lost)pointTo(c,[u,from],[v,to],'one',1.9);
      else{
        ruleLine(c,[u,from],[v,to],'four',1.7,true);
        for(const s of [-1,1])ruleLine(c,[v-4,to-4*s],[v+4,to+4*s],'four',1.8);
      }
    };
    const m=w/2;
    label(c,'Client   ·   timeout at 80 ms',m,14);
    ruleLine(c,[x(0),50],[x(180),50]);
    ruleLine(c,[x(0),180],[x(180),180]);
    label(c,'Server   ·   balance '+balance,m,207,'ink-strong');
    send(0,20,50,first==='reply'?180:115,first!=='reply');
    if(first==='reply'){
      pin(c,x(45),180,'three',5);
      send(45,65,180,115,true);
    }
    pin(c,x(80),50,'four',4);
    if(reissue){
      send(100,110,50,180,false);
      pin(c,x(120),180,debits===2?'four':'three',5);
      send(120,130,180,50,false);
    }
    ruleLine(c,[x(d),31],[x(d),191],'two',1.4,true);
    ruleLine(c,[x(80),240],[x(180),240]);
    drag(c,[x(d),240],'two',a=>setRange(fig,0,180*(a-24)/(w-48)));
    label(c,'Deadline '+d+' ms  ·  '+remaining+' ms at retry',m,269);
    tag(c,known?'Client sees '+balance:'Client outcome unknown',m,300,191,known?'three':'two');
    return 'Ledger shows <b>'+debits+' debit'+(debits===1?'':'s')+'</b>. '+(known?'The reply reaches the client at 130 ms.':mode==='stop'?'The client makes no second call.':'The required 30 ms no longer fit. Reconcile by the original key.');
  },{format:[v=>v+' ms']});
}
