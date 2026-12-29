// Orthographic view of a unit square in the xy-plane, lifted to z = s x.
import { color, motion, num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, pointTo, ruleLine, setRange, tag } from '../explore.js';

export function through(s,dir,sign) {
  const f=dir==='up'?[0,0,1]:dir==='right'?[1,0,0]:[1,0,s];
  const area=Math.hypot(1,s),flux=sign*(f[2]-s*f[0]);
  return {area,f,flux,speed:flux/area};
}
export default function(fig) {
  const drag=handle(fig);
  let animation,phase=.46;
  exhibit(fig,385,(c,w,h,[raw],[dir,side])=>{
    const s=raw/10,sign=Number(side), {area,flux,speed,f}=through(s,dir,sign);
    const cx=w/2,cy=156,R=Math.min(138,(w-24)/1.85);
    const P=(x,y,z)=>[cx+R*(.866*x-.5*y),cy+R*(.30*x+.52*y-.80*z)];
    const sheet=(x,y)=>P(x,y,s*x);
    const square=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5]];
    const face=(map,ink,alpha)=>{
      curve(c,square.map(([x,y])=>map(x,y)),ink,1.5);
      c.save();c.fillStyle=color(ink);c.globalAlpha=alpha;c.fill();c.restore();
    };
    label(c,'Flow in amber   ·   normal in green',cx,17,'ink-strong',13);
    const shadow=(x,y)=>P(x,y,-.82);
    face(shadow,'ink-3',.13);
    for(const [x,y] of square.slice(0,4))ruleLine(c,shadow(x,y),sheet(x,y),'ink-3',1,true);
    const paths=[];
    for(const u of [-.28,0,.28]) for(const v of [-.27,.27]){
      const path=t=>P(u+t*f[0],v,s*u+t*f[2]);
      paths.push(path);
      ruleLine(c,path(-.32),path(0),'two',1.3,true);
    }
    face(sheet,'one',.16);
    for(let a=-.25;a<=.25;a+=.25){
      ruleLine(c,sheet(a,-.5),sheet(a,.5),'one',.8);
      ruleLine(c,sheet(-.5,a),sheet(.5,a),'one',.8);
    }
    for(const path of paths){
      pointTo(c,path(0),path(.34),'two',1.6);
      pin(c,...path((phase-.5)*.64),'two',3.5);
    }
    pointTo(c,P(0,0,0),P(-sign*s*.63/area,0,sign*.63/area),'three',3);
    const start=sheet(.5,-.5);
    drag(c,start,'one',(_,y)=>setRange(fig,0,(P(.5,-.5,0)[1]-y)*25/R));
    tag(c,'Area   '+num(area,3),cx-57,319,107,'one');
    tag(c,'Flux   '+num(flux,2),cx+57,319,107,'two');
    label(c,'Normal speed   '+num(speed,3),cx,358,'three',13);
    return 'Flow ('+f.join(', ')+'). The footprint has area 1. Signed normal speed × sheet area gives <b>'+num(flux,3)+'</b>. '+
      (flux===0?'All the motion is along the sheet.':flux>0?'The field crosses towards the chosen side.':'The field crosses against the chosen normal.');
  },{format:[a=>num(a/10,1)],prepare:(canvas,paint)=>{
    animation=motion(canvas,dt=>{phase=(phase+.55*dt)%1;paint()});
    animation.stop();
  },action:i=>{
    if(i) setRange(fig,0,[0,0,-10,10][i]);
    else {
      const b=fig.querySelector('.fig-controls > .button');
      if(animation.on) animation.stop();else animation.go();
      b.textContent=animation.on?'Pause drops':'Move drops';
    }
  }});
}
