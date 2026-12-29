import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, series, tile, setRange, ruleLine } from '../explore.js';

export const bits=j=>j.toString(2).padStart(4,'0');
export const distance=(a,b)=>bits(a^b).split('1').length-1;
export function code(words,blocks,send) {
  const nearest=series(16,j=>words.reduce((best,k)=>distance(j,k)<distance(j,best)?k:best));
  const errors=nearest.reduce((s,k,j)=>s+distance(j,k),0);
  const d=errors/64,payload=Math.ceil(Math.log2(words.length));
  const header=send?4+4*words.length:0;
  const limit=d===0?1:1+d*Math.log2(d)+(1-d)*Math.log2(1-d);
  return {nearest,errors,d,payload,header,total:header+payload*blocks,limit};
}

export default function(fig) {
  let words=[0,15],warning=false;
  exhibit(fig,344,(c,w,h,[selected,blocks],[mode])=>{
    const {nearest,errors,d,payload,header,total,limit}=code(words,blocks,mode==='send');
    const pitch=Math.min(w/4,98),x=j=>w/2+(j%4-1.5)*pitch,y=j=>57+52*Math.floor(j/4);
    label(c,'Source above · reconstruction below',w/2,14,'ink-2',w<310?11:12);
    for(let j=0;j<16;j++){
      const k=nearest[j],ink=j===k?'three':k===nearest[selected]?'one':'ink-3';
      tile(c,x(j)-pitch/2+2,y(j)-23,pitch-4,46,ink,j===selected?.32:.12,6);
      if(j===selected)ruleLine(c,[x(j)-17,y(j)+21],[x(j)+17,y(j)+21],'ink-strong',2);
      for(let i=0;i<4;i++){
        const u=x(j)+(i-1.5)*10;
        label(c,bits(j)[i],u,y(j)-10,j===k?'three':'ink-strong',12);
        label(c,bits(k)[i],u,y(j)+8,bits(k)[i]!==bits(j)[i]?'four':'ink-2',12);
      }
    }
    label(c,bits(selected)+'   →   '+bits(nearest[selected])+'     ·     '+distance(selected,nearest[selected])+' wrong',w/2,262,'ink-strong',14);
    label(c,words.length+' words  ·  '+errors+' errors in 64 bits',w/2,291);
    label(c,header+' header + '+payload+' × '+blocks+' = '+total+' bits',w/2,318,'one');
    return (warning?'Keep at least one word. ':'')+'Selected '+bits(selected)+(words.includes(selected)?' is in':' is outside')+
      ' the book. Expected distortion <b>'+num(d,4)+'</b>. Lower bound '+num(limit,3)+' · index '+num(payload/4,3)+
      ' · with overhead <b>'+num(total/(4*blocks),3)+'</b> bits per source bit.';
  },{
    format:[bits],
    action(i,[j]){
      warning=false;
      if(i===0){
        if(!words.includes(j))words=[...words,j].sort((a,b)=>a-b);
        else if(words.length>1)words=words.filter(k=>k!==j);
        else warning=true;
      }else words=i===1?[0,15]:i===2?[0,7,8,15]:series(16,j=>j);
    },
    prepare(canvas){
      canvas.addEventListener('click',e=>{
        const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
        const col=Math.floor(2+(x-r.width/2)/Math.min(r.width/4,98)),row=Math.floor((y-31)/52);
        if(row>=0&&row<4&&col>=0&&col<4)setRange(fig,0,4*row+col);
      });
    }
  });
}
