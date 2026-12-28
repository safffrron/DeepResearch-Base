import {num} from '../kit.js';
import {exhibit,centred,seq} from '../waymarks.js';
import {pct,stroke,path} from '../press.js';
import {exceed,meanRate} from '../decisions.js';
import {choose} from '../counter.js';
import {percent} from '../letters.js';
export const betaDensity=(s,f,p)=>(s+f+1)*choose(s+f,s)*p**s*(1-p)**f;
export default function(fig) {
  exhibit(fig,209,(c,w,h,[s,f,y])=>{
    const b=y/100,mu=meanRate(s,f);
    const peak=betaDensity(s,f,s+f?s/(s+f):.5);
    const pos=p=>[12+(w-24)*p,h-30-138*betaDensity(s,f,p)/peak];
    path(c,seq(201,i=>pos(i/200)),'one',2);
    path(c,seq(101,i=>pos(b+(1-b)*i/100)),'two',3);
    stroke(c,[12,h-30],[w-12,h-30]);
    for(const [p,ink] of [[mu,'one'],[b,'two']]){
      const x=pos(p)[0];
      stroke(c,[x,31],[x,h-30],ink,1.6,true);
    }
    centred(c,'Posterior density',w/2,12);
    centred(c,'0',12,h-12);centred(c,'1',w-12,h-12);
    return 'Beta('+(1+s)+', '+(1+f)+'). Mean <b>'+pct(mu)+'</b>. Chance new beats old <b>'+num(100*exceed(s,f,b),2)+'%</b>. Greedy picks '+(mu>b?'new':'old')+'.';
  },{format:[String,String,percent]});
}
