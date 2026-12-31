import {num} from '../kit.js';
import {exhibit,mean} from '../waymarks.js';
import {label,series,tag,pointTo} from '../explore.js';

export function race(a,b){
  if(a===b||!a.length||a.length!==b.length||/[^HT]/.test(a+b))throw Error('Two distinct same-length coin words required');
  const states=[...new Set([a,b].flatMap(t=>series(t.length,i=>t.slice(0,i))))].sort((x,y)=>x.length-y.length||x.localeCompare(y));
  const n=states.length,names=states.concat([a,b]);
  const steps=states.map(s=>['H','T'].map(t=>{
    let v=s+t;
    while(!names.includes(v))v=v.slice(1);
    return names.indexOf(v);
  }));
  const rows=steps.map((to,i)=>{
    const u=series(n+2,j=>+(i===j));u[n+1]=1;
    for(const j of to)if(j<n)u[j]-=.5;else if(j===n)u[n]+=.5;
    return u;
  });
  for(let i=0;i<n;i++){
    const pivot=rows[i][i];
    rows[i]=rows[i].map(x=>x/pivot);
    for(let j=0;j<n;j++)if(i!==j){
      const f=rows[j][i];
      rows[j]=rows[j].map((x,k)=>x-f*rows[i][k]);
    }
  }
  return {n,names,steps,values:rows.map(r=>r.slice(n)).concat([[1,0],[0,0]])};
}
export default function(fig){
  let word='',active;
  exhibit(fig,293,(c,w,h,[],[targets])=>{
    if(active!==targets){word='';active=targets}
    const [a,b]=targets.split(' '),{n,names,steps,values}=race(a,b);
    let j=0;
    for(const ch of word)j=steps[j]['HT'.indexOf(ch)];
    const name=k=>k===n?'A wins':k===n+1?'B wins':names[k]||'∅';
    const [p,t]=values[j];
    label(c,'A   '+a+'       B   '+b,w/2,18);
    label(c,word?word.slice(-20):'Start with H or T',w/2,48,'ink-2',13);
    tag(c,name(j),w/2,91,102,'one',36);
    if(j<n)steps[j].forEach((k,i)=>{
      const x=w*(i?.74:.26), ink=i?'two':'three';
      pointTo(c,[w/2,111],[x,167],ink);
      label(c,i?'T':'H',x,129,ink,14);
      tag(c,name(k),x,187,98,ink);
    });
    else label(c,'Stopped after '+word.length+' tosses',w/2,162);
    fig.querySelectorAll('.button').forEach((b,i)=>{b.disabled=i<2?j>=n:!word.length});
    label(c,'A wins   '+num(p,3),w/2,233,'one',14);
    label(c,'Remaining   '+num(t,2)+' tosses on average',w/2,266);
    return 'State <b>'+name(j)+'</b> after '+word.length+' tosses. From a fresh start A wins with probability '+num(values[0][0],3)+' and the mean wait is '+num(values[0][1])+'.';
  },{action:i=>{word=i===3?'':i===2?word.slice(0,-1):word+'HT'[i]}});
}
