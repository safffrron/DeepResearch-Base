// Codes chosen at random, with a fixed speed and growing length, read by the nearest word.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { coin } from '../bits.js';

const ones = (v) => { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
/** All 2^k words of a random linear code of length n. */
export function book(n, k, random = Math.random) { const mask = n === 32 ? -1 : (1 << n) - 1, rows = Array.from({ length: k }, () => (Math.floor(random() * 4294967296) | 0) & mask), out = new Int32Array(2 ** k); for (let i = 1; i < out.length; i++) { const low = 31 - Math.clz32(i & -i); out[i] = out[i & (i - 1)] ^ rows[low]; } return out; }
/** The share of mistakes. In a linear code all words are equally safe, so it is enough to send the word 0. A tie is decided by chance. */
export function mistakes(n, k, f, tries, random = Math.random) { let bad = 0, code = null; for (let t = 0; t < tries; t++) { if (t % 50 === 0) code = book(n, k, random); let e = 0; for (let i = 0; i < n; i++) if (random() < f) e |= 1 << i; const own = ones(e); let ties = 1, lost = false; for (let i = 1; i < code.length; i++) { const d = ones(e ^ code[i]); if (d < own) { lost = true; break; } if (d === own) ties++; } bad += lost ? 1 : 1 - 1 / ties; } return bad / tries; }
/** The lengths that fit the speed well, with up to 2^11 words of up to 30 bits. */
export const sizes = (R) => { const out = []; for (let k = 1; k <= 11; k++) { const n = Math.round(k / R); if (n > 30) break; if (Math.abs(k / n / R - 1) < 0.056) out.push([n, k]); } return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let R = 0.35, f = 0.05, D = [], later = 0, ready = false; const go = () => { D = sizes(R).map(([n, k]) => [n, k, mistakes(n, k, f, 2500)]); redraw(); }, soon = () => { if (!ready) return; redraw(); clearTimeout(later); later = setTimeout(go, 130); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!D.length) return; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), C = 1 - coin(f), good = R < C, r = [2, 44, w - 4], x = (v) => r[0] + v * r[2]; say(c, 'Speed and capacity', 0, 9, { ink: 'ink-2', size: 13 }); c.fillStyle = soft; c.fillRect(r[0], r[1], r[2], 12); c.fillStyle = good ? blue : amber; c.globalAlpha = 0.8; c.fillRect(r[0], r[1], R * r[2], 12); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 2.5; line(c, [x(C), r[1] - 6], [x(C), r[1] + 18]); say(c, `C = ${num(C)}`, clamp(x(C), 28, w - 32), r[1] + 30, { align: 'center', ink: 'ink-strong', size: 12 }); say(c, `R = ${num(R)}`, clamp(x(R), 28, w - 32), r[1] - 12, { align: 'center', ink: 'ink-strong', size: 12 });
    const g = [42, 114, w - 52, h - 142], top = clamp(1.15 * Math.max(...D.map((d) => d[2])), 0.02, 1), most = 31, X = (n) => g[0] + (n / most) * g[2], Y = (v) => g[1] + (1 - v / top) * g[3], tick = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5].find((s) => top / s <= 4.6) ?? 0.5; say(c, 'Probability of a mistake', 0, g[1] - 16, { ink: 'ink-2', size: 13 }); for (let v = 0; v <= top + 1e-9; v += tick) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); say(c, `${num(100 * v, tick < 0.01 ? 1 : 0)}%`, g[0] - 6, Y(v), { align: 'right', size: 11 }); } for (const n of [5, 10, 15, 20, 25, 30]) say(c, String(n), X(n), g[1] + g[3] + 14, { align: 'center', size: 11 }); c.strokeStyle = c.fillStyle = good ? blue : amber; c.lineWidth = 2.5; c.beginPath(); D.forEach(([n, , v], i) => c[i ? 'lineTo' : 'moveTo'](X(n), Y(v))); c.stroke(); for (const [n, , v] of D) { c.beginPath(); c.arc(X(n), Y(v), 4.5, 0, 7); c.fill(); }
    const [n, k, v] = D[D.length - 1]; out.innerHTML = `Words of ${n} bits carry ${k}. A mistake happens in <b>${num(100 * v, v < 0.095 ? 1 : 0)}%</b> of all cases. ${good ? 'The speed is below the capacity, so longer words are safer.' : 'The speed is above the capacity, so longer words don’t help.'}`;
  }, () => 350);
  slider(A, (v) => { R = v / 100; soon(); }, (v) => num(v / 100)); slider(B, (v) => { f = v / 100; soon(); }, (v) => `${v}%`); fig.querySelector('.fig-controls > .button').addEventListener('click', go); ready = true; go();
}
