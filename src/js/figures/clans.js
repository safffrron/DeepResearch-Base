// A country of clans: whoever asks random people for the size of their clan hears the large ones too often.

import { $, $$, color, line, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const CLANS = 40;
/** The sizes of the clans of a country: many small ones and a few large ones. */
export const country = (random = Math.random) => Array.from({ length: CLANS }, () => Math.min(80, Math.round(2 + 3.2 / (1 - 0.97 * random()) ** 0.95)));
export const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length, harmonic = (l) => l.length / l.reduce((a, b) => a + 1 / b, 0);
/** The mean size of the clan of a random person. */
export const seen = (sizes) => sizes.reduce((a, s) => a + s * s, 0) / sizes.reduce((a, b) => a + b, 0);
/** Places for circles with the given radii on a sheet of the width w, row by row. */
export function shelves(radii, w, gap = 7) { const out = []; let x = 0, y = 0, tall = 0, row = []; const flush = () => { for (const i of row) out[i][1] = y + tall / 2; y += tall + gap; x = 0; tall = 0; row = []; }; radii.forEach((r, i) => { if (x + 2 * r > w && row.length) flush(); out[i] = [x + r, 0]; row.push(i); x += 2 * r + gap; tall = Math.max(tall, 2 * r); }); flush(); return { places: out, height: y - gap }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many, other] = $$('.fig-controls > .button', fig); let seed = 3, sizes = [], people = [], asked = new Set(), answers = [], last = -1, redraw = () => {};
  const ask = (random = Math.random) => { last = Math.floor(random() * people.length); asked.add(last); answers.push(sizes[people[last]]); }, reset = () => { const g = randomFrom(`country ${seed}`); sizes = country(g); people = sizes.flatMap((s, k) => new Array(s).fill(k)); asked = new Set(); answers = []; for (let i = 0; i < 5; i++) ask(g); }; reset();
  const u = 5.2, radius = (s) => u * 0.62 * Math.sqrt(s) + 2.5, layout = (w) => shelves(sizes.map(radius), w - 8);
  redraw = onCanvas(canvas, (c, w, h) => {
    const L = layout(w); let i = 0; sizes.forEach((s, k) => { const [x, y] = [L.places[k][0] + 4, L.places[k][1] + 6]; c.fillStyle = color('panel-2'); c.beginPath(); c.arc(x, y, radius(s), 0, 7); c.fill(); for (let j = 0; j < s; j++, i++) { const r = u * 0.58 * Math.sqrt(j + 0.5), t = j * 2.39996, on = asked.has(i); c.fillStyle = color(on ? 'two' : 'one'); c.beginPath(); c.arc(x + r * Math.cos(t), y + r * Math.sin(t), i === last ? 3.8 : 2.05, 0, 7); c.fill(); if (i === last) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.stroke(); } } });
    const Y = L.height + 46, wide = w >= 560, lx = wide ? 176 : 0, bw = w - 8 - lx - 46, T = [mean(sizes), seen(sizes)], A = [harmonic(answers), mean(answers)], max = Math.max(T[1] * 1.5, 20); [['Harmonic mean of the answers', 'three'], ['Ordinary mean of the answers', 'four']].forEach(([name, ink], k) => { const y = Y + k * (wide ? 36 : 48); say(c, name, 4, wide ? y + 11 : y - 10, { size: 12, ink: 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(4 + lx, y, bw, 22); c.fillStyle = color(ink); c.fillRect(4 + lx, y, Math.min(bw, (bw * A[k]) / max), 22); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; const x = 4 + lx + (bw * T[k]) / max; line(c, [x, y - 3], [x, y + 25]); say(c, num(A[k], 1), 4 + lx + bw + 8, y + 11.5, { size: 13, weight: 500, ink: 'ink-strong' }); });
    out.innerHTML = `The last person lives in a clan of <b>${answers[answers.length - 1]}</b>. In truth ${people.length} people live in ${CLANS} clans, so a clan has <b>${num(T[0], 1)}</b> members on average. But the clan of a random person has ${num(T[1], 1)}. You have asked ${answers.length.toLocaleString('en-US')} people.`;
  }, (w) => layout(w).height + (w >= 560 ? 122 : 138));
  one.addEventListener('click', () => { ask(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 100; i++) ask(); redraw(); }); other.addEventListener('click', () => { seed++; reset(); redraw(); }); redraw();
}
