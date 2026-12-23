// Trace and determinant decide the eigenvalues of a two by two matrix, and the eigenvalues decide what happens
// when it is applied again and again. Drag the point and all three pictures follow.

import { $, choices, clamp, color, grip, handles, math, num, onCanvas, withMath } from '../kit.js';
import { eigen2 } from '../linalg.js';

const STARTS = { in: [1.72, 0.93], out: [1.6, 1.12], saddle: [1.7, 0.66], one: [1.88, 0.8836], flip: [-0.2, -0.77] };
const RANGE = { x: [-2.6, 2.6], y: [-1.5, 1.6] };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let [tr, det] = STARTS.in, box = [0, 0, 1, 1];
  const px = (t, d) => [box[0] + ((t - RANGE.x[0]) / (RANGE.x[1] - RANGE.x[0])) * box[2], box[1] + ((RANGE.y[1] - d) / (RANGE.y[1] - RANGE.y[0])) * box[3]];
  const point = { name: 'Trace and determinant', at: () => px(tr, det), move(x, y) { tr = clamp(RANGE.x[0] + ((x - box[0]) / box[2]) * (RANGE.x[1] - RANGE.x[0]), -2.4, 2.4); det = clamp(RANGE.y[1] - ((y - box[1]) / box[3]) * (RANGE.y[1] - RANGE.y[0]), -1.4, 1.5); if (Math.abs(det - tr * tr / 4) < 0.012) det = tr * tr / 4; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, gap = 26, top = 26, side = wide ? (w - 2 * gap) / 3 : (w - gap) / 2, planeH = wide ? side : w * 0.6;
    box = [0, top, wide ? side : w, planeH];
    const second = [wide ? side + gap : 0, wide ? top : top + planeH + 48], third = [wide ? 2 * (side + gap) : side + gap, second[1]];
    const ink = color('ink-strong'), grey = color('ink-3'), faint = color('panel-2'), blue = color('one'), amber = color('two');
    const e = eigen2([[tr / 2, 1], [tr * tr / 4 - det, tr / 2]]), size = e.real ? Math.max(...e.values.map(Math.abs)) : e.size;
    const title = (text, x, y) => { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(text, x, y - 10); };
    const small = (text, x, y, align = 'center') => { c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(text, x, y); };
    const inside = (x, y, a, b, f) => { c.save(); c.beginPath(); c.rect(x, y, a, b); c.clip(); f(); c.restore(); };

    // trace and determinant
    title('Trace across, determinant up', box[0], box[1]);
    inside(...box, () => {
      c.fillStyle = blue; c.globalAlpha = 0.13; c.beginPath(); c.moveTo(...px(-2, 1)); c.lineTo(...px(2, 1)); c.lineTo(...px(0, -1)); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = faint; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...px(-3, 0)); c.lineTo(...px(3, 0)); c.moveTo(...px(0, -2)); c.lineTo(...px(0, 2)); c.stroke();
      c.strokeStyle = grey; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k <= 60; k++) { const t = -2.6 + (5.2 * k) / 60; c[k ? 'lineTo' : 'moveTo'](...px(t, t * t / 4)); } c.stroke();
    });
    small('complex pair', ...px(0, 1.3)); small('two real', ...px(1.75, -0.95)); small('all shrink', ...px(0, 0.42));
    grip(c, point.at(), ink, point.focused);

    // the eigenvalues
    const [ex, ey] = second, u = side / 3.3, mid = [ex + side / 2, ey + side / 2], z = (re, im) => [mid[0] + re * u, mid[1] - im * u];
    title('Eigenvalues', ex, ey);
    c.strokeStyle = faint; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ex, mid[1]); c.lineTo(ex + side, mid[1]); c.moveTo(mid[0], ey); c.lineTo(mid[0], ey + side); c.stroke();
    c.fillStyle = blue; c.globalAlpha = 0.13; c.beginPath(); c.arc(...mid, u, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = grey; c.setLineDash([4, 4]); c.lineWidth = 1; c.stroke(); c.setLineDash([]);
    for (const [re, im] of e.real ? e.values.map((v) => [v, 0]) : [[e.re, e.im], [e.re, -e.im]]) { c.beginPath(); c.arc(...z(clamp(re, -1.6, 1.6), clamp(im, -1.6, 1.6)), 5.5, 0, 7); c.fillStyle = amber; c.fill(); }
    small('1', z(1, 0)[0] + 9, mid[1] + 11); 

    // the orbits, for a matrix with this trace and determinant that keeps its lines well apart
    const [ox, oy] = third, m = Math.max(Math.sqrt(Math.abs(tr * tr / 4 - det)), 0.3), B = [[tr / 2, (tr * tr / 4 - det) / m], [m, tr / 2]], v = side / 2.5, o = [ox + side / 2, oy + side / 2], at = ([x, y]) => [o[0] + x * v, o[1] - y * v];
    title(wide ? 'Steps from a ring of points' : 'Steps from a ring', ox, oy);
    inside(ox, oy, side, side, () => {
      if (e.real) for (const l of eigen2(B).lines) if (l) { c.strokeStyle = amber; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...at([-3 * l[0], -3 * l[1]])); c.lineTo(...at([3 * l[0], 3 * l[1]])); c.stroke(); }
      const start = size > 1.004 ? 0.22 : 1.12;
      for (let k = 0; k < 20; k++) {
        let p = [start * Math.cos((k / 10) * Math.PI), start * Math.sin((k / 10) * Math.PI)]; const chosen = k === 3; c.strokeStyle = chosen ? ink : blue; c.fillStyle = chosen ? ink : blue;
        for (let s = 0; s < 46; s++) {
          const q = [B[0][0] * p[0] + B[0][1] * p[1], B[1][0] * p[0] + B[1][1] * p[1]], [a, b] = at(p);
          if (Math.abs(p[0]) > 4 || Math.abs(p[1]) > 4) break;
          if (chosen) { c.globalAlpha = 0.45; c.lineWidth = 1; c.beginPath(); c.moveTo(a, b); c.lineTo(...at(q)); c.stroke(); }
          c.globalAlpha = chosen ? 1 : 0.75 * (1 - s / 60); c.beginPath(); c.arc(a, b, (chosen ? 2.7 : 1.7) * (1 - s / 90), 0, 7); c.fill(); p = q;
        }
      }
      c.globalAlpha = 1;
    });

    const n = (x) => `<b>${num(x)}</b>`;
    if (!e.real) out.innerHTML = `Two complex eigenvalues, ${n(e.re)} ± ${n(e.im)}<i>i</i>, both of size ${n(e.size)}. Every step turns by ${Math.round((Math.atan2(e.im, e.re) * 180) / Math.PI)}° and multiplies by ${num(e.size)}, so everything ${Math.abs(e.size - 1) < 0.004 ? 'goes round for ever' : e.size < 1 ? 'spirals in' : 'spirals out'}.`;
    else if (e.same) out.innerHTML = `One eigenvalue, ${n(e.values[0])}, counted twice, and only one line that is kept. ${Math.abs(e.values[0]) < 1 ? 'Everything still dies out in the end, but some points move away first.' : 'Everything grows.'}`;
    else { const [a, b] = e.values, grow = e.values.filter((x) => Math.abs(x) > 1.0005).length; out.innerHTML = `Two real eigenvalues, ${n(a)} and ${n(b)}. ${grow === 2 ? 'Both lines push everything away.' : grow === 1 ? 'One line pulls in and the other pushes away: a saddle.' : 'Both lines pull everything in.'}${b < 0 ? ' The negative one makes each step land on the other side.' : ''}`; }
  }, (w) => (w >= 560 ? (w - 52) / 3 + 32 : 26 + w * 0.6 + 48 + (w - 26) / 2 + 6));

  handles(canvas, [point]);
  choices($('.seg', fig), 'in', (v) => { [tr, det] = STARTS[v]; redraw(); });
  withMath(redraw);
}
