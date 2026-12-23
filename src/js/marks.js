// Shows progress on the pages themselves: the boxes to tick in a chapter, how far along each chapter is
// in a list, and the topic's constellation in the night sky at the bottom.

import { topics } from './outline.js';
import * as mine from './progress.js';
import { constellation, inWords, spark, withLabels } from './stars.js';

const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const root = new URL('../../', import.meta.url).pathname;
export const chapters = topics.flatMap((t) => t.chapters.map((c) => ({ ...c, topic: t, path: `${t.slug}/${c.slug}` })));
const byPath = new Map(chapters.map((c) => [c.path, c]));

// -------------------------------------------------------------------- in a chapter

function setupKnown(box) {
  const boxes = $$('.tick', box), ids = boxes.map((b) => b.dataset.part), tally = box.querySelector('.tally');
  const demo = 'demo' in box.dataset, tried = new Set(), puzzles = byPath.get(box.dataset.chapter)?.puzzles;
  const has = (id) => (demo ? tried.has(id) : mine.has(id));
  const set = (list, on) => { if (demo) { for (const id of list) if (on) tried.add(id); else tried.delete(id); draw(); } else mine.tick(list, on); };
  const words = document.createElement('span'), every = document.createElement('button');
  every.type = 'button'; every.className = 'quiet'; tally.append(words, every);

  function draw() {
    for (const b of boxes) b.checked = has(b.dataset.part);
    const n = ids.filter(has).length, over = n === ids.length, day = over && !demo ? mine.standing(byPath.get(box.dataset.chapter)).finished : null;
    words.replaceChildren(...(over ? [spark(), day ? `Finished on ${mine.longDay(day)}. ` : 'Finished. '] : n ? [`${n} of ${ids.length} ${puzzles ? 'solved' : 'known by heart'}. `] : []));
    every.textContent = over ? 'Untick them all' : 'Tick them all';
  }
  for (const b of boxes) b.addEventListener('change', () => set([b.dataset.part], b.checked));
  every.addEventListener('click', () => set(ids, ids.some((id) => !has(id))));
  if (!demo) document.addEventListener('progress', draw);
  draw();
}

/** In a written chapter every puzzle has its own box as well, next to its title. */
function setupPuzzle(el) {
  const label = document.createElement('label'), box = document.createElement('input'), id = el.dataset.part;
  box.type = 'checkbox'; box.className = 'tick'; label.className = 'solved'; label.append(box, 'Solved');
  if (id) {
    const draw = () => { box.checked = mine.has(id); };
    box.addEventListener('change', () => mine.tick([id], box.checked)); document.addEventListener('progress', draw); draw();
  }
  el.querySelector('h3')?.after(label);
}

// ------------------------------------------------------------------------ in lists

function markLists() {
  for (const li of $$('li[data-chapter]')) {
    const c = byPath.get(li.dataset.chapter), s = mine.standing(c), state = li.querySelector('.state'), link = li.querySelector('a');
    li.classList.toggle('finished', Boolean(s.finished));
    if (state) {
      state.dataset.was ??= state.textContent;
      state.replaceChildren(...(s.finished ? [spark(), 'Finished'] : [s.known ? `${s.known} of ${s.of} ${c.puzzles ? 'solved' : 'known'}` : state.dataset.was]));
    } else {
      li.querySelector('.spark')?.remove();
      if (s.finished) li.prepend(spark());
      if (s.known) link.title = inWords(s, c.puzzles); else link.removeAttribute('title');
    }
  }
  for (const box of $$('.topic-row[data-topic] > div, .by-topic > [data-topic]')) {
    const t = topics.find((x) => x.slug === (box.dataset.topic ?? box.parentElement.dataset.topic)), all = t.chapters.map(mine.standing);
    const known = all.reduce((n, s) => n + s.known, 0), finished = all.filter((s) => s.finished).length;
    let line = box.querySelector('.tally');
    if (!known) { line?.remove(); continue; }
    if (!line) { line = document.createElement('p'); line.className = 'tally'; box.append(line); }
    line.textContent = finished === all.length ? 'Every chapter finished' : finished ? `${finished} of ${all.length} chapters finished` : `${known} of ${all.reduce((n, s) => n + s.of, 0)} ${t.slug === 'quant-puzzles' ? 'solved' : 'parts known by heart'}`;
  }
}

// ------------------------------------------------------------------ in the night sky

function setupFooter(foot, topic) {
  const fig = document.createElement('figure'), name = document.createElement('figcaption');
  fig.className = 'constellation'; foot.append(fig);
  let before = null;
  const draw = () => {
    const now = new Set(topic.chapters.filter((c) => mine.standing(c).finished).map((c) => c.slug)), fresh = before && [...now].find((c) => !before.has(c));
    before = now;
    name.textContent = `${topic.name}, ${now.size} of ${topic.chapters.length}`;
    fig.replaceChildren(constellation(topic, root, fresh || ''), name); withLabels(fig);
  };
  draw(); document.addEventListener('progress', draw);
}

export function setupMarks() {
  $$('.known').forEach(setupKnown);
  $$('.puzzle').forEach(setupPuzzle);
  markLists(); document.addEventListener('progress', markLists);
  const topic = topics.find((t) => t.slug === document.body.dataset.topic), foot = document.querySelector('.foot');
  if (topic && foot) setupFooter(foot, topic);
}
