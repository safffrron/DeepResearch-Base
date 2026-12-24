// A continuous function carries normal random numbers to two islands, and some of them always land on the bridge.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { below, bell, normal } from '../chance.js';
import { dot, graph, plane } from '../plane.js';

const FAR = 1.6, SHORE = 0.95; // the islands are the discs of radius 0.65 around (±1.6, 0)
/** The point that belongs to z, for a steepness k. */
export const place = (z, k) => { const x = FAR * Math.tanh(k * z), on = Math.max(0, (Math.abs(x) - SHORE) / (FAR - SHORE)); return [x, 0.42 * on * Math.sin(5.5 * z + 0.6)]; };
export const onBridge = ([x]) => Math.abs(x) < SHORE;
/** The share of all z that land between the islands, and the slope in the middle. */
export const share = (k) => 2 * below(Math.atanh(SHORE / FAR) / k) - 1, slope = (k) => FAR * k;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = fig.querySelector('.fig-controls > .button'), N = 400; let k = 2, Z = Array.from({ length: N }, () => normal()), ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const up = Math.round(h * 0.6), blue = color('one'), amber = color('two'), rose = color('four'), ink = color('ink-strong'), grey = color('ink-3'), unit = Math.min((w - 10) / 4.7, (up - 10) / 1.5), P = plane([w / 2 - 2.35 * unit, up / 2 - 0.75 * unit + 6, 4.7 * unit, 1.5 * unit], [-2.35, 2.35, -0.75, 0.75]); for (const [s, hue, name] of [[-1, blue, 'Cats'], [1, amber, 'Dogs']]) { c.beginPath(); c.arc(P.x(s * FAR), P.y(0), 0.65 * unit, 0, 7); c.globalAlpha = 0.16; c.fillStyle = hue; c.fill(); c.globalAlpha = 1; c.strokeStyle = hue; c.lineWidth = 1.5; c.stroke(); say(c, name, P.x(s * FAR), P.y(0.65) - 9, { align: 'center', ink: s < 0 ? 'one' : 'two', size: 13, weight: 600 }); }
    c.strokeStyle = grey; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 700; i++) { const q = P.at(...place(-3.6 + (7.2 * i) / 700, k)); c[i ? 'lineTo' : 'moveTo'](...q); } c.stroke(); const Q = plane([w * 0.06, up + 8, w * 0.88, h - up - 34], [-3.5, 3.5, 0, 0.44]), edge = Math.atanh(SHORE / FAR) / k; const fill = (a, b, hue) => { if (b <= a) return; c.beginPath(); c.moveTo(Q.x(a), Q.y(0)); for (let i = 0; i <= 80; i++) { const z = a + ((b - a) * i) / 80; c.lineTo(Q.x(z), Q.y(bell(z))); } c.lineTo(Q.x(b), Q.y(0)); c.globalAlpha = 0.35; c.fillStyle = hue; c.fill(); c.globalAlpha = 1; }; fill(-3.5, Math.max(-3.5, -edge), blue); fill(Math.max(-3.5, -edge), Math.min(3.5, edge), rose); fill(Math.min(3.5, edge), 3.5, amber); graph(c, Q, bell, ink, { width: 1.75 }); c.strokeStyle = grey; line(c, [Q.x(-3.5), Q.y(0)], [Q.x(3.5), Q.y(0)]); for (const v of [-2, 0, 2]) say(c, num(v, 0), Q.x(v), Q.y(0) + 13, { align: 'center', size: 11 });
    let hits = 0; for (const z of Z) { const p = place(z, k), on = onBridge(p); hits += on; const hue = on ? rose : z < 0 ? blue : amber; c.globalAlpha = 0.8; dot(c, P.at(...p), hue, { r: on ? 3.4 : 2.6 }); c.globalAlpha = 0.5; if (Math.abs(z) < 3.5) dot(c, [Q.x(z), Q.y(0) - 3], hue, { r: 1.6 }); } c.globalAlpha = 1;
    const s = 100 * share(k); out.innerHTML = `<b>${hits}</b> of the ${N} points are neither on one island nor on the other. In the long run it is <b>${num(s, s < 9.95 ? 1 : 0)}%</b>. In the middle the function has the slope ${num(slope(k), slope(k) < 9.95 ? 1 : 0)}.`;
  }, (w) => (w >= 560 ? 360 : 300));
  slider($('.slider', fig), (v) => { k = 10 ** (v / 50 - 0.35); if (ready) redraw(); }, (v) => num(FAR * 10 ** (v / 50 - 0.35), 1)); button.addEventListener('click', () => { Z = Z.map(() => normal()); redraw(); }); ready = true; redraw();
}
