import { series, tile, pointTo } from '../explore.js';
import { exhibit, centred } from '../waymarks.js';
import { num } from '../kit.js';
import { percent } from '../letters.js';
export function winner(n,u,share) {
  const single=u*(1-2**(1-n));
  return {single,double:share*single};
}
export default function(fig){
  const errors = () => series(16,()=>Math.random()<.5?-1:1);
  const deal = () => ({first:errors(),second:errors(),copy:Math.random()});
  let draw = deal();
  exhibit(fig,()=>+fig.querySelector('input').value<=8?186:275,(c,w,h,[n,u,k])=>{
    const {single,double}=winner(n,u,k/100);
    const shared = draw.copy<k/100, a = draw.first.slice(0,n), b = shared?a:draw.second.slice(0,n);
    const j = a.indexOf(Math.max(...a)), d = Math.min(50,(w-10)/Math.min(8,n));
    centred(c,'Choose in A   ·   evaluate in B',w/2,16,'ink-strong',14);
    for(let i=0;i<n;i++){
      const x = w/2+(i%8-(Math.min(8,n-8*Math.floor(i/8))-1)/2)*d, y = 61+Math.floor(i/8)*89;
      if(i===j) tile(c,x-d*.48,y-32,d*.96,84,'three',.16);
      centred(c,'#'+(i+1),x,y-21,i===j?'three':'ink-3',11);
      for(const [z,value,ink] of [[y,a[i],'two'],[y+30,b[i],'one']]){
        tile(c,x-d*.42,z-11,d*.84,22,ink,.11);
        centred(c,(value>0?'+':'−')+u,x,z,ink,13);
      }
      if(i===j) pointTo(c,[x,y+9],[x,y+22],'three');
    }
    const y=n<=8?136:225;
    centred(c,shared?'B copied A':'B drew fresh errors',w/2,y);
    centred(c,'#'+(j+1)+'    A = '+a[j]*u+'     B = '+b[j]*u,w/2,y+25,'ink-strong',15);
    return 'Action '+(j+1)+' has '+a[j]*u+' in A and '+b[j]*u+' in B. Selecting the maximum adds <b>'+num(single,3)+'</b> on average. Separate evaluation leaves <b>'+num(double,3)+'</b> in this mixture.';
  },{action:()=>{draw=deal();},format:[String,String,percent]});
}
