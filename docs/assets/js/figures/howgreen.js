import { series, curve, pin, ruleLine, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { percent } from '../letters.js';
export default function(fig){
  const drag=handle(fig);
  let saved;
  exhibit(fig,305,(c,w,h,[p,i,r,a])=>{
    const valid=p>=i&&a>=90, energy=100*p/r;
    const X=x=>36+(w-59)*Math.log(x)/Math.log(250), Y=y=>190-139*y/80;
    centred(c,'Find a lower energy setting',w/2,15,'ink-strong',14);
    if(saved){
      const pts=series(151,j=>250**(j/150)).filter(q=>q*saved.energy/100<=80);
      if(pts.length>1) curve(c,pts.map(q=>[X(q),Y(q*saved.energy/100)]),'three');
      pin(c,X(saved.rate),Y(saved.power),'three',5);
    }
    for(const power of [0,40,80]){
      centred(c,power+' W',17,Y(power),'ink-2',11);
      ruleLine(c,[X(1),Y(power)],[X(250),Y(power)],'ink-3',.65,true);
    }
    for(const rate of [1,5,20,100,250]) centred(c,String(rate),X(rate),209);
    centred(c,'Tokens / second',w/2,230);
    drag(c,[X(r),Y(p)],valid?'one':'four',(x,y)=>{
      setRange(fig,2,250**((x-36)/(w-59)));
      setRange(fig,0,80*(190-y)/139);
    });
    const msg=p<i?'Inconsistent idle power':a<90?'Below quality cutoff':num(energy,2)+' J per 100 tokens';
    centred(c,msg,w/2,257,valid?'one':'four',14);
    centred(c,saved?'Saved   '+num(saved.energy,2)+' J':'Save a qualifying run to compare',w/2,282,'three');
    const buttons=fig.querySelectorAll('.button');
    buttons[0].disabled=!valid;buttons[1].disabled=!saved;
    if(p<i)return 'Idle power exceeds loaded power. Recheck the baseline and the measurement interval.';
    return '<b>'+num(p/r,4)+' J/token.</b> Extra above idle '+num((p-i)/r,4)+' J/token. '+(saved?'Saved run '+num(saved.energy/100,4)+' J/token. ':'')+' '+(a<90?'Below the quality threshold. Exclude this run.':'Meets the stated quality threshold.')+' A 100-token response costs '+num(100*p/r)+' J at this rate.';
  },{action:(j,[p,i,r,a])=>{
    if(j) saved=null;
    else if(p>=i && a>=90) saved={energy:100*p/r,rate:r,power:p};
  },format:[String,String,String,percent]});
}
