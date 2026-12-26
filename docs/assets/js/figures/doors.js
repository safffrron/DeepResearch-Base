// Monty Hall with three kinds of hosts. Only the games that look like the question count: door 3 is opened, and there
// is a goat.

import { $, choices, color, line, num, onCanvas, say } from '../kit.js';

const HOSTS = { knows: ['He avoids the car, and if he has a choice he takes either door.', 2 / 3], lazy: ['He avoids the car, and if he has a choice he always takes door 3.', 1 / 2], forgot: ['He opens door 2 or 3 at random, whatever is behind it.', 1 / 2] };
/** One game, with you at door 1. Returns where the car is and which door is opened, both from 0 to 2. */
export function game(host, random = Math.random) { const car = Math.floor(random() * 3), either = random() < 0.5 ? 1 : 2; return { car, open: host === 'forgot' ? either : car === 1 ? 2 : car === 2 ? 1 : host === 'lazy' ? 2 : either }; }

export function goat(c, x, y, s, ink) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 1.6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.roundRect(-13, -6, 21, 11, 5); c.fill(); c.beginPath(); for (const a of [-10, -6, 2, 6]) { c.moveTo(a, 3); c.lineTo(a, 13); } c.stroke(); c.beginPath(); c.moveTo(5, -4); c.lineTo(11, -13); c.lineTo(18, -9); c.lineTo(12, -6); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(12, -13); c.quadraticCurveTo(11, -20, 5, -20); c.moveTo(16, -7); c.lineTo(16, -2); c.moveTo(-13, -3); c.lineTo(-17, -7); c.stroke(); c.restore(); }
export function car(c, x, y, s, ink, hole) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = ink; c.beginPath(); c.moveTo(-20, 6); c.lineTo(-20, -1); c.quadraticCurveTo(-19, -4, -13, -5); c.lineTo(-7, -12); c.lineTo(6, -12); c.lineTo(13, -5); c.quadraticCurveTo(20, -4, 20, 0); c.lineTo(20, 6); c.closePath(); c.fill(); for (const a of [-11, 11]) { c.beginPath(); c.arc(a, 7, 5.4, 0, 7); c.fillStyle = hole; c.fill(); c.beginPath(); c.arc(a, 7, 3.8, 0, 7); c.fillStyle = ink; c.fill(); } c.restore(); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.button');
  let host = 'knows', last = null, all = 0, seen = 0, won = 0;
  const play = () => { last = game(host); all++; if (last.open === 2 && last.car !== 2) { seen++; if (last.car === 1) won++; } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, pw = wide ? w * 0.5 : w, gap = 16, dw = Math.min(104, (pw - 2 * gap - 8) / 3), dh = wide ? 176 : dw * 1.55, x0 = wide ? 4 : (w - 3 * dw - 2 * gap) / 2, y0 = 30, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two');
    [0, 1, 2].forEach((i) => {
      const x = x0 + i * (dw + gap), open = last && (last.open === i || last.shown), s = dw / 62; say(c, `Door ${i + 1}`, x + dw / 2, y0 - 14, { align: 'center', ink: 'ink-2', size: 13 }); c.fillStyle = open ? color('ground') || soft : soft; c.beginPath(); c.roundRect(x, y0, dw, dh, 4); c.fill(); c.strokeStyle = i ? grey : blue; c.lineWidth = i ? 1.25 : 3; c.stroke();
      if (open) { if (last.car === i) car(c, x + dw / 2, y0 + dh * 0.6, s, amber, color('panel')); else goat(c, x + dw / 2 - 1, y0 + dh * 0.6, s, ink); } else { c.fillStyle = grey; c.beginPath(); c.arc(x + dw * 0.84, y0 + dh * 0.54, 3.2, 0, 7); c.fill(); if (last) { c.globalAlpha = 0.34; if (last.car === i) car(c, x + dw / 2 - 5, y0 + dh * 0.6, s * 0.8, amber, soft); else goat(c, x + dw / 2 - 6, y0 + dh * 0.6, s * 0.8, grey); c.globalAlpha = 1; } }
    });
    const below = y0 + dh + 20; say(c, 'You', x0 + dw / 2, below, { align: 'center', ink: 'ink-2', size: 13 }); if (last) say(c, 'opened', x0 + last.open * (dw + gap) + dw / 2, below, { align: 'center', ink: 'ink-2', size: 13 });
    // how often each choice has won
    const bx = wide ? pw + 54 : 4, by = wide ? 58 : below + 54, bw = w - bx - 8, rows = [['Switch to door 2', won / (seen || 1), HOSTS[host][1], amber], ['Stay at door 1', 1 - won / (seen || 1), 1 - HOSTS[host][1], blue]];
    rows.forEach(([name, v, truth, tint], i) => { const y = by + i * 74; say(c, name, bx, y - 14, { ink: 'ink-2', size: 13 }); say(c, seen ? `${num(100 * v, 1)}%` : '', bx + bw, y - 14, { align: 'right', ink: 'ink-strong', size: 13, weight: 500 }); c.fillStyle = soft; c.fillRect(bx, y, bw, 20); if (seen) { c.fillStyle = tint; c.fillRect(bx, y, bw * v, 20); } c.strokeStyle = ink; c.lineWidth = 2; line(c, [bx + bw * truth, y - 5], [bx + bw * truth, y + 25]); });
    const won1 = last && last.car === 0;
    out.innerHTML = `${HOSTS[host][0]} ${!all ? 'You choose door 1.' : all === 1 || !seen ? (last.car === last.open ? 'He has just shown the car, so this game doesn’t count.' : last.open === 1 ? 'He has opened door 2, so this game doesn’t count.' : won1 ? 'Staying would have won.' : 'Switching would have won.') : `Of ${all.toLocaleString('en')} games, ${seen.toLocaleString('en')} looked like the question, and switching won <b>${num((100 * won) / seen, 1)}%</b> of them.`}`;
  }, (w) => (w >= 560 ? 238 : 30 + Math.min(104, (w - 40) / 3) * 1.55 + 20 + 54 + 74 + 34));
  choices($('.seg', fig), host, (v) => { host = v; last = null; all = seen = won = 0; redraw(); }); one.addEventListener('click', () => { play(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) play(); redraw(); });
}
