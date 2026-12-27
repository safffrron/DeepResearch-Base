// All worlds in which some husbands cheat. A line joins two worlds that look the same to one of the wives. What the mayor says and every quiet night take some worlds away.

import { $, $$, color, line, onCanvas, picks, say, slider } from '../kit.js';

export const size = (w) => { let k = 0; for (let v = w; v; v >>= 1) k += v & 1; return k; };
/** The wives who are sure in the world w that their husband cheats, if only the worlds in `alive` are possible. A world is a number with one bit for each husband. */
export const sure = (n, alive, w) => Array.from({ length: n }, (_, i) => i).filter((i) => (w >> i) & 1 && !alive.has(w ^ (1 << i)));
/** The possible worlds before anything is said, after the mayor has spoken, and after 1, 2, ... quiet nights. */
export function stages(n) { const S = [new Set(Array.from({ length: 1 << n }, (_, w) => w))]; S.push(new Set([...S[0]].filter((w) => w))); while (S[S.length - 1].size) { const A = S[S.length - 1]; S.push(new Set([...A].filter((w) => !sure(n, A, w).length))); } return S; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [go, again] = $$('.fig-controls > .button', fig); let n = 3, truth = 5, step = 0, S = stages(3), spots = [], ready = false, redraw = () => {};
  const chosen = picks(canvas, 'A world, to make it the true one', () => spots, (w) => { truth = w; step = 0; redraw(); }, () => redraw()), names = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : String(l[0]));
  redraw = onCanvas(canvas, (c, w, h) => {
    const all = Array.from({ length: 1 << n }, (_, v) => v), cols = Array.from({ length: n + 1 }, (_, k) => all.filter((v) => size(v) === k)), top = 34, room = h - top - 8, r = Math.min(20, w / (n + 1) / 2.9), at = (v) => { const k = size(v), L = cols[k], i = L.indexOf(v); return [((k + 0.5) * w) / (n + 1), top + ((i + 0.5) * room) / L.length]; }, k = size(truth), A = S[step], inks = ['one', 'two', 'three', 'four'];
    cols.forEach((_, i) => say(c, w >= 560 ? (i === 0 ? 'nobody cheats' : i === 1 ? '1 cheats' : `${i} cheat`) : String(i), ((i + 0.5) * w) / (n + 1), 12, { align: 'center', size: 12, ink: 'ink-2' }));
    for (const v of all) for (let i = 0; i < n; i++) if (!((v >> i) & 1)) { const u = v | (1 << i), on = A.has(v) && A.has(u), near = v === truth || u === truth; c.strokeStyle = color(on ? inks[i] : 'ink-3'); c.globalAlpha = on ? (near ? 1 : 0.5) : 0.13; c.lineWidth = on && near ? 3.5 : 1.5; line(c, at(v), at(u)); c.globalAlpha = 1; }
    spots = []; for (const v of all) { const [x, y] = at(v), on = A.has(v), list = Array.from({ length: n }, (_, i) => i + 1).filter((i) => (v >> (i - 1)) & 1); c.fillStyle = color('panel'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = on ? 1 : 0.22; c.fillStyle = color('panel-2'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = color(v === truth ? 'ink-strong' : 'ink-3'); c.lineWidth = v === truth ? 3.5 : 1; c.stroke(); say(c, list.length ? list.join(' ') : '0', x, y + 0.5, { align: 'center', size: Math.min(13, (2.3 * r) / Math.max(2, list.length * 1.35)), weight: 600, ink: list.length ? 'ink-strong' : 'ink-3' }); c.globalAlpha = 1; spots.push([x - r, y - r, 2 * r, 2 * r, v]); }
    const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.strokeRect(key[0] - 4, key[1] - 4, key[2] + 8, key[3] + 8); }
    const bad = Array.from({ length: n }, (_, i) => i + 1).filter((i) => (truth >> (i - 1)) & 1), knows = step ? sure(n, A, truth) : [], acts = k > 0 && knows.length > 0; let t = '';
    if (k === 0) t = 'In the ringed world nobody cheats. There the mayor couldn’t say that somebody does. Click another world.';
    else if (!step) t = `In the ringed world husband${bad.length > 1 ? 's' : ''} ${names(bad)} cheat${bad.length > 1 ? '' : 's'}. The thick lines lead to the worlds that somebody can’t tell from it. Every wife has one, so none of them knows about her own husband.`;
    else t = `${step === 1 ? 'The mayor has spoken, and the world without cheaters is gone for everybody.' : `Night ${step - 1} was quiet. So the worlds with ${step - 1} cheater${step > 2 ? 's' : ''} are gone, too.`} ${acts ? `Now wi${knows.length > 1 ? 'ves' : 'fe'} ${names(knows.map((i) => i + 1))} know${knows.length > 1 ? '' : 's'} it. <b>In night ${step}, ${knows.length > 1 ? `${['two', 'three', 'four'][knows.length - 2]} husbands are` : 'one husband is'} put out.</b>` : 'No wife knows about her own husband yet.'}`;
    out.innerHTML = t; go.textContent = step === 0 ? 'The mayor speaks' : 'Another quiet night'; go.disabled = k === 0 || acts; again.disabled = !step;
  }, (w) => (w >= 560 ? 300 : 312));
  slider($('.slider', fig), (v) => { n = v; S = stages(v); truth = v === 2 ? 3 : v === 3 ? 5 : 11; step = 0; if (ready) redraw(); }, (v) => String(v)); go.addEventListener('click', () => { step = Math.min(S.length - 2, step + 1); redraw(); }); again.addEventListener('click', () => { step = 0; redraw(); }); ready = true; redraw();
}
