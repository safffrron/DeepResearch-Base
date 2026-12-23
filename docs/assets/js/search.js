// The search box: opens over any page, finds as you type, and leads to the exact place on a page.

import { explained, inside } from './contents.js';
import { find, listOf } from './find.js';
import { topics } from './outline.js';

const root = new URL('../../', import.meta.url).pathname;
const el = (name, props = {}, ...children) => { const e = Object.assign(document.createElement(name), props); e.append(...children); return e; };
const list = listOf(topics, inside, explained), count = (kind) => list.filter((x) => x.kind === kind).length;
let box = null, input, results, said, now = -1;

/** Where a result leads. Naming the words as well makes the browser scroll to them and highlight them. */
function hrefOf(x) {
  const words = x.text && 'fragmentDirective' in document ? `:~:text=${encodeURIComponent(x.text).replace(/-/g, '%2D')}` : '';
  return `${root}${x.path}${x.hash ? `#${x.hash}${words}` : ''}`;
}

function withMarks(name, marks) {
  const out = []; let at = 0;
  for (const [a, b] of marks) { if (a < at) continue; out.push(name.slice(at, a), el('mark', { textContent: name.slice(a, b) })); at = b; }
  return [...out, name.slice(at)];
}

function choose(i, scroll = true) {
  const rows = [...results.children];
  now = rows.length ? (i + rows.length) % rows.length : -1;
  rows.forEach((row, j) => row.setAttribute('aria-selected', j === now));
  if (now < 0) { input.removeAttribute('aria-activedescendant'); return; }
  input.setAttribute('aria-activedescendant', rows[now].id);
  if (scroll) rows[now].scrollIntoView({ block: 'nearest' });
}

const example = (text) => el('button', { type: 'button', className: 'quiet', textContent: text, onclick: () => { input.value = text; look(); input.focus(); } });

function look() {
  const typed = input.value.trim(), found = find(list, typed);
  results.replaceChildren(...found.map((x, i) => {
    const row = el('a', { href: hrefOf(x), id: `found-${i}`, className: 'hue', tabIndex: -1, onpointermove: () => { if (now !== i) choose(i, false); } },
      el('span', { className: 'name' }, ...withMarks(x.name, x.marks)), el('span', { className: 'place', textContent: x.place }));
    row.setAttribute('role', 'option'); row.style.cssText = `--by-day: ${x.topic.hue[0]}; --by-night: ${x.topic.hue[1]}`;
    return row;
  }));
  results.scrollTop = 0; results.hidden = !found.length; input.setAttribute('aria-expanded', found.length > 0);
  said.classList.toggle('quietly', found.length > 0);
  if (found.length) said.textContent = `${found.length}${found.length === 40 ? ' or more' : ''} found`;
  else if (typed) said.textContent = `Nothing here goes by “${typed}”. Try fewer letters, or another name for it.`;
  else said.replaceChildren(`${count('chapter')} chapters, ${count('item')} topics and ${count('puzzle')} puzzles. Try `, example('LoRA'), ', ', example('eigenvalues'), ' or ', example('secretary problem'), '.');
  choose(0, false);
}

function make() {
  input = el('input', { type: 'text', placeholder: 'Search', autocomplete: 'off', spellcheck: false, enterKeyHint: 'go', oninput: look });
  for (const [k, v] of Object.entries({ role: 'combobox', 'aria-label': 'Search topics, chapters and puzzles', 'aria-controls': 'found', 'aria-autocomplete': 'list', autocapitalize: 'off', autocorrect: 'off' })) input.setAttribute(k, v);
  results = el('div', { id: 'found', className: 'found' }); results.setAttribute('role', 'listbox'); results.setAttribute('aria-label', 'Results');
  said = el('p', { className: 'found-said' }); said.setAttribute('role', 'status');
  box = el('dialog', { className: 'finder' }, el('div', { className: 'finder-top' }, input, el('button', { type: 'button', className: 'quiet', textContent: 'Close', onclick: () => box.close() })), results, said);
  box.setAttribute('aria-label', 'Search');
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); choose(now + (e.key === 'ArrowDown' ? 1 : -1)); }
    // A real click, so that the browser treats it like any link: Cmd or Ctrl opens a new tab.
    if (e.key === 'Enter' && now >= 0) { e.preventDefault(); results.children[now].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: e.metaKey, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey })); }
  });
  box.addEventListener('click', (e) => { if (e.target === box || (e.target.closest('.found a') && !e.metaKey && !e.ctrlKey && !e.shiftKey)) box.close(); });
  document.body.append(box);
}

export function open() {
  if (!box) make();
  if (box.open) return;
  box.showModal(); look(); input.select();
}
