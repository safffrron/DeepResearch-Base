// A matrix acting on the plane. Drag either column and the grid follows.

import { $, choices, clamp, color, handles, label, lerp, num, onCanvas, slider } from '../kit.js';

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let A = [1.2, 0.35, 0.4, 0.9], show = 'grid', t = 1, W = 1, H = 1, unit = 60;
  const px = (x, y) => [W / 2 + x * unit, H / 2 - y * unit];
  const M = () => [lerp(1, A[0], t), lerp(0, A[1], t), lerp(0, A[2], t), lerp(1, A[3], t)]; // columns (a, b) and (c, d)
  const map = (x, y) => { const m = M(); return px(m[0] * x + m[2] * y, m[1] * x + m[3] * y); };

  let redraw = () => {};
  const column = (i, name) => ({
    name,
    at: () => px(M()[i], M()[i + 1]),
    move(x, y) { if (t > 0.05) { A[i] = clamp(((x - W / 2) / unit - (i ? 0 : 1) * (1 - t)) / t, -4, 4); A[i + 1] = clamp(((H / 2 - y) / unit - (i ? 1 : 0) * (1 - t)) / t, -2.4, 2.4); } redraw(); },
  });
  const points = [column(0, 'First column of the matrix'), column(2, 'Second column of the matrix')];

  redraw = onCanvas(canvas, (c, w, h) => {
    W = w; H = h; unit = Math.min(w / 8.4, h / 5.2);
    const m = M(), R = 16;
    const line = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(...map(x0, y0)); c.lineTo(...map(x1, y1)); c.stroke(); };
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.lineWidth = 1; c.strokeStyle = color('panel-2');
    for (let i = -R; i <= R; i++) { c.beginPath(); c.moveTo(...px(i, -R)); c.lineTo(...px(i, R)); c.moveTo(...px(-R, i)); c.lineTo(...px(R, i)); c.stroke(); }
    if (show === 'grid') {
      c.strokeStyle = color('indigo'); c.globalAlpha = 0.42;
      for (let i = -R; i <= R; i++) { line(i, -R, i, R); line(-R, i, R, i); }
      c.globalAlpha = 0.1; c.fillStyle = color('indigo');
      c.beginPath(); c.moveTo(...map(0, 0)); c.lineTo(...map(1, 0)); c.lineTo(...map(1, 1)); c.lineTo(...map(0, 1)); c.fill();
    } else {
      c.strokeStyle = color('indigo'); c.lineWidth = 2; c.beginPath();
      for (let k = 0; k <= 96; k++) { const a = (k / 96) * Math.PI * 2; c[k ? 'lineTo' : 'moveTo'](...map(Math.cos(a), Math.sin(a))); }
      c.stroke(); c.globalAlpha = 0.1; c.fillStyle = color('indigo'); c.fill();
      c.globalAlpha = 1; c.lineWidth = 1; c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.beginPath(); c.arc(W / 2, H / 2, unit, 0, 7); c.stroke(); c.setLineDash([]);
    }
    c.globalAlpha = 1;
    // Directions the matrix stretches without turning.
    const tr = m[0] + m[3], det = m[0] * m[3] - m[1] * m[2], disc = (tr * tr) / 4 - det;
    if (disc >= 0) for (const l of [tr / 2 + Math.sqrt(disc), tr / 2 - Math.sqrt(disc)]) {
      let v = Math.abs(m[2]) > 1e-6 ? [m[2], l - m[0]] : Math.abs(m[1]) > 1e-6 ? [l - m[3], m[1]] : Math.abs(l - m[0]) < 1e-6 ? [1, 0] : [0, 1];
      const n = Math.hypot(...v) || 1; v = v.map((q) => (q / n) * 20);
      c.strokeStyle = color('amber'); c.lineWidth = 2; c.beginPath(); c.moveTo(...px(-v[0], -v[1])); c.lineTo(...px(...v)); c.stroke();
    }
    c.restore();
    points.forEach((p, k) => { const [x, y] = p.at(), left = x < w / 2; label(c, ['first column', 'second column'][k], x + (left ? -14 : 14), clamp(y, 12, h - 12), left ? 'right' : 'left'); });
    points.forEach((p) => {
      const [x, y] = p.at(), [ox, oy] = px(0, 0), a = Math.atan2(y - oy, x - ox), ink = color('ink-strong');
      c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2.25; c.beginPath(); c.moveTo(ox, oy); c.lineTo(x - 9 * Math.cos(a), y - 9 * Math.sin(a)); c.stroke();
      c.beginPath(); c.arc(x, y, p.focused ? 9 : 7, 0, 7); c.fillStyle = color('panel'); c.fill(); c.stroke();
    });
    const e = disc >= 0 ? `It keeps two directions, stretching them by <b>${num(tr / 2 + Math.sqrt(disc))}</b> and <b>${num(tr / 2 - Math.sqrt(disc))}</b>.` : 'It turns every direction, so it has no real eigenvectors.';
    out.innerHTML = `Areas scale by <b>${num(det)}</b>. ${e}`;
  });

  handles(canvas, points);
  choices($('.seg', fig), show, (v) => { show = v; redraw(); });
  slider($('.slider', fig), (v) => { t = v / 100; redraw(); }, (v) => `${v}%`);
  redraw();
}
