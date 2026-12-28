// Drawing conventions for Generative models. A solid border has sign +1.
import { color, line, say, num } from './kit.js';
import { sign, signs, centred, seq } from './waymarks.js';

export const boards = signs.map(([d, c]) => [d, c, d*c]);
export const sheets = boards.concat(boards.map(([d, c, s]) => [d, c, -s]));
export const pct = (x) => num(100*x, 1) + '%';
export const scaled = (v) => num(v/100);
export const h = (x) => x <= 0 || x >= 1 ? 0 : -x*Math.log2(x) - (1-x)*Math.log2(1-x);
export const bits = (a, b) => (a ? -a*Math.log2(b) : 0) + (a < 1 ? -(1-a)*Math.log2(1-b) : 0);
export const info = (a,b) => bits(a,b) - h(a);
export const rule = ([d,c,s]) => d*c*s === 1;

export function board(c, [d, ink, s], x, y, r) {
  sign(c, [d, ink], x, y, r);
  c.save();
  c.lineWidth = Math.max(1.35, r/16); c.strokeStyle = color('ink');
  if (s < 0) c.setLineDash([r*.22, r*.15]);
  c.beginPath(); c.roundRect(x-r, y-r*.7, 2*r, 1.4*r, r*.14); c.stroke(); c.restore();
}

export function stroke(c, p, q, ink = 'ink-3', width = 1, dashed = false) {
  c.save(); c.lineWidth = width; c.strokeStyle = color(ink);
  if (dashed) c.setLineDash([4,4]);
  line(c, p, q); c.restore();
}
export function spot(c,x,y,ink='one',r=4) {
  c.fillStyle = color(ink); c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
}
export function path(c, points, ink = 'one', width = 2) {
  c.save(); c.beginPath(); c.lineJoin = 'round'; c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.lineWidth = width; c.strokeStyle = color(ink); c.stroke(); c.restore();
}
export function plot(c, w, h, [x0,x1,y0,y1], left, right) {
  const x = (u) => 37+(w-54)*(u-x0)/(x1-x0), y = (v) => h-32-(h-53)*(v-y0)/(y1-y0);
  for (const v of [y0,(y0+y1)/2,y1]) {
    stroke(c,[x(x0),y(v)],[x(x1),y(v)],'panel-2',1.6);
    say(c, String(+v.toFixed(2)), x(x0)-7,y(v),{align:'right'});
  }
  say(c, left, x(x0),h-12); say(c, right,x(x1),h-12,{align:'right'});
  const trace = (f, ink) => path(c, seq(241,i=>{const t=x0+(x1-x0)*i/240;return [x(t),y(f(t))]}), ink);
  return {x,y,trace};
}
export function bar(c, w, y, title, p, value, ink='one') {
  const x = w < 360 ? 77 : 108, span = w - x - 69;
  c.fillStyle = color('panel-2'); c.fillRect(x,y-6,span,12);
  c.fillStyle = color(ink); c.fillRect(x,y-6,span*Math.max(0,Math.min(1,p)),12);
  say(c,title,3,y,{size:12,ink:'ink-2'}); say(c,value,w-3,y,{align:'right',ink:'ink-2'});
}
export function spread(c,w,y,counts,scale=1) {
  sheets.forEach((b,i)=>{
    const x = w*(i+.5)/8, r = Math.min(w/20,26);
    board(c,b,x,y,r);
    const top = y+r*.7+9;
    c.fillStyle = color('panel-2'); c.fillRect(x-r*.66,top,1.32*r,54);
    const height = 54*counts[i]/scale;
    c.fillStyle = color(i<4?'one':'two'); c.fillRect(x-r*.66,top+54-height,1.32*r,height);
    centred(c,String(Math.round(counts[i]*1000)/10),x,top+67,'ink-2',w<380?10:12);
  });
}
