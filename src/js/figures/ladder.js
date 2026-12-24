// A ladder of 5 metres slides down a wall. Its foot moves with 1 metre per second.

import { $, arrow, color, line, num, onCanvas, say, slider, still } from '../kit.js';
import { axes, dot, graph, inside, plane } from '../plane.js';

const LONG = 5;
/** The height of the top, and how fast it falls when the foot is at x and moves with speed 1. */
export const top = (x) => Math.sqrt(LONG * LONG - x * x), fall = (x) => x / top(x);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = fig.querySelector('.fig-controls > .button'); let x = 1.5, going = 0, last = 0, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, H = wide ? h - 26 : 250, k = Math.min((H - 16) / 5.2, (wide ? w * 0.44 : w - 60) / 6), ox = 34, oy = H, ink = color('ink-strong'), blue = color('one'), amber = color('two'), grey = color('ink-3'), y = top(x), v = fall(x), foot = [ox + x * k, oy], head = [ox, oy - y * k];
    c.fillStyle = color('panel-2'); c.fillRect(ox - 12, oy - 5.25 * k, 12, 5.25 * k + 10); c.fillRect(ox - 12, oy, 6.1 * k + 12, 10); c.strokeStyle = grey; c.lineWidth = 1; line(c, [ox, oy - 5.25 * k], [ox, oy]); line(c, [ox, oy], [ox + 6.1 * k, oy]); c.strokeStyle = ink; c.lineWidth = 5; c.lineCap = 'round'; line(c, foot, head); c.lineCap = 'butt'; arrow(c, foot, [foot[0] + k * 0.95, oy], blue, { width: 3 }); arrow(c, head, [ox, Math.min(oy + 6, head[1] + k * 0.95 * v)], amber, { width: 3 }); dot(c, foot, blue, { r: 5 }); dot(c, head, amber, { r: 5 }); say(c, `${num(y)} m`, ox + 12, Math.min(oy - 26, head[1] + 2), { ink: 'ink-2', size: 12 });
    const P = plane(wide ? [w * 0.58, 30, w * 0.42 - 8, h - 60] : [28, H + 56, w - 36, h - H - 84], [0, 5, 0, 5]); say(c, 'Speed of the top, in metres per second', P.box[0] - 22, P.box[1] - 17, { ink: 'ink-2', size: 13 }); axes(c, P, { xs: [0, 1, 2, 3, 4, 5], ys: [0, 1, 2, 3, 4, 5] }); inside(c, P, () => { graph(c, P, () => 1, blue, { width: 1.75, n: 2 }); graph(c, P, (t) => (t < 4.9999 ? fall(t) : NaN), amber, { width: 2.5, n: 500 }); }); if (v <= 5) dot(c, P.at(x, v), amber, { r: 5 });
    out.innerHTML = `The foot is ${num(x)} m from the wall, and the top ${num(y)} m above the floor. It falls with <b>${num(v)}</b> metres per second. ${v > 10 ? 'No real ladder does this.' : Math.abs(v - 1) < 0.02 ? 'That is as fast as the foot.' : ''}`;
  }, (w) => (w >= 560 ? 290 : 480));
  const input = slider($('.slider', fig), (v) => { x = v / 100; if (ready) redraw(); }, (v) => `${num(v / 100, 2)} m`), set = (v) => { input.value = v; input.dispatchEvent(new Event('input')); }, halt = () => { cancelAnimationFrame(going); going = 0; button.textContent = 'Slide'; }; let at = 0;
  const step = (now) => { const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; at += dt * 1; if (at >= 4.99) { set(499); return halt(); } set(Math.round(at * 100)); going = requestAnimationFrame(step); }; button.addEventListener('click', () => { if (going) return halt(); at = x > 4.9 ? 0 : x; if (still.matches) { set(Math.round(Math.min(4.99, at + 0.5) * 100)); return; } button.textContent = 'Stop'; last = performance.now(); going = requestAnimationFrame(step); });
  ready = true; redraw();
}
