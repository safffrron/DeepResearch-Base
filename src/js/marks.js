// Shows progress on the pages themselves: the boxes to tick in a chapter, how far along each chapter is
// in a list, and the topic's constellation in the night sky at the bottom.

import { topics } from './outline.js';
import { toRevisit } from './again.js';
import * as mine from './progress.js';
import { constellation, inWords, spark, withLabels } from './stars.js';

const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const root = new URL('../../', import.meta.url).pathname;
export const chapters = topics.flatMap((t) => t.chapters.map((c) => ({ ...c, topic: t, path: `${t.slug}/${c.slug}` })));
export const byPath = new Map(chapters.map((c) => [c.path, c]));
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

// -------------------------------------------------------------------- in a chapter

/** Shows a part in its box: ticked, not ticked, or in between when it is fading. Ticking it then makes it bright again. */
function show(box, id) {
  const fading = mine.isFading(id);
  box.checked = mine.has(id) && !fading; box.indeterminate = fading;
  if (fading) box.title = 'Fading. Tick it again if you still know it.'; else box.removeAttribute('title');
}
const change = (id, on) => { if (mine.isFading(id)) mine.revisit(id, true); else mine.tick([id], on); };

function setupKnown(box) {
  const boxes = $$('.tick', box), ids = boxes.map((b) => b.dataset.part), tally = box.querySelector('.tally');
  const demo = 'demo' in box.dataset, tried = new Set(), puzzles = byPath.get(box.dataset.chapter)?.puzzles;
  const has = (id) => (demo ? tried.has(id) : mine.has(id));
  const set = (list, on) => {
    if (demo) { for (const id of list) if (on) tried.add(id); else tried.delete(id); draw(); return; }
    if (on) for (const id of list.filter(mine.isFading)) mine.revisit(id, true);
    mine.tick(list, on);
  };
  const words = document.createElement('span'), every = document.createElement('button');
  every.type = 'button'; every.className = 'quiet'; tally.append(words, every);

  function draw() {
    for (const b of boxes) if (demo) b.checked = has(b.dataset.part); else show(b, b.dataset.part);
    const n = ids.filter(has).length, over = n === ids.length, fading = demo ? 0 : ids.filter(mine.isFading).length, day = over && !demo ? mine.standing(byPath.get(box.dataset.chapter)).finished : null;
    words.replaceChildren(...(over ? [spark(day ? mine.standing(byPath.get(box.dataset.chapter)).light : 1), day ? `Finished on ${mine.longDay(day)}. ` : 'Finished. '] : n ? [`${n} of ${ids.length} ${puzzles ? 'solved' : 'known by heart'}. `] : []), fading ? `${many(fading, 'is', 'are')} fading, so tick ${fading === 1 ? 'it' : 'them'} again if you ${puzzles ? 'could still solve' : 'still know'} ${fading === 1 ? 'it' : 'them'}. ` : '');
    every.textContent = over && !fading ? 'Untick them all' : 'Tick them all';
  }
  for (const b of boxes) b.addEventListener('change', () => (demo ? set([b.dataset.part], b.checked) : change(b.dataset.part, b.checked)));
  every.addEventListener('click', () => set(ids, every.textContent === 'Tick them all'));
  if (!demo) document.addEventListener('progress', draw);
  draw();
}

/** In a written chapter every puzzle has its own box as well, next to its title. */
function setupPuzzle(el) {
  const label = document.createElement('label'), box = document.createElement('input'), id = el.dataset.part;
  box.type = 'checkbox'; box.className = 'tick'; label.className = 'solved'; label.append(box, 'Solved');
  if (id) {
    const draw = () => show(box, id);
    box.addEventListener('change', () => change(id, box.checked)); document.addEventListener('progress', draw); draw();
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
      state.replaceChildren(...(s.finished ? [spark(s.light), s.fading ? 'Fading' : 'Finished'] : [s.known ? `${s.known} of ${s.of} ${c.puzzles ? 'solved' : 'known'}` : state.dataset.was]));
    } else {
      li.querySelector('.spark')?.remove();
      if (s.finished) li.prepend(spark(s.light));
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

/** The chapters this one builds on get a star too, once they are finished. */
function markNeeds() {
  for (const a of $$('[data-needs]')) {
    const s = mine.standing(byPath.get(a.dataset.needs));
    a.previousElementSibling?.matches('.spark') && a.previousElementSibling.remove();
    if (s.finished) a.before(spark(s.light));
    if (s.known) a.title = inWords(s); else a.removeAttribute('title');
  }
}

/** A small light beside Progress in the bar when something is worth revisiting today. */
function markBar() {
  const a = document.querySelector('.to-progress'), n = toRevisit().length;
  a.classList.toggle('due', n > 0);
  if (n) a.title = `${many(n, 'part is', 'parts are')} fading`; else a.removeAttribute('title');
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
  for (const mark of [markLists, markNeeds, markBar]) { mark(); document.addEventListener('progress', mark); }
  const topic = topics.find((t) => t.slug === document.body.dataset.topic), foot = document.querySelector('.foot');
  if (topic && foot) setupFooter(foot, topic);
}
