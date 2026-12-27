// More than half of the agents are honest. Build a chain in which everybody vouches for the next one, and send accused pairs away.

import { $, $$, arrow, choices, color, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/**
 * All questions of the plan with the chain. honest[i] says who tells the truth, and lies(a, b) is what the traitor a answers about b (true means
 * "honest"). Each state has the question that led to it, the chain, those who were sent away, and the next one who waits.
 */
export function interrogate(honest, lies) {
  const n = honest.length, S = []; let chain = [0], gone = [], i = 1; S.push({ chain, gone, next: i });
  while (i < n) {
    const a = chain[chain.length - 1], b = i++, yes = honest[a] ? honest[b] : lies(a, b);
    if (yes) chain = [...chain, b]; else { chain = chain.slice(0, -1); gone = [...gone, [a, b]]; if (!chain.length && i < n) chain = [i++]; }
    S.push({ asked: a, about: b, yes, chain, gone, next: i });
  }
  return S;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, end, fresh] = $$('.fig-controls > .button', fig), N = 11, g = randomFrom('agents 5'); let honest = [], S = [], k = 0, open = false, redraw = () => {};
  const deal = () => { const bad = 3 + Math.floor(g() * 3), o = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } honest = o.map((v) => v >= bad); const mood = g(); S = interrogate(honest, (a, b) => (g() < 0.35 ? g() < 0.5 : mood < 0.5 ? !honest[b] : honest[b] === (g() < 0.5))); k = 0; }; deal();
  redraw = onCanvas(canvas, (c, w, h) => {
    const s = S[k], u = Math.min(54, (w - 6) / N), r = Math.min(15, u * 0.4), done = k === S.length - 1, rows = [40, 112, 186], who = (i, x, y, ring) => { c.fillStyle = color(open ? (honest[i] ? 'one' : 'four') : 'panel-2'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = color(ring ? 'two' : 'ink-3'); c.lineWidth = ring ? 3.5 : 1; c.stroke(); say(c, String(i + 1), x, y + 0.5, { align: 'center', size: Math.min(13, r * 0.95), weight: 600, ink: open ? 'panel' : 'ink-strong' }); };
    say(c, 'Waiting', 2, 12, { size: 11 }); for (let i = s.next, j = 0; i < N; i++, j++) who(i, 4 + (j + 0.5) * u, rows[0], !done && j === 0); if (s.next >= N) say(c, 'nobody', 4, rows[0], { size: 12, ink: 'ink-2' });
    say(c, 'The chain', 2, rows[1] - 28, { size: 11 }); s.chain.forEach((i, j) => { const x = 4 + (j + 0.5) * u; if (j) arrow(c, [x - u + r + 1, rows[1]], [x - r - 2, rows[1]], color('three'), { width: 2, head: 7 }); who(i, x, rows[1], j === s.chain.length - 1); });
    say(c, 'Sent away', 2, rows[2] - 28, { size: 11 }); s.gone.forEach(([a, b], j) => { const x = 4 + (2 * j + 0.5) * u + j * Math.min(10, u * 0.2); c.fillStyle = color('ink-3'); c.globalAlpha = 0.16; c.beginPath(); c.roundRect(x - r - 4, rows[2] - r - 4, u + 2 * r + 8, 2 * r + 8, r + 4); c.fill(); c.globalAlpha = 1; who(a, x, rows[2]); who(b, x + u, rows[2]); }); if (!s.gone.length) say(c, 'nobody', 4, rows[2], { size: 12, ink: 'ink-2' });
    const last = s.chain[s.chain.length - 1]; let t = '';
    if (!k) t = `${N} agents, and more than half of them are honest. Number 1 begins the chain. Ask number 1 about number 2.`; else if (s.yes) t = `Number ${s.asked + 1} says that number ${s.about + 1} is honest. So number ${s.about + 1} joins the chain.`; else t = `Number ${s.asked + 1} says that number ${s.about + 1} isn’t honest. So at least one of the two is a traitor, and <b>both have to go</b>.`;
    if (done) t += ` After ${S.length - 1} questions nobody waits any more. <b>Number ${last + 1}</b>, at the end of the chain, is honest for sure.`; out.innerHTML = t; next.disabled = end.disabled = done;
  }, () => 212);
  next.addEventListener('click', () => { k = Math.min(S.length - 1, k + 1); redraw(); }); end.addEventListener('click', () => { k = S.length - 1; redraw(); }); fresh.addEventListener('click', () => { deal(); redraw(); }); choices($('.seg', fig), 'secret', (v) => { open = v === 'open'; redraw(); });
}
