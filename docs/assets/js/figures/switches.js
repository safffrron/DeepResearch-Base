// A number in 16 bits, with a switch for each of them.

import { $, choices, color, line, math, onCanvas, say, withMath } from '../kit.js';
import { fl, sci, tens } from '../numerics.js';

export const FORMATS = { half: { exponent: 5, digits: 10 }, brain: { exponent: 8, digits: 7 } };
const read = (bits, a, n) => bits.slice(a, a + n).reduce((s, b) => 2 * s + b, 0), write = (v, n) => [...Array(n)].map((_, i) => Math.floor(v / 2 ** (n - 1 - i)) % 2);
/** What 16 bits mean: ± front times 2^power, or something special. */
export function decode(bits, { exponent, digits }) {
  const e = read(bits, 1, exponent), d = read(bits, 1 + exponent, digits), bias = 2 ** (exponent - 1) - 1, sign = bits[0] ? -1 : 1;
  if (e === 2 ** exponent - 1) return { kind: d ? 'nan' : 'infinite', value: d ? NaN : sign * Infinity };
  const front = (e ? 1 : 0) + d / 2 ** digits, power = (e || 1) - bias; return { kind: e ? 'normal' : d ? 'subnormal' : 'zero', value: sign * front * 2 ** power, power };
}
/** The bits of the number in this format that is nearest to x. */
export function encode(x, { exponent, digits }) {
  const bias = 2 ** (exponent - 1) - 1, low = 1 - bias, size = Math.abs(x), sign = x < 0 || Object.is(x, -0) ? 1 : 0; if (Number.isNaN(x)) return [0, ...new Array(exponent).fill(1), 1, ...new Array(digits - 1).fill(0)];
  let e = 0, d = 0; if (size < 2 ** low) { const q = size / 2 ** (low - digits), f = Math.floor(q), r = q - f; d = r > 0.5 || (r === 0.5 && f % 2) ? f + 1 : f; if (d === 2 ** digits) { e = 1; d = 0; } }
  else { const v = fl(size, digits + 1); if (v >= 2 ** (bias + 1)) e = 2 ** exponent - 1; else { let p = Math.floor(Math.log2(v)); if (2 ** p > v) p--; e = p + bias; d = (v / 2 ** p - 1) * 2 ** digits; } }
  return [sign, ...write(e, exponent), ...write(d, digits)];
}
/** The next larger number of the format. */
export function next(bits, f) { const n = read(bits, 1, 15); if (bits[0]) return n ? decode([+(n > 1), ...write(n - 1, 15)], f).value : decode([0, ...write(1, 15)], f).value; return decode([0, ...write(n + 1, 15)], f).value; }
const show = (v) => { const s = Math.abs(v); return s && (s < 1e-3 || s >= 1e7) ? sci(v, 5) : String(v).replace('-', '\u2212').replace(/\B(?=(\d{3})+(?!\d)(?<!\..*))/g, ','); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [tenth, large, small] = fig.querySelectorAll('.fig-controls > .button'); let kind = 'half', bits = encode(0.1, FORMATS.half), focus = -1, at = 6, spots = [];
  let redraw = () => {};
  const flip = (i) => { bits = bits.map((b, k) => (k === i ? 1 - b : b)); redraw(); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, f = FORMATS[kind], per = wide ? 16 : 8, s = Math.min(42, w / per), x0 = (w - per * s) / 2, inks = ['four', 'two', 'one'], group = (i) => (i === 0 ? 0 : i <= f.exponent ? 1 : 2); spots = [];
    say(c, 'Sign', x0 + 2, 9, { size: 11 }); if (wide) { say(c, 'Exponent', x0 + s + 2, 9, { size: 11 }); say(c, 'Digits behind the point', x0 + (1 + f.exponent) * s + 2, 9, { size: 11 }); } else say(c, kind === 'half' ? 'Exponent, then digits' : 'Exponent', x0 + s + 2, 9, { size: 11 });
    for (let i = 0; i < 16; i++) { const x = x0 + (i % per) * s, y = 20 + Math.floor(i / per) * s; spots.push([x, y]); c.fillStyle = bits[i] ? color(inks[group(i)]) : color('panel-2'); c.beginPath(); c.roundRect(x + 2, y + 2, s - 4, s - 4, 7); c.fill(); if (!bits[i]) { c.strokeStyle = color(inks[group(i)]); c.globalAlpha = 0.45; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1; } if (focus === i) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.stroke(); } say(c, String(bits[i]), x + s / 2, y + s / 2 + 0.5, { align: 'center', size: 15, weight: 500, ink: bits[i] ? 'panel' : 'ink-2' }); }
    const n = decode(bits, f), below = 20 + s * (16 / per), digits = bits.slice(1 + f.exponent).join(''); math(c, n.kind === 'nan' ? '"not a number"' : `${bits[0] ? '\u2212' : '+'}${n.kind === 'infinite' ? '∞' : `${n.kind === 'normal' ? 1 : 0}.${digits} × 2^{${String(n.power).replace('-', '\u2212')}}`}`, w / 2, below + 27, { align: 'center', size: wide ? 20 : 18 });
    const X = (e) => 14 + ((e + 46) / 86) * (w - 28), y = below + 74, bias = 2 ** (f.exponent - 1) - 1, L = Math.log10(2), low = (1 - bias) * L, tiny = (1 - bias - f.digits) * L, high = (bias + 1) * L; say(c, 'Where it lies', 0, y - 18, { size: 11 }); c.lineWidth = 1; for (let e = -40; e <= 40; e += 20) { c.strokeStyle = color('panel-2'); line(c, [X(e), y - 9], [X(e), y + 17]); math(c, tens(e), X(e) + (e === 40 ? 9 : 0), y + 28, { align: e === 40 ? 'right' : 'center', size: 13, ink: color('ink-3') }); }
    c.fillStyle = color('two'); c.globalAlpha = 0.55; c.fillRect(X(tiny), y, X(low) - X(tiny), 8); c.fillStyle = color('one'); c.globalAlpha = 0.45; c.fillRect(X(low), y, X(high) - X(low), 8); c.globalAlpha = 1; const v = Math.abs(n.value); if (v && Number.isFinite(v)) { c.fillStyle = color('four'); c.beginPath(); c.arc(X(Math.log10(v)), y + 4, 6, 0, 7); c.fill(); }
    out.innerHTML = n.kind === 'nan' ? '<b>Not a number.</b> If all bits of the exponent are 1, the number is infinite, and with any other digits behind it, it isn’t a number at all.' : n.kind === 'infinite' ? `<b>${show(n.value)}</b>. Everything too large for the format becomes this.` : n.kind === 'zero' ? `<b>${bits[0] ? '\u2212' : ''}0</b>.${bits[0] ? ' There are two zeros. They count as equal.' : ` The next larger number is ${show(next(bits, f))}.`}` : `<b>${show(n.value)}</b>. ${Number.isFinite(next(bits, f)) ? `The next larger number is ${show(next(bits, f))}.` : 'This is the largest one.'}${n.kind === 'subnormal' ? ' It is subnormal, with a 0 in front and fewer correct digits.' : ''}`;
  }, (w) => (w >= 560 ? 178 : 208));
  const find = (e) => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, s = spots.length ? Math.min(42, r.width / (r.width >= 560 ? 16 : 8)) : 0; return spots.findIndex(([a, b]) => x >= a && x < a + s && y >= b && y < b + s); };
  canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = find(e) >= 0 ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const i = find(e); if (i >= 0) flip(i); });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'A bit. Use the left and right arrow keys to choose one, and Enter to switch it.'); b.addEventListener('focus', () => { focus = at; redraw(); }); b.addEventListener('blur', () => { focus = -1; redraw(); }); b.addEventListener('click', () => flip(at)); b.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); at = (at + d + 16) % 16; focus = at; redraw(); }); canvas.after(b);
  choices($('.seg', fig), kind, (v) => { const old = decode(bits, FORMATS[kind]).value; kind = v; bits = encode(old, FORMATS[kind]); redraw(); }); tenth.addEventListener('click', () => { bits = encode(0.1, FORMATS[kind]); redraw(); }); large.addEventListener('click', () => { const f = FORMATS[kind]; bits = [0, ...new Array(f.exponent - 1).fill(1), 0, ...new Array(f.digits).fill(1)]; redraw(); }); small.addEventListener('click', () => { bits = [...new Array(15).fill(0), 1]; redraw(); }); withMath(redraw); redraw();
}
