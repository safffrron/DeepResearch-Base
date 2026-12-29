import { tag, ruleLine, tile, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { scaled } from '../press.js';
import { ucb } from '../dispatch.js';
export default function(fig){
  exhibit(fig,288,(c,w,h,[a,b,k])=>{
    const p=[.7,.4],scores=[a,b].map((n,i)=>ucb({visits:n,total:p[i]*n},a+b,k/100));
    const selected = Number(scores[1]>scores[0]);
    for(const [j,count,ink] of [[0,a,'one'],[1,b,'two']]){
      const x=w*(j ? .75 : .25), chosen = j===selected, side = Math.min(10,w/25);
      ruleLine(c,[w/2,28],[x,80],ink,chosen?4:1,!chosen);
      tag(c,chosen?'Search next':'Wait',x,91,w*.4,ink);
      for(let i=0;i<100;i++) tile(c,x+(i%10-5)*side,122+Math.floor(i/10)*8,side-1,7,ink,i<count ? .86 : .1,1);
      centred(c,count+' visits',x,219,ink);
      centred(c,num(p[j],1)+' + '+num(scores[j]-p[j],2),x,243);
      centred(c,'= '+num(scores[j],3),x,264,ink,15);
    }
    tag(c,'Parent   '+(a+b),w/2,20,104,'ink-2');
    fig.querySelector('.button').disabled = [a,b][selected]>=100;
    return 'Parent visits '+(a+b)+'. Search next with <b>'+(scores[1]>scores[0]?'Amber':'Blue')+'</b>. The larger observed average is still Blue’s.';
  },{format:[String,String,scaled], action(i,[a,b,k]){
    if (i) {setRange(fig,0,30);setRange(fig,1,5);return;}
    const score = (n,p)=>ucb({visits:n,total:n*p},a+b,k/100);
    const j=Number(score(b,.4)>score(a,.7));
    setRange(fig,j,[a,b][j]+1);
  }});
}
