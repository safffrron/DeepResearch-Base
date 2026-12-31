import {exhibit} from '../waymarks.js';
import {label,series,ruleLine,pin,tile} from '../explore.js';

export function counters(kind,offset=0){
  const direct=kind==='direct',stride=kind==='pad'?33:32;
  const sectors=series(32,i=>Math.floor((offset+i*(direct?64:1))/8));
  const banks=direct?[]:series(32,i=>i*stride%32);
  return {sectors,banks,busy:direct?0:32/new Set(banks).size};
}
export default function(fig){
  exhibit(fig,297,(c,w,h,[],[kind,base])=>{
    const {sectors,banks,busy}=counters(kind,+base),m=w/2,g=(w-36)/32;
    const X=i=>18+(i+.5)*g;
    label(c,'32 lanes   ·   one store per lane',m,15);
    const unique=[...new Set(sectors)];
    const slot=i=>18+(i+.5)*(w-36)/unique.length;
    for(let i=0;i<32;i++){
      pin(c,X(i),44,'one',2.6);
      ruleLine(c,[X(i),49],[slot(unique.indexOf(sectors[i])),101],'one',.85);
    }
    unique.forEach((_,i)=>pin(c,slot(i),101,'one',3));
    label(c,unique.length+' distinct output sectors',m,129);
    ruleLine(c,[12,151],[w-12,151]);
    if(banks.length){
      banks.forEach((b,i)=>{
        ruleLine(c,[X(i),174],[X(b),226],'two',1);
        pin(c,X(i),226,banks.includes(i)?'two':'ink-3',2.7);
      });
      label(c,'Shared read   ·   '+busy+' distinct word'+(busy>1?'s':'')+' in busiest bank',m,264,'two',11);
    }else label(c,'No shared tile in this version',m,219);
    return 'Predicted output sectors <b>'+unique.length+'</b>. '+(banks.length?'Shared bank multiplicity <b>'+busy+'</b>.':'No shared reads.')+' Counts describe one warp instruction in this address model.';
  });
}
