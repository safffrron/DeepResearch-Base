// One euro for each red card, minus one for each black card, and you may stop at any time. When is it best to stop?

import { $, $$, color, line, num, onCanvas, say } from '../kit.js';
import { axes, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

export const HALF = 26;
/** What the game is still worth with r red and b black cards left, for all r and b. */
export const WORTH = (() => { const V = Array.from({ length: HALF + 1 }, () => new Array(HALF + 1).fill(0)); for (let r = 1; r <= HALF; r++) for (let b = 0; b <= HALF; b++) V[r][b] = b === 0 ? r : Math.max(0, (r * (1 + V[r - 1][b]) + b * (V[r][b - 1] - 1)) / (r + b)); return V; })();
/** The smallest lead after n cards at which one should stop. */
export function limit(n) { for (let lead = n % 2; lead <= Math.min(n, HALF); lead += 2) { const red = (n + lead) / 2, black = (n - lead) / 2; if (red <= HALF && black <= HALF && WORTH[HALF - red][HALF - black] === 0) return lead; } return null; }
/** A shuffled deck: +1 for red and -1 for black. */
export function shuffled(random = Math.random) { const d = [...new Array(HALF).fill(1), ...new Array(HALF).fill(-1)]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
/** What the best rule wins with a deck. */
export function gain(d) { let r = HALF, b = HALF, s = 0; for (const v of d) { if (WORTH[r][b] === 0) break; s += v; if (v > 0) r--; else b--; } return s; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, stop, fresh, many] = $$('.fig-controls > .button', fig); let d = shuffled(randomFrom('cards 5')), n = 8, stopped = false, tally = [], decks = 0, mine = [], redraw = () => {};
  const lead = (k) => d.slice(0, k).reduce((a, v) => a + v, 0), end = () => stopped || n === 52, finish = () => { mine.push(lead(n)); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, P = plane([30, 22, w - 42, 178], [0, 52, -9, 9]); axes(c, P, { xs: [1e-9, 13, 26, 39, 52], ys: [-8, -4, 0, 4, 8], fx: (v) => String(Math.round(v)) }); say(c, 'Your balance', 4, 9, { size: 11 }); say(c, 'Cards', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 }); c.fillStyle = color('three'); c.globalAlpha = 0.22; c.beginPath(); const L = []; for (let k = 6; k <= 52; k++) { const l = limit(k); if (l !== null) L.push([k, l]); } c.moveTo(P.x(L[0][0]), P.y(9)); L.forEach(([k, l]) => c.lineTo(P.x(k), P.y(l))); c.lineTo(P.x(52), P.y(9)); c.fill(); c.globalAlpha = 1; say(c, 'stop here', P.x(wide ? 44 : 41), P.y(7), { align: 'center', size: 12, ink: 'ink-2' });
    if (stopped) { c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([3, 4]); c.beginPath(); for (let k = n; k <= 52; k++) c.lineTo(...P.at(k, lead(k))); c.stroke(); c.setLineDash([]); } c.strokeStyle = color('one'); c.lineWidth = 2.75; c.lineJoin = 'round'; c.beginPath(); for (let k = 0; k <= n; k++) c.lineTo(...P.at(k, lead(k))); c.stroke(); c.fillStyle = color('two'); c.beginPath(); c.arc(...P.at(n, lead(n)), 6, 0, 7); c.fill();
    const Y = 262, H = h - Y - 22, K = 8, U = (w - 12) / K, top = 0.3; say(c, decks ? `What the best rule won in ${decks.toLocaleString('en-US')} decks` : 'What the best rule wins', 4, Y - 14, { size: 11 }); EXACT.forEach((p, k) => { if (k >= K) return; const x = 6 + k * U, v = (tally[k] ?? 0) / Math.max(1, decks), t = Math.min(H, (H * v) / top); if (decks) { c.fillStyle = color('three'); c.fillRect(x + U * 0.2, Y + H - t, U * 0.6, t); } c.strokeStyle = color('ink-strong'); c.lineWidth = 2; const y = Y + H * (1 - p / top); line(c, [x + U * 0.14, y], [x + U * 0.86, y]); say(c, String(k), x + U / 2, Y + H + 13, { align: 'center', size: 11 }); }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [6, Y + H + 0.5], [w - 6, Y + H + 0.5]);
    const s = lead(n), red = d.slice(0, n).filter((v) => v > 0).length, rest = WORTH[HALF - red][HALF - (n - red)], mean = mine.length > 1 ? ` Your ${mine.length} games brought ${num(mine.reduce((a, v) => a + v, 0) / mine.length, 1)} on average.` : '', all = tally.reduce((a, v, k) => a + k * v, 0); out.innerHTML = end() ? `The game is over, and you have <b>${s < 0 ? `lost ${-s}` : `won ${s}`} euro${Math.abs(s) === 1 ? '' : 's'}</b>.${mean}${decks ? ` The best rule brought ${num(all / decks)}.` : ''}` : `After ${n} card${n === 1 ? '' : 's'} you have <b>${num(s, 0)}</b> euro${Math.abs(s) === 1 ? '' : 's'}. To go on is worth <b>${num(rest)}</b> more on average${rest > 0 ? ', so go on' : ', so you should stop'}.${mean}${decks ? ` The best rule brought ${num(all / decks)} in ${decks.toLocaleString('en-US')} decks.` : ''}`; next.disabled = stop.disabled = end();
  }, () => 372);
  next.addEventListener('click', () => { if (end()) return; n++; if (n === 52) finish(); redraw(); }); stop.addEventListener('click', () => { if (end()) return; stopped = true; finish(); redraw(); }); fresh.addEventListener('click', () => { d = shuffled(); n = 0; stopped = false; redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) { const g = gain(shuffled()); tally[g] = (tally[g] ?? 0) + 1; } decks += 1000; redraw(); }); redraw();
}

/** The exact distribution of the gain with the best rule. */
export const EXACT = (() => { let at = new Map([[`${HALF},${HALF}`, 1]]); const out = []; for (let n = 0; n <= 52; n++) { const next = new Map(); for (const [key, p] of at) { const [r, b] = key.split(',').map(Number); if (WORTH[r][b] === 0) { out[b - r] = (out[b - r] ?? 0) + p; continue; } if (r) next.set(`${r - 1},${b}`, (next.get(`${r - 1},${b}`) ?? 0) + (p * r) / (r + b)); if (b) next.set(`${r},${b - 1}`, (next.get(`${r},${b - 1}`) ?? 0) + (p * b) / (r + b)); } at = next; } return Array.from(out, (v) => v ?? 0); })();
