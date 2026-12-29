import { ruleLine, pin, curve, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { campaigns } from '../campaigns.js';
import { policies, horizons, settings } from '../decisions.js';
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,348,(c,w,h,[j,i],[col])=>{
    const rows=campaigns[j][i],v=rows.map(a=>a[+col]);
    const rowsByH = campaigns.map(r=>r[i].map(x=>x[+col]));
    const scale = Math.max(...rowsByH.flat(),1e-10);
    const X = n=>21+(w-42)*n/6, Y = v=>175-135*v/scale;
    centred(c,['Mean successes','Mean trials of new','Expected regret'][+col]+' vs jobs',w/2,16,'ink-strong',14);
    for(const t of [0,.5,1]) ruleLine(c,[X(0),Y(t*scale)],[X(6),Y(t*scale)],'panel-2',1.6);
    horizons.forEach((n,l)=>centred(c,String(n),X(l),207));
    ruleLine(c,[X(j),32],[X(j),185],'ink-3',1,true);
    v.forEach((a,k)=>{
      const ink = ['ink-2','one','two','three','four'][k], y = 235+k*23;
      curve(c,rowsByH.map((r,n)=>[X(n),Y(r[k])]),ink,1.7);
      pin(c,X(j),Y(a),ink,3.4);
      pin(c,w*.16,y,ink,4);
      centred(c,policies[k],w*.37,y,ink);
      centred(c,num(a,3),w*.75,y,ink);
    });
    drag(c,[X(j),188],'ink-strong',x=>setRange(fig,0,6*(x-21)/(w-42)));
    return '<b>'+horizons[j]+' jobs.</b> '+(i?'New rate fixed at '+settings[i]+'.':'Average over the uniform prior.')+' '+policies.map((name,k)=>name+' '+num(v[k],3)).join(', ')+'. '+(+col===2?'Lower regret is better.':'');
  },{format:[v=>String(horizons[v]),v=>v?String(settings[v]):'Prior']});
}
