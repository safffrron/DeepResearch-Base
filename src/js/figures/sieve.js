// Two thousand messages and a filter. Conditioning on "flagged" is nothing but taking the others away.

import { $, clamp, color, lerp, num, onCanvas, say, slider, still } from '../kit.js';
import { randomFrom } from '../maze.js';

const ALL = 2000, share = (v) => 10 ** (-3 + 0.027 * v), order = (() => { const r = randomFrom('messages'), a = Array.from({ length: ALL }, (_, i) => i); for (let i = ALL - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two, three] = fig.querySelectorAll('.slider'), button = $('.button', fig);
  let base = 0.01, caught = 0.95, wrong = 0.02, only = false, t = 0, frame = 0;
  const move = () => { cancelAnimationFrame(frame); const goal = only ? 1 : 0; if (still.matches) { t = goal; redraw(); return; } const step = () => { t = clamp(t + (goal ? 0.05 : -0.05), 0, 1); redraw(); if (t !== goal) frame = requestAnimationFrame(step); }; step(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const bad = Math.round(ALL * base), hits = Math.round(bad * caught), alarms = Math.round((ALL - bad) * wrong), flagged = hits + alarms, ease = t * t * (3 - 2 * t), pad = 3, W = w - 2 * pad, H = h - 30 - pad; // a ring is wider than its cell
    const cols = Math.ceil(Math.sqrt((ALL * W) / H)), cell = Math.min(W / cols, H / Math.ceil(ALL / cols)), grey = color('ink-3'), rose = color('four'), amber = color('two');
    // the flagged ones, close together
    let size = Math.min(26, Math.sqrt((W * H) / Math.max(1, flagged)) * 0.94), across = Math.max(1, Math.floor(W / size)); while (Math.ceil(flagged / across) * size > H) { size *= 0.97; across = Math.max(1, Math.floor(W / size)); }
    for (let i = 0; i < ALL; i++) {
      const isBad = i < bad, flag = isBad ? i < hits : i - bad < alarms, j = order[i], from = [pad + ((j % cols) + 0.5) * cell, pad + (Math.floor(j / cols) + 0.5) * cell]; let [x, y] = from, r = Math.min(2.7, cell * 0.32), fade = 1;
      if (flag) { const k = isBad ? i : hits + (i - bad), to = [pad + ((k % across) + 0.5) * size, pad + (Math.floor(k / across) + 0.5) * size]; x = lerp(from[0], to[0], ease); y = lerp(from[1], to[1], ease); r = lerp(isBad ? r * 1.35 : r, Math.min(8, size * 0.27), ease); } else { fade = 1 - ease; if (isBad) r *= 1.35; } if (fade <= 0.01) continue;
      c.globalAlpha = fade * (isBad || flag ? 1 : 0.5); c.fillStyle = isBad ? rose : grey; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (flag) { c.strokeStyle = amber; c.lineWidth = lerp(1.6, 2, ease); c.beginPath(); c.arc(x, y, r + lerp(2.1, 3, ease), 0, 7); c.stroke(); }
    }
    c.globalAlpha = 1; let at = 0; for (const [text, tint, ring] of [['harmful', rose, 0], ['harmless', grey, 0], ['flagged', 'transparent', 1]]) { c.fillStyle = tint; c.beginPath(); c.arc(at + 6, h - 9, 3.6, 0, 7); c.fill(); if (ring) { c.strokeStyle = amber; c.lineWidth = 1.8; c.beginPath(); c.arc(at + 6, h - 9, 5, 0, 7); c.stroke(); } at += say(c, text, at + 16, h - 9, { ink: 'ink-2', size: 13 }) + 36; }
    const worth = hits / Math.max(1, flagged);
    out.innerHTML = `${bad.toLocaleString('en')} of the 2,000 messages are harmful. The filter flags ${hits} of them, and ${alarms} harmless ones. So a flag means harmful with probability <b>${num(100 * worth, worth < 0.095 ? 1 : 0)}%</b>.`;
  }, (w) => (w >= 560 ? w * 0.36 + 30 : w * 0.95 + 30));
  const pct = (v) => `${num(100 * v, v < 0.0995 ? 1 : 0)}%`;
  slider(one, (v) => { base = share(v); redraw(); }, (v) => pct(share(v))); slider(two, (v) => { caught = v / 100; redraw(); }, (v) => `${v}%`); slider(three, (v) => { wrong = share(v); redraw(); }, (v) => pct(share(v)));
  button.addEventListener('click', () => { only = !only; button.textContent = only ? 'All messages' : 'Only the flagged ones'; move(); });
}
