import {exhibit} from '../waymarks.js';
import {label,tag,pointTo} from '../explore.js';

export function contract(test){
  return {
    layout:['Strided input','Copy with strides','Fresh contiguous','Check values'],
    dtype:['Float64 input','Reject dtype','No launch','Expected rejection'],
    stream:['Side stream','Produce A','Transpose','Consume B'],
    grad:['Upstream 2 × 3','Transpose dY','Gradient 3 × 2','Compare to library']
  }[test];
}
export default function(fig){
  exhibit(fig,334,(c,w,h,[],[test,wrong])=>{
    const labels=contract(test),m=w/2,bad=wrong==='break';
    const failed={layout:'Use dense stride',dtype:'Read as FP32',stream:'Wrong stream',grad:'Reshape dY'}[test];
    const change=test==='stream'?2:1;
    const x=i=>bad&&test==='stream'&&i===2?w*.7:test==='stream'?w*.31:m;
    if(test==='stream'){
      label(c,'Current',w*.31,17);label(c,'Other',w*.7,17);
    }else label(c,'Operator contract',m,17);
    labels.forEach((s,i)=>{
      const mismatch=bad&&i===change;
      if(i)pointTo(c,[x(i-1),75+64*(i-1)],[x(i),38+64*i],bad&&i>=change?'four':'one',1.5);
      tag(c,mismatch?failed:s,x(i),57+64*i,Math.min(test==='stream'?w*.51:176,174),mismatch?'four':bad&&i>change?'ink-3':'one',32);
    });
    label(c,bad?'Contract broken':'Expected path',m,305,bad?'four':'three');
    const issue={layout:'A view can skip every other column.',dtype:'Validate the contract before touching storage.',stream:'Without an event, a consumer may run too early.',grad:'A reshape does not exchange row and column indices.'};
    return bad?issue[test]:'Check the '+test+' path. This diagram illustrates the test. The companion program exercises the implementation.';
  });
}
