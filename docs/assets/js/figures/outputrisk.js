import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,scaled} from '../press.js';
import {distortion} from '../efficient.js';
export default function(fig){
  exhibit(fig,135,(c,w,h,[a,b])=>{
    const r=a/100,f=b/100,base=distortion(.4,f,0),loss=distortion(.4,f,r),other=distortion(.4,-f,r);
    centred(c,'Expected squared error',w/2,13);
    [base,loss,other].forEach((v,i)=>bar(c,w,44+34*i,['Ignore ρ','Actual','Flip sign'][i],v/1.96,num(v,3),['ink-3','one','two'][i]));
    return 'The cross term contributes <b>'+num(.8*f*r,3)+'</b>. Flipping the second error '+(other===loss?'leaves the loss unchanged.':other<loss?'improves the result.':'makes it worse.');
  },{format:[scaled,scaled]});
}
