import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,series,pointTo,tile} from '../explore.js';

import {randomFrom} from '../maze.js';
import {next} from './infection.js';
export function census(n){
  const all=[];
  function visit(a,start){
    if(a.length<n){
      for(let j=start;j<=n*n-(n-a.length);j++)visit([...a,j],j+1);
      return;
    }
    const s=new Set(a),round=series(n*n,i=>s.has(i)?0:-1);
    for(let k=1;;k++){
      const more=next(s,n);
      if(!more.length)break;
      for(const x of more){s.add(x);round[x]=k}
    }
    all.push({a,round,full:s.size===n*n});
  }
  visit([],0);
  return all;
}
export default function(fig){
  let all,n,total,id,count,hits,r;
  exhibit(fig,315,(c,w,h,[],[size,mode])=>{
    if(n!==+size){
      n=+size;all=census(n);total=all.filter(t=>t.full).length;
      id=all.findIndex(t=>t.full);r=randomFrom('board '+n);count=hits=0;
    }
    function board(j,x,y,side,big){
      const u=side/n;
      all[j].round.forEach((k,i)=>{
        const active=k===0||(k>0&&mode==='final'),ink=k===0?'one':active?'three':'ink-3',gap=big?2:.65;
        const a=x+i%n*u,b=y+Math.floor(i/n)*u;
        tile(c,a,b,u-gap,u-gap,ink,k===0?.85:active?.37:.12,gap);
        if(big&&active)label(c,k===0?'●':String(k),a+u/2-1,b+u/2-1,k===0?'paper':'ink-strong',14);
      });
    }
    label(c,'Start '+(id+1)+' of '+all.length,w/2,15);
    const m=Math.min(54,(w-8)/7);
    for(let j=-3;j<=3;j++)board((id+j+all.length)%all.length,w/2+(j-.5)*m+3,37,m-6,false);
    pointTo(c,[w/2,103],[w/2,36+m],'one');
    board(id,w/2-69,114,140,true);
    label(c,all[id].full?'Fills every square':'Stops early',w/2,272,all[id].full?'three':'four');
    label(c,'Exact   '+total+' / '+all.length+'   =   '+num(100*total/all.length,2)+'%',w/2,298);
    return (count?'Sample <b>'+hits+' / '+count+' = '+num(hits/count*100)+'%</b>.':'No samples yet.')+' Dots are seeds. Numbers are the rounds of arrival.';
  },{action:i=>{
    if(i<2){do{id=(id+1)%all.length}while(all[id].full!==(i===0))}
    else if(i===2){for(let j=0;j<100;j++){count++;id=Math.floor(r()*all.length);hits+=+all[id].full}}
    else hits=count=0;
  }});
}
