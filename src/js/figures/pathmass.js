import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {randomFrom} from '../maze.js';
import {label,series,curve,pin,ruleLine,handle,setRange,tile} from '../explore.js';

export function histories(n,H,p,seed){
  const rng=randomFrom('jobs '+seed);
  const rows=series(n,id=>{
    const bits=series(30,()=>rng()<.5).slice(0,H),line=[0];
    for(const bit of bits)line.push(line.at(-1)+Math.log2(2*(bit?p:1-p)));
    return {id,bits,line,w:2**line.at(-1)};
  }).sort((a,b)=>b.w-a.w||a.id-b.id);
  const sum=rows.reduce((a,t)=>a+t.w,0);
  for(const r of rows)r.share=r.w/sum;
  return {rows,avg:sum/n,ess:1/rows.reduce((a,t)=>a+t.share**2,0)};
}

export default function(fig){
  const drag=handle(fig);
  let seed=0;
  exhibit(fig,342,(c,w,h,[H,P,k])=>{
    const {rows,avg,ess}=histories(256,H,P/100,seed);
    const path=rows[k-1],x=i=>18+(w-36)*i/H,top=Math.max(1,rows[0].line.at(-1),...rows.map(r=>Math.max(...r.line)));
    const low=Math.min(-1,...rows.map(r=>Math.min(...r.line))),y=l=>39+(top-l)/(top-low)*141;
    label(c,'Log₂ weight   ·   256 orders',w/2,14);
    ruleLine(c,[18,y(0)],[w-18,y(0)],'ink-3',1,true);
    c.save();c.globalAlpha=.056;
    for(const row of rows)curve(c,row.line.map((l,i)=>[x(i),y(l)]),'one',1);
    c.restore();
    curve(c,path.line.map((l,i)=>[x(i),y(l)]),'two',2.2);
    path.line.forEach((l,i)=>pin(c,x(i),y(l),i&&!path.bits[i-1]?'two':'one',2.8));
    label(c,'Order '+(path.id+1)+'   ·   '+path.bits.filter(Boolean).length+' Fine   ·   '+num(100*path.share,2)+'%',w/2,200,'two');
    let start=0;
    rows.forEach((r,j)=>{
      const size=r.share*(w-36);
      tile(c,18+start,220,size,22,j===k-1?'two':j%2?'three':'one',.85,0);
      start+=size;
    });
    label(c,'Share of total weight by rank',w/2,259);
    const width=w-46;
    ruleLine(c,[23,288],[w-23,288]);
    drag(c,[23+width*Math.log2(k)/8,288],'two',u=>setRange(fig,2,2**(8*(u-23)/width)));
    label(c,'Rank '+k+' of 256   ·   draw '+(seed+1),w/2,318);
    return 'Weight ESS <b>'+num(ess,1)+'</b>. Heaviest order '+num(100*rows[0].share,1)+'%. Top four '+num(100*rows.slice(0,4).reduce((a,t)=>a+t.share,0),1)+'%. Mean weight <b>'+num(avg,4)+'</b> (expectation 1).';
  },{format:[String,v=>num(v/100),String],action:i=>{seed=i?0:seed+1;}});
}
