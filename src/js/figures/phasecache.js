import { num, color } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { softmax, sum } from '../letters.js';
import { series, label, pointTo, ruleLine, pin, tile } from '../explore.js';

const tokens=[[1,0],[0,1],[.8,-.6]];
const absolute=[[0,0],[.2,-.4],[-.6,.3],[.8,.5],[-.3,-.8],[.1,.4],[.6,.1],[-.4,.6]];
const turn=([x,y],k)=>{
  const a=k*Math.PI/4;
  return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
};
function item(i,pos,type){
  const v=tokens[i].map((x,d)=>x+(type==='abs'?absolute[pos][d]:0));
  return {vec:type==='abs'?v:turn(v,pos),value:v[0]-v[1]};
}
function attend(q,keys){
  const scores=keys.map(k=>sum(k.vec.map((a,j)=>a*q.vec[j]))/Math.SQRT2);
  const weights=softmax(scores);
  return {scores,weights,logit:sum(weights.map((a,j)=>a*keys[j].value)),q,keys};
}
// Build every row from scratch, excluding all padding and all future keys.
export function batch(pads,shift,type){
  return tokens.map((_,i)=>{
    const row=series(pads+i+1,j=>j<pads?null:item(j-pads,j-pads+shift,type)).filter(Boolean);
    return attend(row.at(-1),row);
  });
}
// Retain previously transformed keys. Only the final append can be faulty.
export function cached(shift,type,mode){
  const cache=[];
  return tokens.map((_,i)=>{
    const p=shift+i, offset=mode!=='ok'&&i===2?1:0;
    const q=item(i,p+(mode==='key'?0:offset),type);
    const key=item(i,p+(mode==='query'?0:offset),type);
    key.value=item(i,p,type).value;
    cache.push(key);
    return attend(q,cache.slice());
  });
}
export default function(fig){
  exhibit(fig,w=>w<485?445:305,(c,w,h,[offset],[type,mode])=>{
    const rows=[batch(0,0,type),batch(2,offset,type),cached(offset,type,mode)];
    const narrow=w<485;
    const left=narrow?w/2:w*.24, top=111;
    const a=rows[2][2],scale=76/Math.max(1,...a.keys.concat(a.q).map(k=>Math.hypot(...k.vec)));
    const point=v=>[left+scale*v[0],top-scale*v[1]];
    label(c,'Last query and three keys',left,14,'ink-2',11);
    ruleLine(c,[left-85,top],[left+85,top],'ink-3',1,true);
    ruleLine(c,[left,top-80],[left,top+80],'ink-3',1,true);
    c.strokeStyle=color('ink-3'); c.beginPath();c.arc(left,top,scale,0,Math.PI*2);c.stroke();
    const inks=['one','three','two'];
    a.keys.forEach((k,j)=>pointTo(c,[left,top],point(k.vec),inks[j],2.6));
    const end=point(a.q.vec);
    pin(c,...end,'ink-strong',4);
    c.strokeStyle=color('ink-strong');c.beginPath();c.arc(...end,8,0,Math.PI*2);c.stroke();
    const middle=narrow?w/2:w*.74, width=narrow?w:w*.5;
    const y=narrow?217:43, col=(width-66)/3, X=j=>middle+31+(j-1)*col;
    const bad=(i,j)=>Math.abs(rows[i][j].logit-rows[i-1][j].logit)>1e-9;
    for(let j=0;j<3;j++){
      label(c,'ABC'[j],X(j),y,inks[j]);
      rows.forEach((r,i)=>{
        const ink=i&&bad(i,j)?'four':'ink-2', v=y+26+29*i;
        tile(c,X(j)-col*.48,v-12,col*.96,24,ink,.1);
        label(c,num(r[j].logit,3),X(j),v,ink,11);
      });
    }
    ['Alone','Padded','Cached'].forEach((s,i)=>label(c,s,middle-width/2+31,y+26+29*i,'ink-2',11));
    label(c,'Cached weights for C',middle,y+120,'ink-2',11);
    a.weights.forEach((v,j)=>label(c,'ABC'[j]+' '+num(v,3),middle+width*.32*(j-1),y+144,inks[j],11));
    if(!narrow)label(c,'Ring marks the query',left,211,'ink-2',11);
    const first=i=>'ABC'[[0,1,2].find(j=>bad(i,j))]??'none';
    label(c,'First change from the row above',w/2,h-47);
    label(c,'Padded  '+first(1),w*.28,h-20,first(1)==='none'?'three':'four');
    label(c,'Cached  '+first(2),w*.72,h-20,first(2)==='none'?'three':'four');
    return 'Real IDs '+[offset,offset+1,offset+2].join(', ')+' · Last logit, cached minus padded <b>'+num(a.logit-rows[1][2].logit,5)+'</b>. The ring marks the query. Red entries differ from the row above.';
  });
}
