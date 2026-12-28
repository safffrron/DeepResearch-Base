// Two transactions at the same time. In which order do their steps happen, and what does the database do so that the result is still right?

import { $, $$, choices, color, line, onCanvas, say, slider } from '../kit.js';

/** Each step reads rows ('r'), writes one ('w', from what was read before and what is there now), or ends ('c'). `right` says whether a result can come from one after the other. */
export const PROGRAMS = {
  cash: { start: { x: 100 }, A: [['r', 'x'], ['w', 'x', (v) => v.x - 30], ['c']], B: [['r', 'x'], ['w', 'x', (v) => v.x - 50], ['c']], right: (s) => s.x === 20, says: (s) => `${s.x} left in the account${s.x === 20 ? '' : ', although 80 of 100 were paid out'}` },
  sum: { start: { x: 100, y: 100 }, A: [['w', 'x', (v, now) => now - 50], ['w', 'y', (v, now) => now + 50], ['c']], B: [['r', 'x'], ['r', 'y'], ['c']], right: (s, seen) => seen.x + seen.y === 200, says: (s, seen) => `B sees ${seen.x} + ${seen.y} = ${seen.x + seen.y}${seen.x + seen.y === 200 ? '' : ', although there are always 200'}` },
  duty: { start: { x: 1, y: 1 }, A: [['r', 'x', 'y'], ['w', 'x', (v) => (v.x + v.y > 1 ? 0 : v.x)], ['c']], B: [['r', 'x', 'y'], ['w', 'y', (v) => (v.x + v.y > 1 ? 0 : v.y)], ['c']], right: (s) => s.x + s.y === 1, says: (s) => (s.x + s.y === 1 ? `one of the two is still on duty` : 'nobody is on duty any more') },
};
/** All orders of three steps of A and three of B, as strings such as 'AABBAB'. */
export const ORDERS = (() => { const out = []; const go = (s, a, b) => { if (a + b === 6) out.push(s); if (a < 3) go(`${s}A`, a + 1, b); if (b < 3) go(`${s}B`, a, b + 1); }; go('', 0, 0); return out; })();
/** Plays one order at a level: 'none' (everybody sees everything at once), 'committed', 'snapshot' or 'serial' (locks until the end). Gives the final rows, what each one has read, and a list of [who, what, text]. */
export function play(name, level, order) {
  const G = PROGRAMS[name], rows = { ...G.start }, log = [], T = {}, fresh = () => ({ at: 0, seen: {}, own: {}, base: null, locks: {} }); let want = [...order], clock = 0; const born = { x: 0, y: 0 }; for (const t of 'AB') T[t] = fresh();
  const other = (t) => (t === 'A' ? 'B' : 'A'), free = (t, row, kind) => { const l = T[other(t)].locks[row]; return !l || (kind === 'r' && l === 'r'); }, blocked = (t) => { const s = G[t][T[t].at]; return level === 'serial' && s[0] !== 'c' && !(s[0] === 'r' ? s.slice(1) : [s[1]]).every((row) => free(t, row, s[0])); }, again = (t) => { T[t] = fresh(); want = want.filter((q) => q !== t).concat(['A', 'A', 'A'].map(() => t)); log.push([t, 'again', 'starts again']); };
  const told = {}; while (want.length) {
    const i = want.findIndex((t) => !blocked(t)); if (i < 0) { again(want[0]); continue; } for (const t of want.slice(0, i)) if (!told[t]) { told[t] = 1; log.push([t, 'wait', 'has to wait']); }
    const t = want.splice(i, 1)[0], me = T[t], s = G[t][me.at++]; if (!me.base) me.base = { rows: { ...rows }, clock }; const look = (row) => (row in me.own ? me.own[row] : level === 'snapshot' ? me.base.rows[row] : rows[row]);
    if (s[0] === 'r') { for (const row of s.slice(1)) { me.seen[row] = look(row); me.locks[row] ||= 'r'; } log.push([t, 'r', s.length > 2 ? `reads ${s.slice(1).map((q) => `${q} = ${me.seen[q]}`).join(', ')}` : `reads ${s[1]} = ${me.seen[s[1]]}`]); }
    else if (s[0] === 'w') { const v = s[2](me.seen, look(s[1])); me.locks[s[1]] = 'w'; me.own[s[1]] = v; if (level === 'none') rows[s[1]] = v; log.push([t, 'w', `writes ${s[1]} = ${v}`]); }
    else { if (level === 'snapshot' && Object.keys(me.own).some((row) => born[row] > me.base.clock)) { again(t); continue; } clock++; for (const row in me.own) { rows[row] = me.own[row]; born[row] = clock; } me.locks = {}; told[other(t)] = 0; log.push([t, 'c', 'is done']); }
  }
  return { rows, seen: { A: T.A.seen, B: T.B.seen }, log, right: G.right(rows, T.B.seen) };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [what, how] = $$('.seg', fig); let name = 'cash', level = 'committed', k = 5, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const R = play(name, level, ORDERS[k]), W = Math.min(230, w * 0.46), xb = Math.min(w - W, w >= 560 ? 300 : w - W), r = 25, inks = { r: 'one', w: 'two', c: 'three', wait: 'ink-3', again: 'four' }; ['A', 'B'].forEach((t, i) => { say(c, t, i ? xb + W / 2 : W / 2, 9, { align: 'center', size: 14, weight: 600, ink: 'ink-strong' }); }); c.strokeStyle = color('panel-2'); c.lineWidth = 2; line(c, [(W + xb) / 2, 4], [(W + xb) / 2, 22 + 11 * r]);
    R.log.forEach(([t, kind, text], i) => { const x = t === 'A' ? 0 : xb, y = 22 + i * r, soft = kind === 'wait'; c.fillStyle = color(inks[kind]); c.globalAlpha = soft ? 0.25 : 0.9; c.beginPath(); c.roundRect(x, y, W, r - 3, 5); c.fill(); c.globalAlpha = 1; say(c, text, x + W / 2, y + 11.5, { align: 'center', size: w >= 560 ? 13 : 12, weight: 600, ink: soft ? 'ink-strong' : 'panel' }); });
    const y = 22 + 11 * r + 22, a = Math.min(22, w / 20); say(c, 'all 20 orders of the six steps', 0, y - 9, { size: 12 }); ORDERS.forEach((o, i) => { const ok = play(name, level, o).right; c.fillStyle = color(ok ? 'three' : 'four'); c.globalAlpha = 0.88; c.fillRect(i * a, y, a - 2, 20); c.globalAlpha = 1; if (i === k) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(i * a, y, a - 2, 20); } });
    const bad = ORDERS.filter((o) => !play(name, level, o).right).length; out.innerHTML = `<b>${R.right ? 'Right' : 'Wrong'}:</b> ${PROGRAMS[name].says(R.rows, R.seen.B)}. ${bad ? `At this level ${bad} of the 20 orders give a wrong result.` : 'At this level no order gives a wrong result.'}`;
  }, () => 22 + 11 * 25 + 22 + 24);
  choices(what, name, (v) => { name = v; redraw(); }); choices(how, level, (v) => { level = v; redraw(); }); slider($('.slider', fig), (v) => { k = v - 1; if (ready) redraw(); }, (v) => `${v} of 20`); ready = true; redraw();
}
