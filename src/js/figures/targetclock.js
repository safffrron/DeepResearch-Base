import { num } from '../kit.js';
import { randomFrom } from '../maze.js';
import { exhibit,mean } from '../waymarks.js';
import { label, series, tile, ruleLine, curve, pin } from '../explore.js';
export function replay(b,k,seed){
  const rng=randomFrom('shift '+seed),rewards=series(96,i=>Number(rng()<(i<48?.75:.25)));
  let q=3,target=q;
  const history=rewards.map((_,i)=>{
    const j=i-Math.floor(rng()*Math.min(b,i+1)),frozen=target;
    q+=.4*(rewards[j]+.75*target-q);
    if((i+1)%k===0)target=q;
    return {q,j,frozen};
  });
  return {history,post:mean(history.slice(48,64).map(u=>Math.abs(u.q-1))),
    stale:history.slice(48,64).filter(u=>u.j<48).length};
}
export default function(fig){
  let seed=1;
  exhibit(fig,299,(c,w,h,[b,k,t])=>{
    const q=replay(b,k,seed),X=i=>10+(w-20)*i/95,Y=v=>151-29*v;
    label(c,'Online blue  ·  Target amber',w/2,12);
    tile(c,X(48),24,X(63)-X(48),128,'two',.08);
    for(const [a,l,y] of [[0,47,3],[48,95,1]])ruleLine(c,[X(a),Y(y)],[X(l),Y(y)],'three',1.7,true);
    curve(c,q.history.map((v,i)=>[X(i),Y(v.q)]),'one');
    const stairs=q.history.flatMap((v,i)=>[[X(Math.max(0,i-1)),Y(v.frozen)],[X(i),Y(v.frozen)]]);
    curve(c,stairs,'two',1.7);
    const u=q.history[t-1],x=X(t-1);
    ruleLine(c,[x,25],[x,206],'ink-3',1,true);pin(c,x,Y(u.q));
    q.history.forEach(({j},i)=>tile(c,X(i),194,Math.max(1,(w-20)/95),12,j<48?'one':'two',.65,0));
    ruleLine(c,[x,194],[X(u.j),169],'four',2);pin(c,X(u.j),169,'four',3.4);
    label(c,'Update '+t+' uses reward '+(u.j+1),w/2,228);
    label(c,'First 16 after the change',w/2,256,'ink-2',11);
    label(c,q.stale+' old draws   ·   error '+num(q.post,3),w/2,279,'ink-strong');
    return 'Tape '+seed+' · Replay '+b+' · Copy every '+k+' · Q '+num(u.q,3)+' · Frozen '+num(u.frozen,3)+' · Mean absolute error after switch <b>'+num(q.post,3)+'</b>.';
  },{action:i=>{seed=i?1:seed+1;}});
}
