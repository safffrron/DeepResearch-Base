// What the compiler makes of a function if it may believe that nobody breaks the rules. The code on the machine's side is what clang really wrote.

import { $, choices } from '../kit.js';

export const CASES = {
  grows: { code: ['bool grows(int x) {', '    return x + 1 > x;', '}'], made: ['mov  w0, #1', 'ret'], means: 'return true;', why: 'An int never overflows, because that’s forbidden. So x + 1 is always larger than x. For the largest int, the function says true as well, although x + 1 would go round.' },
  first: { code: ['int first(int* p) {', '    int v = *p;', '    if (p == nullptr) return -1;', '    return v;', '}'], made: ['ldr  w0, [x0]', 'ret'], means: 'return *p;', why: 'In the first line *p is read. That’s only allowed if p isn’t null. So the question in the second line has only one answer, and it’s dropped. The check comes one line too late.' },
  pick: { code: ['int pick(bool b) {', '    int x;', '    if (b) x = 1;', '    return x;', '}'], made: ['mov  w0, #1', 'ret'], means: 'return 1;', why: 'If b is false, x is read without ever having been written. That’s forbidden, so b must be true. The question isn’t even asked.' },
  twice: { code: ['int same(int x) {', '    return x * 2 / 2;', '}'], made: ['ret'], means: 'return x;', why: 'Without overflow, x * 2 / 2 is x. For x = 2,000,000,000 the machine would have calculated something else, but nobody may ask for that. This is why the rule exists: it makes loops with an int as counter faster.' },
  alias: { code: ['int kinds(int* a, float* b) {', '    *a = 1;', '    *b = 2;', '    return *a;', '}'], made: ['mov  w8, #1', 'str  w8, [x0]', 'mov  w8, #1073741824', 'str  w8, [x1]', 'mov  w0, #1', 'ret'], means: '*a = 1; *b = 2; return 1;', why: 'An int and a float never lie at the same place, says the rule. So *b = 2 can’t change *a, and it isn’t read again. If you want to see the bits of a float, use std::bit_cast or std::memcpy.' },
};

export default function (fig) {
  const [left, right] = fig.querySelectorAll('.lines'), out = $('.readout', fig); const put = (list, rows) => list.replaceChildren(...rows.map((t) => { const e = document.createElement('li'); e.textContent = t; return e; })), show = (k) => { const q = CASES[k]; put(left, q.code); put(right, q.made); out.innerHTML = `That’s just <b>${q.means}</b> ${q.why}`; };
  choices($('.seg', fig), 'grows', show); show('grows');
}
