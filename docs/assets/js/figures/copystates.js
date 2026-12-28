// Two cores with a cache each, and one line of the memory. Before a core writes, all other copies have to go.

import { $, $$, choices, color, onCanvas, say } from '../kit.js';

/** M: changed, and only here. E: only here, like in the memory. S: others may have it, too. I: nothing. Gives the new states, and what had to travel. */
export function step([a, b], core, op) {
  const mine = core ? b : a, theirs = core ? a : b, put = (m, t) => (core ? [t, m] : [m, t]); if (op === 'read') { if (mine !== 'I') return { states: [a, b], trips: 0, note: 'It has a copy, so nothing has to travel.' }; if (theirs === 'I') return { states: put('E', 'I'), trips: 1, note: 'The line comes from the memory. Nobody else has it.' }; return { states: put('S', 'S'), trips: 1, note: theirs === 'M' ? 'The other core has changed the line, and hands over the new version.' : 'Now both have a copy, and both may only read.' }; }
  if (mine === 'M') return { states: [a, b], trips: 0, note: 'The line is its own, so nothing has to travel.' }; if (mine === 'E') return { states: put('M', 'I'), trips: 0, note: 'Nobody else has a copy, so it may write at once.' }; if (mine === 'S') return { states: put('M', 'I'), trips: 1, note: 'The other copy has to go first. A message has to travel.' }; return { states: put('M', 'I'), trips: 1, note: theirs === 'I' ? 'The line comes from the memory, and is changed.' : 'The line has to come from the other core, which loses its copy.' };
}
export const fine = ([a, b]) => !((a === 'M' || a === 'E') && b !== 'I') && !((b === 'M' || b === 'E') && a !== 'I');
/** Both cores count by turns, each one its own number. If the numbers share a line, it travels every time. */
export function counting(n, shared) { let s = ['I', 'I'], t = ['I', 'I'], trips = 0; for (let i = 0; i < 2 * n; i++) { const core = i % 2; if (shared || !core) { const r = step(s, core, 'write'); s = r.states; trips += r.trips; } else { const r = step(t, core, 'write'); t = r.states; trips += r.trips; } } return trips; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), B = $$('.fig-controls > .button', fig); let s = ['I', 'I'], v = [0, 0], memory = 0, trips = 0, steps = 0, next = 1, note = 'Both caches are empty. Let one of the cores read or write.'; const NAMES = { M: 'changed', E: 'alone', S: 'shared', I: 'empty' }, INK = { M: 'four', E: 'three', S: 'one', I: 'panel-2' };
  const redraw = onCanvas(canvas, (c, w) => {
    const bw = Math.min(230, w * 0.44); ['core A', 'core B'].forEach((n, i) => { const x = i ? w - bw : 0; say(c, n, x + bw / 2, 11, { align: 'center', size: 13, weight: 600, ink: 'ink-strong' }); c.fillStyle = color(INK[s[i]]); c.globalAlpha = s[i] === 'I' ? 1 : 0.88; c.beginPath(); c.roundRect(x, 24, bw, 58, 8); c.fill(); c.globalAlpha = 1; say(c, s[i] === 'I' ? '–' : v[i], x + bw / 2, 44, { align: 'center', size: 19, weight: 600, ink: s[i] === 'I' ? 'ink-3' : 'panel' }); say(c, `${s[i]}: ${NAMES[s[i]]}`, x + bw / 2, 67, { align: 'center', size: 12.5, ink: s[i] === 'I' ? 'ink-3' : 'panel' }); });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.beginPath(); c.roundRect(w / 2 - bw / 2, 112, bw, 40, 8); c.stroke(); say(c, `memory: ${memory}`, w / 2, 132.5, { align: 'center', size: 14, weight: 600, ink: s.includes('M') ? 'ink-3' : 'ink-strong' }); if (s.includes('M')) say(c, 'out of date', w / 2, 163, { align: 'center', size: 11.5, ink: 'four' });
    out.innerHTML = `${note} <b>${trips} trip${trips === 1 ? '' : 's'}</b> in ${steps} step${steps === 1 ? '' : 's'}.`;
  }, () => 172);
  const act = (core, op) => { const had = s, r = step(s, core, op); if (op === 'read' && had[core] === 'I') { const o = 1 - core; if (had[o] === 'M') memory = v[o]; v[core] = memory; } if (op === 'write') { v[core] = next++; } s = r.states; if (s[1 - core] === 'I' && had[1 - core] === 'M' && op === 'write') memory = v[1 - core]; trips += r.trips; steps++; note = `Core ${'AB'[core]} ${op === 'read' ? 'reads' : 'writes'}. ${r.note}`; redraw(); };
  B[0].addEventListener('click', () => act(0, 'read')); B[1].addEventListener('click', () => act(0, 'write')); B[2].addEventListener('click', () => act(1, 'read')); B[3].addEventListener('click', () => act(1, 'write')); B[4].addEventListener('click', () => { for (let i = 0; i < 20; i++) act(i % 2, 'write'); note = 'Each core wrote ten times, by turns.'; redraw(); }); B[5].addEventListener('click', () => { s = ['I', 'I']; v = [0, 0]; memory = trips = steps = 0; next = 1; note = 'Both caches are empty. Let one of the cores read or write.'; redraw(); });
}
