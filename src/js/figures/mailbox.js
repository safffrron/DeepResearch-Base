// Two threads, two places in the memory, and three strictness levels. Which results are possible? All allowed orders are tried.

import { $, $$, choices, color, onCanvas, say } from '../kit.js';

/** Each thread has two steps, [w or r, the place]. In 'letter', A writes the parcel and then the letter, and B looks for the letter first. In 'both', each one writes its own flag and then looks at the other one's. */
export const TESTS = { letter: { A: [['w', 'parcel'], ['w', 'letter']], B: [['r', 'letter'], ['r', 'parcel']], strange: '1 0' }, both: { A: [['w', 'x'], ['r', 'y']], B: [['w', 'y'], ['r', 'x']], strange: '0 0' } };
/** May the two steps of a thread trade places? With release and acquire a write may still be overtaken by a later read. */
export const free = (test, order) => (order === 'relaxed' ? true : order === 'release' ? test === 'both' : false);
/** All ways in which the four steps can reach the memory, with what the reads give: first the first reader's (in 'letter' the letter, then the parcel; in 'both' what A sees, then B). */
export function runs(test, order) {
  const { A, B } = TESTS[test], ways = (S) => (free(test, order) ? [S, [S[1], S[0]]] : [S]), out = []; for (const a of ways(A)) for (const b of ways(B)) for (let m = 0; m < 16; m++) { if ([0, 1, 2, 3].filter((i) => m & (1 << i)).length !== 2) continue; const mem = {}, got = {}, seq = []; let i = 0, j = 0; for (let k = 0; k < 4; k++) { const t = m & (1 << k) ? 'A' : 'B', s = t === 'A' ? a[i++] : b[j++]; if (s[0] === 'w') mem[s[1]] = 1; else got[t + s[1]] = mem[s[1]] ?? 0; seq.push([t, s[0], s[1], s[0] === 'w' ? 1 : mem[s[1]] ?? 0]); } out.push({ seq, result: test === 'letter' ? `${got.Bletter} ${got.Bparcel}` : `${got.Ay} ${got.Bx}` }); } return out;
}
export const possible = (test, order) => new Set(runs(test, order).map((r) => r.result));
/** How often the strange result was seen on an Apple M1, and in how many tries. */
export const SEEN = { letter: { relaxed: [4095, 5120000], release: [0, 5120000], strict: null }, both: { relaxed: [1057196, 1200000], release: [863909, 1200000], strict: [0, 1200000] } };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [what, how] = $$('.seg', fig), next = $('.fig-controls > .button', fig); let test = 'letter', order = 'relaxed', k = 0;
  const pick = () => { const R = runs(test, order), S = R.filter((r) => r.result === TESTS[test].strange); return S.length && k === 0 ? S[0] : R[k % R.length]; }, redraw = onCanvas(canvas, (c, w) => {
    const P = possible(test, order), r = pick(), names = test === 'letter' ? ['letter', 'parcel'] : ['A sees y', 'B sees x'], a = (w - 26) / 4; say(c, 'in this order the steps reach the memory', 26, 9, { size: 12 }); ['A', 'B'].forEach((t, i) => say(c, t, 4, 38 + i * 40, { size: 14, weight: 600, ink: i ? 'two' : 'one' }));
    r.seq.forEach(([t, kind, place, v], i) => { const x = 26 + i * a, y = t === 'A' ? 22 : 62; c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.fillRect(x, 20, a - 3, 78); c.globalAlpha = kind === 'w' ? 0.95 : 0.45; c.fillStyle = color(t === 'A' ? 'one' : 'two'); c.fillRect(x, y, a - 3, 34); c.globalAlpha = 1; say(c, w >= 560 ? `${kind === 'w' ? 'writes' : 'reads'} ${place} = ${v}` : `${kind === 'w' ? '→' : '?'} ${place} ${v}`, x + a / 2 - 1.5, y + 17.5, { align: 'center', size: w >= 560 ? 13 : 11, weight: 600, ink: kind === 'w' ? 'panel' : 'ink-strong' }); });
    const y0 = 146, b = w / 4; say(c, `results: ${names[0]}, ${names[1]}`, 0, y0 - 18, { size: 12 }); ['0 0', '0 1', '1 0', '1 1'].forEach((q, i) => { const can = P.has(q), odd = q === TESTS[test].strange, now = q === r.result; c.fillStyle = color(can ? (odd ? 'four' : 'three') : 'panel-2'); c.globalAlpha = can ? (now ? 0.95 : 0.4) : 1; c.fillRect(i * b, y0, b - 4, 44); c.globalAlpha = 1; say(c, q.replace(' ', ', '), i * b + b / 2 - 2, y0 + 15, { align: 'center', size: 15, weight: 600, ink: can && now ? 'panel' : can ? 'ink-strong' : 'ink-3' }); say(c, can ? 'possible' : 'impossible', i * b + b / 2 - 2, y0 + 33, { align: 'center', size: 11, ink: can && now ? 'panel' : can ? 'ink-2' : 'ink-3' }); });
    const s = SEEN[test][order], big = (v) => v.toLocaleString('en-US'); out.innerHTML = `${test === 'letter' ? 'A puts a parcel down and then writes a letter about it. B sees the letter, and looks for the parcel. “1, 0” means: <b>the letter is there, but the parcel isn’t</b>.' : 'Each one raises its own flag, and then looks at the other one’s. “0, 0” means: <b>both believe that they’re alone</b>.'} ${P.has(TESTS[test].strange) ? 'With this strictness it can happen.' : 'With this strictness it can’t happen.'}${s ? ` On an Apple M1 it was seen ${s[0] ? `${big(s[0])} times` : 'never'} in ${big(s[1])} tries.` : ''}`;
  }, () => 194);
  choices(what, test, (v) => { test = v; k = 0; redraw(); }); choices(how, order, (v) => { order = v; k = 0; redraw(); }); next.addEventListener('click', () => { k++; redraw(); });
}
