// The progress page: the whole sky, what was finished day by day, and taking it to another browser.

import { fromHash, fromMarkdown, toHash, toMarkdown } from './carry.js';
import { chapters } from './marks.js';
import { site, topics } from './outline.js';
import * as mine from './progress.js';
import { constellation, withLabels } from './stars.js';

const $ = (sel, el = document) => el.querySelector(sel);
const el = (name, props = {}, ...children) => { const e = Object.assign(document.createElement(name), props); e.append(...children); return e; };
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const parts = new Map(chapters.flatMap((c) => c.parts.map(([id, name]) => [id, { name, chapter: c }])));
const known = () => [...mine.all()].filter(([id]) => parts.has(id)); // parts that no longer exist are kept, not counted

function summary() {
  const now = known(), solved = now.filter(([id]) => id.startsWith('puzzle/')).length, puzzles = [...parts.keys()].filter((id) => id.startsWith('puzzle/')).length;
  const finished = chapters.filter((c) => mine.standing(c).finished).length;
  return `${now.length} of ${parts.size} parts known by heart, ${finished} of ${chapters.length} chapters finished, ${solved} of ${puzzles} puzzles solved.`;
}

/** What to go on with: the chapter begun most recently, or else the first one not finished. */
function next() {
  const open = chapters.filter((c) => !mine.standing(c).finished), last = (c) => c.parts.map(([id]) => mine.all().get(id) ?? '').sort().at(-1);
  return open.filter((c) => mine.standing(c).known).sort((a, b) => last(b).localeCompare(last(a)))[0] ?? open[0];
}

function drawStanding() {
  const p = $('.standing'), now = known(), c = next();
  p.dataset.was ??= p.textContent;
  if (!now.length) { p.textContent = p.dataset.was; return; }
  p.textContent = summary();
  p.append(' ', ...(c ? ['Next up is ', el('a', { href: `../${c.path}/`, textContent: c.name }), '.'] : ['That is everything. The whole sky is lit.']));
}

function drawSky() {
  const box = $('.constellations');
  box.replaceChildren(...topics.map((t) => {
    const done = t.chapters.filter((c) => mine.standing(c).finished).length;
    const fig = el('figure', { className: 'constellation' }, constellation(t, '../'), el('figcaption', {}, el('a', { href: `../${t.slug}/`, textContent: t.name }), ` ${done} of ${t.chapters.length}`));
    fig.style.setProperty('--by-night', t.hue[1]);
    return fig;
  }));
  withLabels(box);
}

// ----------------------------------------------------------------------- day by day

const WEEKS = 26, STEPS = [1, 2, 4, 7]; // a darker square from this many parts in a day

function drawDays() {
  const box = $('.days'), days = new Map();
  for (const [id, day] of known()) days.set(day, [...(days.get(day) ?? []), id]);
  const listOpen = $('details', box)?.open;
  box.replaceChildren(); box.hidden = !days.size;
  if (!days.size) return;

  const now = new Date(); now.setHours(12, 0, 0, 0);
  const at = (back) => { const d = new Date(now); d.setDate(d.getDate() - back); return d; };
  const monday = (now.getDay() + 6) % 7, first = (WEEKS - 1) * 7 + monday, grid = el('div', { className: 'grid' }), months = el('div', { className: 'months' });
  let shown = 0;
  for (let i = 0; i <= first; i++) {
    const d = at(first - i), day = mine.dayName(d), n = days.get(day)?.length ?? 0, cell = el('i');
    cell.dataset.step = STEPS.filter((s) => n >= s).length;
    cell.dataset.name = n ? many(n, 'part') : 'Nothing'; cell.dataset.note = mine.longDay(day);
    if (n) shown++;
    if (i % 7 === 0 && d.getDate() <= 7) { const m = el('span', { textContent: d.toLocaleDateString('en-GB', { month: 'short' }) }); m.style.gridColumn = `${i / 7 + 1} / span 3`; if (i / 7 < WEEKS - 1) months.append(m); }
    grid.append(cell);
  }
  let run = 0;
  for (let back = days.has(mine.dayName(now)) ? 0 : 1; days.has(mine.dayName(at(back))); back++) run++;

  const key = el('p', { className: 'key' }, 'Fewer', ...[1, 2, 3, 4].map((s) => { const i = el('i'); i.dataset.step = s; return i; }), 'More parts in a day');
  key.setAttribute('aria-hidden', 'true'); grid.setAttribute('aria-hidden', 'true'); months.setAttribute('aria-hidden', 'true');
  const rows = [...days].sort(([a], [b]) => b.localeCompare(a)).map(([day, ids]) => el('tr', {}, el('th', { scope: 'row', textContent: mine.longDay(day) }), el('td', { textContent: ids.map((id) => { const p = parts.get(id); return id.startsWith('puzzle/') ? p.name : `${p.name} (${p.chapter.name})`; }).join('; ') })));
  const chart = el('div', { className: 'chart' }, months, grid); withLabels(chart);
  box.append(el('h2', { textContent: 'Day by day' }),
    el('p', { textContent: `You ticked something off on ${many(shown, 'day')} in the last six months.${run > 1 ? ` The last ${run} days in a row, too.` : ''}` }),
    chart, key,
    el('details', { open: Boolean(listOpen) }, el('summary', { textContent: 'See it as a list' }), el('div', { className: 'table' }, el('table', {}, el('tbody', {}, ...rows)))));
}

