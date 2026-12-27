// The longest stretch of a text in which no letter comes twice, or in which there are only a few different ones. Both ends of the window only ever move forwards.

import { ALICE } from '../alice.js';
import { $, $$, choices, color, line, motion, onCanvas, say, slider } from '../kit.js';

export const RULES = { once: (C) => [...C.values()].every((v) => v < 2), five: (C) => C.size <= 5 };
/** For each right end the leftmost good left end, found with two pointers. Spaces and signs don't count. `moves` is the number of steps of both. */
export function windows(text, rule) { const good = RULES[rule], C = new Map(), left = []; let l = 0, moves = 0; for (let r = 0; r < text.length; r++) { moves++; if (/[a-z]/.test(text[r])) C.set(text[r], (C.get(text[r]) ?? 0) + 1); while (!good(C)) { const k = text[l++]; moves++; if (C.has(k)) { if (C.get(k) === 1) C.delete(k); else C.set(k, C.get(k) - 1); } } left.push(l); } return { left, moves }; }
export const TEXT = ALICE.slice(ALICE.indexOf('she was considering'), ALICE.indexOf('she was considering') + 168);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), play = $('.fig-controls > .button', fig), place = $('.slider', fig); let rule = 'once', r = 60, ready = false, m = { on: false, stop() {}, go() {} }, redraw = () => {}, wait = 0; const n = TEXT.length;
  const rows = (w) => { const per = w >= 560 ? 42 : 24; return [per, Math.ceil(n / per)]; };
  redraw = onCanvas(canvas, (c, w, h) => {
    const [per, many] = rows(w), a = w / per, tall = 24, { left } = windows(TEXT, rule), l = left[r]; let best = 0; for (let i = 0; i <= r; i++) if (i - left[i] > best - left[best]) best = i;
    for (let i = 0; i < n; i++) { const x = (i % per) * a, y = Math.floor(i / per) * tall; if (i >= l && i <= r) { c.fillStyle = color('one'); c.globalAlpha = 0.28; c.fillRect(x, y + 2, a + 0.5, tall - 6); c.globalAlpha = 1; } if (i >= left[best] && i <= best) { c.fillStyle = color('three'); c.fillRect(x, y + tall - 3, a + 0.5, 2.5); } say(c, TEXT[i], x + a / 2, y + tall / 2 - 1, { align: 'center', size: 14, ink: i > r ? 'ink-3' : 'ink-strong' }); }
    const y0 = many * tall + 16, H = h - y0 - 18, W = w - 34, SPAN = 56, a0 = Math.min(Math.max(0, r - SPAN + 6), n - 1 - SPAN), X = (i) => 34 + ((i - a0) / SPAN) * W, Y = (i) => y0 + H - ((i - a0) / SPAN) * H; c.save(); c.beginPath(); c.rect(34, y0 - 2, W, H + 4); c.clip(); c.fillStyle = color('one'); c.globalAlpha = 0.22; c.beginPath(); for (let i = a0; i <= r; i++) c.lineTo(X(i), Y(i)); for (let i = r; i >= a0; i--) c.lineTo(X(i), Y(left[i])); c.fill(); c.globalAlpha = 1; c.lineWidth = 2;
    for (const [f, ink] of [[(i) => i, 'one'], [(i) => left[i], 'two']]) { c.strokeStyle = color(ink); c.beginPath(); for (let i = a0; i <= r; i++) c.lineTo(X(i), Y(f(i))); c.stroke(); } c.strokeStyle = color('three'); c.lineWidth = 3; line(c, [X(best), Y(best)], [X(best), Y(left[best])]); c.restore(); say(c, 'right end', 42, y0 + 4, { size: 12, weight: 600, ink: 'one' }); say(c, 'left end', 42, y0 + 20, { size: 12, weight: 600, ink: 'two' }); say(c, 'steps', w, h - 5, { align: 'right', size: 11 }); say(c, 'place', 0, y0 + H, { size: 11 });
    out.innerHTML = `With its right end at letter ${r + 1}, the longest good window has ${r - l + 1} signs. The best so far is “<b>${TEXT.slice(left[best], best + 1).trim()}</b>”. Both ends together have made ${r + 1 + l} steps, and it can’t be more than ${2 * n}.`;
  }, (w) => rows(w)[1] * 24 + 16 + 104 + 18);
  choices($('.seg', fig), rule, (v) => { rule = v; redraw(); }); const input = slider(place, (v) => { r = v; if (ready) redraw(); }, (v) => String(v + 1)), label = () => { play.textContent = m.on ? 'Stop' : 'Play'; };
  m = motion(canvas, (dt) => { wait += dt; if (wait < 0.09) return; wait = 0; r++; if (r >= n - 1) { r = n - 1; m.stop(); label(); } input.value = r; $('output', place).textContent = r + 1; redraw(); }); m.stop();
  play.addEventListener('click', () => { if (m.on) m.stop(); else { if (r === n - 1) r = 0; m.go(); } label(); }); $$('input', place)[0].addEventListener('input', () => { m.stop(); label(); }); ready = true; label(); redraw();
}
