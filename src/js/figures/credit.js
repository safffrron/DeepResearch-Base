// A fair game that stops at a profit of one, at the limit of the credit, or at closing time. Its average stays zero.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';

const CROWD = 40;
/** The exact probabilities of all results between -credit and 1 after at most `time` games. */
export function results(credit, time) { const S = credit + 2, end = new Float64Array(S); let now = new Float64Array(S); now[credit] = 1; for (let t = 0; t < time; t++) { const next = new Float64Array(S); for (let i = 1; i < S - 1; i++) { if (!now[i]) continue; next[i - 1] += now[i] / 2; next[i + 1] += now[i] / 2; } end[0] += next[0]; end[S - 1] += next[S - 1]; next[0] = next[S - 1] = 0; now = next; } for (let i = 1; i < S - 1; i++) end[i] += now[i]; return end; }
export function evening(credit, time, random = Math.random) { const out = [0]; let x = 0; while (out.length <= time && x < 1 && x > -credit) out.push((x += random() < 0.5 ? 1 : -1)); return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let credit = 8, time = 128, runs = [], ready = false; const go = () => { runs = Array.from({ length: CROWD }, () => evening(credit, time)); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!runs.length) return; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), a = [40, 28, w - 48, 170], span = credit + 1, X = (t) => a[0] + (t / time) * a[2], Y = (v) => a[1] + ((1 - v) / span) * a[3]; say(c, 'Forty evenings', 0, 9, { ink: 'ink-2', size: 13 });
    for (const [v, s] of [[1, '+1'], ...(credit > 4 ? [[0, '0']] : credit > 1 ? [[0, '0']] : []), [-credit, num(-credit, 0)]]) { c.strokeStyle = v === 0 ? grey : soft; c.lineWidth = 1; line(c, [a[0], Y(v)], [a[0] + a[2], Y(v)]); say(c, s, a[0] - 7, Y(v) + (v === 0 && a[3] / span < 12 ? 8 : v === 1 && a[3] / span < 12 ? -3 : 0), { align: 'right', size: 11 }); } say(c, `${time.toLocaleString('en')} games`, a[0] + a[2], a[1] + a[3] + 15, { align: 'right', size: 11 });
    c.lineJoin = 'round'; for (const r of runs) { const v = r.at(-1); c.strokeStyle = v > 0 ? blue : amber; c.globalAlpha = 0.6; c.lineWidth = 1.25; c.beginPath(); r.forEach((q, t) => c[t ? 'lineTo' : 'moveTo'](X(t), Y(q))); c.stroke(); c.globalAlpha = 1; c.beginPath(); c.arc(X(r.length - 1), Y(v), 3, 0, 7); c.fillStyle = v > 0 ? blue : amber; c.fill(); }
    // the seesaw: every result is a weight whose area is its probability
    const p = results(credit, time), g = [24, 0, w - 60, 0], x = (v) => g[0] + ((v + credit) / span) * g[2], base = h - 34, big = 30; say(c, 'Every result as a weight of the size of its probability', 0, a[1] + a[3] + 44, { ink: 'ink-2', size: 13 }); c.strokeStyle = ink; c.lineWidth = 2.5; line(c, [x(-credit) - 14, base], [x(1) + 14, base]); c.beginPath(); c.moveTo(x(0), base + 1); c.lineTo(x(0) - 10, base + 18); c.lineTo(x(0) + 10, base + 18); c.closePath(); c.fillStyle = grey; c.fill();
    p.forEach((q, i) => { const v = i - credit, r = big * Math.sqrt(q); if (r < 0.4) return; c.beginPath(); c.arc(x(v), base - 1 - r, r, 0, 7); c.fillStyle = v > 0 ? blue : v < 0 ? amber : grey; c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1; }); const win = p.at(-1), lose = p[0], rest = Math.max(0, 1 - win - lose), pct = (q) => (q >= 0.9995 ? '100%' : `${num(100 * q, q < 0.1 || q > 0.9 ? 1 : 0)}%`); say(c, '0', x(0), base + 27, { align: 'center', size: 11 }); if (x(1) - x(0) > 26) say(c, '+1', x(1), base + 12, { align: 'center', size: 11 }); say(c, num(-credit, 0), x(-credit), base + 12, { align: 'center', size: 11 });
    let sum = 0; p.forEach((q, i) => { sum += q * (i - credit); }); out.innerHTML = `<b>${pct(win)}</b> go home with 1 coin, <b>${pct(lose)}</b> lose ${credit === 1 ? 'the 1 coin' : `all ${credit}`}, and ${pct(rest)} are still behind or even at closing time. The average is <b>${num(sum)}</b>.`;
  }, () => 360);
  slider(A, (v) => { credit = 2 ** v; if (ready) go(); }, (v) => String(2 ** v)); slider(B, (v) => { time = 2 ** v; if (ready) go(); }, (v) => (2 ** v).toLocaleString('en')); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', go); ready = true; go();
}
