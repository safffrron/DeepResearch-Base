// Each line of the memory may only stand in one set of the cache, like cars in a street where the number plate decides. A cache with 16 sets.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

export const SETS = 16; const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const used = (step) => SETS / gcd(step, SETS);
/** The lines 0, step, 2 step, … (n of them), sorted into the sets. */
export function park(n, step) { const S = Array.from({ length: SETS }, () => []); for (let i = 0; i < n; i++) S[(i * step) % SETS].push(i * step); return S; }
/** How many of the n lines miss in each round, if one goes through them again and again: in a set with more lines than ways, all of them. */
export const missing = (n, step, ways) => park(n, step).reduce((s, l) => s + (l.length > ways ? l.length : 0), 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let n = 32, step = 4, ways = 4, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const P = park(n, step), most = Math.max(...P.map((l) => l.length)), a = w / SETS, rows = 8, r = 21, base = 24 + rows * r; for (let s = 0; s < SETS; s++) { for (let k = 0; k < ways; k++) { c.strokeStyle = color('ink-3'); c.globalAlpha = 0.55; c.lineWidth = 1; c.strokeRect(s * a + 1.5, base - (k + 1) * r + 1.5, a - 4, r - 3); c.globalAlpha = 1; } P[s].slice(0, rows).forEach((l, k) => { const bad = P[s].length > ways; c.fillStyle = color(bad ? 'four' : 'one'); c.globalAlpha = k < ways ? 0.88 : 0.45; c.fillRect(s * a + 1.5, base - (k + 1) * r + 1.5, a - 4, r - 3); c.globalAlpha = 1; if (a > 21) say(c, l, s * a + a / 2 - 0.5, base - (k + 0.5) * r, { align: 'center', size: a > 30 ? 12 : 10, weight: 600, ink: 'panel' }); }); if (P[s].length > rows) say(c, `+${P[s].length - rows}`, s * a + a / 2, 12, { align: 'center', size: 11, ink: 'four', weight: 600 }); say(c, s, s * a + a / 2 - 0.5, base + 12, { align: 'center', size: 11 }); }
    say(c, 'number of the set', 0, base + 30, { size: 11 }); const m = missing(n, step, ways), g = gcd(step, SETS);
    out.innerHTML = `Every ${step === 1 ? 'line' : `${step}${step === 2 ? 'nd' : step === 3 ? 'rd' : 'th'} line`} is used, ${n} in all. They share <b>${used(step)} of 16 sets</b>${g > 1 ? `, because ${step} and 16 have the common divisor ${g}` : ''}. ${m ? `In some sets there are more than ${ways}. <b>${m} of ${n}</b> miss in each round, although the cache has room for ${SETS * ways}.` : `At most ${most} stand${most === 1 ? 's' : ''} in one set, so all of them stay.`}`;
  }, () => 24 + 8 * 21 + 38);
  slider(S[0], (v) => { step = v; if (ready) redraw(); }); slider(S[1], (v) => { n = v; if (ready) redraw(); }); slider(S[2], (v) => { ways = 2 ** v; if (ready) redraw(); }, (v) => String(2 ** v)); ready = true; redraw();
}
