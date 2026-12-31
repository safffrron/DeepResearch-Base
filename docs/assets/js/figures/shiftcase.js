import {exhibit,mean} from '../waymarks.js';
import {label,tag,ruleLine,pin,tile} from '../explore.js';

const responses=['No change','Revise rule','New state'];
export const cards=[
  ['Seven from two','Change the target sum to eight. Is the last roll still irrelevant?',2,'A one cannot win on the next roll. Split off that blocked state. The expected wait from scratch becomes 8.4 rolls.'],
  ['Machine repairs','After each breakdown the first broken day must be followed by another broken day. Only then do ordinary repairs start.',2,'Distinguish a fresh breakdown from a repairable day. A cycle now averages 10 working and 1 + 2.5 broken days. The working share is 20/27.'],
  ['Exactly a hundred','Replace the die by equally likely steps of 2, 4 or 6. Can the running sum hit 99?',1,'Keep the running total. Use the three new predecessors and check parity. The probability is zero. The old limiting argument needs a lattice check.'],
  ['Doubling','The table refuses any stake above eight dollars. The evening ends on a refusal. You still need 100 winning rounds.',1,'Keep the round model. Four losses now stop the attempt, so the chance of completing all rounds is (15/16) to the power 100.'],
  ['Exchange it once','The opponent always keeps a uniform draw. Winning pays one point. A redraw costs 0.1 point whether you win or lose.',1,'Keeping x pays x in expectation. Redrawing nets 0.5 minus 0.1. Keep from 0.4 onwards. The threshold method survives.'],
  ['One colour left','Draw both ball indices independently, allowing the same ball twice. Count that as a step.',1,'Use the same colour counts. One quarter of draws do nothing by choosing the same ball. The other three quarters follow the old chain. The mean grows from 9 to 12.']
];
const storeKey='deepresearch-mock-repairs-v1';
export default function(fig){
  let saved={};
  try{saved=JSON.parse(sessionStorage.getItem(storeKey))||{}}catch{}
  exhibit(fig,283,(c,w,h,[q])=>{
    const [title,prompt,correct,why]=cards[q-1],value=saved[q],open=value!==undefined,done=Number.isInteger(value);
    const cells=Math.min(47,(w-10)/6);
    for(let i=1;i<=6;i++){
      const x=w/2+(i-3.5)*cells;
      const ink=q===i?'one':Number.isInteger(saved[i])?'three':'ink-3';
      tag(c,String(i),x,24,cells-4,ink,29);
      if(Number.isInteger(saved[i]))pin(c,x,46,'three',3);
    }
    label(c,title,w/2,73,'ink-strong',14);
    if(!open){
      tile(c,w/2-75,104,150,93,'one',.12);
      ruleLine(c,[w/2-75,104],[w/2,162],'one',1.6);
      ruleLine(c,[w/2+75,104],[w/2,162],'one',1.6);
      pin(c,w/2,162,'two',8);
      label(c,'State the original model first',w/2,227);
    }else{
      c.font='13px sans-serif';
      const lines=[''];
      for(const word of prompt.split(' ')){
        const t=(lines.at(-1)+' '+word).trim();
        if(c.measureText(t).width>w-42)lines.push(word);
        else lines[lines.length-1]=t;
      }
      lines.forEach((line,i)=>label(c,line,w/2,101+i*19,'ink-strong',12));
      label(c,done?'Recorded   ·   '+responses[value]:'Give the corrected step aloud',w/2,230,'one');
      if(done)label(c,'Key   ·   '+responses[correct],w/2,257,'three');
    }
    const b=fig.querySelectorAll('.button');
    b[0].disabled=open;b[4].disabled=!open;
    for(let j=1;j<=3;j++)b[j].disabled=!open||done;
    const count=Object.values(saved).filter(Number.isInteger).length;
    return count+' of 6 recorded. '+(done?'<b>'+responses[correct]+'.</b> '+why:open?prompt+' Record the response before comparing.':'Reveal a change when the candidate has named a state or rule.');
  },{action:(i,[q])=>{
    if(i===0)saved[q]=null;
    else if(i===4)delete saved[q];
    else saved[q]=i-1;
    try{sessionStorage.setItem(storeKey,JSON.stringify(saved))}catch{}
  }});
}
