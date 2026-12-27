// A field under a puzzle: write down an answer and have it checked, before you open the solution.

import { $, $$ } from './kit.js';

const FUNCTIONS = { sqrt: Math.sqrt, ln: Math.log, exp: Math.exp }, NAMES = { pi: Math.PI, e: Math.E, thousand: 1e3, million: 1e6, billion: 1e9 };
const factorial = (n) => { if (!Number.isInteger(n) || n < 0 || n > 170) return NaN; let p = 1; for (let k = 2; k <= n; k++) p *= k; return p; };

/** Brings an answer into a form that the parser below can read: signs, commas, "1 in 3" and mixed numbers such as "13 1/2". */
const tidy = (text) => text.trim().toLowerCase()
  .replace(/[\u2212\u2013]/g, '-').replace(/[\u00d7\u00b7]/g, '*').replace(/\u03c0/g, 'pi').replace(/\u221a/g, 'sqrt ')
  .replace(/^=\s*|\.$/g, '').replace(/\s+in\s+/g, ' / ')
  .replace(/(^|[^\d.])0,(?=\d)/g, '$10.').replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1').replace(/(\d),(?=\d)/g, '$1.')
  .replace(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/, '$1 + $2/$3').replace(/^\d{1,3}(?: \d{3})+$/, (t) => t.replace(/ /g, ''));

/** The value of an answer as people write it: 2/3, 0.667, 66.7%, 1 in 3, 13 1/2, 1 - 1/e, sqrt(3)/2. Null if it makes no sense. */
export function value(text) {
  const tokens = tidy(text).match(/(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|[a-z]+|\S/g) ?? [];
  let i = 0;
  const primary = () => {
    const a = tokens[i++];
    if (a === undefined) throw new Error('too short');
    if (/^\.?\d/.test(a)) return Number(a);
    if (a in FUNCTIONS) return FUNCTIONS[a](power());
    if (a in NAMES) return NAMES[a];
    if (a !== '(') throw new Error('unknown sign');
    const v = sum();
    if (tokens[i++] !== ')') throw new Error('open bracket');
    return v;
  };
  const postfix = () => { let v = primary(); for (; tokens[i] === '%' || tokens[i] === '!'; i++) v = tokens[i] === '%' ? v / 100 : factorial(v); return v; };
  const power = () => { const v = postfix(); if (tokens[i] !== '^') return v; i++; return v ** sign(); };
  const sign = () => { if (tokens[i] !== '-') return power(); i++; return -sign(); };
  const product = () => {
    let v = sign();
    for (;;) {
      const a = tokens[i];
      if (a === '*') { i++; v *= sign(); } else if (a === '/') { i++; v /= sign(); } else if (a !== undefined && /^[\d.a-z(]/.test(a)) v *= power(); else return v;
    }
  };
  const sum = () => { let v = product(); while (tokens[i] === '+' || tokens[i] === '-') { const plus = tokens[i++] === '+', w = product(); v = plus ? v + w : v - w; } return v; };
  try { const v = sum(); return i === tokens.length && Number.isFinite(v) ? v : null; } catch { return null; }
}

/**
 * Compares an answer with the right one: 'right', 'small', 'large' or 'unclear'. A decimal counts as right if it is rounded correctly and has two digits.
 * With `within`, everything counts that differs from the right one by at most this factor: 3 for a rough estimate, 1 if every digit matters.
 */
export function judge(text, answer, within) {
  const v = value(text), a = value(answer);
  if (v === null) return 'unclear';
  if (within) return v > 0 && Math.max(v / a, a / v) <= within * (1 + 1e-12) ? 'right' : v < a ? 'small' : 'large';
  const plain = tidy(text).match(/^-?(\d*)\.?(\d*)\s*(%?)$/), d = Math.abs(v - a);
  if (plain) {
    const last = 10 ** -(plain[2].length + (plain[3] ? 2 : 0)); // what its last digit is worth
    if (last < 1 && !Number.isInteger(a) && d <= 0.5000001 * last && last <= 0.1 * Math.abs(a)) return 'right';
  }
  const room = Number.isInteger(a) && Math.abs(a) < 1000 ? 1e-9 : 0.005 * Math.abs(a);
  return d <= room ? 'right' : v < a ? 'small' : 'large';
}

const SAYS = { right: 'Right.', small: 'Not yet. It’s larger than that.', large: 'Not yet. It’s smaller than that.', unclear: 'Write a number, such as 2/3, 0.67 or 67%.' };
const el = (name, props = {}, ...children) => { const e = Object.assign(document.createElement(name), props); e.append(...children); return e; };

/** Turns every <p class="guess" data-answer="2/3">question</p> into a field, and with data-choices="Stay; Switch" into buttons. */
export function setupGuesses(root = document) {
  $$('p.guess', root).forEach((p, n) => {
    const { answer, choices, within } = p.dataset, asked = el(choices ? 'span' : 'label', { className: 'asked', id: `asked-${n}` }, ...(p.textContent.trim() ? p.childNodes : ['Your answer'])), said = el('span', { className: 'verdict' }); // the question is moved, not copied, because it may hold formulas
    said.setAttribute('role', 'status');
    const form = el('form', { className: 'guess ready' });
    const show = (how, words = SAYS[how]) => {
      form.dataset.how = how; said.textContent = words;
      const puzzle = form.closest('.puzzle'), box = puzzle && $('.solved input', puzzle);
      if (how === 'right' && box && !box.checked && $$('form.guess', puzzle).every((q) => q.dataset.how === 'right')) box.click();
    };
    if (choices) {
      const group = el('span', { className: 'picks' });
      for (const c of choices.split(';').map((s) => s.trim())) {
        const b = el('button', { type: 'button', className: 'button', textContent: c });
        b.addEventListener('click', () => { for (const q of group.children) q.setAttribute('aria-pressed', q === b); show(c === answer ? 'right' : 'wrong', c === answer ? 'Right.' : 'Not quite. Think again.'); });
        b.setAttribute('aria-pressed', 'false'); group.append(b);
      }
      group.setAttribute('role', 'group'); group.setAttribute('aria-labelledby', asked.id); form.append(asked, group, said);
      form.addEventListener('submit', (e) => e.preventDefault());
    } else {
      const field = el('input', { type: 'text', id: `guess-${n}`, autocomplete: 'off', spellcheck: false });
      asked.htmlFor = field.id; form.append(asked, field, el('button', { className: 'button', textContent: 'Check' }), said);
      form.addEventListener('submit', (e) => { e.preventDefault(); if (!field.value.trim()) return; const how = judge(field.value, answer, Number(within)); show(how, how === 'right' && within > 1 ? `Good, that’s within a factor of ${within}.` : SAYS[how]); });
      field.addEventListener('input', () => { delete form.dataset.how; said.textContent = ''; });
    }
    p.replaceWith(form);
  });
}
