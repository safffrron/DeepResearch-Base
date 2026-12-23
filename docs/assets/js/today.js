// The puzzle of the day on the front page, beside today's date printed in the inks of the maze.

import { shorten } from './carry.js';
import { inksFor, KINDS } from './inks.js';
import { topics } from './outline.js';
import * as mine from './progress.js';

/** The puzzles that can be read somewhere: here, once their chapter is written, and until then on Brainstellar. Shuffled. */
export const pool = topics.flatMap((t) => t.chapters.filter((c) => c.puzzles).flatMap((c) => c.parts
  .filter(([id, , here]) => here || /^puzzle\/\d+$/.test(id))
  .map(([id, name, here]) => ({ id, name, here, page: `${t.slug}/${c.slug}/`, chapter: c.name }))))
  .sort((a, b) => (shorten(a.id) < shorten(b.id) ? -1 : 1));

const common = (a, b) => (b ? common(b, a % b) : a);

/** Everyone gets the same one, and each comes round once before any comes back. If you solved it before, you get another. */
export function puzzleOf(day, solved, list = pool) {
  const n = list.length, first = Math.round(Date.parse(day) / 864e5) % n;
  let step = Math.round(n * 0.382); while (common(step, n) > 1) step++; // far enough away not to meet tomorrow's
  for (let k = 0; k < n; k++) { const p = list[(first + k * step) % n]; if (!solved(p)) return p; }
  return list[first];
}

// ------------------------------------------------------------------------- the date

let grain = null;
/** The same blue noise the landscapes are printed with: a threshold for each dot. */
async function thresholds() {
  const img = new Image(); img.src = new URL('../img/grain.png', import.meta.url); await img.decode();
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  return x.getImageData(0, 0, 64, 64).data.filter((_, i) => i % 4 === 0);
}
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Prints a number as a trimmed hedge: sunlit on the upper left, dark along the lower right. */
async function print(canvas, text) {
  grain ??= await thresholds(); await document.fonts.load('600 100px Outfit', text);
  const dpr = Math.min(devicePixelRatio || 1, 2), cell = Math.max(2, Math.round(1.5 * dpr)), H = Math.floor(canvas.clientHeight * dpr / cell);
  const small = document.createElement('canvas'), x = small.getContext('2d', { willReadFrequently: true }), set = () => { x.font = `600 ${H * 1.3}px Outfit`; x.letterSpacing = `${-H * 0.04}px`; }; // one pixel for each dot
  set();
  // Exactly as wide as the number, so that it lines up with whatever is above or beside it.
  const box = x.measureText(text), W = Math.ceil(box.actualBoundingBoxLeft + box.actualBoundingBoxRight);
  if (!W || !H) return;
  small.width = W; small.height = H; set();
  x.fillText(text, box.actualBoundingBoxLeft, H * 0.96);
  const ink = x.getImageData(0, 0, W, H).data, on = (i, j) => i >= 0 && j >= 0 && i < W && j < H && ink[(j * W + i) * 4 + 3] > 120;
  const { inks, moon } = inksFor('puzzles'), hedge = KINDS.indexOf('one'), night = document.documentElement.dataset.theme === 'dark', to = (v, k) => `rgb(${[0, 1, 2].map((c) => Math.round(v[k * 3 + c] * 255)).join(' ')})`;
  const colors = [0, 1, 2].map((k) => to(inks, hedge * 3 + k)), pale = to(moon, hedge), deepest = Math.round(H * 0.11);
  canvas.width = W * cell; canvas.height = H * cell; canvas.style.width = `${W * cell / dpr}px`;
  const page = canvas.getContext('2d');
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!on(i, j)) continue;
    let edge = 0; while (edge < deepest && on(i + edge, j + edge)) edge++; // how far the lower right side is
    const shade = 1 - edge / deepest, low = j / H, t = grain[(j % 64) * 64 + (i % 64)] / 256;
    const deep = 0.72 * shade + 0.30 * smooth(0.25, 1, low), mid = deep + (1 - deep) * (0.34 + 0.4 * low), light = mid + (1 - mid) * 0.7;
    if (night) { if (t > 0.16 + 0.62 * (1 - deep)) continue; page.fillStyle = pale; } else if (t < light) page.fillStyle = colors[t < deep ? 2 : t < mid ? 1 : 0]; else continue;
    page.fillRect(i * cell, j * cell, cell, cell);
  }
}

// ----------------------------------------------------------------------- the section

const el = (name, props = {}, ...children) => { const e = Object.assign(document.createElement(name), props); e.append(...children); return e; };

export function setupToday() {
  const box = document.querySelector('.today'), date = el('canvas', { className: 'date' }), words = el('div');
  let day = null;
  date.setAttribute('aria-hidden', 'true'); box.append(date, words);

  function draw() {
    day = mine.dayName();
    const p = puzzleOf(day, (x) => mine.has(x.id) && mine.dayOf(x.id) < day), number = p.id.split('/')[1], tick = el('input', { type: 'checkbox', className: 'tick', checked: mine.has(p.id) }), note = el('span');
    const say = () => { tick.checked = mine.has(p.id); note.textContent = tick.checked ? 'Solved. There’s another one tomorrow.' : 'Solved'; };
    tick.addEventListener('change', () => { mine.tick([p.id], tick.checked); say(); }); say();
    words.replaceChildren(
      el('h2', {}, el('a', { href: p.here ? `${p.page}#puzzle-${number}` : `https://brainstellar.com/puzzles/${number}`, textContent: p.name })),
      el('p', {}, `The puzzle for ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}${p.here ? '' : ', on Brainstellar'}. More like it in `, el('a', { href: p.page, textContent: p.chapter }), '.'),
      el('label', { className: 'solved' }, tick, note));
    paint();
  }
  const paint = () => print(date, String(new Date().getDate())).catch(() => { date.hidden = true; });
  draw();
  document.addEventListener('themechange', paint);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && mine.dayName() !== day) draw(); }); // left open overnight
}
