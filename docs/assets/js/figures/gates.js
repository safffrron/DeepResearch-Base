// One cell of an LSTM for twelve steps: the reader opens and closes its gates, and sees what is in the memory and what comes out.

import { $, $$, color, line, num, onCanvas, say } from '../kit.js';

export const INPUTS = [0.7, -0.4, 0.2, 0.9, -0.8, 0.1, 0.5, -0.3, -0.6, 0.4, 0.8, -0.2], T = INPUTS.length;
/** The memory and the output for the gates f, i and o, each a list with one number for every step. */
export function run({ f, i, o }) { let c = 0; const memory = [], shown = []; INPUTS.forEach((u, t) => { c = f[t] * c + i[t] * u; memory.push(c); shown.push(o[t] * c); }); return { memory, shown }; }
export const PRESETS = { first: { f: new Array(T).fill(1), i: INPUTS.map((_, t) => (t ? 0 : 1)), o: INPUTS.map((_, t) => (t === T - 1 ? 1 : 0)) }, mean: { f: new Array(T).fill(0.5), i: new Array(T).fill(0.5), o: new Array(T).fill(1) }, half: { f: new Array(T).fill(0.5), i: new Array(T).fill(0.5), o: new Array(T).fill(0.5) } };
const NEXT = { 0: 0.5, 0.5: 1, 1: 0 }, ROWS = ['f', 'i', 'o'], NAMES = { f: 'Forget', i: 'Write', o: 'Show' };
export const praise = ({ shown, memory }) => { const sum = INPUTS.reduce((a, b) => a + b, 0), quiet = shown.slice(0, -1).every((v) => Math.abs(v) < 1e-9), last = shown[T - 1]; return Math.abs(last - INPUTS[0]) < 1e-9 && quiet ? 'first' : Math.abs(last - sum) < 1e-9 ? 'sum' : Math.abs(memory[T - 1]) < 1e-9 ? 'empty' : ''; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), copy = (p) => ({ f: [...p.f], i: [...p.i], o: [...p.o] }); let G = copy(PRESETS.half), pick = [0, 0], focus = false, V = null, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = run(G), X = 52, s = (w - X - 6) / T, y0 = 74, H = 30, x = (t) => X + (t + 0.5) * s; V = { X, s, y0, H }; const bars = (list, mid, tall, ink, name) => { say(c, name, 4, mid, { size: 11 }); c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [X, mid], [w - 6, mid]); list.forEach((v, t) => { const q = Math.max(-1.35, Math.min(1.35, v)) * tall; c.fillStyle = color(ink); c.fillRect(x(t) - s * 0.32, Math.min(mid, mid - q), s * 0.64, Math.max(1, Math.abs(q))); }); };
    bars(INPUTS, 34, 21, 'ink-3', 'Input'); ROWS.forEach((r, k) => { say(c, NAMES[r], 4, y0 + (k + 0.5) * H, { size: 11 }); G[r].forEach((v, t) => { const e = Math.min(s * 0.72, H - 8), a = x(t) - e / 2, b = y0 + (k + 0.5) * H - e / 2; c.fillStyle = color('panel-2'); c.fillRect(a, b, e, e); c.fillStyle = color(['one', 'three', 'two'][k]); c.fillRect(a, b + e * (1 - v), e, e * v); if (focus && pick[0] === k && pick[1] === t) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(a - 2, b - 2, e + 4, e + 4); } }); });
    bars(R.memory, y0 + 3 * H + 40, 26, 'one', 'Memory'); bars(R.shown, y0 + 3 * H + 114, 26, 'two', 'Result'); for (let t = 0; t < T; t++) if (w >= 560 || t % 2 === 0) say(c, String(t + 1), x(t), h - 8, { align: 'center', size: 11 });
    const p = praise(R), last = R.shown[T - 1]; out.innerHTML = `At the last step the memory holds ${num(R.memory[T - 1])}, and the cell shows <b>${num(last)}</b>. ${{ first: 'That is the first number, kept over eleven steps, and nobody has heard it before.', sum: 'That is the sum of all twelve numbers.', empty: 'The memory is empty.', '': `The first number was ${num(INPUTS[0])}, and the sum of all is ${num(INPUTS.reduce((a, b) => a + b, 0))}.` }[p]} (We leave out the tanh here.)`;
  }, () => 312);
  const turn = (k, t) => { const r = ROWS[k]; G[r][t] = NEXT[G[r][t]]; redraw(); }, at = (e) => { const r = canvas.getBoundingClientRect(), t = Math.floor((e.clientX - r.left - V.X) / V.s), k = Math.floor((e.clientY - r.top - V.y0) / V.H); return t >= 0 && t < T && k >= 0 && k < 3 ? [k, t] : null; };
  canvas.addEventListener('pointerdown', (e) => { const p = at(e); if (p) { e.preventDefault(); turn(...p); } }); canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = at(e) ? 'pointer' : ''; });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Gates. Use the arrow keys to choose one, and Enter to change it.'); b.addEventListener('keydown', (e) => { const d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]; if (!d) return; e.preventDefault(); pick = [(pick[0] + d[0] + 3) % 3, (pick[1] + d[1] + T) % T]; redraw(); }); b.addEventListener('click', () => turn(...pick)); b.addEventListener('focus', () => { focus = true; redraw(); }); b.addEventListener('blur', () => { focus = false; redraw(); }); canvas.after(b);
  $$('.fig-controls > .button', fig).forEach((q, i) => q.addEventListener('click', () => { G = copy(PRESETS[['first', 'mean', 'half'][i]]); redraw(); })); redraw();
}
