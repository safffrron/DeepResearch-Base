import { ruleLine, tag, pin, curve } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { scaled } from '../press.js';
import { percent } from '../letters.js';
import { solve, machine, scores, actionNames } from '../decisions.js';
export default function(fig){
  exhibit(fig,253,(c,w,h,[p,t],[i])=>{
    const g=t/100,m=machine(),pi=[0,p/100],v=solve(m,pi,g),q=scores(m,v,g)[i];
    const a = q.map(x=>x-v[i]), span = Math.max(...a.map(Math.abs),1e-10);
    const X = x=>w/2+(w/2-27)*x/span;
    centred(c,'Start in '+(+i?'Worn':'Ready')+' · choose once',w/2,15);
    for (const j of [0,1]) {
      const ink = j?'two':'one', u = (j ? .75 : .25)*w, mass = j?pi[i]:1-pi[i];
      ruleLine(c,[w/2,33],[u,69],ink,1+8*mass,!mass);
      tag(c,actionNames[i][j]+'  '+Math.round(mass*100)+'%',u,84,w*.43,ink);
      centred(c,'Q = '+num(q[j],3),u,119,ink);
      centred(c,'A = '+num(a[j],3),u,141,ink);
    }
    ruleLine(c,[24,185],[w-24,185]);
    for(const j of [0,1]) pin(c,X(a[j]),185,j?'two':'one',3+8*Math.sqrt(j?pi[i]:1-pi[i]));
    curve(c,[[w/2-8,207],[w/2,191],[w/2+8,207],[w/2-8,207]],'ink-strong');
    centred(c,'Policy value   '+num(v[i],3),w/2,231,'ink-strong',14);
    return 'Action values '+q.map(x=>num(x,3)).join(' and ')+', policy value '+num(v[i],3)+'. Policy-weighted advantage <b>'+num((1-pi[i])*a[0]+pi[i]*a[1],4)+'</b>. The policy runs in Ready and services Worn with probability '+p+'%.';
  },{format:[percent,scaled]});
}
