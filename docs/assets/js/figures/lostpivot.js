// Model one scalar addition in the selected precision. R is already triangular.
import { exhibit } from '../waymarks.js';
import { label, pin, pointTo, ruleLine, setRange, tag } from '../explore.js';

export function rounded(k,precision) {
  const round=precision==='32'?Math.fround:Number;
  const epsilon=2**-k, square=epsilon*epsilon;
  const gram=round(1+square)-1;
  return {epsilon,square,gram, spacing:2**(precision==='32'?-23:-52)};
}
const exact=x=>x===0?'0':'2^'+Math.log2(x);
export default function(fig) {
  exhibit(fig,293,(c,w,h,[k],[precision])=>{
    const {epsilon,square,gram,spacing}=rounded(k,precision);
    const units=square/spacing, fraction=units-Math.floor(units);
    const X=t=>32+(w-64)*t;
    label(c,'Zoom in on 1 + ε²',w/2,17,'ink-strong',15);
    ruleLine(c,[X(0),83],[X(1),83]);
    for (const [p,name] of [[0,units<1?'1':'Exact'],[.5,'Tie'],[1,'Next']]) {
      ruleLine(c,[X(p),73],[X(p),93],p===.5?'ink-3':'ink-2',1.6,p===.5);
      label(c,name,X(p),109);
    }
    pointTo(c,[X(fraction),44],[X(fraction),73],'ink-strong',2);
    pin(c,X(gram>square?1:0),83,'one',5);
    const info=units>=1?'Whole grid steps   '+exact(units):'Fraction of a step   '+exact(units);
    label(c,info,w/2,143);
    pointTo(c,[w/2,159],[w*.25,187],'one');
    pointTo(c,[w/2,159],[w*.75,187],'two');
    label(c,'QR diagonal',w*.25,207,'one');
    label(c,'Gram pivot',w*.75,207,'two');
    tag(c,exact(epsilon),w*.25,237,w*.38,'one');tag(c,exact(gram),w*.75,237,w*.38,gram?'two':'four');
    label(c,gram?'Both pivots survive':'Rounded Gram matrix is singular',w/2,275,gram?'three':'four',13);
    return 'Spacing above 1 is '+exact(spacing)+'. The arrow shows the exact sum and the dot its rounded value. '+
      (gram?'The normal equations still see both directions.':'Adding ε² to 1 erased the second pivot. The original matrix still has two independent columns.');
  },{format:[k=>'2^−'+k],action:(i,_,[p])=>setRange(fig,0,(p==='32'?12:27)+i-1)});
}
