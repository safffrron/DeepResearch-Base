import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar} from '../press.js';
import {ring,pow,power,MiB} from '../scaling.js';
export default function(fig){
  exhibit(fig,136,(c,w,h,[j,k,b,u])=>{
    const r=ring(pow(j),pow(k)*MiB,b,u);
    const span=v=>v/(r.ms||1);
    bar(c,w,36,'Startup',span(r.latency),num(r.latency,3));
    bar(c,w,89,'Transfer',span(r.wire),num(r.wire,3),'two');
    centred(c,'Time in milliseconds',w/2,118);
    return r.rounds+' rounds. Sent <b>'+num(r.send/MiB)+' MiB</b> per rank. Estimated time '+num(r.ms,4)+' ms.';
  },{format:[power,power,String,String]});
}
