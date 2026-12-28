// Which of these lines does the compiler accept? A quiz about const. The answers were checked with a compiler.

import { $ } from '../kit.js';

/** [what stands before, the line in question, does it compile?, the reason]. */
export const LINES = [
  ['const int n = 3;', 'n = 4;', false, 'n was promised to stay as it is.'],
  ['int x = 1; const int& r = x;', 'x = 2;', true, 'Only r has promised something. x itself may change, and then r shows the new value.'],
  ['int x = 1; const int* p = &x;', '*p = 2;', false, 'Through p one may look, but not write.'],
  ['int x = 1, y = 2; const int* p = &x;', 'p = &y;', true, 'The things that p points to are const for p. The pointer itself isn’t.'],
  ['int x = 1, y = 2; int* const q = &x;', 'q = &y;', false, 'Read from right to left: q is a const pointer to an int. It can’t move, but *q = 5 would be fine.'],
  ['const int n = 3;', 'int* p = &n;', false, 'Through p one could change n, and n has a promise.'],
  ['int* p = nullptr;', 'const int* q = p;', true, 'One may always promise more than before.'],
  ['int* p = nullptr;', 'const int** q = &p;', false, 'This looks harmless, but it opens a back door. The text shows how.'],
  ['const std::vector<int> v = {1, 2};', 'v.push_back(3);', false, 'push_back changes the vector, and it doesn’t carry the word const.'],
  ['const auto p = std::make_unique<int>(1);', '*p = 2;', true, 'The pointer can’t be changed, but the thing that it owns can.'],
];

export default function (fig) {
  const list = $('.quiz', fig), out = $('.readout', fig), again = $('.fig-controls > .button', fig); let said = [];
  const score = () => { const done = said.filter((v) => v !== undefined), good = LINES.filter((l, i) => said[i] === l[2]).length; out.innerHTML = done.length ? `${good} of ${done.length} right${done.length === LINES.length ? (good === LINES.length ? '. <b>Perfect.</b>' : '. The compiler is a patient teacher.') : `, and ${LINES.length - done.length} to go.`}` : 'Decide for each line on its own.'; };
  const write = () => { said = []; list.replaceChildren(...LINES.map(([before, text, right, why], i) => { const li = document.createElement('li'), code = document.createElement('p'), row = document.createElement('p'), note = document.createElement('p'); code.className = 'ask'; const a = document.createElement('code'), b = document.createElement('code'); a.textContent = before; b.textContent = text; b.className = 'key'; code.append(a, b); row.className = 'pick'; note.className = 'why'; note.hidden = true; for (const [word, v] of [['Compiles', true], ['Doesn’t', false]]) { const k = document.createElement('button'); k.type = 'button'; k.className = 'button'; k.textContent = word; k.setAttribute('aria-label', `${word}: ${text}`); k.addEventListener('click', () => { if (said[i] !== undefined) return; said[i] = v; li.dataset.state = v === right ? 'right' : 'wrong'; note.hidden = false; note.textContent = `${v === right ? 'Right.' : right ? 'It does compile.' : 'It doesn’t compile.'} ${why}`; score(); }); row.append(k); } li.append(code, row, note); return li; })); score(); };
  again.addEventListener('click', write); write();
}
