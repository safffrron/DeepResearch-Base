import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {results} from '../cache-results.js';
export default function(fig){
  const tokens=i=>[128,512,2048][i];
  exhibit(fig,160,(c,w,h,[j],[pos,measure])=>{
    const data=results[pos][j].map(a=>a[measure]);
    centred(c,['Retained','Highest score','Correct answers','Changed answers'][measure]+'    /    2,048',w/2,16);
    data.forEach((v,i)=>bar(c,w,52+40*i,['Full','Suffix','Four-bit'][i],v/2048,pct(v/2048),['one','two','three'][i]));
    return 'Full <b>'+data[0]+'</b>, suffix <b>'+data[1]+'</b>, four-bit <b>'+data[2]+'</b>. At '+num(tokens(j)*68/1024,1)+' KiB, keep '+tokens(j)*17/64+' recent positions or all '+tokens(j)+' with rounding.';
  },{format:[tokens]});
}
