// A hotel with infinitely many rooms, and all are taken. Who moves where if one guest comes, or a bus, or infinitely many buses.

import { $, choices, color, line, onCanvas, say } from '../kit.js';

/** Where the guest of room n goes, and which room the new guest number j gets (both from 1). */
export const MOVES = { one: { old: (n) => n + 1, fresh: (j) => (j === 1 ? 1 : null) }, bus: { old: (n) => 2 * n, fresh: (j) => 2 * j - 1 } };
/** The room of passenger j in bus i, going along the diagonals. The hotel itself is bus 0, and j counts from 1. */
export const diagonal = (i, j) => ((i + j - 1) * (i + j)) / 2 + i + 1;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let mode = 'one', redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560;
    if (mode !== 'all') {
      const n = wide ? 14 : 8, X = 6, u = (w - X - 18) / n, s = Math.min(34, u - 4), rows = [46, 190], M = MOVES[mode], at = (k) => X + (k - 0.5) * u, live = new Map(); say(c, 'Before', X, 14, { size: 11 }); say(c, 'Afterwards', X, rows[1] + s / 2 + 26, { size: 11 });
      for (let k = 1; k <= n; k++) { const to = M.old(k); if (to <= n) { live.set(to, ['one', String(k)]); c.strokeStyle = color('one'); c.globalAlpha = 0.6; c.lineWidth = 2; line(c, [at(k), rows[0] + s / 2 + 1], [at(to), rows[1] - s / 2 - 1]); c.globalAlpha = 1; } else { c.strokeStyle = color('one'); c.globalAlpha = 0.25; c.lineWidth = 2; const f = (n + 0.7 - k) / (to - k); line(c, [at(k), rows[0] + s / 2 + 1], [at(k) + f * (at(to) - at(k)), rows[0] + s / 2 + 1 + f * (rows[1] - rows[0] - s - 2)]); c.globalAlpha = 1; } const j = Array.from({ length: n }, (_, q) => q + 1).find((q) => M.fresh(q) === k); if (j) live.set(k, ['two', String(j)]); }
      const room = (x, y, ink, t, no) => { c.fillStyle = color(ink); c.globalAlpha = 0.85; c.beginPath(); c.roundRect(x - s / 2, y - s / 2, s, s, 5); c.fill(); c.globalAlpha = 1; say(c, t, x, y + 0.5, { align: 'center', size: Math.min(15, s * 0.5), weight: 600, ink: 'panel' }); if (no) say(c, no, x, y - s / 2 - 8, { align: 'center', size: 10 }); };
      for (let k = 1; k <= n; k++) { room(at(k), rows[0], 'one', String(k)); const l = live.get(k); if (l) room(at(k), rows[1], l[0], l[1]); } for (const y of rows) say(c, '…', w - 12, y, { size: 16, ink: 'ink-2' });
      out.innerHTML = mode === 'one' ? 'Everybody moves on by one room. <b>Room 1 is free</b> for the new guest (amber), and nobody has lost their room, because there is no last one.' : 'The guest of room 1 moves to room 2, the guest of room 2 to room 4, and so on. <b>All odd rooms are free</b> for the passengers (amber).';
      return;
    }
    const cols = wide ? 11 : 6, R = 6, X = wide ? 66 : 52, u = (w - X - 12) / cols, H = 34, Y = 34, at = (i, j) => [X + (j - 0.5) * u, Y + (i + 0.5) * H]; say(c, 'Seat', 2, 14, { size: 11 }); for (let j = 1; j <= cols; j++) say(c, String(j), X + (j - 0.5) * u, 14, { align: 'center', size: 11 }); for (let i = 0; i < R; i++) say(c, i ? `Bus ${i}` : 'Hotel', 2, Y + (i + 0.5) * H, { size: 12, ink: 'ink-2' });
    c.save(); c.beginPath(); c.rect(X, Y, w - X, R * H); c.clip(); c.strokeStyle = color('three'); c.globalAlpha = 0.55; c.lineWidth = 2; for (let d = 1; d <= R + cols; d++) line(c, at(0, d), at(d - 1, 1)); c.globalAlpha = 1; c.restore();
    for (let i = 0; i < R; i++) for (let j = 1; j <= cols; j++) { const [x, y] = at(i, j), t = String(diagonal(i, j)); c.fillStyle = color('panel'); c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.fillStyle = color(i ? 'two' : 'one'); c.globalAlpha = 0.85; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.globalAlpha = 1; say(c, t, x, y + 0.5, { align: 'center', size: t.length > 2 ? 10 : 12, weight: 600, ink: 'panel' }); }
    out.innerHTML = `Everybody gets the room that’s written on their seat. The numbers go down along one diagonal after the other: 1, then 2 and 3, then 4, 5 and 6. So <b>everybody gets a room of their own, and none stays empty</b>.`;
  }, () => 250);
  choices($('.seg', fig), mode, (v) => { mode = v; redraw(); });
}
