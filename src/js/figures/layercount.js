import { tile, label } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { pow, power, decoder } from '../scaling.js';
export default function(fig){
  let causal=false;
  exhibit(fig,295,(c,w,h,[x,l,y])=>{
    const q=decoder(pow(x),l,pow(y)),a=q.dense+q.square;
    const d=Math.min(11,(w-22)/20), start=w/2-10*d, y0=40;
    label(c,causal?'Causal pairs':'All query–key pairs',w/2,15,'ink-strong',15);
    for(let row=0;row<20;row++) for(let col=0;col<20;col++){
      const future=col>row;
      tile(c,start+col*d,y0+row*7.8,d-1,6.9,future?'two':'three',future&&causal ? .09 : .81,1);
    }
    const value = causal?q.triangle:q.square;
    label(c,'Linear '+num(q.dense/1e9,3)+'   +   Attention '+num(value/1e9,3),w/2,218,'ink-2',w<330?11:12);
    label(c,num((q.dense+value)/1e9,4)+' billion FLOPs / token',w/2,246,'ink-strong',14);
    label(c,(100*value/(q.dense+value)).toFixed(1)+'% spent on attention products',w/2,272,causal?'three':'two');
    return '<b>'+q.total.toLocaleString('en-US')+'</b> parameters. Training FLOPs per token in billions. Linear '+num(q.dense/1e9,4)+', square attention '+num(q.square/1e9,4)+', causal attention '+num(q.triangle/1e9,4)+'. Square total '+num(a/1e9,4)+', causal total '+num((q.dense+q.triangle)/1e9,4)+'.';
  },{action:i=>{causal=i===0;},format:[power,String,power]});
}
