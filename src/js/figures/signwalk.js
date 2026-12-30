import { num, color } from '../kit.js';
import { randomFrom } from '../maze.js';
import { exhibit, mean } from '../waymarks.js';
import { series, label, ruleLine, curve, pin, pointTo, tag } from '../explore.js';

export function estimate(shape,B,seed) {
  const vectors = series(8,i => {
    const a = shape==='fan' ? Math.PI*i/8 : 0;
    return [Math.cos(a),Math.sin(a)];
  });
  const walks = series(256,bits => {
    const path=[[0,0]];
    vectors.forEach(([x,y],i) => {
      const sign = (bits>>i)&1 ? 1 : -1;
      path.push([path[i][0]+sign*x,path[i][1]+sign*y]);
    });
    return {bits,path,v:Math.hypot(...path[8])/8};
  });
  const exact = mean(walks.map(r => r.v)), rand=randomFrom('walk '+seed);
  let sum=0,sq=0,last;
  const averages=series(B,i=>{
    last=walks[Math.floor(rand()*256)];
    sum+=last.v;sq+=last.v**2;
    return sum/(i+1);
  });
  return {walks,last,exact,averages,se:Math.sqrt(Math.max(0,sq-sum*sum/B)/(B*(B-1)))};
}

export default function(fig){
  let seed=1;
  exhibit(fig,w=>w<480?410:262,(c,w,h,[k],[mode])=>{
    const B=2**k, r=estimate(mode,B,seed), wide=w>=480;
    const mid=wide?w*.24:w/2, unit=mode==='fan'?19:13, place=([x,y])=>[mid+unit*x,110-unit*y];
    for(const rad of (mode==='fan'?[19,38,57,76,95]:[26,52,78,104])){
      c.beginPath();c.arc(mid,110,rad,0,2*Math.PI);c.strokeStyle=color('panel-2');c.stroke();
    }
    for(const a of r.walks)pin(c,...place(a.path[8]),'ink-3',2);
    const pts=r.last.path.map(place);
    pts.slice(1).forEach((p,i)=>pointTo(c,pts[i],p,'one',1.6));
    pin(c,...pts[0],'ink-strong',3);
    if(r.last.v>1e-6)pointTo(c,pts[0],pts[8],'two',2.5);
    pin(c,...pts[8],'two',3.6);
    const signs=series(8,i=>(r.last.bits>>i)&1?'+':'−');
    label(c,signs.join('  '),mid,229,'one');
    label(c,'Last score   '+num(r.last.v,4),mid,247,'two');
    const left=wide?w*.50:8, right=w-8, cx=(left+right)/2;
    const top=wide?48:269, height=wide?140:83;
    // One point per prefix, horizontal position measured in doublings.
    const x=i=>left+(right-left)*Math.log2(i+1)/k, y=v=>top+height*(1-v);
    ruleLine(c,[left,y(0)],[right,y(0)]);
    ruleLine(c,[left,y(r.exact)],[right,y(r.exact)],'three',1.6,true);
    curve(c,r.averages.map((v,i)=>[x(i),y(v)]),'one');
    pin(c,right,y(r.averages.at(-1)),'one',3.5);
    if(wide)label(c,'Running mean',cx,20);
    label(c,'1 draw',left+19,y(0)+13,'ink-2',11);
    label(c,B+' draws',right-33,y(0)+13,'ink-2',11);
    tag(c,'All 256 patterns   '+num(r.exact,4),cx,h-18,196,'three',25);
    return 'Stream '+seed+' · '+B+' draws · Mean <b>'+num(r.averages.at(-1),4)+'</b> · Estimated standard error <b>'+num(r.se,4)+'</b> · Distance from exact '+num(Math.abs(r.averages.at(-1)-r.exact),4)+'.';
  },{format:[k=>String(2**k)],action:i=>{seed=i?1:seed+1;}});
}
