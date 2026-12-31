import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,setRange} from '../explore.js';

const terms=[2**24,1,-(2**24)];
export const orders=['012','021','102','120','201','210'];
export function add(order){
  const states=[0];
  for(const k of order)states.push(Math.fround(states.at(-1)+terms[k]));
  return states;
}
const fmt=x=>Math.abs(x)<10?String(x):x===2**24?'2²⁴':x===-(2**24)?'−2²⁴':String(x);
export default function(fig){
  exhibit(fig,290,(c,w,h,[n],[mode])=>{
    const m=w/2,d=w*.32,order=orders[n],states=add(order);
    label(c,'Three atomic additions',m,17);
    terms.forEach((v,i)=>tag(c,fmt(v),m+(i-1)*d,53,d*.87,['one','two','three'][i]));
    for(let j=0;j<3;j++){
      const i=+order[j],ink=['one','two','three'][i];
      const x=m+(j-1)*d;
      ruleLine(c,[m+(i-1)*d,70],[x,116],ink,2);
      tag(c,'Add '+fmt(terms[i]),x,132,d*.95,ink);
      label(c,mode==='one'?fmt(states[j+1]):fmt(terms[i]),x,175,ink);
    }
    label(c,mode==='one'?'One running total':'Three different destinations',m,208);
    tag(c,mode==='one'?'Result   '+states[3]:'Needs a reduction',m,252,170,mode==='one'?'one':'two');
    return 'Order '+[...order].map(i=>'ABC'[i]).join(' → ')+'. '+(mode==='one'?'All updates are included. Exact sum 1, rounded sum <b>'+states[3]+'</b>.':'The hottest address now receives one update. Combining bins is a separate operation.');
  },{format:[i=>String(i+1)],action:(i,[n])=>setRange(fig,0,i?0:(n+1)%6)});
}
