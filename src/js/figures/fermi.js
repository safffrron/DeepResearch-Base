// An estimate as a product of rough factors. On a scale of powers of ten their errors add like the sides of a right triangle.

import { $, $$, choices, clamp, color, grip, handles, line, onCanvas, say } from '../kit.js';

/** Each question with its factors (name, low end, high end; one number if it's known) and the true value. */
export const ASKED = {
  births: { what: 'number of babies that are born on Earth every day', truth: 132.4e6 / 365, why: 'It’s a bit more than one gets from the length of a life, because the number of people is still growing.', factors: [['people on Earth', 7e9, 9e9], ['years that a life lasts', 60, 90], ['days in a year', 365]], down: [1, 2] },
  words: { what: 'number of words in the English Wikipedia', truth: 5.13e9, factors: [['articles', 3e6, 1.2e7], ['sentences in an article', 15, 60], ['words in a sentence', 12, 30]], down: [] },
  hours: { what: 'GPU hours for training Llama 2 with 7 billion weights', truth: 184320, factors: [['steps for each weight and token', 6], ['weights', 7e9], ['tokens', 1e12, 4e12], ['steps that a GPU makes in a second', 6e13, 2.4e14], ['seconds in an hour', 3600]], down: [3, 4] },
};
/** The middle of all factors (on the logarithmic scale), the range if every factor is as wrong as it can be, and the range if the errors are independent. Factors in `down` divide. */
export function combine(factors, down = []) {
  let mid = 0, all = 0, square = 0; factors.forEach(([, lo, hi = lo], i) => { const m = (Math.log(lo) + Math.log(hi)) / 2, d = (Math.log(hi) - Math.log(lo)) / 2; mid += down.includes(i) ? -m : m; all += d; square += d * d; });
  const e = Math.exp; return { mid: e(mid), worst: [e(mid - all), e(mid + all)], typical: [e(mid - Math.sqrt(square)), e(mid + Math.sqrt(square))] };
}
/** A number with about two digits, as one says it. */
export function spoken(v) { const k = 10 ** (Math.floor(Math.log10(v)) - 1), r = Math.round(v / k) * k; for (const [u, name] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]) if (r >= u) return `${Number((r / u).toPrecision(2)).toLocaleString('en-US')} ${name}`; return Number(r.toPrecision(2)).toLocaleString('en-US'); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), show = $('.fig-controls > .button', fig), DEC = 1.25; let key = 'births', F = [], seen = false, X = 0, W = 1, H = 44, redraw = () => {}; const load = () => { F = ASKED[key].factors.map((f) => ({ name: f[0], lo: f[1], hi: f[2] ?? f[1], fixed: f.length < 3, mid: Math.sqrt(f[1] * (f[2] ?? f[1])) })); seen = false; }; load();
  const free = () => F.filter((f) => !f.fixed), px = (f, v) => X + W / 2 + (Math.log10(v / f.mid) / DEC) * (W / 2), row = (i) => 34 + i * H;
  const ends = [0, 1, 2].flatMap((i) => ['lo', 'hi'].map((end) => ({ get name() { return `Factor ${i + 1}, ${end === 'lo' ? 'lower' : 'upper'} end`; }, at: () => { const f = free()[i]; return f ? [px(f, f[end]), row(i)] : [-999, -999]; }, move: (x) => { const f = free()[i]; if (f) { const v = f.mid * 10 ** (clamp((x - X - W / 2) / (W / 2), -1, 1) * DEC); f[end] = end === 'lo' ? Math.min(v, f.hi) : Math.max(v, f.lo); } redraw(); } }))); handles(canvas, ends);
  redraw = onCanvas(canvas, (c, w, h) => {
    X = 16; W = w - 32; const Q = ASKED[key], G = free(), known = F.filter((f) => f.fixed), R = combine(F.map((f) => [f.name, f.lo, f.hi]), Q.down);
    const scale = (y, mid) => { c.strokeStyle = color('ink-3'); c.globalAlpha = 0.5; c.lineWidth = 1; line(c, [X, y], [X + W, y]); const m = Math.log10(mid); for (let k = Math.ceil(m - DEC); k <= m + DEC; k++) { const x = X + W / 2 + ((k - m) / DEC) * (W / 2); line(c, [x, y - 7], [x, y + 7]); } c.globalAlpha = 1; };
    G.forEach((f, i) => { const y = row(i), k = F.indexOf(f); scale(y, f.mid); c.strokeStyle = color('one'); c.lineWidth = 7; c.globalAlpha = 0.45; line(c, [px(f, f.lo), y], [px(f, f.hi), y]); c.globalAlpha = 1; say(c, `${Q.down.includes(k) ? '÷ ' : i ? '× ' : ''}${f.name}`, X, y - 18, { size: 12.5, ink: 'ink-2' }); say(c, `${spoken(f.lo)} to ${spoken(f.hi)}`, X + W, y - 18, { size: 12.5, weight: 600, ink: 'ink-strong', align: 'right' }); for (const p of ends.slice(2 * i, 2 * i + 2)) grip(c, p.at(), color('one'), p.focused); });
    let y = row(G.length) - 16; for (const f of known) { say(c, `${Q.down.includes(F.indexOf(f)) ? '÷ ' : '× '}${f.name}`, X, y, { size: 12.5, ink: 'ink-3' }); say(c, f.lo < 1e6 ? f.lo.toLocaleString('en-US') : spoken(f.lo), X + W, y, { size: 12.5, ink: 'ink-3', align: 'right' }); y += 19; }
    y += 30; const at = (v) => X + W / 2 + clamp(Math.log10(v / R.mid) / DEC, -1, 1) * (W / 2); say(c, 'the product', X, y - 20, { size: 12.5, weight: 600, ink: 'ink-strong' }); scale(y, R.mid); c.strokeStyle = color('two'); c.lineWidth = 8; c.globalAlpha = 0.3; line(c, [at(R.worst[0]), y], [at(R.worst[1]), y]); c.globalAlpha = 0.95; line(c, [at(R.typical[0]), y], [at(R.typical[1]), y]); c.globalAlpha = 1; c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(at(R.mid), y, 5, 0, 7); c.fill(); if (seen) { const x = at(Q.truth); c.strokeStyle = color('three'); c.lineWidth = 3; line(c, [x, y - 13], [x, y + 13]); say(c, 'the truth', clamp(x, X + 28, X + W - 28), y + 23, { align: 'center', size: 12, weight: 600, ink: 'three' }); }
    const off = Math.max(R.mid / Q.truth, Q.truth / R.mid); out.innerHTML = `Your estimate of the ${Q.what} is <b>${spoken(R.mid)}</b>. If the errors go in different directions, it’s between ${spoken(R.typical[0])} and ${spoken(R.typical[1])}. At worst it’s between ${spoken(R.worst[0])} and ${spoken(R.worst[1])}.${seen ? ` The truth is about <b>${spoken(Q.truth)}</b>, so you’re off by a factor of ${off < 1.095 ? 'less than 1.1' : off.toFixed(1)}. ${Q.why ?? ''}` : ''}`; show.disabled = seen;
  }, () => { const k = free().length; return 34 + k * H - 16 + (F.length - k) * 19 + 30 + 36; });
  choices($('.seg', fig), key, (v) => { key = v; load(); redraw(); }); show.addEventListener('click', () => { seen = true; redraw(); });
}
