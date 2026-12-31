import {exhibit} from '../waymarks.js';
import {label,tag,pointTo} from '../explore.js';

export function trace(fault,wait){
  const failed=fault==='shape';
  return {accepted:!failed,done:!failed&&wait,ok:!failed&&wait&&fault==='ok'};
}
export default function(fig){
  exhibit(fig,262,(c,w,h,[],[fault,point])=>{
    const {accepted,done,ok}=trace(fault,point==='join'),m=w/2;
    const x=[w*.22,w*.78],g=Math.min(125,w*.42);
    label(c,'Host',x[0],16);label(c,'Stream',x[1],16);
    tag(c,'Submit',x[0],54,g,'one');
    if(accepted)pointTo(c,[x[0]+g/2,54],[x[1]-g/2,95],'one');
    pointTo(c,[x[0],75],[x[0],110]);
    tag(c,accepted?'Launch OK':'Rejected',x[0],130,g,accepted?'three':'four');
    if(accepted){
      tag(c,'Work queued',x[1],106,g,'one');
      if(done){
        pointTo(c,[x[1],126],[x[1],170]);
        tag(c,ok?'Complete':'Fault',x[1],191,g,ok?'three':'four');
        pointTo(c,[x[1]-g/2,198],[x[0]+g/2,220],ok?'three':'four');
        tag(c,ok?'Check output':'Stop',x[0],224,g,ok?'three':'four');
      }else label(c,'Unconfirmed',x[1],194,'two');
    }else label(c,'No work',x[1],130);
    return !accepted?'Configuration rejected. No completion to time.':!done?'Submission accepted. Can the host trust the result yet?':ok?'The stream completed. Compare the output with the reference.':'The enqueue succeeded. Completion reports an execution failure in this trace.';
  });
}
