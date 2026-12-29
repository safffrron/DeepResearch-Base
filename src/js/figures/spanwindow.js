import {exhibit,centred} from '../waymarks.js';
import {bar,path,pct} from '../press.js';
import {span,pairs,power} from '../efficient.js';
export default function(fig){
  exhibit(fig,146,(c,w,h,[a,b,l])=>{
    const n=2**a,k=2**b,p=pairs(n,k),r=span(n,k,l);
    centred(c,'Reach at the final position',w/2,16);
    [Math.min(n,k),r,n].forEach((v,i)=>bar(c,w,50+36*i,['One layer','Stack','Full'][i],v/n,String(v),['one','two','ink-3'][i]));
    return '<b>'+p.toLocaleString('en-US')+'</b> query–key pairs per head per layer, '+pct(p/pairs(n,n))+' of full causal attention. At least '+Math.ceil((n-1)/(k-1))+' layers for a path across this sequence.';
  },{format:[power,power,String]});
}
