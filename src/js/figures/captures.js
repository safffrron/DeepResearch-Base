// A lambda is an object with a function. It carries either a copy of what it needs, or a way back to the original.

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';

export const FIRST = 4, NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);
/** The numbers that pass if the limit was 4 when the lambda was made, and is `later` when it's called. */
export const passes = (how, later) => NUMBERS.filter((x) => x > (how === 'copy' ? FIRST : later));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), list = $('.lines', fig); let how = 'copy', later = 8, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const P = passes(how, later), bw = Math.min(150, w * 0.4), x2 = w - Math.min(230, w * 0.5), W2 = w - x2; say(c, 'limit', 0, 10, { size: 13, weight: 600, ink: 'ink-strong' }); c.fillStyle = color('one'); c.fillRect(0, 22, bw, 36); say(c, later, bw / 2, 40.5, { align: 'center', size: 16, weight: 600, ink: 'panel' }); say(c, 'the lambda “large”', x2, 10, { size: 13, weight: 600, ink: 'ink-strong' }); c.strokeStyle = color('ink-2'); c.lineWidth = 1.75; c.beginPath(); c.roundRect(x2 + 1, 21, W2 - 2, 38, 6); c.stroke();
    if (how === 'copy') { say(c, 'limit', x2 + 12, 40, { size: 13 }); c.fillStyle = color('two'); c.fillRect(x2 + 54, 26, W2 - 62, 28); say(c, FIRST, x2 + 54 + (W2 - 62) / 2, 40.5, { align: 'center', size: 15, weight: 600, ink: 'panel' }); } else { say(c, 'the address of limit', x2 + 12, 40, { size: 12.5, ink: 'ink-strong' }); c.strokeStyle = c.fillStyle = color('two'); c.lineWidth = 2.5; line(c, [x2 - 2, 40], [bw + 12, 40]); c.beginPath(); c.moveTo(bw + 4, 40); c.lineTo(bw + 14, 34.5); c.lineTo(bw + 14, 45.5); c.closePath(); c.fill(); }
    const a = w / 12; NUMBERS.forEach((x, i) => { const on = P.includes(x); c.fillStyle = color(on ? 'three' : 'panel-2'); c.globalAlpha = on ? 0.9 : 1; c.fillRect(i * a + 1, 82, a - 2, 30); c.globalAlpha = 1; say(c, x, (i + 0.5) * a, 97.5, { align: 'center', size: 14, weight: on ? 600 : 400, ink: on ? 'panel' : 'ink-3' }); });
    out.innerHTML = how === 'copy' ? `The lambda took a copy when it was made, and at that time limit was ${FIRST}. What happens to limit later doesn’t matter. <b>${P.length}</b> numbers are larger than ${FIRST}.` : `The lambda looks at limit itself, each time it’s called. Now it’s ${later}, so <b>${P.length}</b> number${P.length === 1 ? ' is' : 's are'} larger. If limit is gone by then, it looks at nothing.`;
  }, () => 118);
  const write = () => list.replaceChildren(...[`int limit = ${FIRST};`, `auto large = [${how === 'copy' ? '' : '&'}limit](int x) {`, '    return x > limit;', '};', `limit = ${later};`, 'std::ranges::count_if(v, large);'].map((t) => { const e = document.createElement('li'); e.textContent = t; return e; }));
  choices($('.seg', fig), how, (v) => { how = v; write(); redraw(); }); slider($('.slider', fig), (v) => { later = v; if (ready) { write(); redraw(); } }); ready = true; write(); redraw();
}
