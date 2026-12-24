// A plane that knows the map and its height above the ground, but not its place. A particle filter finds it.

import { $, color, line, num, onCanvas, say, slider, still } from '../kit.js';
import { normal } from '../chance.js';

export const SPEED = 1.8, DRIFT = 0.35, SIGMA = 0.09, STEPS = 42, SWARMS = [20, 100, 500, 2000, 8000];
/** Mountains over 100 km, from 0 to 1. Three waves of similar size, so that several valleys look alike. */
export function mountains(random = Math.random) { const parts = [[3.1, 0.3], [5.3, 0.2], [9.7, 0.11], [17.3, 0.045]].map(([k, a]) => [2 * Math.PI * k, a * (0.8 + 0.4 * random()), 2 * Math.PI * random()]), all = parts.reduce((s, p) => s + p[1], 0); return (x) => 0.5 + (0.5 * parts.reduce((s, [k, a, f]) => s + a * Math.sin((k * x) / 100 + f), 0)) / all; }
/** One step for all particles: move, weigh, draw anew. Returns the new swarm and the average weight. */
export function step(swarm, land, seen, random = Math.random) {
  const moved = swarm.map((x) => x + SPEED + DRIFT * normal(random)), w = moved.map((x) => (x < 0 || x > 100 ? 0 : Math.exp(-0.5 * ((land(x) - seen) / SIGMA) ** 2))), all = w.reduce((a, b) => a + b, 0), n = swarm.length; if (!(all > 0)) return { swarm: moved.map(() => 100 * random()), fit: 0 };
  const out = []; let i = 0, sum = w[0]; for (let k = 0, u = random(); k < n; k++, u++) { while (sum < (u / n) * all && i < n - 1) sum += w[++i]; out.push(moved[i]); } return { swarm: out, fit: all / n };
}
/** How many groups there are, if a gap of more than 4 km ends one and a group needs 3% of all. */
export function groups(swarm) { const s = [...swarm].sort((a, b) => a - b); let n = 0, size = 0; s.forEach((x, i) => { size++; if (i === s.length - 1 || s[i + 1] - x > 4) { if (size >= 0.03 * s.length) n++; size = 0; } }); return n; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, fly, again] = fig.querySelectorAll('.fig-controls > .button'); let N = 500, land = () => 0.5, swarm = [], plane = 0, past = [], seen = null, timer = 0, ready = false;
  const halt = () => { clearTimeout(timer); timer = 0; }, spread = () => { swarm = Array.from({ length: N }, () => 100 * Math.random()); past = [{ plane, swarm }]; seen = null; }, fresh = () => { halt(); land = mountains(); plane = 4 + 14 * Math.random(); spread(); redraw(); }, go = () => { if (past.length > STEPS) return false; plane += SPEED + DRIFT * normal(); seen = land(plane) + SIGMA * normal(); swarm = step(swarm, land, seen).swarm; past.push({ plane, swarm }); redraw(); return past.length <= STEPS; };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!past.length) return; const ink = color('ink-strong'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three'), X = (x) => (x / 100) * w, base = 200, Y = (z) => base - 8 - 104 * z, sky = 38, many = (l) => (l.length > 500 ? l.filter((_, i) => i % Math.ceil(l.length / 500) === 0) : l);
    c.beginPath(); c.moveTo(0, base); for (let i = 0; i <= 300; i++) c.lineTo((i / 300) * w, Y(land(i / 3))); c.lineTo(w, base); c.fillStyle = green; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1; const a = Math.max(0.12, Math.min(0.7, 60 / Math.min(500, swarm.length))); for (const x of many(swarm)) { c.beginPath(); c.arc(X(x), Y(land(x)) - 5, 3, 0, 7); c.fillStyle = blue; c.globalAlpha = a; c.fill(); } c.globalAlpha = 1;
    const px = X(plane); if (seen !== null) { c.strokeStyle = amber; c.lineWidth = 2; c.setLineDash([4, 3]); line(c, [px, sky + 6], [px, Y(seen)]); c.setLineDash([]); } c.save(); c.translate(px, sky); c.fillStyle = ink; c.beginPath(); c.moveTo(15, 0); c.quadraticCurveTo(12, -4, 5, -4); c.lineTo(-10, -4); c.lineTo(-15, -11); c.lineTo(-17, -11); c.lineTo(-15, 1); c.quadraticCurveTo(-5, 5, 6, 4); c.quadraticCurveTo(13, 3, 15, 0); c.fill(); c.beginPath(); c.moveTo(3, 0); c.lineTo(-6, 9); c.lineTo(-9, 9); c.lineTo(-4, 0); c.fill(); c.restore(); say(c, 'The plane, its height above the ground, and the guesses', 0, 9, { ink: 'ink-2', size: 12 });
    const g = [0, base + 34, w, h - base - 36], row = g[3] / (STEPS + 1); say(c, 'All guesses so far, the first ones on top', 0, base + 18, { ink: 'ink-2', size: 12 }); c.fillStyle = soft; c.fillRect(...g); c.fillStyle = blue; past.forEach((p, t) => { const s = many(p.swarm); c.globalAlpha = Math.max(0.1, Math.min(0.8, 45 / s.length)); for (const x of s) c.fillRect(X(x) - 1, g[1] + t * row, 2, Math.max(1.5, row - 0.5)); }); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 1.25; c.beginPath(); past.forEach((p, t) => c[t ? 'lineTo' : 'moveTo'](X(p.plane), g[1] + (t + 0.5) * row)); c.stroke();
    const n = past.length - 1, k = groups(swarm), near = swarm.filter((x) => Math.abs(x - plane) < 3).length / swarm.length; out.innerHTML = n ? `${n} ${n === 1 ? 'measurement' : 'measurements'}. The guesses form <b>${k}</b> ${k === 1 ? 'group' : 'groups'}, and <b>${num(100 * near, 0)}%</b> of them are within 3 km of the plane.${n > 12 && near < 0.02 ? ' The swarm has lost it.' : ''}` : `${N.toLocaleString('en')} guesses, spread evenly over 100 km. Nothing has been measured yet.`;
  }, () => 410);
  const run = () => { if (go()) timer = setTimeout(run, 110); else timer = 0; }; one.addEventListener('click', () => { halt(); if (past.length > STEPS) fresh(); go(); }); fly.addEventListener('click', () => { if (timer) { halt(); return; } if (past.length > STEPS) fresh(); if (still.matches) while (go()); else run(); }); again.addEventListener('click', fresh);
  slider($('.slider', fig), (v) => { N = SWARMS[v - 1]; if (ready) { halt(); plane = past[0].plane; spread(); redraw(); } }, (v) => SWARMS[v - 1].toLocaleString('en')); ready = true; fresh();
}
