import {exhibit,centred} from '../waymarks.js';
import {plot,spot} from '../press.js';
export const tuning=(n,k,a)=>[4*n,2*n+a*Math.min(n,k),2.5*n+a];
export default function(fig){
  exhibit(fig,218,(c,w,h,[n,k,a])=>{
    const top=Math.ceil(Math.max(...tuning(200,k,a))/100)*100,{x,y,trace}=plot(c,w,h,[1,200,0,top],'1 use','200');
    const vals=tuning(n,k,a);
    vals.forEach((v,i)=>{
      const ink=['ink-3','two','one'][i];trace(t=>tuning(t,k,a)[i],ink);spot(c,x(n),y(v),ink);
    });
    centred(c,'Cumulative milliseconds',w/2,10);
    return 'Untuned '+vals[0]+', specialised '+vals[1]+', padded '+vals[2]+' ms. Lowest cost <b>'+Math.min(...vals)+' ms</b>.';
  },{format:[String,String,String]});
}
