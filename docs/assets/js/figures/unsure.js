// Ten groups of students, the share of each that passes, and what a rule gets wrong in each of them.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { sigmoid } from '../theory.js';

/** The chance to pass in ten groups, if the hours count with the weight a. */
export const shares = (a) => Array.from({ length: 10 }, (_, i) => sigmoid(a * (i + 0.5 - 4.2)));
export const risk = (eta, rule) => eta.reduce((s, p, i) => s + (rule[i] ? 1 - p : p), 0) / eta.length;
export const bestRule = (eta) => eta.map((p) => (p >= 0.5 ? 1 : 0));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), best = $$('.button', fig)[0]; let a = 0.9, rule = [0, 0, 1, 0, 0, 1, 1, 0, 1, 1], pick = -1, box = null, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const eta = shares(a), X = 34, W = w - X - 4, s = W / 10, top = 22, H = h - top - 74; box = { X, s, top, H }; say(c, 'Of each group, so many pass (blue) or fail (amber)', X, 9, { size: 11 }); for (const v of [0, 0.5, 1]) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [X, top + H * (1 - v)], [X + W, top + H * (1 - v)]); say(c, `${100 * v}%`, X - 6, top + H * (1 - v), { align: 'right', size: 11 }); }
    eta.forEach((p, i) => {
      const x = X + i * s + 2, b = s - 4, cut = top + H * (1 - p); c.globalAlpha = 0.55; c.fillStyle = color('one'); c.fillRect(x, cut, b, H * p); c.fillStyle = color('two'); c.fillRect(x, top, b, H * (1 - p)); c.globalAlpha = 1; const [y0, y1] = rule[i] ? [top, cut] : [cut, top + H];
      c.save(); c.beginPath(); c.rect(x, y0, b, y1 - y0); c.clip(); c.strokeStyle = color('four'); c.lineWidth = 2.5; for (let k = -H; k < b + 8; k += 9) line(c, [x + k, y1 + 4], [x + k + (y1 - y0) + 8, y0 - 4]); c.restore();
      const wide = w >= 560, y = top + H + 34; say(c, `${i}–${i + 1}`, x + b / 2, top + H + 12, { align: 'center', size: 11 }); c.fillStyle = color(rule[i] ? 'one' : 'two'); c.beginPath(); c.arc(x + b / 2, y, 7, 0, 7); c.fill(); if (pick === i) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.beginPath(); c.arc(x + b / 2, y, 11, 0, 7); c.stroke(); } if (wide) say(c, rule[i] ? 'pass' : 'fail', x + b / 2, y + 19, { align: 'center', size: 11, ink: 'ink-2' });
    }); say(c, 'Hours, and below them what the rule says', X + W, h - 4, { align: 'right', size: 11 });
    const L = risk(eta, rule), B = risk(eta, bestRule(eta)); out.innerHTML = `This rule is wrong in <b>${num(100 * L, 1)}%</b> of the cases. The best rule is wrong in <b>${num(100 * B, 1)}%</b>, and nobody can get below that with the hours alone. ${L > B + 1e-9 ? `So ${num(100 * (L - B), 1)} points could be avoided.` : 'This is the best rule.'}`;
  }, (w) => (w >= 560 ? 330 : 300));
  const turn = (i) => { rule = rule.map((v, k) => (k === i ? 1 - v : v)); redraw(); }; canvas.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(), i = Math.floor((e.clientX - r.left - box.X) / box.s); if (i >= 0 && i < 10) turn(i); }); canvas.style.cursor = 'pointer';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Group. Use the left and right arrow keys to choose one, and Enter to change the answer of the rule.'); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); pick = (pick + d + 10) % 10; redraw(); }); b.addEventListener('click', () => { if (pick >= 0) turn(pick); }); b.addEventListener('focus', () => { pick = Math.max(0, pick); redraw(); }); b.addEventListener('blur', () => { pick = -1; redraw(); }); canvas.after(b);
  slider($('.slider', fig), (v) => { a = (v / 50) * 1.0; if (ready) redraw(); }, (v) => (v < 5 ? 'nothing' : v < 35 ? 'a little' : v < 70 ? 'a lot' : 'nearly all')); best.addEventListener('click', () => { rule = bestRule(shares(a)); redraw(); }); ready = true; redraw();
}
