// Two clouds of days, then and now. Which part of the distribution has changed?

import { $, color, onCanvas, say } from '../kit.js';
import { inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { sigmoid } from '../judge.js';

export const KINDS = ['skies', 'storms', 'meaning'], SHARE = 0.4, STORM = [0.95, 0.65], QUIET = [-0.95, -0.65], SPREAD = [0.85, 0.85];
/** Log odds of a storm at x in the old world: two round clouds with the same spread give a straight border. */
export const odds = (x) => Math.log(SHARE / (1 - SHARE)) + [0, 1].reduce((s, j) => s + ((STORM[j] - QUIET[j]) * (x[j] - (STORM[j] + QUIET[j]) / 2)) / SPREAD[j] ** 2, 0);
/** Another meaning: the border has been turned by a right angle round the middle of the days. */
export const turned = (x) => odds([-x[1] * 1.15, x[0] * 1.15]);
/** n days of the old world, or of a new one in which one of the three things has changed. */
export function days(kind, n, random) {
  const g = normal(random), cloud = (m) => m.map((v, j) => v + SPREAD[j] * g()), old = (share) => { const y = +(random() < share); return { x: cloud(y ? STORM : QUIET), y }; }, list = [], side = random() < 0.5 ? -1 : 1, more = random() < 0.5 ? 0.12 : 0.82;
  for (let i = 0; i < n; i++) { if (kind === 'storms') list.push(old(more)); else if (kind === 'meaning') { const { x } = old(SHARE); list.push({ x, y: +(random() < sigmoid(turned(x))) }); } else if (kind === 'skies') { const x = [side * 1.15 + 0.75 * g(), -side * 1.35 + 0.6 * g()]; list.push({ x, y: +(random() < sigmoid(odds(x))) }); } else list.push(old(SHARE)); }
  return list;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), B = [...fig.querySelectorAll('.fig-controls > .button')], next = B.pop(), NAMES = { skies: 'covariate shift', storms: 'label shift', meaning: 'concept drift' }, WHY = { skies: 'Other skies appear, and the old border still tells storms from quiet days.', storms: 'Each kind of day lies where it used to lie. Only their numbers have changed.', meaning: 'The skies are the same as before, but the old border doesn’t separate them any more.' }; let kind = 'skies', then = [], now = [], answer = null, right = 0, asked = 0; const fresh = () => { const rest = KINDS.filter((k) => k !== kind); kind = asked ? rest[Math.floor(Math.random() * 2)] : KINDS[Math.floor(Math.random() * 3)]; then = days('old', 170, Math.random); now = days(kind, 170, Math.random); answer = null; redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, bw = wide ? (w - 20) / 2 : w, bh = wide ? h - 22 : (h - 60) / 2; [[then, 'Last year', 0, 0], [now, 'This year', wide ? bw + 20 : 0, wide ? 0 : bh + 36]].forEach(([list, name, x0, y0]) => {
      const s = Math.min(bw / 7.6, bh / 6.2), P = plane([x0, y0 + 20, bw, bh], [-bw / 2 / s, bw / 2 / s, -bh / 2 / s, bh / 2 / s]); say(c, name, x0 + 2, y0 + 8, { size: 11 }); c.fillStyle = color('ink-3'); c.globalAlpha = 0.07; c.fillRect(...P.box); c.globalAlpha = 1; inside(c, P, () => { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; c.setLineDash([6, 4]); const a = (odds([1, 0]) - odds([0, 0])), b = (odds([0, 1]) - odds([0, 0])); c.beginPath(); for (const y of [-6, 6]) c.lineTo(...P.at((-odds([0, 0]) - b * y) / a, y)); c.stroke(); c.setLineDash([]); for (const d of list) { c.fillStyle = color(d.y ? 'two' : 'one'); c.globalAlpha = 0.75; c.beginPath(); c.arc(...P.at(...d.x), 3.3, 0, 7); c.fill(); } c.globalAlpha = 1; });
    });
    B.forEach((b, i) => { b.disabled = answer !== null; b.setAttribute('aria-pressed', answer === KINDS[i]); }); const score = asked ? ` You have ${right} of ${asked} right.` : ''; out.innerHTML = answer === null ? `What is different this year? Choose one of the three.${score}` : answer === kind ? `<b>Right, a ${NAMES[kind]}.</b> ${WHY[kind]}${score}` : `<b>No, it’s a ${NAMES[kind]}.</b> ${WHY[kind]}${score}`;
  }, (w) => (w >= 560 ? 300 : 480));
  B.forEach((b, i) => b.addEventListener('click', () => { if (answer !== null) return; answer = KINDS[i]; asked++; if (answer === kind) right++; redraw(); })); next.addEventListener('click', fresh); fresh();
}
