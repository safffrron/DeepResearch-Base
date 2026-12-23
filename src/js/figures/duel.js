// Rock, paper, scissors against multiplicative weights. Before each round the three probabilities are fixed. Afterwards
// each is multiplied by exp(ETA · what the move would have earned), and all are scaled to add up to 1.

import { $, color, num, onCanvas } from '../kit.js';

export const ETA = 0.35, NAMES = ['rock', 'paper', 'scissors'], earns = (a, b) => [0, 1, -1][(a - b + 3) % 3]; // what a earns against b
export const learn = (p, move) => { const w = p.map((v, i) => v * Math.exp(ETA * earns(i, move))), s = w[0] + w[1] + w[2]; return w.map((v) => v / s); };
/** The three moves as small drawings around (x, y). */
function sign(c, move, x, y, ink) {
  c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 1.75; c.lineJoin = c.lineCap = 'round'; c.beginPath();
  if (move === 0) { [[-8, 3], [-6, -4], [-1, -7], [5, -6], [8, 0], [7, 5], [1, 7], [-5, 7]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.closePath(); c.globalAlpha = 0.25; c.fill(); c.globalAlpha = 1; c.stroke(); }
  if (move === 1) { [[-6, -8], [3, -8], [7, -4], [7, 8], [-6, 8]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(-3, -1); c.lineTo(4, -1); c.moveTo(-3, 3); c.lineTo(4, 3); c.stroke(); }
  if (move === 2) { c.moveTo(-5, -8); c.lineTo(3, 4); c.moveTo(5, -8); c.lineTo(-3, 4); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(4.6 * s, 6, 2.6, 0, 7); c.stroke(); } }
  c.restore();
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), buttons = [...fig.querySelectorAll('.button')];
  let plan = [1 / 3, 1 / 3, 1 / 3], rounds = [];
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), n = rounds.length, last = rounds[n - 1], line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }, title = (t, x, y) => { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); };
    const x0 = wide ? 292 : 0, bw = wide ? 236 : (w - 28) / 2, bars = (t, x, y, share, tint) => { title(t, x, y); [0, 1, 2].forEach((i) => { const b = y + 28 + 29 * i; sign(c, i, x + 9, b, ink); const from = x + 28, room = bw - 28 - 42; c.fillStyle = soft; c.fillRect(from, b - 6, room, 12); if (share[i] > 0) { c.fillStyle = tint; c.fillRect(from, b - 6, Math.max(1.5, room * share[i]), 12); } c.fillStyle = ink; c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(`${Math.round(100 * share[i])}%`, x + bw, b); }); };
    const yours = [0, 1, 2].map((i) => (n ? rounds.filter((r) => r.you === i).length / n : 0)), low = wide ? 0 : 246; bars('Your moves so far', 0, low + 16, yours, blue); bars(wide ? 'Its plan before your last move' : 'Its last plan', wide ? 0 : bw + 28, wide ? 158 : low + 16, last?.plan ?? plan, amber);
    // the last rounds
    const each = 30, room = w - x0 - 74, fit = Math.max(1, Math.floor(room / each)), shown = rounds.slice(-fit); title('The last rounds', x0, 16); c.font = '13px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.fillStyle = grey; c.fillText('You', x0, 44); c.fillText('Computer', x0, 78);
    shown.forEach((r, i) => { const x = x0 + 88 + i * each, won = earns(r.you, r.it); if (won) { c.fillStyle = won > 0 ? blue : amber; c.globalAlpha = 0.2; c.beginPath(); c.roundRect(x - 13, (won > 0 ? 44 : 78) - 14, 26, 28, 6); c.fill(); c.globalAlpha = 1; } sign(c, r.you, x, 44, won < 0 ? grey : ink); sign(c, r.it, x, 78, won > 0 ? grey : ink); }); if (!n) { c.fillStyle = grey; c.textAlign = 'left'; c.fillText('nothing yet', x0 + 76, 61); }
    // the score
    const gx = x0 + 34, gy = 134, gw = w - gx - 10, gh = (wide ? h : 226) - gy - 14, score = [0]; for (const r of rounds) score.push(score[score.length - 1] + earns(r.you, r.it)); const most = Math.max(20, n), far = Math.max(4, ...score.map(Math.abs)) + 1, X = (k) => gx + (k / most) * gw, Y = (v) => gy + ((far - v) / (2 * far)) * gh; title('Your score', x0, 118);
    c.lineWidth = 1; c.font = '12px "IBM Plex Sans", sans-serif'; const step = far > 24 ? 20 : far > 11 ? 10 : far > 6 ? 5 : 2; for (let v = -Math.floor(far / step) * step; v <= far; v += step) { c.strokeStyle = v ? soft : grey; line([gx, Y(v)], [gx + gw, Y(v)]); c.fillStyle = grey; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(num(v, 0), gx - 8, Y(v)); }
    c.strokeStyle = blue; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); score.forEach((v, k) => c[k ? 'lineTo' : 'moveTo'](X(k), Y(v))); c.stroke(); c.beginPath(); c.arc(X(n), Y(score[n]), 4.5, 0, 7); c.fillStyle = blue; c.fill();
    const signed = (v) => (v > 0 ? `+${v}` : num(v, 0)), single = NAMES.map((_, i) => rounds.reduce((s, r) => s + earns(i, r.you), 0)), top = Math.max(...single);
    out.innerHTML = !n ? 'It starts with a third for each move. Choose yours.' : `${last.you === last.it ? 'Both chose' : `Your ${NAMES[last.you]} against its`} ${NAMES[last.it]}: <b>${['level', 'you win', 'you lose'][(last.you - last.it + 3) % 3]}</b>. After ${n} ${n === 1 ? 'round' : 'rounds'} the computer has ${signed(-score[n])}. The best single answer to all your moves, ${NAMES[single.indexOf(top)]} every time, would have ${signed(top)}.`;
    buttons[3].disabled = !n;
  }, (w) => (w >= 560 ? 276 : 366));

  buttons.slice(0, 3).forEach((b, you) => b.addEventListener('click', () => { let u = Math.random(), it = 0; while (it < 2 && u >= plan[it]) u -= plan[it++]; rounds.push({ you, it, plan }); plan = learn(plan, you); redraw(); }));
  buttons[3].addEventListener('click', () => { plan = [1 / 3, 1 / 3, 1 / 3]; rounds = []; redraw(); });
}
