// Where does a pattern occur in a text? Three ways, and what each of them has to look at.

import { $, $$, choices, color, onCanvas, say, slider } from '../kit.js';

export const TEXT = 'abacabacabadabacabaabacabaeb', PATTERN = 'abacabae', BASE = 27, PRIME = 113;
/** For each beginning of the pattern, the length of its longest proper part that is both a beginning and an end. */
export function borders(p) { const B = [0]; let k = 0; for (let i = 1; i < p.length; i++) { while (k && p[i] !== p[k]) k = B[k - 1]; if (p[i] === p[k]) k++; B.push(k); } return B; }
/** Tries every place. Each step is { at, i, ok }: the pattern stands at `at`, and its letter i is compared. */
export function every(t, p) { const out = []; for (let at = 0; at + p.length <= t.length; at++) for (let i = 0; i < p.length; i++) { const ok = t[at + i] === p[i]; out.push({ at, i, ok, hit: ok && i === p.length - 1 }); if (!ok) break; } return out; }
/** Knuth, Morris and Pratt: never looks back in the text. `known` letters needn't be compared again. */
export function kmp(t, p) { const B = borders(p), out = []; let k = 0, known = 0; for (let j = 0; j < t.length;) { const ok = t[j] === p[k]; out.push({ at: j - k, i: k, ok, known, hit: ok && k === p.length - 1 }); if (ok) { j++; k++; if (k === p.length) k = known = B[k - 1]; } else if (k) k = known = B[k - 1]; else { j++; known = 0; } if (j - k + p.length > t.length) break; } return out; }
const code = (c) => c.charCodeAt(0) - 96;
export const hash = (s) => [...s].reduce((h, c) => (h * BASE + code(c)) % PRIME, 0);
/** Compares hash values, and letters only if these agree. */
export function rolling(t, p) { const m = p.length, want = hash(p), out = []; let top = 1; for (let i = 1; i < m; i++) top = (top * BASE) % PRIME; let h = hash(t.slice(0, m)); for (let at = 0; at + m <= t.length; at++) { out.push({ at, h, want, ok: h === want, hit: h === want && t.slice(at, at + m) === p }); if (at + m < t.length) h = ((((h - code(t[at]) * top) % PRIME) + PRIME) * BASE + code(t[at + m])) % PRIME; } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), step = $('.fig-controls > .button', fig), place = $('.slider', fig), WAYS = { every, kmp, rolling }, n = TEXT.length, m = PATTERN.length; let how = 'every', share = 30, k = 0, ready = false;
  const steps = () => WAYS[how](TEXT, PATTERN), redraw = onCanvas(canvas, (c, w) => {
    const S = steps(), s = S[k], a = w / n, tall = 28, y1 = 6, y2 = y1 + tall + 8, font = a > 16 ? 15 : 12.5, cell = (x, y, ch, ink, alpha, on) => { c.fillStyle = color(ink); c.globalAlpha = alpha; c.fillRect(x * a + 0.5, y, a - 1.5, tall); c.globalAlpha = 1; say(c, ch, (x + 0.5) * a - 0.3, y + tall / 2, { align: 'center', size: font, weight: on ? 600 : 400, ink: on ? 'panel' : 'ink-strong' }); };
    [...TEXT].forEach((ch, i) => cell(i, y1, ch, how === 'rolling' && i >= s.at && i < s.at + m ? 'one' : 'panel-2', how === 'rolling' && i >= s.at && i < s.at + m ? 0.35 : 1));
    [...PATTERN].forEach((ch, i) => { const x = s.at + i; if (how === 'rolling') cell(x, y2, ch, s.hit ? 'three' : s.ok ? 'two' : 'panel-2', s.ok ? 0.9 : 1, s.ok); else cell(x, y2, ch, i === s.i ? (s.ok ? 'three' : 'four') : i < s.i ? (i < (s.known ?? 0) ? 'two' : 'three') : 'panel-2', i === s.i ? 0.95 : i < s.i ? 0.45 : 1, i === s.i); });
    const y3 = y2 + tall + 26; if (how === 'kmp') { say(c, 'borders', 0, y3, { size: 12 }); borders(PATTERN).forEach((b, i) => { say(c, PATTERN[i], 66 + i * 22, y3 - 1, { align: 'center', size: 13.5, weight: 600, ink: 'ink-strong' }); say(c, b, 66 + i * 22, y3 + 18, { align: 'center', size: 13 }); }); } if (how === 'rolling') { say(c, `hash of the window: ${s.h}`, 0, y3, { size: 13, weight: 600, ink: 'ink-strong' }); say(c, `hash of the pattern: ${s.want}`, 0, y3 + 19, { size: 13 }); }
    const all = `“Every place” takes ${every(TEXT, PATTERN).length} comparisons in all, and the borders ${kmp(TEXT, PATTERN).length}.`; out.innerHTML = how === 'rolling' ? `The window begins at place ${s.at}. ${s.hit ? '<b>Found.</b> The hash values agree, and the letters do as well.' : s.ok ? 'The hash values agree by chance, so the letters have to be compared. They differ.' : 'The hash values differ, so it can’t be here.'} The next hash value takes one step, however long the pattern is.` : `Comparison ${k + 1}: ${s.ok ? (s.hit ? '<b>found</b>' : 'the letters agree') : `“${TEXT[s.at + s.i]}” isn’t “${PATTERN[s.i]}”`}.${how === 'kmp' && s.known ? ` The first ${s.known} letter${s.known > 1 ? 's are' : ' is'} known already (amber).` : ''} ${all}`;
  }, () => 6 + 28 + 8 + 28 + 26 + 32);
  const input = slider(place, (v) => { share = v; k = Math.round((v / 100) * (steps().length - 1)); if (ready) redraw(); }, (v) => `${v}%`); step.addEventListener('click', () => { const S = steps(); k = (k + 1) % S.length; share = Math.round((100 * k) / (S.length - 1)); input.value = share; $('output', place).textContent = `${share}%`; redraw(); }); choices($('.seg', fig), how, (v) => { how = v; k = Math.round((share / 100) * (steps().length - 1)); redraw(); }); ready = true; k = Math.round((share / 100) * (steps().length - 1)); redraw();
}
