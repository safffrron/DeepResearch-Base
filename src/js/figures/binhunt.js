// Continuous windows on [−1/2,1/2], normalised by coherent gain.
import { num } from '../kit.js';
import { sinc } from '../waves.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function response(x,kind) {
  return sinc(x)+(kind==='hann'?(sinc(x-1)+sinc(x+1))/2:0);
}
export function two(x,d,kind) {
  return response(x-d/2,kind)**2+response(x+d/2,kind)**2;
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,w=>w>=530?278:482,(c,w,h,[off,gap],[kind])=>{
    const wide=w>=530, offset=off/100,d=gap/10,gain=response(offset,kind);
    const span=wide?w/2:w, mid=span/2, cy=wide?0:218;
    const X=t=>mid+t*(span-40)/5,Y=v=>153-v*104;
    label(c,'Catch the nearest bin',mid,16,'ink-strong',14);
    ruleLine(c,[X(-2.5),153],[X(2.5),153]);
    for(let i=-2;i<=2;i++){
      ruleLine(c,[X(i),40],[X(i),153],'panel-2',1.4);
      label(c,String(i),X(i),170,'ink-3',11);
    }
    curve(c,series(241,j=>{
      const x=j/48-2.5;
      return [X(x),Y(Math.abs(response(x-offset,kind)))];
    }),'one',2);
    for(let i=-2;i<=2;i++)pin(c,X(i),Y(Math.abs(response(i-offset,kind))),'two',4);
    drag(c,[X(offset),Y(1)],'one',x=>setRange(fig,0,500*(x-mid)/(span-40)));
    tag(c,'Bin 0 reads   '+num(gain,4),mid,203,179,'one');
    const cx=wide?w*.75:mid, U=t=>cx+t*(span-27)/7,V=v=>cy+153-v*54;
    label(c,'Two equal tones in power',cx,cy+16,'ink-strong',14);
    for(const i of [-3,-2,-1,0,1,2,3])label(c,String(i),U(i),cy+170,'ink-3',11);
    ruleLine(c,[U(-3.5),V(0)],[U(3.5),V(0)]);
    for(const f of [-d/2,d/2]) {
      ruleLine(c,[U(f),V(2.1)],[U(f),V(0)],'two',1.2,true);
      curve(c,series(225,j=>[U(j/32-3.5),V(response(j/32-3.5-f,kind)**2)]),'ink-3',.9);
    }
    curve(c,series(225,j=>[U(j/32-3.5),V(two(j/32-3.5,d,kind))]),'one',2);
    const centre=two(0,d,kind),side=two(d/2,d,kind);
    for(const x of [-d/2,0,d/2])pin(c,U(x),V(two(x,d,kind)),x?'two':'three',4);
    tag(c,'Middle / tone   '+num(centre/side,3),cx,cy+203,179,centre<side?'three':'two');
    label(c,centre<side?'The middle dips':'No dip by this test',w/2,h-24,centre<side?'three':'two',13);
    return 'Single tone amplitude loss <b>'+num(100*(1-gain),2)+'%</b>. For the pair, power at the midpoint is '+
      num(centre,3)+' versus '+num(side,3)+' at either true tone. The two tests use separate signals.';
  },{format:[a=>num(a/100,2),d=>num(d/10,1)],action:i=>{
    if(i<2)setRange(fig,0,i===0?0:50);else setRange(fig,1,i===2?12:30);
  }});
}
