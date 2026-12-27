// Four people, a bridge for two and one torch. The two sensible plans side by side, as bars in time.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

/** The two plans for four people with the times t (sorted). Each crossing is [who, forward?]. */
export const PLANS = { escort: [[[0, 3], true], [[0], false], [[0, 2], true], [[0], false], [[0, 1], true]], pair: [[[0, 1], true], [[0], false], [[2, 3], true], [[1], false], [[0, 1], true]] };
export const length = (plan, t) => plan.reduce((s, [who]) => s + Math.max(...who.map((i) => t[i])), 0);
/** The shortest time for any number of people: again and again the two slowest are brought over in the better one of the two ways. */
export function shortest(times) { const t = [...times].sort((a, b) => a - b); let s = 0, n = t.length; while (n > 3) { s += Math.min(2 * t[0] + t[n - 2] + t[n - 1], t[0] + 2 * t[1] + t[n - 1]); n -= 2; } return s + (n === 3 ? t[0] + t[1] + t[2] : n === 2 ? t[1] : n === 1 ? t[0] : 0); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), raw = [1, 2, 5, 10]; let ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const o = [0, 1, 2, 3].sort((a, b) => raw[a] - raw[b]), t = o.map((i) => raw[i]), N = o.map((i) => 'ABCD'[i]), all = Object.values(PLANS).map((p) => length(p, t)), top = Math.max(...all), X = 40, W = w - 44, inks = ['one', 'two', 'three', 'four'];
    [['The fastest one goes with everybody', PLANS.escort], ['The two slowest go together', PLANS.pair]].forEach(([name, plan], k) => { const y = 12 + k * 118; let q = 0; say(c, name, 4, y, { size: 12.5, ink: 'ink-2', weight: 600 }); say(c, `${all[k]} minutes`, X + W, y, { align: 'right', size: 13, weight: 600, ink: all[k] === Math.min(...all) ? 'three' : 'ink-3' }); plan.forEach(([who, on]) => { const d = Math.max(...who.map((i) => t[i])), x = X + (q * W) / top, b = (d * W) / top - 2, Y = y + (on ? 16 : 52); who.forEach((i, j) => { const H = who.length > 1 ? 15 : 31; c.fillStyle = color(inks[o[i]]); c.globalAlpha = t[i] === d ? 1 : 0.55; c.fillRect(x, Y + j * 16, b, H); c.globalAlpha = 1; if (b > 11) say(c, N[i], x + b / 2, Y + j * 16 + H / 2 + 0.5, { align: 'center', size: 11.5, weight: 600, ink: 'panel' }); }); q += d; }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.moveTo(X, y + 49.5); c.lineTo(X + W, y + 49.5); c.stroke(); say(c, 'there', 4, y + 32, { size: 11 }); say(c, 'back', 4, y + 67, { size: 11 }); });
    const [e, p] = all, l = 2 * t[1], r = t[0] + t[2]; out.innerHTML = `${N[0]} is the fastest one, with ${t[0]} minute${t[0] === 1 ? '' : 's'}. ${e === p ? `Both plans take <b>${e} minutes</b>, because 2 · ${t[1]} = ${t[0]} + ${t[2]}.` : p < e ? `The slowest two should go together. This takes <b>${p}</b> and not ${e} minutes, because 2 · ${t[1]} = ${l} is less than ${t[0]} + ${t[2]} = ${r}.` : `Here it’s better if ${N[0]} goes with everybody: <b>${e}</b> and not ${p} minutes, because 2 · ${t[1]} = ${l} is more than ${t[0]} + ${t[2]} = ${r}.`}`;
  }, () => 226);
  S.forEach((s, i) => slider(s, (v) => { raw[i] = v; if (ready) redraw(); }, (v) => `${v} min`)); ready = true; redraw();
}
