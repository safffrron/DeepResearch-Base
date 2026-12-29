import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, pin, ruleLine, series, setRange, tag, tile } from '../explore.js';

export function batch(size,law,trial){
  let state=(trial*2654435761)>>>0;
  function random(){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return state/4294967296;
  }
  const share=law==='shared'&&random()<.5;
  const deck=series(8,i=>i),ids=[];
  for(let i=0;i<size;i++){
    const j=Math.floor(random()*deck.length);
    ids.push(share&&i?ids[0]:deck[j]);
    if(law==='unique')deck.splice(j,1);
  }
  const corr=law==='unique'?-1/7:law==='shared' ? .5 : 0;
  const variance=(1+(size-1)*corr)/size;
  const mean=ids.reduce((s,j)=>s+(j<4?-1:1),0)/size;
  return {share,ids,mean,variance};
}
export default function(fig){
  exhibit(fig,303,(c,w,h,[n,t],[mode])=>{
    const {share,ids,mean,variance}=batch(n,mode,t);
    const dx=Math.min(51,(w-12)/8),X=j=>w/2+(j-3.5)*dx;
    label(c,'Eight equally likely examples',w/2,15,'ink-strong',14);
    const card=(j,y,id)=>{
      const x=X(j),ink=id<4?'one':'two';
      tile(c,x-dx*.45,y-21,dx*.9,42,ink,.14,5);
      label(c,'ABCDEFGH'[id],x,y-8,ink,11);label(c,id<4?'−1':'+1',x,y+8,ink,12);
    };
    ids.forEach((id,j)=>ruleLine(c,[X(id),78],[X(j),145],id<4?'one':'two',1.6));
    for(let j=0;j<8;j++){
      card(j,56,j);
      if(j<n)card(j,166,ids[j]);
      else pin(c,X(j),166,'ink-3',1.8);
    }
    label(c,share?'One draw copied into every slot':mode==='unique'?'Each card used at most once':'Independent draws',w/2,210,'ink-2');
    tag(c,'Mean   '+num(mean,3),w/2-57,245,109,'one');
    tag(c,'Var   '+num(variance,3),w/2+57,245,109,'three');
    label(c,'Probability of all +1   '+num(tail(n,mode),4),w/2,281,'ink-strong');
    return 'Draw '+t+' gives '+ids.map(j=>'ABCDEFGH'[j]).join(' ')+'. This batch mean is '+num(mean,3)+
      '. The exact variance across fresh draws under this rule is <b>'+num(variance,5)+'</b>.';
  },{action:(i,[,t])=>i===0?setRange(fig,1,t%200+1):setRange(fig,0,i===1?1:8)});
}
export function tail(n,mode) {
  if(mode==='unique')return n>4?0:series(n,i=>(4-i)/(8-i)).reduce((p,v)=>p*v,1);
  return mode==='shared' ? .25+.5**(n+1) : .5**n;
}
