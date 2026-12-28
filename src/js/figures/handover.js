// A function gets a copy, another name for the same thing, or its address. What happens to the original?

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';

export const CODE = {
  value: ['void add_one(int v) {', '    v = v + 1;', '}', 'int main() {', '    int x = 5;', '    add_one(x);', '}'],
  reference: ['void add_one(int& r) {', '    r = r + 1;', '}', 'int main() {', '    int x = 5;', '    add_one(x);', '}'],
  pointer: ['void add_one(int* p) {', '    *p = *p + 1;', '}', 'int main() {', '    int x = 5;', '    add_one(&x);', '}'],
};
/** What is in the memory after each step: x, and what the function has. The line that was just done is `at`. */
export function after(kind, step) { const x = step >= 2 && kind !== 'value' ? 6 : 5, inside = step === 1 || step === 2; return { at: [4, 0, 1, 5][step], x, own: !inside ? null : kind === 'value' ? { name: 'v', holds: step === 2 ? 6 : 5 } : kind === 'pointer' ? { name: 'p', holds: 'address' } : { name: 'r', holds: 'name' } }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), list = $('.lines', fig); let kind = 'value', step = 1, ready = false;
  const write = () => list.replaceChildren(...CODE[kind].map((t) => { const e = document.createElement('li'); e.textContent = t; return e; })); write(); // the drawing marks one of these lines, so they have to be there first
  const redraw = onCanvas(canvas, (c, w, h) => {
    const s = after(kind, step), bw = Math.min(210, w * 0.44), x1 = 0, x2 = w - bw, frame = (x, name, on) => { c.strokeStyle = color(on ? 'ink-2' : 'panel-2'); c.lineWidth = 2; c.setLineDash(on ? [] : [5, 5]); c.beginPath(); c.roundRect(x + 1, 20, bw - 2, h - 24, 8); c.stroke(); c.setLineDash([]); say(c, name, x + 10, 9, { size: 12.5, weight: 600, ink: on ? 'ink-strong' : 'ink-3' }); }, cell = (x, y, name, value, addr, ink) => { say(c, name, x + 14, y, { size: 15, weight: 600, ink: 'ink-strong' }); c.fillStyle = color(ink); c.fillRect(x + 40, y - 18, bw - 56, 36); say(c, value, x + 40 + (bw - 56) / 2, y, { align: 'center', size: 16, weight: 600, ink: 'panel' }); say(c, addr, x + 40, y + 30, { size: 11.5 }); };
    frame(x1, 'main', true); frame(x2, 'add_one', !!s.own); cell(x1, 66, 'x', s.x, 'at address 1000', s.x === 6 ? 'three' : 'one');
    if (s.own) { if (s.own.holds === 'address') { cell(x2, 66, 'p', '1000', 'at address 960', 'two'); c.strokeStyle = color('two'); c.lineWidth = 2.5; line(c, [x2 + 38, 60], [x1 + bw - 12, 60]); c.beginPath(); c.moveTo(x1 + bw - 16, 60); c.lineTo(x1 + bw - 5, 54); c.lineTo(x1 + bw - 5, 66); c.closePath(); c.fillStyle = color('two'); c.fill(); } else if (s.own.holds === 'name') { say(c, 'r', x2 + 14, 66, { size: 15, weight: 600, ink: 'ink-strong' }); say(c, 'is another name for x', x2 + 40, 66, { size: 12.5 }); c.strokeStyle = color('two'); c.lineWidth = 2.5; c.setLineDash([3, 5]); line(c, [x2 + 8, 62], [x1 + bw - 14, 62]); c.setLineDash([]); } else cell(x2, 66, 'v', s.own.holds, 'at address 960', 'four'); }
    CODE[kind].forEach((_, i) => list.children[i].classList.toggle('on', i === s.at));
    out.innerHTML = ['x is born, with the value 5.', { value: 'The function gets a <b>copy</b> with an address of its own.', reference: 'Nothing is copied. r is <b>x under another name</b>.', pointer: 'The function gets the <b>address</b> of x. That’s a copy as well, but a copy of the address.' }[kind], { value: 'The copy is 6 now. x doesn’t know about it.', reference: 'r = r + 1 changes x itself.', pointer: '*p is the thing at the address, and that’s x.' }[kind], `The function is over, and what it had is gone. In main, x is <b>${s.x}</b>.`][step];
  }, () => 128);
  choices($('.seg', fig), kind, (v) => { kind = v; write(); redraw(); }); const input = slider($('.slider', fig), (v) => { step = v; if (ready) redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { step = (step + 1) % 4; input.value = step; $('.slider output', fig).textContent = step; redraw(); }); ready = true; redraw();
}
