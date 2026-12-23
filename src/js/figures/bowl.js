// A quadratic form as a landscape, printed in dots: blue where it is positive, rose where it is negative. The
// curve beside it is its value on the unit circle, the Rayleigh quotient.

import { $, clamp, color, grip, handles, math, num, onCanvas, printDots, rgb, slider, withMath } from '../kit.js';
import { grain } from '../grain.js';

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), sliders = fig.querySelectorAll('.slider');
  let l = [2.2, 0.5], tilt = 0.6, t = 1.75, mid = [0, 0], u = 60, graph = [0, 0, 1, 1], dots = null;
  const R = 1.62, value = (a) => l[0] * Math.cos(a - tilt) ** 2 + l[1] * Math.sin(a - tilt) ** 2, px = (x, y) => [mid[0] + x * u, mid[1] - y * u];
  const at = (a) => { const [x, y, w, h] = graph, s = ((a % Math.PI) + Math.PI) % Math.PI; return [x + (s / Math.PI) * w, y + ((3.2 - value(a)) / 4.6) * h]; };
  const set = (a) => { const near = [0, 1, 2, 3].map((k) => tilt + (k * Math.PI) / 2).find((b) => Math.abs(Math.sin(b - a)) < 0.04 && Math.cos(b - a) > 0); t = near ?? a; redraw(); };
  const points = [
    { name: 'The vector x', at: () => px(Math.cos(t), Math.sin(t)), move: (x, y) => set(Math.atan2(mid[1] - y, x - mid[0])) },
    { silent: true, at: () => at(t), move: (x) => set(clamp((x - graph[0]) / graph[2], 0, 0.9999) * Math.PI) },
  ];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? Math.min(h - 6, w * 0.5) : w; mid = [side / 2, side / 2 + 3]; u = side / 2 / R;
    graph = wide ? [side + 48, 40, w - side - 60, h - 84] : [24, side + 40, w - 36, h - side - 74];
    const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), rose = color('four'), q = [[Math.cos(tilt), Math.sin(tilt)], [-Math.sin(tilt), Math.cos(tilt)]];
    if (dots) printDots(c, dots, [mid[0] - side / 2, mid[1] - side / 2, side, side], (a, b) => {
      const x = (2 * a - 1) * R, y = (1 - 2 * b) * R, p = x * q[0][0] + y * q[0][1], r = x * q[1][0] + y * q[1][1], f = l[0] * p * p + l[1] * r * r, far = Math.hypot(x, y) / R;
      return [0.62 * (1 - Math.exp(-Math.abs(f) * 0.42)) * clamp((1 - far) * 9, 0, 1), f < 0 ? 1 : 0];
    }, [rgb('one'), rgb('four')], 1.6);
    // where the form equals 1
    c.strokeStyle = blue; c.lineWidth = 2; c.beginPath(); let down = false;
    for (let k = 0; k <= 360; k++) { const a = (k / 180) * Math.PI, f = value(a), r = f > 0 ? 1 / Math.sqrt(f) : 9; if (r > R * 0.985) { down = false; continue; } c[down ? 'lineTo' : 'moveTo'](...px(r * Math.cos(a), r * Math.sin(a))); down = true; }
    c.stroke();
    c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath(); c.arc(...mid, u, 0, 7); c.stroke(); c.setLineDash([]);
    q.forEach(([x, y], k) => { c.strokeStyle = amber; c.lineWidth = 1.75; c.setLineDash(k ? [6, 4] : []); c.beginPath(); c.moveTo(...px(-1.5 * x, -1.5 * y)); c.lineTo(...px(1.5 * x, 1.5 * y)); c.stroke(); c.setLineDash([]); math(c, `q_${k + 1}`, ...px(1.42 * x - 0.13 * y, 1.42 * y + 0.13 * x), { align: 'center', ink: amber }); });
    c.strokeStyle = ink; c.lineWidth = 2.25; c.beginPath(); c.moveTo(...mid); c.lineTo(...points[0].at()); c.stroke(); grip(c, points[0].at(), ink, points[0].focused);
    math(c, 'x', ...px(1.2 * Math.cos(t), 1.2 * Math.sin(t)), { align: 'center' });
    // its value on the circle
    const [x, y, W, H] = graph, level = (v) => y + ((3.2 - v) / 4.6) * H;
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('Its value on the unit circle', x, y - 14);
    c.lineWidth = 1; c.strokeStyle = grey; c.beginPath(); c.moveTo(x, level(0)); c.lineTo(x + W, level(0)); c.stroke();
    l.forEach((v, k) => { c.strokeStyle = amber; c.setLineDash(k ? [6, 4] : []); c.lineWidth = 1.25; c.beginPath(); c.moveTo(x, level(v)); c.lineTo(x + W, level(v)); c.stroke(); c.setLineDash([]); if (Math.abs(l[0] - l[1]) > 0.35 || !k) math(c, `λ_${k + 1}`, x - 8, level(v), { align: 'right', ink: amber, size: 15 }); });
    c.lineWidth = 2; for (const [test, tint] of [[(v) => v >= 0, blue], [(v) => v < 0, rose]]) { c.strokeStyle = tint; c.beginPath(); let on = false; for (let k = 0; k <= 180; k++) { const a = (k / 180) * (Math.PI - 1e-9), ok = test(value(a)); if (ok) c[on ? 'lineTo' : 'moveTo'](...at(a)); on = ok; } c.stroke(); }
    c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; for (const k of [0, 90, 180]) c.fillText(`${k}°`, clamp(x + (W * k) / 180, 10, w - 14), y + H + 18);
    grip(c, at(t), ink);
    const [hi, lo] = [Math.max(...l), Math.min(...l)], zero = (v) => Math.abs(v) < 0.026;
    out.innerHTML = `${zero(lo) && hi > 0 ? '<b>Positive semidefinite:</b> a valley, flat along one direction.' : lo > 0 ? '<b>Positive definite:</b> a bowl.' : hi > 0 && lo < 0 ? '<b>Indefinite:</b> a saddle, up one way and down the other.' : zero(hi) && zero(lo) ? 'The zero form: flat.' : zero(hi) ? '<b>Negative semidefinite:</b> a ridge.' : '<b>Negative definite:</b> a hill.'} At <i>x</i> the value is <b>${num(value(t))}</b>, and on the circle it runs from ${num(lo)} to ${num(hi)}.${lo > 0.026 ? ` The curve where it equals 1 is an ellipse, with half-axes ${num(1 / Math.sqrt(hi))} and ${num(1 / Math.sqrt(lo))}.` : ''}`;
  }, (w) => (w >= 560 ? 336 : w + 236));

  handles(canvas, points);
  slider(sliders[0], (v) => { l[0] = v / 20; redraw(); }, (v) => num(v / 20));
  slider(sliders[1], (v) => { l[1] = v / 20; redraw(); }, (v) => num(v / 20));
  slider(sliders[2], (v) => { const turned = (v / 180) * Math.PI; t += turned - tilt; tilt = turned; redraw(); }, (v) => `${v}°`);
  grain().then((g) => { dots = g; redraw(); }); withMath(redraw);
}
