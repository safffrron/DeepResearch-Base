// Instructions on a belt with five stations: fetch, read, calculate, memory, write back. One that has to wait for another one leaves a hole.

import { $, $$, choices, color, onCanvas, say } from '../kit.js';

export const STAGES = ['fetch', 'read', 'calculate', 'memory', 'write'];
/** [text, the instructions that it waits for, what it is]. */
export const PROGRAMS = {
  free: [['a = b + c', []], ['d = e + f', []], ['g = h + i', []], ['j = k + l', []], ['m = n + o', []]],
  chain: [['a = b + c', []], ['d = a + e', [0]], ['f = d + g', [1]], ['h = f + i', [2]], ['j = h + k', [3]]],
  load: [['a = x[0]', [], 'load'], ['b = a + c', [0]], ['d = x[1]', [], 'load'], ['e = d + b', [1, 2]], ['f = e + g', [3]]],
  jump: [['a = b + c', []], ['if a > 0, jump', [0], 'jump'], ['d = e + f', []], ['g = h + i', []], ['j = k + l', []]],
};
/** For each instruction the beat in which it is at each station. With shortcuts a result can be used before it was written back. A jump is only decided when it's calculated. */
export function run(program, shortcuts) {
  const out = []; program.forEach(([, needs, kind], i) => { const p = out[i - 1]; let fetch = p ? Math.max(p.at[0] + 1, p.at[1]) : 0; if (p && program[i - 1][2] === 'jump') fetch = p.at[2] + 1; let read = Math.max(fetch + 1, p ? p.at[1] + 1 : 0); for (const n of needs) { const q = out[n].at; read = Math.max(read, shortcuts ? (program[n][2] === 'load' ? q[3] : q[2]) : q[4]); } out.push({ at: [fetch, read, read + 1, read + 2, read + 3], kind }); }); return out;
}
export const beats = (r) => r[r.length - 1].at[4] + 1;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [what, how] = $$('.seg', fig); let kind = 'chain', way = 'without'; const INK = ['ink-2', 'one', 'two', 'four', 'three'];
  const redraw = onCanvas(canvas, (c, w) => {
    const G = PROGRAMS[kind], R = run(G, way === 'with'), B = beats(R), most = 17, wide = w >= 560, lw = wide ? 118 : 0, a = (w - lw) / most, r = wide ? 34 : 48, y0 = 30; for (let b = 0; b < most; b++) say(c, b + 1, lw + (b + 0.5) * a, 12, { align: 'center', size: a > 24 ? 11.5 : 10 });
    R.forEach((q, i) => { const y = y0 + i * r + (wide ? 0 : 16); say(c, G[i][0], 0, wide ? y + 13.5 : y - 9, { size: 13, weight: 600, ink: 'ink-strong' }); q.at.forEach((t, s) => { const end = s < 4 ? q.at[s + 1] : t + 1, x = lw + t * a; c.fillStyle = color(INK[s]); c.globalAlpha = 0.88; c.fillRect(x, y, a - 2, 26); c.globalAlpha = 1; if (end - t > 1) { c.fillStyle = color(INK[s]); c.globalAlpha = 0.25; c.fillRect(x + a - 2, y, (end - t - 1) * a, 26); c.globalAlpha = 1; } say(c, wide ? 'FRCMW'[s] : 'frcmw'[s].toUpperCase(), x + a / 2 - 1, y + 13.5, { align: 'center', size: 13, weight: 600, ink: 'panel' }); }); });
    const lost = B - (G.length + 4); out.innerHTML = `${G.length} instructions take <b>${B} beats</b>. One after the other they would take ${5 * G.length}, and on a belt without holes ${G.length + 4}. ${lost ? `So <b>${lost} beat${lost > 1 ? 's are' : ' is'} lost</b>${kind === 'jump' ? ', also because nobody knows what to fetch until the jump is calculated' : ' with waiting for results'}.` : 'Nothing is lost.'}`;
  }, (w) => 30 + 5 * (w >= 560 ? 34 : 48) + (w >= 560 ? 2 : 10));
  choices(what, kind, (v) => { kind = v; redraw(); }); choices(how, way, (v) => { way = v; redraw(); });
}
