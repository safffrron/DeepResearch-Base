import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {randomFrom} from '../maze.js';
import {series,label,ruleLine,tag,tile,pin,curve} from '../explore.js';

// Sufficient statistic for all policies: signed residual sum in each of 12 contexts.
export function logfile(seed,n=192){
  const rng=randomFrom(seed),a=Array(12).fill(0);
  for(let j=0;j<n;j++){
    const x=Math.floor(12*rng()),fine=rng()<.5,reward=Number(rng()<.5);
    a[x]+=(fine?1:-1)*(reward-.5);
  }
  return a.map(t=>t/n);
}
export function contest(m,seed=0){
  const train=logfile('work '+seed),test=logfile('sealed '+seed);
  const act=(j,k)=>((j>>k)&1)?1:-1;
  const score=(a,j)=>Math.round(192*a.reduce((s,v,k)=>s+act(j,k)*v,0))/192;
  const all=series(2**m,j=>score(train,j)),best=Math.max(...all),idx=all.indexOf(best);
  const fresh=score(test,idx),cut=Math.sqrt(Math.log(20)/384);
  return {idx,all,best,fresh,cut,actions:series(12,i=>act(idx,i))};
}
export default function(fig){
  let opened=false,seed=0;
  fig.querySelector('input').addEventListener('input',()=>{opened=false;});
  exhibit(fig,311,(c,w,h,[m])=>{
    const {idx,all,best,fresh,cut,actions}=contest(m,seed);
    const mid=w/2,u=Math.max(.18,...all.map(Math.abs),opened?Math.abs(fresh):0)+.015;
    const x=a=>mid+a*(w-44)/(2*u);
    label(c,'Selection log '+(seed+1)+'   ·   '+all.length+' candidates',mid,14);
    const counts=Array(193).fill(0),bins=all.map(s=>Math.round(192*s)+96);
    for(const b of bins)counts[b]++;
    const scale=Math.max(...counts),seen=Array(193).fill(0);
    ruleLine(c,[mid,32],[mid,125],'ink-3',1,true);
    ruleLine(c,[x(cut),31],[x(cut),125],'four',1.3,true);
    bins.forEach((b,j)=>{
      const y=120-83*(++seen[b]-.5)/scale;
      pin(c,x(all[j]),y,j===idx?'two':'one',j===idx?4:Math.max(1.3,Math.min(3,32/scale)));
    });
    label(c,'Leader #'+(idx+1)+'    gain '+num(best,4),mid,144,'two');
    const gap=Math.min(29,(w-24)/12);
    actions.forEach((a,k)=>tag(c,a>0?'F':'S',mid+(k-5.5)*gap,175,gap-2,a>0?'one':'ink-2',25));
    if(opened){
      const y=240;
      label(c,'Same rule  ·  fresh orders',mid,210);
      ruleLine(c,[22,y],[w-22,y],'ink-3');
      ruleLine(c,[mid,y-10],[mid,y+10],'ink-2');
      ruleLine(c,[x(cut),y-10],[x(cut),y+10],'four',1.4,true);
      pin(c,x(fresh),y,'three',5);
      label(c,'Gain '+num(fresh,4)+'    lower '+num(fresh-cut,4),mid,278,'three');
    }else{
      const a=Math.min(148,w/2-20);
      tile(c,mid-a,207,2*a,78,'one',.07,6);
      curve(c,[[mid-a+5,211],[mid,249],[mid+a-5,211]],'one',1.4);
      tag(c,'192 sealed orders',mid,255,141,'one',30);
    }
    return 'Naive lower bound on reused orders <b>'+num(best-cut,4)+'</b>. '+(opened?'On fresh orders <b>'+num(fresh-cut,4)+'</b>. '+(fresh>cut?'Replace the logger. This is a false positive.':'Keep the logger.'):'Freeze the leader before opening the second log.');
  },{action:i=>{if(i){seed=i===1?seed+1:0;opened=false;}else opened=true;}});
}
