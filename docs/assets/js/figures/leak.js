// A loud and a soft note, and the leak of the loud one into all bins.

import { $, $$, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { arm, cabs, cadd, cmul, fft } from '../waves.js';

export const N = 256; export const WINDOW = { box: () => 1, hann: (n) => 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / N) };
export const recording = (loud, soft, kind) => [...Array(N).keys()].map((n) => WINDOW[kind](n) * (Math.cos((2 * Math.PI * loud * n) / N) + 10 ** (-soft / 20) * Math.cos((2 * Math.PI * (loud + 9) * n) / N + 1)));
/** The size of the spectrum at any place between the bins, in decibels below a pure tone of strength 1. */
export function level(x, kind, bin) { const s = x.reduce((p, v, n) => cadd(p, cmul([v, 0], arm(-(bin * n) / N))), [0, 0]), gain = [...Array(N).keys()].reduce((q, n) => q + WINDOW[kind](n), 0) / 2; return 20 * Math.log10(Math.max(1e-9, cabs(s) / gain)); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = $$('.slider', fig); let kind = 'box', loud = 20.5, soft = 50, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const x = recording(loud, soft, kind), H = 74, P = plane([0, 22, w, H], [0, N, -1.15, 1.15]), Q = plane([34, H + 62, w - 40, h - H - 88], [0, 50, -100, 6]), blue = color('one'), amber = color('two'), grey = color('ink-3'), ink = color('ink-strong'); say(c, 'The recording', 0, 9, { ink: 'ink-2', size: 13 }); axes(c, P, { ys: [0], fy: null }); c.strokeStyle = blue; c.lineWidth = 1.5; c.beginPath(); x.forEach((v, n) => c.lineTo(P.x(n), P.y(v))); c.stroke(); if (kind === 'hann') { c.strokeStyle = grey; c.setLineDash([4, 4]); for (const s of [1, -1]) { c.beginPath(); for (let n = 0; n <= N; n += 2) c.lineTo(P.x(n), P.y(s * WINDOW.hann(n))); c.stroke(); } c.setLineDash([]); }
    say(c, 'Its spectrum, in decibels', 0, Q.box[1] - 16, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [0, 10, 20, 30, 40, 50], ys: [-80, -40, 1e-9] }); const many = fft([...x, ...new Array(N * 7).fill(0)]), gain = [...Array(N).keys()].reduce((q, n) => q + WINDOW[kind](n), 0) / 2, dB = (v) => 20 * Math.log10(Math.max(1e-9, cabs(v) / gain)); inside(c, Q, () => { c.strokeStyle = grey; c.lineWidth = 1.25; c.beginPath(); for (let i = 0; i <= 400; i++) c.lineTo(Q.x(i / 8), Q.y(Math.max(-140, dB(many[i])))); c.stroke(); for (let k = 0; k <= 50; k++) { const v = Math.max(-140, dB(many[8 * k])); c.strokeStyle = blue; c.lineWidth = 2; line(c, Q.at(k, -140), Q.at(k, v)); c.fillStyle = blue; c.beginPath(); c.arc(...Q.at(k, v), 3, 0, 7); c.fill(); } c.strokeStyle = amber; c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, Q.at(loud + 9, 6), Q.at(loud + 9, -100)); c.setLineDash([]); });
    say(c, 'soft note', Q.x(loud + 9) + 6, Q.box[1] + 16, { ink: 'ink-2', size: 12 }); const here = Math.max(...[-1, 0, 1].map((d) => level(x, kind, Math.round(loud + 9) + d))), quiet = level(recording(loud, 400, kind), kind, Math.round(loud + 9)), seen = here > quiet + 6 && Math.abs(here + soft) < 6, whole = Math.abs(loud - Math.round(loud)) < 1e-9; out.innerHTML = `The loud note ${whole ? 'lies exactly on a bin' : `lies ${num(Math.abs(loud - Math.round(loud)), 1)} bins beside one`}. At the place of the soft note, its leak is ${quiet < -140 ? 'gone' : `<b>${num(quiet, 0)} dB</b>`}, and the soft note has ${num(-soft, 0)} dB. ${quiet < -soft - 6 ? 'It is <b>clearly visible</b>.' : quiet < -soft + 1 ? 'It is hard to see.' : 'It is <b>covered</b>.'}`;
  }, (w) => (w >= 560 ? 370 : 330));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(A, (v) => { loud = v / 10; if (ready) redraw(); }, (v) => `bin ${num(v / 10, 1)}`); slider(B, (v) => { soft = v; if (ready) redraw(); }, (v) => `${num(-v, 0)} dB`); ready = true; redraw();
}
