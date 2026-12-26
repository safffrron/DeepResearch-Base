// The game with the doors, to be played: you choose a door, the host opens all others but one, and you stay or switch.

import { $, $$, choices, color, onCanvas, say, slider } from '../kit.js';
import { car, goat } from './doors.js';

/** What the host does when you stand at the door `pick`: which doors are opened, whether you may switch, and whether the game counts (nobody has seen the car). */
export function host(kind, n, prize, pick, random = Math.random) {
  const others = Array.from({ length: n }, (_, i) => i).filter((i) => i !== pick), any = others[Math.floor(random() * others.length)];
  if (kind === 'mean' && prize !== pick) return { opened: [pick], offered: false, counts: false };
  const closed = kind === 'forgot' || prize === pick ? any : prize, opened = others.filter((i) => i !== closed);
  return { opened, closed, offered: true, counts: !opened.includes(prize) };
}
/** How likely switching wins, if you may switch and have only seen goats. */
export const chance = (kind, n) => (kind === 'knows' ? (n - 1) / n : kind === 'forgot' ? 1 / 2 : 0);
/** Many games in a row: how many looked like yours, and in how many of them switching would have won. */
export function many(kind, n, games, random = Math.random) { let seen = 0, won = 0; for (let k = 0; k < games; k++) { const prize = Math.floor(random() * n), r = host(kind, n, prize, 0, random); if (r.counts) { seen++; if (prize === r.closed) won++; } } return { seen, won }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $('.slider', fig), [thousand, again] = $$('.fig-controls > .button', fig);
  let kind = 'knows', n = 3, G = null, mine = { stay: [0, 0], change: [0, 0] }, sim = { seen: 0, won: 0, all: 0 }, at = 0, focus = false, places = [], ready = false, redraw = () => {};
  const fresh = () => { G = { prize: Math.floor(Math.random() * n), pick: null, host: null, last: null }; }, reset = () => { fresh(); mine = { stay: [0, 0], change: [0, 0] }; sim = { seen: 0, won: 0, all: 0 }; at = 0; };
  const click = (i) => {
    if (G.last !== null || (G.host && !G.host.offered)) { fresh(); redraw(); return; }
    if (G.pick === null) { G.pick = i; G.host = host(kind, n, G.prize, i); if (!G.host.offered) mine.stay[1]++; else if (!G.host.counts) G.last = -1; redraw(); return; }
    if (G.host.opened.includes(i)) return;
    G.last = i; const how = i === G.pick ? 'stay' : 'change'; mine[how][1]++; if (i === G.prize) mine[how][0]++; redraw();
  };
  fresh();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, row = wide ? n : Math.min(5, n), rows = Math.ceil(n / row), gap = wide ? 12 : 8, dw = Math.min(wide ? 92 : 78, (w - 8 - (row - 1) * gap) / row), dh = dw * 1.55, over = G.last !== null || (G.host && !G.host.offered), high = wide ? 188 : 0; places = [];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / row), inRow = Math.min(row, n - r * row), x = (w - inRow * dw - (inRow - 1) * gap) / 2 + (i % row) * (dw + gap), y = 14 + r * (dh + 32) + (wide ? (high - 28 - dh) / 2 : 0), open = over || G.host?.opened.includes(i); places.push([x, y, dw, dh]);
      c.fillStyle = color(open ? 'panel-2' : 'one'); c.globalAlpha = open ? 0.55 : G.pick === i ? 1 : 0.72; c.beginPath(); c.roundRect(x, y, dw, dh, [dw * 0.12, dw * 0.12, 3, 3]); c.fill(); c.globalAlpha = 1;
      if (open) { const s = dw / 62; if (i === G.prize) car(c, x + dw / 2, y + dh * 0.62, s, color('two'), color('panel')); else goat(c, x + dw / 2, y + dh * 0.62, s, color('ink-2')); } else { c.fillStyle = color('panel'); c.beginPath(); c.arc(x + dw * 0.82, y + dh * 0.54, 3, 0, 7); c.fill(); say(c, String(i + 1), x + dw / 2, y + dh * 0.3, { align: 'center', ink: 'panel', size: 15, weight: 600 }); }
      const final = G.last === null || G.last < 0 ? G.pick : G.last; if (i === final) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.beginPath(); c.roundRect(x - 4, y - 4, dw + 8, dh + 8, [dw * 0.16, dw * 0.16, 6, 6]); c.stroke(); } if (focus && i === at) { c.strokeStyle = color('focus'); c.lineWidth = 2; c.setLineDash([4, 3]); c.strokeRect(x - 7, y - 7, dw + 14, dh + 14); c.setLineDash([]); }
      say(c, i === final ? 'yours' : '', x + dw / 2, y + dh + 15, { align: 'center', size: 12, ink: 'ink-2' });
    }
    const y0 = (wide ? high : 14 + rows * (dh + 32)) + 28, bar = (y, name, [a, b], truth) => { const X = wide ? 96 : 66, W = w - X - (wide ? 170 : 92); say(c, name, 4, y + 8, { size: 13, ink: 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(X, y, W, 16); if (sim.seen) { c.fillStyle = color(name === 'Switching' ? 'two' : 'three'); c.fillRect(X, y, W * truth[0], 16); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.moveTo(X + W * truth[1], y - 3); c.lineTo(X + W * truth[1], y + 19); c.stroke(); } say(c, sim.seen ? `${(100 * truth[0]).toFixed(1)}%` : '', X + W + 8, y + 8, { size: 13, ink: 'ink-strong', weight: 500 }); say(c, b ? `you: ${a} of ${b}` : '', w - 4, y + 8, { align: 'right', size: 12 }); }, p = sim.won / (sim.seen || 1), t = chance(kind, n);
    say(c, sim.seen ? `Of ${sim.seen.toLocaleString('en-US')} games in which you could switch` : 'How often each choice wins', 4, y0 - 14, { size: 11 }); bar(y0, 'Switching', mine.change, [p, t]); bar(y0 + 30, 'Staying', mine.stay, [1 - p, 1 - t]);
    const asked = G.pick === null ? 'Choose a door.' : !G.host.offered ? 'The host opens your door at once: a goat. You weren’t offered a switch. Click for a new game.' : G.last === -1 ? 'The host has just opened the door with the car, so this game doesn’t count. Click for a new one.' : G.last === null ? `The host has opened ${n === 3 ? `door ${G.host.opened[0] + 1}` : `${n - 2} doors`}. Do you stay with door ${G.pick + 1}, or switch to door ${G.host.closed + 1}? Click on the one that you want.` : `${G.last === G.prize ? 'You have won the car!' : 'A goat.'} ${G.last === G.pick ? 'You stayed' : 'You switched'}. Click for a new game.`;
    out.innerHTML = `${asked} ${sim.seen ? `Switching should win with <b>${t === 0 ? '0' : `${(100 * t).toFixed(1)}%`}</b>.` : ''}`;
  }, (w) => { if (w >= 560) return 266; const row = Math.min(5, n), dw = Math.min(78, (w - 8 - (row - 1) * 8) / row); return 14 + Math.ceil(n / row) * (dw * 1.55 + 32) + 28 + 58; });
  const hit = (e) => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return places.findIndex(([a, b, u, v]) => x >= a && x <= a + u && y >= b && y <= b + v); };
  canvas.addEventListener('pointerdown', (e) => { const i = hit(e); if (i >= 0) { e.preventDefault(); click(i); } }); canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = hit(e) >= 0 ? 'pointer' : ''; });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Doors. Use the arrow keys to go to a door, and Enter to choose it.'); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); at = (at + d + n) % n; redraw(); } }); b.addEventListener('click', () => click(at)); b.addEventListener('focus', () => { focus = true; redraw(); }); b.addEventListener('blur', () => { focus = false; redraw(); }); canvas.after(b);
  choices($('.seg', fig), kind, (v) => { kind = v; reset(); redraw(); }); slider(S, (v) => { n = v; if (ready) { reset(); redraw(); } }, (v) => String(v)); thousand.addEventListener('click', () => { const r = many(kind, n, 1000); sim = { seen: sim.seen + r.seen, won: sim.won + r.won, all: sim.all + 1000 }; redraw(); }); again.addEventListener('click', () => { fresh(); redraw(); }); ready = true; redraw();
}
