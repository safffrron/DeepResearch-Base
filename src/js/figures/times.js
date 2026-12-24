// Multiplication on a clock with n hours, as lines from k to a k.

import { $, color, onCanvas, slider, still } from '../kit.js';

export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** How many lines arrive at each hour. */
export const arrivals = (n, a) => { const out = new Array(n).fill(0); for (let k = 0; k < n; k++) out[(a * k) % n]++; return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [N, A] = fig.querySelectorAll('.slider'), button = fig.querySelector('.fig-controls > .button'); let n = 180, a = 2, run = 0, last = 0, ready = false, input = null; const halt = () => { cancelAnimationFrame(run); run = 0; button.textContent = 'Turn slowly'; };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = Math.min(w, h) / 2 - 10, x0 = w / 2, y0 = h / 2, grey = color('ink-3'), blue = color('one'), amber = color('two'), at = (k) => { const t = (2 * Math.PI * k) / n - Math.PI / 2; return [x0 + R * Math.cos(t), y0 + R * Math.sin(t)]; }; c.beginPath(); c.arc(x0, y0, R, 0, 7); c.strokeStyle = grey; c.globalAlpha = 0.5; c.lineWidth = 1; c.stroke(); c.globalAlpha = Math.min(0.9, 0.28 + 14 / n); c.strokeStyle = blue; c.lineWidth = n > 90 ? 1 : 1.5; c.beginPath(); for (let k = 0; k < n; k++) { c.moveTo(...at(k)); c.lineTo(...at((a * k) % n)); } c.stroke(); c.globalAlpha = 1;
    const whole = Number.isInteger(a), hits = whole ? arrivals(n, a) : null, r = Math.max(1.6, Math.min(5, 220 / n)); for (let k = 0; k < n; k++) { c.beginPath(); c.arc(...at(k), r, 0, 7); c.fillStyle = !whole || hits[k] ? amber : grey; c.globalAlpha = !whole || hits[k] ? 1 : 0.35; c.fill(); } c.globalAlpha = 1; const g = whole ? gcd(a, n) : 0; out.innerHTML = whole ? (g === 1 ? `gcd(${a}, ${n}) = <b>1</b>. Exactly one line arrives at each hour, so multiplying by ${a} can be undone.` : `gcd(${a}, ${n}) = <b>${g}</b>. Lines arrive at only <b>${n / g}</b> of the ${n} hours, ${g === n ? `all ${n}` : `${g}`} at each of them.`) : `a = <b>${a.toFixed(2)}</b>`;
  }, (w) => Math.min(w, 360));
  input = slider(A, (v) => { if (run) halt(); a = v; if (ready) redraw(); }); slider(N, (v) => { n = v; if (ready) redraw(); });
  const step = (now) => { a += 0.00022 * Math.min(60, Math.max(0, now - last)); last = now; if (a > 60) a = 0; redraw(); A.querySelector('output').textContent = a.toFixed(2); input.value = Math.round(a); run = requestAnimationFrame(step); };
  button.addEventListener('click', () => { if (run) { halt(); a = Math.round(a); A.querySelector('output').textContent = a; input.value = a; redraw(); return; } if (still.matches) { a = (Math.round(a) + 1) % 61; A.querySelector('output').textContent = a; input.value = a; redraw(); return; } button.textContent = 'Stop'; last = performance.now(); run = requestAnimationFrame(step); }); ready = true; redraw();
}
