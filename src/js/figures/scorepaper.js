import {exhibit} from '../waymarks.js';
import {label,tag,setRange,tile} from '../explore.js';

const items={
  demo:['Remembered fraction','Arithmetic slip'],
  first:['Rising dice','One toss more','Will they meet?','Frog and stones','Closer to the centre','How many taxis?'],
  second:['Seven from two','Machine repairs','Exactly a hundred','Doubling','Exchange it once','One colour left']
};
const skills=['Framing','Reasoning','Verification','Communication'];
const key='deepresearch-mock-ratings-v1';
export const blank=()=>[Array(4).fill(null),Array(4).fill(null)];
export const agreement=card=>card.flat().includes(null)?null:card[0].reduce((s,v,i)=>s+Number(card[1][i]===v),0);
export default function(fig){
  let book={},skill=0,compare=false,selected;
  const slider=fig.querySelector('input');
  try{book=JSON.parse(sessionStorage.getItem(key))||{}}catch{}
  const entry=(mode,n)=>book[mode+n]??=blank();
  exhibit(fig,292,(c,w,h,[item],[mode,reader])=>{
    const max=items[mode].length,n=Math.min(item,max);
    if(+slider.max!==max){slider.max=max;if(n!==item)setRange(fig,0,n)}
    const card=entry(mode,n),r=+reader,marks=card[r],same=agreement(card);
    if(selected!==mode+n+reader){
      selected=mode+n+reader;compare=false;skill=Math.max(0,marks.indexOf(null));
    }
    const a=w/2+27,b=w-35;
    label(c,n+'. '+items[mode][n-1],w/2,17,'ink-strong',14);
    label(c,compare?'A':'Reader '+'AB'[r],a,49);
    label(c,compare?'B':'',b,49);
    skills.forEach((s,i)=>{
      const y=80+i*40;
      if(skill===i&&!compare)tile(c,4,y-17,w-8,34,'one',.1);
      label(c,s,59,y,skill===i&&!compare?'one':'ink-2');
      if(compare){
        const ink=card[0][i]===card[1][i]?'three':'two';
        [a,b].forEach((x,j)=>tag(c,''+card[j][i],x,y,41,ink,27));
      }else{
        tag(c,marks[i]===null?'·':String(marks[i]),a,y,42,'one',27);
        if(skill===i)label(c,'←',b,y,'one',16);
      }
    });
    const complete=items[mode].map((_,i)=>agreement(entry(mode,i+1))).filter(x=>x!==null);
    const scored=items[mode].filter((_,i)=>!entry(mode,i+1)[r].includes(null)).length;
    label(c,compare?same+' of 4 marks agree':scored+' of '+max+' rated by '+'AB'[r],w/2,237);
    label(c,compare?'Sheet   '+complete.reduce((a,b)=>a+b,0)+' / '+4*complete.length+' agree':'Next mark   ·   '+skills[skill],w/2,268,'one');
    const buttons=fig.querySelectorAll('.button');
    buttons[4].disabled=same===null;buttons[4].textContent=compare?'My sheet':'Compare';
    [0,1,2,3,5].forEach(i=>buttons[i].disabled=compare);
    const scores=marks.map((m,i)=>skills[i]+' '+(m??'blank')).join(', ');
    return compare?skills.map((s,i)=>s+' '+card[0][i]+' / '+card[1][i]).join(' · '):'<b>Reader '+'AB'[r]+'</b>. '+scores+'. '+(same===null?'Both sheets must be complete to compare.':'Ready to compare.');
  },{action:(i,[n],[mode,reader])=>{
    const card=entry(mode,Math.min(n,items[mode].length)),r=+reader;
    if(i<3){card[r][skill]=i;skill=(skill+1)%4}
    if(i===3)skill=(skill+1)%4;
    if(i===4)compare=!compare;
    if(i===5){card[r]=Array(4).fill(null);skill=0}
    try{sessionStorage.setItem(key,JSON.stringify(book))}catch{}
  }});
}
