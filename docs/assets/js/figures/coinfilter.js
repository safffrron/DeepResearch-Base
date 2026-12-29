// Weights are exact counts out of 200 equally likely tickets, not simulated data.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, pointTo, tag, tile } from '../explore.js';

export function counts(q,key) {
  const row=a=>[a*a,a*(10-a),(10-a)*a,(10-a)**2];
  const high=row(q),low=row(10-q);
  const pool=high.map((v,i)=>v+low[i]);
  const all=[50,50,50,50], kept=[50,50,50,0];
  const cells={pool,high,low,all,kept}[key],total=cells.reduce((s,v)=>s+v);
  const [hh,ht,th]=cells, p=(hh+ht)/total,r=(hh+th)/total;
  return {cells,total,p,r,both:hh/total,gap:hh/total-p*r};
}
export default function(fig) {
  exhibit(fig,w=>w>=510?291:442,(c,w,h,[q],[key])=>{
    const {cells,total,p,r,gap}=counts(q,key),effect=['all','kept'].includes(key);
    const wide=w>=510,x=wide?w*.24:w/2,y=wide?103:72;
    const from=[x,y+(effect?35:-35)],L=[x-72,y+(effect?-29:29)],R=[x+72,L[1]];
    for(const [pt,text] of [[L,'First'],[R,'Second']]){
      const a=[from[0]+Math.sign(pt[0]-x)*26,from[1]+(effect?-14:14)];
      const b=[pt[0],pt[1]+(effect?17:-17)];
      pointTo(c,effect?b:a,effect?a:b,'ink-2');
      tag(c,text,...pt,78,'one',28);
    }
    tag(c,effect?'At least one H':'Coin choice',...from,119,key==='pool'||key==='all'?'ink-2':'two');
    const text={pool:'Coin hidden',high:'High coin revealed',low:'Low coin revealed',all:'No selection',kept:'Discard TT'};
    label(c,text[key],x,y+73,'ink-strong',14);
    const cx=wide?w*.74:x,cy=wide?36:176;
    label(c,'Second flip',cx+13,cy,'ink-strong',13);
    for(let i=0;i<2;i++){
      label(c,i?'T':'H',cx-36+96*i,cy+23);
      label(c,'1st '+(i?'T':'H'),cx-98,cy+61+i*60,'ink-2',11);
    }
    for(let i=0;i<4;i++){
      const u=cx-36+96*(i%2),v=cy+61+60*Math.floor(i/2),n=cells[i];
      tile(c,u-46,v-28,92,56,i===0?'three':'one',.08);
      const ink=i===0?'three':'one';
      for(let j=0;j<n;j++)tile(c,u-39+(j%20)*4,v+20-4*Math.floor(j/20),3.2,3.2,ink,.82);
      label(c,i===3&&key==='kept'?'Removed':String(n),u,v-16,ink,12);
    }
    tag(c,'Joint  '+num(cells[0]/total,3),w/2-57,h-66,110,'three');
    tag(c,'Product  '+num(p*r,3),w/2+57,h-66,110,'two');
    label(c,Math.abs(gap)<1e-10?'Independent here':gap>0?'Heads tend to go together':'Heads explain each other away',w/2,h-26,'ink-strong',13);
    return total+' tickets remain. P(first H) = '+num(p,3)+', P(second H) = '+num(r,3)+'. Joint minus product <b>'+
      num(gap,4)+'</b>. '+(effect?'Both coins in this experiment are fair.':'The two head probabilities are '+q+'/10 and '+(10-q)+'/10.');
  },{format:[q=>q+'/10']});
}
