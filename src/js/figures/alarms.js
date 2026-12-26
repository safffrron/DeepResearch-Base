// A village of 1,000 people who are all tested for a rare disease: who has it, who gets an alarm, and who has both.

import { $, color, onCanvas, say, slider } from '../kit.js';

export const PEOPLE = 1000, rareOf = (v) => Math.round(2 * 500 ** (v / 100)), ALARMS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.03, 0.05, 0.08, 0.12, 0.2, 0.3], alarmOf = (v) => ALARMS[Math.min(ALARMS.length - 1, Math.round((v / 100) * (ALARMS.length - 1)))];
/** How likely somebody with an alarm is ill. */
export const ill = (prior, found, alarm) => (prior * found) / (prior * found + (1 - prior) * alarm);
/** The numbers of people that one expects, rounded: ill, ill and found, healthy with an alarm. */
export function counts(rare, found, alarm) { const sick = Math.round(PEOPLE / rare), right = Math.round(sick * found), wrong = Math.round((PEOPLE - sick) * alarm); return { sick, right, wrong }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'); let rare = 1000, found = 0.99, alarm = 0.05, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, cols = wide ? 50 : 25, rows = PEOPLE / cols, s = (w - 8) / cols, { sick, right, wrong } = counts(rare, found, alarm), r = s * 0.27;
    // people stand in a fixed order: first the ones that are ill, scattered by a step that has no common factor with 1,000
    for (let i = 0; i < PEOPLE; i++) { const place = (i * 389 + 137) % PEOPLE, x = 4 + ((place % cols) + 0.5) * s, y = 6 + (Math.floor(place / cols) + 0.5) * s, bad = i < sick, ring = bad ? i < right : i - sick < wrong; c.fillStyle = color(bad ? 'two' : 'ink-3'); c.globalAlpha = bad ? 1 : 0.42; c.beginPath(); c.arc(x, y, bad ? r * 1.35 : r, 0, 7); c.fill(); c.globalAlpha = 1; if (ring) { c.strokeStyle = color(bad ? 'two' : 'one'); c.lineWidth = Math.max(1.5, s * 0.13); c.beginPath(); c.arc(x, y, s * 0.46, 0, 7); c.stroke(); } }
    const y0 = 6 + rows * s + 26, all = right + wrong, p = ill(1 / rare, found, alarm), X = 4, W = w - 8; say(c, 'All positive tests', X, y0 - 10, { size: 11 }); c.fillStyle = color('one'); c.fillRect(X, y0, W, 18); c.fillStyle = color('two'); c.fillRect(X, y0, W * p, 18); say(c, `${(100 * p).toFixed(p < 0.1 ? 1 : 0)}% are really ill`, p > 0.45 ? X + W * p - 8 : X + W * p + 8, y0 + 9, { align: p > 0.45 ? 'right' : 'left', size: 12, weight: 500, ink: 'panel' });
    const lift = found / alarm; out.innerHTML = `${sick} ${sick === 1 ? 'person is' : 'people are'} ill, and the test finds ${right === sick ? (sick === 1 ? 'this one' : 'all of them') : `${right} of them`}. ${wrong ? `${wrong} healthy ${wrong === 1 ? 'person gets' : 'people get'} a false alarm.` : 'No healthy person gets a false alarm.'} With an alarm you’re ill with <b>${(100 * p).toFixed(1)}%</b>. The alarm multiplies the odds by ${lift >= 100 ? Math.round(lift).toLocaleString('en-US') : lift.toFixed(1)}.`;
  }, (w) => { const cols = w >= 560 ? 50 : 25; return 6 + (PEOPLE / cols) * ((w - 8) / cols) + 52; });
  slider(S[0], (v) => { rare = rareOf(v); if (ready) redraw(); }, (v) => rareOf(v).toLocaleString('en-US')); slider(S[1], (v) => { found = v / 100; if (ready) redraw(); }, (v) => `${v}%`); slider(S[2], (v) => { alarm = alarmOf(v); if (ready) redraw(); }, (v) => `${(100 * alarmOf(v)).toFixed(alarmOf(v) < 0.01 ? 1 : 0)}%`); ready = true; redraw();
}
