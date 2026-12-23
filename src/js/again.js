// Revisiting. A part that has lost half its light comes back on the progress page, a few of them a day:
// with the questions its chapter asks about it, or until the chapter is written, with its topics.

import { topics } from './outline.js';
import * as mine from './progress.js';

export const A_DAY = 5;
const parts = topics.flatMap((t) => t.chapters.flatMap((c) => c.parts.map(([id, name, here]) => ({ id, name, here, puzzle: c.puzzles, chapter: c, topic: t }))));

const askedToday = (id) => mine.timesOf(id).some((t) => t.startsWith(mine.dayName()));
/** Everything that has faded and wasn't asked about today, the faintest first. */
const faded = () => parts.filter((p) => mine.isFading(p.id) && !askedToday(p.id)).sort((a, b) => mine.light(a.id) - mine.light(b.id));
/** The few of them that are left for today. */
export const toRevisit = (more = 0) => faded().slice(0, Math.max(0, A_DAY + more - parts.filter((p) => askedToday(p.id)).length));

const el = (name, props = {}, ...children) => { const e = Object.assign(document.createElement(name), props); e.append(...children); return e; };
const SPANS = { 14: 'two weeks', 30: 'a month', 75: 'ten weeks', 180: 'six months', 365: 'a year' };

/** Equations need KaTeX, which a page only loads by itself if it is a chapter. */
async function typeset(box, katex) {
  if (!box.querySelector('.m, .eq')) return;
  if (!window.katex) await new Promise((ready, failed) => {
    document.head.append(el('link', { rel: 'stylesheet', href: `${katex}.css`, crossOrigin: 'anonymous' }), el('script', { src: `${katex}.js`, crossOrigin: 'anonymous', onload: ready, onerror: failed }));
  });
  (await import('./chapter.js')).renderMath(box);
}

/** The progress page's section for it. `root` is the way to the front page. */
export function setupAgain(box, root) {
  let answered = 0, more = 0, shown = null, moved = false; // moved: the reader's focus was on a card that is gone
  const intro = el('p'), card = el('div', { className: 'card hue' }), said = el('p', { className: 'said' });
  said.setAttribute('role', 'status');
  box.append(el('h2', { textContent: 'Fading' }), intro, card, said);

  const answer = (part, known) => {
    answered++; moved = true; mine.revisit(part.id, known);
    const chapter = el('a', { href: `${root}${part.topic.slug}/${part.chapter.slug}/`, textContent: part.chapter.name });
    said.replaceChildren(...(known ? [`${part.name}: bright again, and back in ${SPANS[mine.lastsNow(part.id)]}.`] : [`${part.name}: still faint, and back tomorrow. `, ...(part.puzzle ? [] : ['Until then, read ', chapter, '.'])]));
    if (card.hidden) { box.querySelector('h2').focus({ preventScroll: true }); moved = false; }
  };

  async function deal(part, left) {
    const { inside, questions } = await import('./contents.js'), asked = questions[part.id];
    if (shown !== part.id) return; // another one took its place meanwhile
    const page = `${root}${part.topic.slug}/${part.chapter.slug}/`, number = part.id.match(/^puzzle\/(\d+)$/)?.[1];
    const link = part.here ? `${page}#${part.id.replace('/', '-')}` : number ? `https://brainstellar.com/puzzles/${number}` : '';
    const body = part.puzzle ? [el('p', {}, 'Could you solve it again, on your own?')]
      : asked ? [el('p', {}, 'Answer from memory first, then look.'), el('div', { className: 'recall', innerHTML: asked.map(([q, a]) => `<details><summary>${q}</summary>${a}</details>`).join('') })]
      : [el('p', {}, 'Could you explain all of this without looking?'), el('ul', {}, ...inside[part.id].map((name) => el('li', { textContent: name })))];
    const button = (text, known) => el('button', { type: 'button', className: 'button', textContent: text, onclick: () => answer(part, known) });
    card.style.cssText = `--by-day: ${part.topic.hue[0]}; --by-night: ${part.topic.hue[1]}`;
    card.replaceChildren(el('h3', {}, link ? el('a', { href: link, textContent: part.name }) : part.name), el('p', { className: 'where' }, 'From ', el('a', { href: page, textContent: part.chapter.name })), ...body,
      el('p', { className: 'actions' }, button('Yes, I still could', true), button('Not any more', false), el('span', { className: 'count', textContent: `${answered + 1} of ${answered + left}` })));
    if (moved) { card.querySelector('.actions button').focus({ preventScroll: true }); moved = false; }
    typeset(card, box.dataset.katex).catch(() => {});
  }

  const draw = () => {
    const all = faded(), now = toRevisit(more), waiting = all.length - now.length;
    box.hidden = !all.length && !answered; card.hidden = !now.length;
    if (now.length) intro.textContent = `${all.length === 1 ? 'One thing you ticked has' : `${all.length} things you ticked have`} lost half ${all.length === 1 ? 'its' : 'their'} light.${waiting ? ` Here are ${now.length + answered} for today.` : ''}`;
    else if (all.length) intro.replaceChildren(`That’s enough for today. The other ${all.length === 1 ? 'one' : all.length} can wait until tomorrow. `, el('button', { type: 'button', className: 'quiet', textContent: 'Go on anyway', onclick: () => { more += A_DAY; moved = true; draw(); } }));
    else intro.textContent = parts.some((p) => mine.isFading(p.id)) ? 'That’s all for today.' : 'Everything you know is bright again.';
    if (now[0]?.id === shown) return;
    shown = now[0]?.id ?? null;
    if (shown) deal(now[0], now.length); else card.replaceChildren();
  };
  box.querySelector('h2').tabIndex = -1;
  draw(); document.addEventListener('progress', draw);
}
