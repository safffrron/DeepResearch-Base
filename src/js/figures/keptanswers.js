import { tile, ruleLine } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { pct } from '../press.js';
import { results } from '../cache-results.js';
export default function(fig){
  const tokens=i=>[128,512,2048][i];
  exhibit(fig,332,(c,w,h,[j],[pos,measure])=>{
    const data=results[pos][j].map(a=>a[measure]);
    const titles=['Retained','Top one','Correct','Changed'], inks=['one','two','three'];
    centred(c,'Measured counts   ·   2,048 trials',w/2,16,'ink-strong',14);
    const column=(w-79)/3, x=i=>79+(i+.5)*column;
    ['Full','Suffix','4-bit'].forEach((name,i)=>centred(c,name,x(i),48,inks[i]));
    results[pos][j].forEach((row,i)=>row.forEach((v,k)=>{
      const y=79+43*k;
      if(!i) centred(c,titles[k],39,y,+measure===k?'ink-strong':'ink-2');
      tile(c,x(i)-column*.45,y-16,column*.9,32,inks[i],.05+.24*v/2048);
      centred(c,String(v),x(i),y,+measure===k?'ink-strong':inks[i],+measure===k?15:12);
      if(+measure===k) ruleLine(c,[x(i)-column*.41,y+17],[x(i)+column*.41,y+17],inks[i],2);
    }));
    const full=tokens(j), kept=full*17/64;
    centred(c,titles[measure]+'   ·   share of trials',w/2,256);
    data.forEach((v,i)=>centred(c,pct(v/2048),w*(i+.5)/3,281,inks[i],14));
    centred(c,'Suffix keeps '+kept+' of '+full+' positions',w/2,312);
    return titles[measure]+'. Full <b>'+data[0]+'</b>, suffix <b>'+data[1]+'</b>, four-bit <b>'+data[2]+'</b>. At '+num(tokens(j)*68/1024,1)+' KiB, keep '+tokens(j)*17/64+' recent positions or all '+tokens(j)+' with rounding.';
  },{format:[tokens]});
}
