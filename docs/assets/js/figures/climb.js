// The slope at a point of the map, in every direction. It is a cosine whose crest is the gradient.

import { $, arrow, clamp, color, grip, handles, math, num, onCanvas, withMath } from '../kit.js';
import { grain } from '../grain.js';
import { LEVELS, VIEW, contours, height, printMap, slope, trace } from '../landscape.js';

const TAU = 2 * Math.PI, wrap = (a) => ((a % TAU) + TAU) % TAU, degrees = (a) => `${Math.round((wrap(a) * 180) / Math.PI) % 360}°`;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [x0, x1, y0, y1] = VIEW, lines = contours(height, LEVELS, VIEW);
  let p = [0.15, 1.35], a = 0.9, dots = null, side = 300, graph = [0, 0, 1, 1];
  const px = (x, y) => [((x - x0) / (x1 - x0)) * side, ((y1 - y) / (y1 - y0)) * side + 1], ring = () => Math.min(62, side * 0.19), top = () => Math.max(4, Math.hypot(...slope(...p))) * 1.12;
  const at = (t) => [graph[0] + (wrap(t) / TAU) * graph[2], graph[1] + graph[3] / 2 - ((slope(...p)[0] * Math.cos(t) + slope(...p)[1] * Math.sin(t)) / top()) * (graph[3] / 2)];
  const points = [
    { name: 'The place on the map', at: () => px(...p), move(x, y) { p = [clamp(x0 + (x / side) * (x1 - x0), x0 + 0.05, x1 - 0.05), clamp(y1 - ((y - 1) / side) * (y1 - y0), y0 + 0.05, y1 - 0.05)]; for (const c of [[0, 0], [1, 1]]) if (Math.hypot(p[0] - c[0], p[1] - c[1]) < 0.05) p = [...c]; redraw(); } },
    { name: 'The direction', at: () => { const [x, y] = px(...p); return [x + ring() * Math.cos(a), y - ring() * Math.sin(a)]; }, move(x, y) { const [q, r] = px(...p); a = Math.atan2(r - y, x - q); snap(); } },
    { silent: true, at: () => at(a), move(x) { a = clamp((x - graph[0]) / graph[2], 0, 0.9999) * TAU; snap(); } },
  ];
  /** The last bit is done for you: straight up, straight down, or level. */
  function snap() { const g = slope(...p), up = Math.atan2(g[1], g[0]); if (Math.hypot(...g) > 0.05) for (let k = 0; k < 4; k++) { const b = up + (k * Math.PI) / 2; if (Math.cos(b - a) > 0.9985) a = b; } redraw(); }

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; side = wide ? Math.min(h - 2, w * 0.52) : w; graph = wide ? [side + 48, 44, w - side - 62, h - 92] : [32, side + 42, w - 46, h - side - 84];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), g = slope(...p), steep = Math.hypot(...g), up = Math.atan2(g[1], g[0]), here = px(...p), line = (m, n) => { c.beginPath(); c.moveTo(...m); c.lineTo(...n); c.stroke(); };
    c.save(); c.beginPath(); c.rect(0, 1, side, side); c.clip();
    if (dots) printMap(c, dots, [0, 1, side, side], VIEW);
    c.globalAlpha = 0.6; lines.forEach((l) => trace(c, l, px, color('ink-2'), 0.8)); c.globalAlpha = 1;
    trace(c, contours(height, [height(...p)], VIEW, 120)[0], px, ink, 2);
    c.fillStyle = color('panel'); c.globalAlpha = 0.45; c.beginPath(); c.arc(...here, ring(), 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([3, 4]); c.stroke(); c.setLineDash([]);
    if (steep > 0.02) { const l = ring() * (0.25 + (1.35 * steep) / (steep + 5)), tip = [here[0] + l * Math.cos(up), here[1] - l * Math.sin(up)]; arrow(c, here, tip, amber, { width: 4, head: 13 }); math(c, '∇f', tip[0] + 15 * Math.cos(up), tip[1] - 15 * Math.sin(up), { align: 'center', ink: amber }); }
    arrow(c, here, points[1].at(), ink, { width: 2.25 }); c.restore();
    grip(c, points[1].at(), ink, points[1].focused); c.beginPath(); c.arc(...here, points[0].focused ? 8 : 6, 0, 7); c.fillStyle = ink; c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 2; c.stroke();
    // the slope in every direction
    const [x, y, W, H] = graph, s = g[0] * Math.cos(a) + g[1] * Math.sin(a);
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('Slope in each direction', x - 24, y - 20);
    c.lineWidth = 1; c.strokeStyle = soft; for (let k = 0; k <= 4; k++) line([x + (W * k) / 4, y], [x + (W * k) / 4, y + H]); c.strokeStyle = grey; line([x, y + H / 2], [x + W, y + H / 2]);
    c.font = '12px "IBM Plex Sans", sans-serif'; c.fillStyle = grey; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const k of [0, 2, 4]) c.fillText(`${k * 90}°`, clamp(x + (W * k) / 4, 12, w - 14), y + H + 16); c.textAlign = 'right'; c.fillText('0', x - 8, y + H / 2);
    c.strokeStyle = blue; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 180; k++) c[k ? 'lineTo' : 'moveTo'](...at((k / 180) * TAU * 0.99999)); c.stroke();
    if (steep > 0.05) { const crest = at(up); c.beginPath(); c.arc(...crest, 5, 0, 7); c.fillStyle = amber; c.fill(); math(c, num(steep), crest[0], crest[1] - 15, { align: crest[0] > x + W - 24 ? 'right' : crest[0] < x + 20 ? 'left' : 'center', ink: amber, size: 15 }); for (const k of [1, 3]) { c.beginPath(); c.arc(...at(up + (k * Math.PI) / 2), 4, 0, 7); c.fillStyle = ink; c.fill(); } }
    grip(c, at(a), ink);
    const turn = Math.cos(a - up), where = `At (${num(p[0])}, ${num(p[1])}) the height is ${num(height(...p))}.`;
    out.innerHTML = steep < 0.02 ? `${where} <b>The gradient is zero.</b> To first order, every direction is level. ${p[0] ? 'This is the bottom of the lake.' : 'This is the pass.'}`
      : `${where} In direction ${degrees(a)} the slope is <b>${num(s)}</b>. ${turn > 0.99999 ? 'This is the steepest way up, straight along the gradient.' : turn < -0.99999 ? 'This is the steepest way down.' : Math.abs(turn) < 1e-4 ? 'You are walking along the contour line.' : `The steepest way up is ${degrees(up)}, with the slope ${num(steep)}.`}`;
  }, (w) => (w >= 560 ? w * 0.52 + 2 : w + 220));

  handles(canvas, points);
  grain().then((d) => { dots = d; redraw(); }); withMath(redraw);
}
