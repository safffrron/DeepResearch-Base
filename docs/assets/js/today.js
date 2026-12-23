// The puzzle of the day on the front page: today's date, and a maze that is new every day, printed as
// hedges on a dark lawn. Solving the puzzle shows the way to the middle.

import { shorten } from './carry.js';
import { grain } from './grain.js';
import { inksFor, KINDS } from './inks.js';
import { mazeOf } from './maze.js';
import { topics } from './outline.js';
import * as mine from './progress.js';
import { spark } from './stars.js';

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

// ------------------------------------------------------------------------- printing

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const { inks } = inksFor('puzzles'), hedge = KINDS.indexOf('one') * 9;
const [pale, green, deep] = [0, 3, 6].map((k) => `rgb(${[0, 1, 2].map((c) => Math.round(inks[hedge + k + c] * 255)).join(' ')})`);

/**
 * Prints trimmed hedges, `W` by `H` dots: sunlit on the upper left, in shade along the lower right.
 * `on` says where there is hedge, `thick` how thick it is, and `cover` how much of it to print.
 */
async function printHedge(canvas, W, H, cell, on, thick, cover = () => 1) {
  const thresholds = await grain();
  canvas.width = W * cell; canvas.height = H * cell;
  const page = canvas.getContext('2d');
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const t = thresholds[(j % 64) * 64 + (i % 64)], much = cover(i / W, j / H);
    if (t >= much || !on(i, j)) continue;
    let edge = 0; while (edge < thick && on(i + edge, j + edge)) edge++;
    const shade = 1 - edge / thick, dark = 0.85 * smooth(0.1, 0.95, shade), at = t / much;
    page.fillStyle = at < dark ? deep : at < dark + (1 - dark) * 0.42 ? green : pale;
    page.fillRect(i * cell, j * cell, cell, cell);
  }
}
const dots = () => { const dpr = Math.min(devicePixelRatio || 1, 2), cell = Math.max(2, Math.round(1.5 * dpr)); return { dpr, cell }; };

async function printDate(canvas, text) {
  await document.fonts.load('600 100px Outfit', text);
  const { dpr, cell } = dots(), H = Math.floor(canvas.clientHeight * dpr / cell);
  const small = document.createElement('canvas'), x = small.getContext('2d', { willReadFrequently: true }), set = () => { x.font = `600 ${H * 1.3}px Outfit`; x.letterSpacing = `${-H * 0.04}px`; }; // one pixel for each dot
  set();
  // Exactly as wide as the number, so that it lines up with the words under it.
  const box = x.measureText(text), W = Math.ceil(box.actualBoundingBoxLeft + box.actualBoundingBoxRight);
  if (!W || !H) return;
  small.width = W; small.height = H; set();
  x.fillText(text, box.actualBoundingBoxLeft, H * 0.96);
  const ink = x.getImageData(0, 0, W, H).data;
  canvas.style.width = `${W * cell / dpr}px`;
  await printHedge(canvas, W, H, cell, (i, j) => i >= 0 && j >= 0 && i < W && j < H && ink[(j * W + i) * 4 + 3] > 120, Math.round(H * 0.12));
}

/** Prints the maze of the day, as high as its box and up against the right edge. The way through it goes on top, hidden until the puzzle is solved. */
async function printMaze(box, day) {
  const { dpr, cell } = dots(), wide = box.clientWidth, high = box.clientHeight, odd = (n) => 2 * Math.floor((n - 1) / 2) + 1;
  const rows = odd((high / 11 - 1) / 2), size = high / (2 * rows + 1), cols = odd((wide / size - 1) / 2), maze = mazeOf(day, cols, rows), canvas = document.createElement('canvas'); // a hedge, or a path, is `size` wide
  const left = wide - maze.W * size, W = Math.ceil(wide * dpr / cell), H = Math.ceil(high * dpr / cell), block = size * dpr / cell;
  const on = (i, j) => { const a = Math.floor((i - left * dpr / cell) / block), b = Math.floor(j / block); return a >= 0 && b >= 0 && a < maze.W && b < maze.H && maze.hedge[b * maze.W + a] === 1; };
  await printHedge(canvas, W, H, cell, on, Math.round(block * 0.8), (x) => 0.94 * smooth(0, 0.42, x));
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'), star = spark(), at = ([a, b]) => [left + (a + 0.5) * size, (b + 0.5) * size];
  svg.setAttribute('viewBox', `0 0 ${wide} ${high}`); line.setAttribute('pathLength', 1); line.setAttribute('points', maze.way.map((p) => at(p).join()).join(' '));
  const [x, y] = at(maze.way.at(-1)); star.setAttribute('style', `left: ${x}px; top: ${y}px`);
  svg.append(line); box.replaceChildren(canvas, svg, star);
}

// ----------------------------------------------------------------------- the section

const el = (name, props = {}, ...children) => { const e = Object.assign(document.createElement(name), props); e.append(...children); return e; };

export function setupToday() {
  const box = document.querySelector('.today'), date = el('canvas'), month = el('span'), words = el('div', { className: 'words' }), maze = el('div', { className: 'maze' });
  let day = null;
  box.append(el('div', { className: 'date' }, date, month), words, maze);
  for (const e of [box.firstChild, maze]) e.setAttribute('aria-hidden', 'true');

  const print = () => Promise.all([printDate(date, String(new Date().getDate())), printMaze(maze, day)]).catch(() => {});
  function draw() {
    day = mine.dayName();
    const p = puzzleOf(day, (x) => mine.has(x.id) && mine.dayOf(x.id) < day), number = p.id.split('/')[1], tick = el('input', { type: 'checkbox', className: 'tick' }), note = el('span');
    const say = () => { tick.checked = mine.has(p.id); box.classList.toggle('is-solved', tick.checked); note.textContent = tick.checked ? 'Solved. Next one tomorrow.' : 'Solved'; };
    tick.addEventListener('change', () => { mine.tick([p.id], tick.checked); say(); }); say();
    month.textContent = new Date().toLocaleDateString('en-GB', { month: 'long' });
    words.replaceChildren(
      el('h2', { textContent: 'Puzzle of the day' }),
      el('p', { className: 'title', textContent: p.name }),
      el('p', {}, 'From ', el('a', { href: p.page, textContent: p.chapter }), p.here ? '.' : ', on Brainstellar.'),
      el('p', { className: 'actions' }, el('a', { className: 'button', href: p.here ? `${p.page}#puzzle-${number}` : `https://brainstellar.com/puzzles/${number}`, textContent: 'Read the puzzle' }), el('label', { className: 'solved' }, tick, note)));
    print();
  }
  draw();
  let wide = box.clientWidth;
  new ResizeObserver(() => { if (box.clientWidth !== wide) { wide = box.clientWidth; print(); } }).observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && mine.dayName() !== day) draw(); }); // left open overnight
}
