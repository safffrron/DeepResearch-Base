// A hundred bulbs, and person k switches every k-th one over. In the end the squares are on.

import { $, color, onCanvas, picks, say, slider } from '../kit.js';

export const divisors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
/** Which of the bulbs 1 to n are on after the persons 1 to k. */
export const state = (k, n = 100) => Array.from({ length: n }, (_, i) => divisors(i + 1).filter((d) => d <= k).length % 2 === 1);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let k = 3, look = 12, spots = [], ready = false, redraw = () => {};
  const chosen = picks(canvas, 'A bulb, to see who switches it', () => spots, (i) => { look = i; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const cols = w >= 560 ? 20 : 10, u = (w - 6) / cols, r = Math.min(13, u * 0.4), H = Math.min(34, u * 1.02), S = state(k); spots = S.map((v, i) => { const x = 3 + ((i % cols) + 0.5) * u, y = 4 + (Math.floor(i / cols) + 0.5) * H; if (v) { c.fillStyle = color('two'); c.globalAlpha = 0.25; c.beginPath(); c.arc(x, y, r * 1.3, 0, 7); c.fill(); c.globalAlpha = 1; } c.fillStyle = color(v ? 'two' : 'panel-2'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (k && (i + 1) % k === 0) { c.strokeStyle = color('one'); c.lineWidth = 2; c.stroke(); } if (i + 1 === look) { c.strokeStyle = color('ink-strong'); c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 2.5, 0, 7); c.stroke(); } say(c, String(i + 1), x, y + 0.5, { align: 'center', size: Math.min(11, r * 0.95), weight: 600, ink: v ? 'panel' : 'ink-3' }); return [x - u / 2, y - H / 2, u, H, i + 1]; });
    const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.strokeRect(...key.slice(0, 4)); } const D = divisors(look), on = S.filter(Boolean).length, names = D.length > 1 ? `${D.slice(0, -1).join(', ')} and ${D[D.length - 1]}` : '1'; out.innerHTML = `${k ? `After ${k} ${k === 1 ? 'person' : 'persons'} <b>${on} bulbs</b> are on.` : 'All bulbs are off.'} Bulb ${look} is switched by ${D.length > 1 ? 'the persons' : 'person'} ${names}, so ${D.length} time${D.length === 1 ? '' : 's'}. In the end it’s <b>${D.length % 2 ? 'on' : 'off'}</b>.`;
  }, (w) => { const cols = w >= 560 ? 20 : 10; return (100 / cols) * Math.min(34, ((w - 6) / cols) * 1.02) + 10; });
  slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }, (v) => String(v)); $('.fig-controls > .button', fig).addEventListener('click', () => { const i = $('.slider input', fig); i.value = '100'; i.dispatchEvent(new Event('input')); }); ready = true; redraw();
}
