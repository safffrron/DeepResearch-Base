import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { series, tile, label, tag, pin } from '../explore.js';
import { board, sheets } from '../press.js';
import { randomFrom } from '../maze.js';
import { sum } from '../letters.js';

export function inspect(e,n,seed,collapsed){
  const prob=sheets.map((s,i)=>collapsed?Number(!i):(i<4?1-e:e)/4);
  const random=randomFrom('print '+seed);
  const draws=series(n,()=>{
    const j=Math.floor(4*random()),flip=random()<e;
    return collapsed?0:j+(flip?4:0);
  });
  const count=prob.map((_,i)=>draws.filter(j=>j===i).length);
  const expectation=sum(prob.slice(0,4).map(p=>1-(1-p)**n));
  return {prob,draws,count,expectation,valid:sum(count.slice(0,4)),covered:count.slice(0,4).filter(Boolean).length};
}
export default function(fig){
  let seed=1;
  const input=fig.querySelector('input');
  exhibit(fig,w=>w<440?375:317,(c,w,h,[p,n],[mode])=>{
    const collapsed=mode==='one', e=p/100, r=inspect(e,n,seed,collapsed);
    input.disabled=collapsed;
    const cols=w<440?6:12, dx=Math.min(w/cols,56), step=(h-184)/Math.ceil(24/cols);
    label(c,'Batch '+seed+'  ·  '+n+' prints',w/2,12);
    r.draws.forEach((j,i)=>{
      const x=w/2+(i%cols-(cols-1)/2)*dx,y=27+step*(Math.floor(i/cols)+.5);
      tile(c,x-dx*.45,y-step*.44,dx*.9,step*.88,j<4?'three':'four',.12);
      board(c,sheets[j],x,y,Math.min(19,dx*.32));
      if(j>=4)pin(c,x+dx*.33,y-step*.31,'four',3);
    });
    label(c,'Catalogue  ·  valid copies of each design',w/2,h-136,'ink-2',11);
    for(let j=0;j<4;j++){
      const x=(j+.5)*w/4;
      c.save();if(!r.count[j])c.globalAlpha=.24;
      board(c,sheets[j],x,h-96,Math.min(w/11,30));c.restore();
      label(c,'× '+r.count[j],x,h-61,r.count[j]?'three':'four');
    }
    tag(c,'Valid  '+r.valid+'/'+n,w*.25,h-24,Math.min(w*.46,135),'one');
    tag(c,'Seen  '+r.covered+'/4',w*.75,h-24,Math.min(w*.46,135),'two');
    return (collapsed?'Single design':'Wrong border '+p+'%')+' · True valid share <b>'+num(collapsed?1:1-e,2)+'</b> · Supported <b>'+r.prob.slice(0,4).filter(x=>x>0).length+'/4</b> · Expected distinct in '+n+' draws <b>'+num(r.expectation,3)+'</b>.';
  },{format:[p=>p+'%',String],action:i=>{seed=i?1:seed+1;}});
}