// ---------------------------------------------------------------- to another browser

const say = (text) => { $('.said').textContent = text; };
const button = (text, onclick, className = 'button') => el('button', { type: 'button', className, textContent: text, onclick });
const added = (entries) => { const n = mine.add(entries), old = entries.length - n; return `${n ? `Added ${many(n, 'tick')}.` : 'Nothing new.'}${old ? ` ${old === 1 ? 'One was' : `${old} were`} already here.` : ''}`; };

function download() {
  const text = toMarkdown(topics, mine.all(), { title: site.title, url: site.url, savedOn: mine.longDay(mine.dayName()), summary: summary() });
  const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/markdown' })), download: 'deepresearch-base-progress.md' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  say('Saved as deepresearch-base-progress.md. Load it on this page in the other browser.');
}

async function copy() {
  if (!known().length) { say('There is nothing to take yet. Tick something off first.'); return; }
  const link = `${location.origin}${location.pathname}${toHash(new Map(known()))}`;
  try { await navigator.clipboard.writeText(link); say('Copied. Open the link in the other browser. It works for anyone who has it, and carries only which parts you ticked and when.'); }
  catch { say('The browser didn’t allow copying. Here is the link: '); const box = el('input', { value: link, readOnly: true, className: 'link' }); box.setAttribute('aria-label', 'Link with your progress'); $('.said').append(box); box.select(); }
}

async function load(input) {
  const [file] = input.files; input.value = '';
  if (!file) return;
  if (file.size > 2e6) { say('That file is too big to be a progress file.'); return; }
  const { entries, unknown, isChecklist } = fromMarkdown(await file.text(), topics, mine.dayName());
  if (!isChecklist) { say('That file has no checklist in it. Choose the Markdown file you downloaded from this page.'); return; }
  const strange = unknown.length ? `${unknown.slice(0, 3).join(', ')}${unknown.length > 3 ? ' and others' : ''}` : '';
  if (!entries.length) say(strange ? `Nothing ticked in that file is on this site: ${strange}.` : 'Nothing is ticked in that file.');
  else say(`${added(entries)}${strange ? ` ${many(unknown.length, 'line')} didn’t match anything on this site: ${strange}.` : ''}`);
}

function startOver() {
  const line = $('.over'), n = mine.all().size, first = line.firstElementChild, back = () => { line.replaceChildren(first); first.focus(); };
  if (!n) { say('There is nothing to clear.'); return; }
  const keep = button('Keep them', back, 'quiet');
  line.replaceChildren(`This clears all ${many(n, 'tick')} in this browser. It can’t be undone, so download a file first if you may want them back. `, button('Clear them', () => { mine.clear(); back(); say('Cleared.'); }, 'quiet'), ' ', keep);
  keep.focus();
}

/** A link from another browser: say what it brings, and add it only when asked. */
function receive() {
  const box = $('.bring'), got = fromHash(location.hash, topics);
  box.hidden = !got; if (!got) return;
  const done = (text) => { history.replaceState(null, '', location.pathname); box.replaceChildren(el('p', { textContent: text })); };
  const fresh = got.entries.filter(([id]) => !mine.has(id)).length;
  if (!fresh) { done(got.entries.length ? 'Everything that link brings is already here.' : 'That link has no progress in it. It may have been cut short, so try copying it again.'); return; }
  box.replaceChildren(el('p', { textContent: `This link brings ${many(got.entries.length, 'tick')} from another browser${fresh < got.entries.length ? `, ${fresh} of them new here` : ''}.` }),
    el('p', { className: 'actions' }, button('Add them here', () => done(added(got.entries))), button('Not now', () => { history.replaceState(null, '', location.pathname); box.hidden = true; }, 'quiet')));
}

export function setupSky() {
  const draw = () => {
    drawStanding(); drawSky(); drawDays();
    if (!mine.isKept()) say('This browser isn’t letting the page keep anything, so your ticks will be gone when you close it. Download a file before you leave.');
  };
  draw(); document.addEventListener('progress', draw);
  $('[data-do="download"]').addEventListener('click', download);
  $('[data-do="copy"]').addEventListener('click', copy);
  $('[data-do="clear"]').addEventListener('click', startOver);
  $('.carry input[type="file"]').addEventListener('change', (e) => load(e.target));
  receive(); addEventListener('hashchange', receive);
}
