// Each topic is a constellation in the shape of its place, with one star for every chapter. A star
// lights up when its chapter is finished, and a line when the stars at both ends are lit. A star that
// is not revisited slowly loses its light.

import { longDay, standing } from './progress.js';

// Points on a 100 by 100 square, y downwards, in the order of the chapters; then the lines.
const SHAPES = {
  foundations: [ // the temple
    [[14, 86], [38, 86], [62, 86], [86, 86], [14, 44], [38, 44], [62, 44], [86, 44], [50, 16]],
    [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [4, 8], [7, 8]]],
  uncertainty: [ // a balloon
    [[42, 92], [58, 92], [22, 58], [78, 58], [18, 30], [82, 30], [50, 8]],
    [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6], [4, 5]]],
  learning: [ // the tree
    [[50, 92], [50, 58], [16, 46], [84, 46], [50, 10]],
    [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]]],
  modelling: [ // the sailing boat
    [[8, 70], [26, 90], [74, 90], [92, 70], [48, 70], [82, 58], [48, 8]],
    [[0, 1], [1, 2], [2, 3], [0, 4], [4, 3], [4, 6], [6, 5], [5, 4]]],
  decisions: [ // the lighthouse
    [[32, 92], [68, 92], [50, 32], [50, 10]],
    [[0, 1], [0, 2], [1, 2], [2, 3]]],
  systems: [ // the engine
    [[14, 84], [14, 34], [42, 34], [42, 56], [80, 56], [92, 84], [78, 28]],
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6]]],
  'quant-puzzles': [ // the way to the middle of the maze
    [[10, 92], [90, 92], [90, 10], [10, 10], [10, 72], [70, 72], [70, 30], [30, 30], [30, 54], [52, 54], [52, 44]],
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]]],
};

/** The shape for a topic. If chapters were added since it was drawn, their stars go in an arc above it. */
function shapeOf(topic) {
  const n = topic.chapters.length, [points = [], lines = []] = SHAPES[topic.slug] ?? [], more = n - points.length;
  return {
    points: [...points.slice(0, n), ...Array.from({ length: Math.max(0, more) }, (_, i) => { const a = Math.PI * (0.15 + 0.7 * (more > 1 ? i / (more - 1) : 0.5)); return [50 - 52 * Math.cos(a), 26 - 40 * Math.sin(a)]; })],
    lines: lines.filter(([a, b]) => a < n && b < n),
  };
}

const make = (name, attributes = {}, ...children) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
  e.append(...children);
  return e;
};
const SPARK = 'M0-1Q.14-.14 1 0 .14.14 0 1-.14.14-1 0-.14-.14 0-1Z';

const dim = (light) => `--light: ${light.toFixed(3)}`;

/** A small lit star, to put beside a word. */
export const spark = (light = 1) => make('svg', { class: 'spark', viewBox: '-1 -1 2 2', style: dim(light), 'aria-hidden': 'true' }, make('path', { d: SPARK }));

export const inWords = ({ known, of, finished, fading }, puzzles) => (finished ? `Finished on ${longDay(finished)}${fading ? ', now fading' : ''}` : known ? `${known} of ${of} ${puzzles ? 'solved' : 'known by heart'}` : `${of} ${puzzles ? (of === 1 ? 'puzzle' : 'puzzles') : of === 1 ? 'part' : 'parts'}, none ticked yet`);

/** Draws a topic's constellation. `root` is the way to the front page, `fresh` a chapter that was just finished. */
export function constellation(topic, root, fresh = '') {
  const { points, lines } = shapeOf(topic), now = topic.chapters.map(standing), lit = (i) => Boolean(now[i].finished);
  const sky = make('svg', { viewBox: '-8 -4 116 106', role: 'group', 'aria-label': `${topic.name}, one star for each chapter` });
  for (const [a, b] of lines) {
    const [x1, y1] = points[a], [x2, y2] = points[b];
    sky.append(make('line', { x1, y1, x2, y2, class: lit(a) && lit(b) ? 'lit' : '', style: dim(Math.min(now[a].light, now[b].light)), pathLength: 1 }));
  }
  topic.chapters.forEach((c, i) => {
    const s = now[i], star = make('a', { href: `${root}${topic.slug}/${c.slug}/`, class: `star${s.finished ? ' lit' : s.known ? ' begun' : ''}${fresh === c.slug ? ' fresh' : ''}`, transform: `translate(${points[i].join(' ')})`, style: dim(s.light), 'aria-label': `${c.name}. ${inWords(s, c.puzzles)}` },
      make('circle', { class: 'reach', r: 10 }), make('circle', { class: 'halo', r: 9 }), make('circle', { class: 'dot', r: s.known ? 2.4 : 1.7 }), make('path', { class: 'spark', d: SPARK, transform: 'scale(6.5)' }));
    star.dataset.name = c.name; star.dataset.note = inWords(s, c.puzzles);
    sky.append(star);
  });
  return sky;
}

/** One small label that follows whatever is pointed at or focused, for anything with a data-name. */
export function withLabels(box) {
  const tip = document.createElement('p'), name = document.createElement('b'), note = document.createElement('span');
  tip.className = 'tip'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true'); tip.append(name, note); box.append(tip);
  const show = (e) => {
    const el = e.target.closest?.('[data-name]');
    if (!el) { tip.hidden = true; return; }
    name.textContent = el.dataset.name; note.textContent = el.dataset.note; tip.hidden = false;
    const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(), half = tip.offsetWidth / 2, x = a.left + a.width / 2 - b.left;
    tip.style.left = `${Math.min(Math.max(x, half + 4), b.width - half - 4)}px`; tip.style.top = `${a.top - b.top}px`;
  };
  for (const kind of ['pointerover', 'focusin']) box.addEventListener(kind, show);
  for (const kind of ['pointerleave', 'focusout']) box.addEventListener(kind, () => { tip.hidden = true; });
}
