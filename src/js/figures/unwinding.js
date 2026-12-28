// Three things are taken one after the other: a file, some memory, a lock. How does the function end, and who gives them back?

import { $, $$, choices, color, line, onCanvas, say } from '../kit.js';

export const THINGS = ['file', 'memory', 'lock'], END = 9;
/** For each thing the time when it's taken and given back (null: never). The function may end normally, return early after two things, or be thrown out in the middle of the work. */
export function run(style, exit) {
  const take = [1, 2, 3], last = exit === 'early' ? 2 : 3, stop = exit === 'early' ? 3 : exit === 'thrown' ? 5 : 6;
  return THINGS.map((name, i) => { if (i >= last) return { name, from: null, to: null }; const to = stop + (last - i); return { name, from: take[i], to: style === 'raii' ? to : exit === 'normal' ? to : exit === 'early' && i === 0 ? to - 1 : null }; });
}
export const CODE = {
  raii: ['void work() {', '    std::ifstream file("data");', '    std::vector<float> memory(1000);', '    if (!file) return;', '    std::lock_guard lock(mutex);', '    calculate(memory);', '}'],
  hand: ['void work() {', '    FILE* file = fopen("data", "r");', '    float* memory = new float[1000];', '    if (!file) return; // and memory?', '    mutex.lock();', '    calculate(memory); // may throw', '    mutex.unlock();', '    delete[] memory;', '    fclose(file);', '}'],
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), list = $('.lines', fig), [how, end] = $$('.seg', fig); let style = 'hand', exit = 'thrown';
  const redraw = onCanvas(canvas, (c, w) => {
    const T = run(style, exit), x0 = 70, u = (w - x0 - 8) / END, stop = exit === 'early' ? 3 : exit === 'thrown' ? 5 : 6, X = (t) => x0 + t * u; c.fillStyle = color('panel-2'); c.fillRect(X(0), 24, (stop + (exit === 'early' ? 2 : 3) + 0.6) * u, 3 * 36 + 4); say(c, 'the function is running', X(0) + 4, 12, { size: 11.5 });
    T.forEach((t, i) => { const y = 32 + i * 36; say(c, t.name, 0, y + 12, { size: 13.5, weight: 600, ink: t.from === null ? 'ink-3' : 'ink-strong' }); if (t.from === null) { say(c, 'not taken', X(3.2), y + 12, { size: 12 }); return; } const b = t.to ?? END; c.fillStyle = color(t.to === null ? 'four' : 'three'); c.globalAlpha = 0.85; c.fillRect(X(t.from), y, (b - t.from) * u, 24); c.globalAlpha = 1; if (t.to === null) { c.beginPath(); c.moveTo(X(END) + 7, y + 12); c.lineTo(X(END), y); c.lineTo(X(END), y + 24); c.closePath(); c.fill(); say(c, 'never given back', X(t.from) + 8, y + 12.5, { size: 12.5, weight: 600, ink: 'panel' }); } }); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.setLineDash([5, 4]); line(c, [X(stop), 20], [X(stop), 32 + 3 * 36]); c.setLineDash([]); say(c, exit === 'early' ? 'return' : exit === 'thrown' ? 'an exception' : 'the last line', X(stop) + 5, 32 + 3 * 36 + 3, { size: 12, weight: 600, ink: 'ink-strong' });
    const lost = T.filter((t) => t.from !== null && t.to === null).map((t) => t.name); out.innerHTML = lost.length ? `The clean-up stands in the last lines, and nobody gets there. <b>Lost: ${lost.join(' and ')}</b>${lost.includes('lock') ? '. Everybody who waits for the lock will wait for ever' : ''}.` : style === 'raii' ? 'Each thing belongs to an object on the stack. However the function ends, the objects are destroyed in the opposite order, and they <b>give everything back</b>.' : 'All is given back, because the function got to its last lines.';
  }, () => 32 + 3 * 36 + 14);
  const write = () => list.replaceChildren(...CODE[style].map((t) => { const e = document.createElement('li'); e.textContent = t; return e; })); write(); choices(how, style, (v) => { style = v; write(); redraw(); }); choices(end, exit, (v) => { exit = v; redraw(); });
}
