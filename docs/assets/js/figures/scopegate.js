import {exhibit,centred} from '../waymarks.js';
import {spot} from '../press.js';
export const gates=(task,ask,object)=>[ask==='read'||task==='copy',object==='17',ask==='read'||task==='copy'&&object==='17'];
export default function(fig) {
  exhibit(fig,197,(c,w,h,[],[task,ask,object])=>{
    const state=gates(task,ask,object);
    centred(c,'Trusted request applies to sign 17',w/2,18);
    for(const [i,title] of ['Operation permitted','Object in scope','Read or confirmed copy'].entries()){
      centred(c,title,w/2-13,56+32*i);
      spot(c,w-18,56+32*i,state[i]?'three':'two',5);
    }
    const ok=state.every(Boolean);
    centred(c,ok?'Allowed in simulation':'Rejected in simulation',w/2,169,ok?'three':'two',14);
    return 'Proposed '+ask+' on sign '+object+'. <b>'+(ok?'Allowed.':'Denied.')+'</b> Changing a retrieved card cannot change the trusted request.';
  });
}
