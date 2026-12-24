// A function and its Fourier transform.

import { $, choices, color, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, graph, plane } from '../plane.js';
import { arm, sinc } from '../waves.js';

const PI = Math.PI;
/** Functions of the width w with their transforms, and the two standard deviations of their squares. */
export const PAIRS = {
  box: { f: (x, w) => +(Math.abs(x) < w / 2), F: (k, w) => w * sinc(w * k), s: (w) => [w / Math.sqrt(12), Infinity] },
  tent: { f: (x, w) => Math.max(0, 1 - Math.abs(x) / w), F: (k, w) => w * sinc(w * k) ** 2, s: (w) => [w / Math.sqrt(10), Math.sqrt(3) / (2 * PI * w)] },
  bell: { f: (x, w) => Math.exp(-PI * (x / w) ** 2), F: (k, w) => w * Math.exp(-PI * (w * k) ** 2), s: (w) => [w / (2 * Math.sqrt(PI)), 1 / (2 * Math.sqrt(PI) * w)] },
  burst: { f: (x, w) => Math.exp(-PI * (x / w) ** 2) * Math.cos(6 * PI * x), F: (k, w) => (w / 2) * (Math.exp(-PI * (w * (k - 3)) ** 2) + Math.exp(-PI * (w * (k + 3)) ** 2)), s: (w) => { let a = 0, b = 0, d = 0, e = 0; const f = PAIRS.burst.f, F = PAIRS.burst.F; for (let i = -4000; i <= 4000; i++) { const x = i / 400, u = f(x, w) ** 2, v = F(x, w) ** 2; a += u; b += x * x * u; d += v; e += x * x * v; } return [Math.sqrt(b / a), Math.sqrt(e / d)]; } },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let kind = 'box', width = 1, a = 0, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = PAIRS[kind], wide = w >= 560, W = wide ? (w - 34) / 2 : w, H = wide ? h - 50 : (h - 104) / 2, m = Math.max(1.05, width * 1.08), P = plane([0, 24, W, H], [-3, 3, kind === 'burst' ? -1.05 : -0.25, 1.15]), Q = plane([wide ? W + 34 : 0, wide ? 24 : H + 78, W, H], [-4.5, 4.5, -m * 0.75, m]), blue = color('one'), amber = color('two'), ink = color('ink-strong'); say(c, 'The function', 0, 10, { ink: 'ink-2', size: 13 }); axes(c, P, { xs: [-2, -1, 0, 1, 2], ys: [0], fy: null }); graph(c, P, (x) => S.f(x - a, width), ink, { width: 2.5, n: 1600 });
    say(c, 'Its transform', Q.box[0], Q.box[1] - 14, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [-4, -2, 0, 2, 4], ys: [0], fy: null }); c.fillStyle = color('ink-3'); c.globalAlpha = 0.22; c.beginPath(); c.moveTo(...Q.at(-4.5, 0)); for (let i = 0; i <= 600; i++) { const k = -4.5 + (9 * i) / 600; c.lineTo(Q.x(k), Q.y(Math.abs(S.F(k, width)))); } c.lineTo(...Q.at(4.5, 0)); c.fill(); c.globalAlpha = 1; graph(c, Q, (k) => S.F(k, width) * arm(-a * k)[1], amber, { width: 2, n: 900 }); graph(c, Q, (k) => S.F(k, width) * arm(-a * k)[0], blue, { width: 2.25, n: 900 }); math(c, 'x', P.x(3) - 10, P.y(0) - 12, { ink: color('ink-3'), size: 14 }); math(c, 'ξ', Q.x(4.5) - 10, Q.y(0) - 12, { ink: color('ink-3'), size: 14 });
    const [s, t] = S.s(width); out.innerHTML = `Standard deviations: <span class="nb"><i>σ<sub>x</sub></i> = ${num(s, 3)}</span> and <span class="nb"><i>σ<sub>ξ</sub></i> = ${t === Infinity ? 'infinite' : num(t, 3)}</span>. ${t === Infinity ? 'The jumps give the transform such a long tail that its square has no finite spread.' : `Their product is <b>${num(s * t, 4)}</b>, and ${kind === 'bell' ? 'this is the smallest possible value, <span class="nb">1/4π</span>.' : 'the smallest possible value is 0.0796.'}`}`;
  }, (w) => (w >= 560 ? 280 : 420));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(A, (v) => { width = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); slider(B, (v) => { a = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
