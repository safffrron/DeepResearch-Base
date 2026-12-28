import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar} from '../press.js';
import {campaigns} from '../campaigns.js';
import {policies,horizons,settings} from '../decisions.js';
export default function(fig) {
  exhibit(fig,247,(c,w,h,[j,i],[col])=>{
    const rows=campaigns[j][i],v=rows.map(a=>a[+col]),top=Math.max(...v);
    const scale=+col===2?Math.max(top,1e-10):horizons[j];
    centred(c,['Mean successes','Mean trials of new','Expected regret'][+col],w/2,13);
    v.forEach((a,k)=>bar(c,w,50+40*k,policies[k],a/scale,num(a,3),['ink-3','one','two','three','four'][k]));
    return '<b>'+horizons[j]+' jobs.</b> '+(i?'New rate fixed at '+settings[i]+'.':'Average over the uniform prior.')+(top>0?' Bar scale '+num(scale,3)+'. ':' All scores are zero. ')+(+col===2?'Shorter is better.':'');
  },{format:[v=>String(horizons[v]),v=>v?String(settings[v]):'Prior']});
}
