// How strong must a hidden cause be to explain nine times the risk?

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';

const SEEN = 9;
/** The ratio of the risks that a hidden cause alone produces: its shares in the two groups, and its factor. */
export const ratio = (p1, p0, b) => (1 + (b - 1) * p1) / (1 + (b - 1) * p0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = [...fig.querySelectorAll('.slider')], p = [0.6, 0.2]; let b = 10;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), half = w / 2, step = Math.min(17, (half * 0.52) / 10), risk = p.map((q) => 1 + (b - 1) * q), most = Math.max(...risk, 4), tall = step * 10;
    ['Smokers', 'Others'].forEach((name, i) => { const x0 = i * half + 8, y0 = 28; say(c, name, x0 - 8 * (1 - i), 9, { ink: 'ink-2', size: 13 }); for (let k = 0; k < 100; k++) { c.beginPath(); c.arc(x0 + ((k % 10) + 0.5) * step, y0 + (Math.floor(k / 10) + 0.5) * step, step * 0.36, 0, 7); c.fillStyle = k < Math.round(100 * p[i]) ? amber : soft; c.fill(); } const x = x0 + step * 10 + 16, bw = Math.min(34, half - step * 10 - 34), base = y0 + tall, H = (v) => (v / most) * tall; c.fillStyle = grey; c.globalAlpha = 0.5; c.fillRect(x, base - H(1), bw, H(1)); c.globalAlpha = 1; c.fillStyle = amber; c.fillRect(x, base - H(risk[i]), bw, H(risk[i]) - H(1)); say(c, num(risk[i], 1), x + bw / 2, base - H(risk[i]) - 9, { align: 'center', ink: 'ink-strong', size: 13 }); say(c, 'risk', x + bw / 2, base + 12, { align: 'center' }); });
    // everything on one logarithmic scale
    const y = h - 42, R = ratio(...p, b), a = p[0] / p[1], X = (v) => 14 + (Math.log(clamp(v, 0.5, 60) / 0.5) / Math.log(120)) * (w - 28), mark = (v, text, k, up) => { const x = X(v); c.strokeStyle = k; c.lineWidth = 2; line(c, [x, y], [x, y + (up ? -18 : 14)]); say(c, text, clamp(x, 50, w - 60), y + (up ? -28 : 24), { align: 'center', size: 12, ink: 'ink-2' }); }; c.strokeStyle = grey; c.lineWidth = 1; line(c, [14, y], [w - 14, y]); for (const v of [1, 2, 5, 10, 20, 50]) { line(c, [X(v), y - 4], [X(v), y + 4]); say(c, String(v), X(v), h - 6, { align: 'center', size: 11 }); } c.strokeStyle = blue; c.lineWidth = 6; line(c, [X(1), y], [X(R), y]); mark(SEEN, 'seen: 9', ink, true); mark(a, 'times as common', amber, false); c.beginPath(); c.arc(X(R), y, 6.5, 0, 7); c.fillStyle = blue; c.fill();
    out.innerHTML = `The gene is <b>${num(a, 1)}</b> times as common among smokers, and it multiplies the risk by <b>${b}</b>. Alone it makes the risk of smokers <b>${num(R, 1)}</b> times as large. ${R >= SEEN ? 'That would be enough to explain everything without any harm from smoking.' : `To explain the observed ${SEEN}, ${a < SEEN && b < SEEN ? 'both numbers are too small' : a < SEEN ? 'it isn’t common enough among smokers' : b < SEEN ? 'it isn’t dangerous enough' : 'the two numbers must be even larger'}.`}`;
  }, (w) => Math.round(Math.min(170, w * 0.26) + 140));
  slider(S[0], (v) => { p[0] = v / 100; redraw(); }, (v) => `${v}%`); slider(S[1], (v) => { p[1] = v / 100; redraw(); }, (v) => `${v}%`); slider(S[2], (v) => { b = v; redraw(); });
}
