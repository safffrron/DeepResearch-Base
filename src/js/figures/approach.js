// The function x²y / (x⁴ + y²) near the origin. Along every straight line it goes to zero, along every parabola
// y = kx² it goes to something else, so it has no limit.

import { $, choices, clamp, color, grip, handles, math, num, onCanvas, printDots, rgb, withMath } from '../kit.js';
import { grain } from '../grain.js';

const g = (x, y) => (x || y ? (x * x * y) / (x ** 4 + y * y) : 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let mode = 'line', p = [0.8, 0.3], dots = null, o = [0, 0], u = 100, graph = [0, 0, 1, 1];
  const px = (x, y) => [o[0] + x * u, o[1] - y * u], steep = () => p[1] / (p[0] * p[0]);
  /** Where the path is when a share s of it is still to go. */
  const path = (s) => (mode === 'line' ? [s * p[0], s * p[1]] : [s * p[0], steep() * (s * p[0]) ** 2]);
  const point = { name: 'Where the path starts', at: () => px(...p), move(x, y) {
    let a = clamp((x - o[0]) / u, -0.97, 0.97), b = clamp((o[1] - y) / u, -0.97, 0.97); if (Math.abs(b) < 0.02) b = 0; if (Math.abs(a) < 0.02) a = 0;
    if (mode === 'parabola') { a = (a < 0 ? -1 : 1) * Math.max(Math.abs(a), 0.3); if (Math.abs(b / (a * a) - 1) < 0.05) b = a * a; } else if (Math.hypot(a, b) < 0.25) { const l = Math.hypot(a, b) || 1; a *= 0.25 / l; b *= 0.25 / l; if (!a && !b) a = 0.25; }
    p = [a, b]; redraw();
  } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? Math.min(h - 2, w * 0.5) : w; o = [side / 2, side / 2 + 1]; u = side / 2; graph = wide ? [side + 56, 44, w - side - 72, h - 96] : [34, side + 40, w - 50, h - side - 82];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), rose = color('four'), amber = color('two');
    if (dots) printDots(c, dots, [0, 1, side, side], (a, b) => { const v = g(2 * a - 1, 1 - 2 * b); return [1.3 * Math.abs(v), v < 0 ? 1 : 0]; }, [rgb('one'), rgb('four')]);
    c.strokeStyle = grey; c.lineWidth = 1; c.beginPath(); c.moveTo(...px(-1, 0)); c.lineTo(...px(1, 0)); c.moveTo(...px(0, -1)); c.lineTo(...px(0, 1)); c.stroke();
    // the path, and faintly where it would go on
    const run = (from, to, width, dash) => { c.lineWidth = width; c.setLineDash(dash); c.beginPath(); for (let k = 0; k <= 80; k++) c[k ? 'lineTo' : 'moveTo'](...px(...path(from + ((to - from) * k) / 80))); c.stroke(); c.setLineDash([]); };
    c.save(); c.beginPath(); c.rect(0, 1, side, side); c.clip(); c.strokeStyle = color('panel'); run(0, 1, 6, []); c.strokeStyle = amber; run(-4, 4, 1.25, [3, 4]); run(0, 1, 3, []); c.restore();
    c.beginPath(); c.arc(...px(0, 0), 5, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.75; c.stroke(); grip(c, point.at(), ink, point.focused);
    // the function along it
    const [x, y, W, H] = graph, level = (v) => y + H / 2 - (v / 0.56) * (H / 2), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('The function along the path', x - 26, y - 20);
    c.font = '12px "IBM Plex Sans", sans-serif'; c.fillStyle = grey; c.textAlign = 'right'; c.textBaseline = 'middle'; for (const v of [-0.5, 0, 0.5]) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line([x, level(v)], [x + W, level(v)]); c.fillText(num(v, v ? 1 : 0), x - 8, level(v)); }
    c.textAlign = 'left'; c.fillText('start', x, y + H + 16); c.textAlign = 'right'; c.fillText('origin', x + W, y + H + 16);
    const value = (s) => g(...path(s)), end = mode === 'line' ? 0 : steep() / (1 + steep() ** 2);
    c.lineWidth = 2.25; c.strokeStyle = p[1] < 0 ? rose : blue; c.beginPath(); for (let k = 0; k <= 400; k++) { const s = 1 - k / 400.5; c[k ? 'lineTo' : 'moveTo'](x + (1 - s) * W, level(value(s))); } c.stroke();
    c.beginPath(); c.arc(x + W, level(end), 5, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.75; c.stroke(); math(c, end ? num(end) : '0', x + W - 10, level(end) - (p[1] < 0 && end ? -16 : 16), { align: 'right', size: 15 });
    const m = p[1] / p[0], most = mode === 'line' && p[0] && Math.abs(m) < Math.abs(p[0]) && m, name = mode === 'line' ? (p[0] ? `<i>y</i> = ${num(m)}<i>x</i>` : '<i>x</i> = 0') : `<i>y</i> = ${num(steep())}<i>x</i><sup>2</sup>`;
    out.innerHTML = mode === 'line' ? (p[0] && p[1] ? `On the line ${name}, the function ends at <b>0</b>, as on every line.${most ? ` But it first gets as far as ${num(Math.sign(m) * 0.5, 1)}, at <i>x</i> = ${num(Math.abs(m) * Math.sign(p[0]))}. The flatter the line, the later it lets go.` : ''}` : 'On the axes the function is 0 all the way.')
      : p[1] ? `On the parabola ${name}, the function is <b>${num(end)}</b> all the way in. ${Math.abs(Math.abs(end) - 0.5) < 0.0005 ? 'That is the largest value it has anywhere.' : 'Another parabola gives another value, so there is no limit.'}` : 'This parabola is flat: it is the axis, and the function is 0.';
  }, (w) => (w >= 560 ? w * 0.5 + 2 : w + 220));

  handles(canvas, [point]);
  choices($('.seg', fig), mode, (v) => { mode = v; p = v === 'line' ? [0.8, 0.3] : [0.8, 0.42]; redraw(); });
  grain().then((d) => { dots = d; redraw(); }); withMath(redraw);
}
