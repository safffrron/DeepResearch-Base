import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,curve,pin,ruleLine,handle,setRange} from '../explore.js';
import {median} from './bytepaths.js';

const lanes=['ring1','ring2','ring4','ring8','ring16','linear'];
export function rates(name){
  const n=2**20,t=median(name);
  return {ns:t/n,rate:2*n/t,intensity:2/128,speed:median('ring1')/t};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,404,(c,w,h,[pick],[limit])=>{
    const name=lanes[pick],m=w/2,{rate,ns,speed}=rates(name);
    const streams=pick===5?1:2**pick;
    const B=limit==='fit'?2**27/median('linear'):68;
    const x=v=>42+(w-64)*(Math.log2(v)+7)/10;
    const y=v=>245-202*(Math.log10(v)+2)/4.25;
    label(c,'GFLOP/s   ·   both scales logarithmic',m,14);
    for(const t of [.01,.1,1,10,100]){
      label(c,t,20,y(t),'ink-2',10);
      ruleLine(c,[40,y(t)],[w-19,y(t)],'ink-3',.6,true);
    }
    for(const t of [1/64,1/8,1,8])label(c,t<1?'1/'+1/t:t,x(t),261,'ink-2',11);
    curve(c,[[x(1/128),y(B/128)],[x(102.4/B),y(102.4)],[x(8),y(102.4)]],'one',2);
    label(c,'FLOP per line byte',m,283);
    const z=x(1/64);
    ruleLine(c,[z,y(B/64)],[z,y(rate)],'two',2);
    lanes.forEach(key=>pin(c,z,y(rates(key).rate),'ink-strong',3.5));
    pin(c,z,y(rate),'two',6);
    label(c,pick===5?'Address order':streams+' random '+(streams===1?'chain':'chains'),m,310,'two');
    // Sixteen illustrative consecutive locations on the same fixed cycle.
    const gap=Math.min(25,(w-42)/16);
    const mask=[0,7,3,9,4,14,2,11,12,5,8,15,6,1,13,10];
    for(let j=0;j<16;j++){
      const px=i=>m+(i-7.5)*gap;
      const idx=pick===5?j:mask[j];
      pin(c,px(idx),340,'ink-3',2.7);
      if(pick===5||j%(16/streams)===0)pin(c,px(idx),340,'three',4.6);
    }
    ruleLine(c,[24,371],[w-24,371]);
    const X=j=>24+j*(w-48)/5;
    for(let j=0;j<6;j++)label(c,j===5?'scan':2**j,X(j),393,'ink-2',11);
    drag(c,[X(pick),371],'two',u=>setRange(fig,0,(u-24)*5/(w-48)));
    return 'Measured <b>'+num(rate,4)+' GFLOP/s</b> against '+num(B/64,4)+' on the sloping line. '+num(ns,2)+' ns per line, <b>'+num(speed,2)+'×</b> the single chain’s rate.';
  },{format:[j=>j===5?'Scan':String(2**j)]});
}
