// Make up a random sequence, and a chi-square test looks for what you do too often.

import { $, clamp, color, line, num, onCanvas, say } from '../kit.js';
import { gammaPdf, tail } from '../chance.js';

/** How often each side (1 heads, 0 tails) is followed by each side: table[now][next]. */
export function follow(seq) { const T = [[0, 0], [0, 0]]; for (let i = 1; i < seq.length; i++) T[seq[i - 1]][seq[i]]++; return T; }
/** The chi-square statistic for independence, or null if a row or a column is empty. */
export function chiSquare(T) { const R = T.map((r) => r[0] + r[1]), C = [0, 1].map((j) => T[0][j] + T[1][j]), n = R[0] + R[1]; if (!n || R.includes(0) || C.includes(0)) return null; let x = 0; for (const i of [0, 1]) for (const j of [0, 1]) { const e = (R[i] * C[j]) / n; x += (T[i][j] - e) ** 2 / e; } return x; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [heads, tails, machine, again] = fig.querySelectorAll('.fig-controls > .button');
  let seq = [], who = 'you'; const flip = (v) => { if (who === 'computer') { seq = []; who = 'you'; } seq = [...seq, v].slice(-400); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), r = 6.5, per = Math.floor((w - 6) / 17), rows = 3, shown = seq.slice(-per * rows), T = follow(seq), n = seq.length - 1, x = chiSquare(T);
    say(c, seq.length ? `The last ${shown.length} flips` : 'Your flips will be here', 0, 9, { ink: 'ink-2', size: 13 }); for (let i = 0; i < per * rows; i++) { const px = 9 + (i % per) * 17, py = 32 + Math.floor(i / per) * 19, v = shown[i]; c.beginPath(); c.arc(px, py, r, 0, 7); if (v === undefined) { c.strokeStyle = soft; c.lineWidth = 1.5; c.stroke(); } else { c.fillStyle = v ? blue : amber; c.fill(); } }
    // what follows what
    const top = 112, box = wide ? 62 : 54, L = 74; say(c, 'What follows what', 0, top, { ink: 'ink-2', size: 13 }); const side = ['tails', 'heads'], R = T.map((q) => q[0] + q[1]), C = [0, 1].map((j) => T[0][j] + T[1][j]); [1, 0].forEach((i, a) => { say(c, side[i], L - 10, top + 46 + a * box + box / 2, { align: 'right', size: 13, ink: 'ink-2' }); say(c, side[i], L + a * box + box / 2, top + 32, { align: 'center', size: 13, ink: 'ink-2' });
      [1, 0].forEach((j, b) => { const e = n > 0 ? (R[i] * C[j]) / n : 0, px = L + b * box, py = top + 46 + a * box, off = e ? clamp((T[i][j] - e) / Math.max(e, 1), -1, 1) : 0; c.fillStyle = off >= 0 ? blue : amber; c.globalAlpha = 0.1 + 0.6 * Math.abs(off); c.fillRect(px + 1, py + 1, box - 2, box - 2); c.globalAlpha = 1; say(c, String(T[i][j]), px + box / 2, py + box / 2 - (e ? 6 : 0), { align: 'center', size: 17, ink: 'ink-strong', weight: 500 }); if (e) say(c, num(e, 1), px + box / 2, py + box / 2 + 13, { align: 'center', size: 11 }); }); });
    // the statistic under the null hypothesis
    const g = wide ? [L + 2 * box + 60, top + 24, w - L - 2 * box - 72, h - top - 52] : [10, top + 2 * box + 84, w - 20, h - top - 2 * box - 112], base = g[1] + g[3], HI = 12, U = (v) => g[0] + (v / HI) * g[2], V = (v) => base - Math.min(1, v / 0.75) * g[3], pdf = (v) => gammaPdf(v, 0.5, 0.5); say(c, 'Chi-square, if every flip is new', g[0], g[1] - 14, { ink: 'ink-2', size: 13 }); c.beginPath(); c.moveTo(U(3.84), base); for (let i = 0; i <= 100; i++) c.lineTo(U(3.84 + (i / 100) * (HI - 3.84)), V(pdf(3.84 + (i / 100) * (HI - 3.84)))); c.lineTo(U(HI), base); c.fillStyle = color('four'); c.globalAlpha = 0.65; c.fill(); c.globalAlpha = 1;
    c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 300; i++) { const v = 0.09 + ((HI - 0.09) * i) / 300; c[i ? 'lineTo' : 'moveTo'](U(v), V(pdf(v))); } c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], base], [g[0] + g[2], base]); for (const v of [0, 3.84, 8, 12]) say(c, String(v), clamp(U(v), g[0] + 3, g[0] + g[2] - 6), base + 14, { align: 'center' }); if (x !== null) { const px = U(Math.min(x, HI - 0.1)); c.strokeStyle = ink; c.lineWidth = 2.5; line(c, [px, base], [px, base - g[3] * 0.62]); c.fillStyle = ink; c.beginPath(); c.arc(px, base - g[3] * 0.62, 4.5, 0, 7); c.fill(); }
    if (!seq.length) { out.innerHTML = 'Start with heads or tails. Don’t think too long.'; return; } const p = x === null ? 1 : 2 * tail(Math.sqrt(x)), change = T[0][1] + T[1][0], ex = n > 0 ? (R[0] * C[1] + R[1] * C[0]) / n : 0, sum = seq.reduce((a, b) => a + b, 0);
    out.innerHTML = `${seq.length} ${seq.length === 1 ? 'flip' : 'flips'}, ${sum} heads. ${n > 1 ? `The side changed ${change} times${x === null ? '' : `, and chance would do it about ${num(ex, 0)} times`}. ` : ''}${x === null || seq.length < 20 ? 'Go on, it takes about fifty.' : `<i>X</i>² = <b>${num(x)}</b>, <i>p</i> = <b>${p < 0.001 ? '0.001' : num(p, 3)}</b>${p < 0.001 ? ' or less' : ''}. ${p > 0.05 ? (who === 'you' ? 'You pass, at least this test.' : 'The computer passes.') : who === 'you' ? (change > ex ? 'You change sides too often.' : 'You stay on one side too long.') : 'This time the computer fails. It happens once in twenty times.'}`}`;
  }, (w) => (w >= 560 ? 300 : 420));
  heads.addEventListener('click', () => flip(1)); tails.addEventListener('click', () => flip(0)); machine.addEventListener('click', () => { who = 'computer'; seq = Array.from({ length: 100 }, () => +(Math.random() < 0.5)); redraw(); }); again.addEventListener('click', () => { who = 'you'; seq = []; redraw(); });
  fig.addEventListener('keydown', (e) => { const v = { h: 1, t: 0 }[e.key]; if (v !== undefined && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); flip(v); } });
}
