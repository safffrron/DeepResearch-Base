// An interview drawn by lot: five puzzles from five different chapters, and first those that aren't solved yet.

import { $, $$ } from '../kit.js';
import { topics } from '../outline.js';
import * as mine from '../progress.js';

/** All puzzles that have a text here, by chapter. */
export const pool = topics.flatMap((t) => t.chapters.filter((c) => c.puzzles).map((c) => ({ chapter: c.name, page: `${t.slug}/${c.slug}/`, puzzles: c.parts.filter(([, , here]) => here).map(([id, name]) => ({ id, name })) }))).filter((c) => c.puzzles.length);
/** Draws n puzzles from different chapters. Chapters with something unsolved come first, and so do unsolved puzzles. */
export function lots(n, solved, random, chapters = pool) {
  const mix = (l) => { const m = [...l]; for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } return m; }, first = (l, open) => [...l.filter(open), ...l.filter((x) => !open(x))];
  return first(mix(chapters), (c) => c.puzzles.some((p) => !solved(p.id))).slice(0, n).map((c) => ({ ...first(mix(c.puzzles), (p) => !solved(p.id))[0], chapter: c.chapter, page: c.page }));
}
const el = (name, props = {}, ...children) => { const e = Object.assign(document.createElement(name), props); e.append(...children); return e; };

export default function (fig) {
  const out = $('.readout', fig), [draw] = $$('.fig-controls > .button', fig), KEY = 'interview-by-lot', count = pool.reduce((s, c) => s + c.puzzles.length, 0); let L = null; try { L = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* nothing kept */ }
  const show = () => {
    const body = $('.fig-body', fig), here = new URL('../../../', import.meta.url); draw.textContent = L ? 'Draw again' : 'Draw five puzzles';
    if (!L) { body.replaceChildren(); out.innerHTML = `There are ${count} puzzles in ${pool.length} chapters. Five of them make an interview.`; return; }
    body.replaceChildren(el('div', { className: 'rounds' }, el('ol', {}, ...L.map((p) => el('li', {}, el('a', { href: new URL(`${p.page}#puzzle-${p.id.replace(/^puzzle\//, '')}`, here).href, textContent: p.name }), ` from ${p.chapter}${mine.has(p.id) ? ', solved' : ''}`))))); const k = L.filter((p) => mine.has(p.id)).length; out.innerHTML = k === L.length ? '<b>All five are solved.</b> Draw the next ones.' : `Take nine minutes for each. ${k ? `${k} of them ${k === 1 ? 'is' : 'are'} ticked as solved. ` : ''}Your list stays here until you draw again or close the window.`;
  };
  draw.addEventListener('click', () => { L = lots(5, mine.has, Math.random); try { sessionStorage.setItem(KEY, JSON.stringify(L)); } catch { /* private window */ } show(); }); document.addEventListener('progress', show); show();
}
