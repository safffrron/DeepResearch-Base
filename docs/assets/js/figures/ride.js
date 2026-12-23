// A roller coaster. The car has a velocity along the track, and its acceleration is split into the part that changes
// the speed and the part that turns the direction. Gravity sets the speed, so it is slow at the top and fast below.

import { $, arrow, clamp, color, grip, handles, math, num, onCanvas, turns, withMath } from '../kit.js';

const TAU = 2 * Math.PI, N = 720, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], plus = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], long = (a) => Math.sqrt(dot(a, a)), times = (a, k) => a.map((x) => x * k);
const track = (s) => [1.75 * Math.sin(s), Math.sin(2 * s), 0.72 + 0.42 * Math.cos(s) + 0.2 * Math.cos(2 * s + 0.6)];
const first = (s) => [1.75 * Math.cos(s), 2 * Math.cos(2 * s), -0.42 * Math.sin(s) - 0.4 * Math.sin(2 * s + 0.6)];
const second = (s) => [-1.75 * Math.sin(s), -4 * Math.sin(2 * s), -0.42 * Math.cos(s) - 0.8 * Math.cos(2 * s + 0.6)];
const ALL = Array.from({ length: N + 1 }, (_, i) => track((i / N) * TAU)), TOP = Math.max(...ALL.map((p) => p[2])) + 0.12;

/** Everything about the car at place s: where it is, its speed, the two parts of its acceleration, and the bend. */
function ride(s) {
  const r = track(s), a = first(s), b = second(s), l = long(a), T = times(a, 1 / l), v = Math.sqrt(2 * (TOP - r[2])), side = plus(b, T, -dot(b, T)), k = long(side);
  return { r, T, v, along: -T[2], bend: k / (l * l), N: times(side, 1 / k) };
}
const CLOCK = [0]; for (let i = 1; i <= N; i++) CLOCK.push(CLOCK[i - 1] + long(plus(ALL[i], ALL[i - 1], -1)) / ride(((i - 0.5) / N) * TAU).v);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let i = 100, yaw = 2.5, o = [0, 0], u = 90, plane = [0, 0, 1, 1], graph = [0, 0, 1, 1];
  const px = ([x, y, z]) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [o[0] + u * (x * c + y * s), o[1] - u * (0.9 * z + 0.44 * (y * c - x * s))]; };
  const back = ([x, y]) => y * Math.cos(yaw) - x * Math.sin(yaw), at = (k) => [graph[0] + (CLOCK[k] / CLOCK[N]) * graph[2], graph[1] + graph[3] * (1 - ride((k / N) * TAU).v / 1.75)];
  const points = [
    { name: 'The car on its track', at: () => px(ALL[i]), move(x, y) { let best = Infinity; const from = i; for (let k = 0; k < N; k++) { const [a, b] = px(ALL[k]), far = Math.abs(k - from), d = Math.hypot(a - x, b - y) + 0.12 * Math.min(far, N - far); if (d < best) { best = d; i = k; } } redraw(); } },
    { silent: true, at: () => at(i), move(x) { const t = clamp((x - graph[0]) / graph[2], 0, 0.9999) * CLOCK[N]; i = CLOCK.findIndex((q) => q > t) - 1; redraw(); } },
  ];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, pw = wide ? w * 0.62 : w, ph = wide ? h : w * 0.72; plane = [0, 0, pw, ph]; u = Math.min(pw / 3.75, ph / 2.4); o = [pw / 2, ph * 0.7];
    graph = wide ? [pw + 46, 46, w - pw - 60, h - 104] : [34, ph + 38, w - 46, h - ph - 78];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), q = ride((i / N) * TAU), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    c.save(); c.beginPath(); c.rect(...plane); c.clip();
    // its shadow on the ground, the posts, and the track from back to front
    c.strokeStyle = soft; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); ALL.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...px([p[0], p[1], 0]))); c.stroke();
    c.strokeStyle = grey; c.lineWidth = 1; c.globalAlpha = 0.55; for (let k = 0; k < N; k += 15) line(px(ALL[k]), px([ALL[k][0], ALL[k][1], 0])); c.globalAlpha = 1;
    const parts = Array.from({ length: N / 5 }, (_, k) => k * 5).sort((a, b) => back(ALL[b]) - back(ALL[a]));
    for (const k of parts) for (const [width, tint] of [[8, color('panel')], [3.5, color('ink-2')]]) { c.strokeStyle = tint; c.lineWidth = width; c.lineCap = width > 5 ? 'butt' : 'round'; c.beginPath(); for (let j = 0; j <= 5; j++) c[j ? 'lineTo' : 'moveTo'](...px(ALL[(k + j) % N])); c.stroke(); }
    c.lineCap = 'butt';
    // the circle that fits best
    const mid = plus(q.r, q.N, 1 / q.bend); c.strokeStyle = amber; c.lineWidth = 1.25; c.setLineDash([4, 4]); c.beginPath(); for (let k = 0; k <= 120; k++) { const a = (k / 120) * TAU; c[k ? 'lineTo' : 'moveTo'](...px(plus(plus(mid, q.N, -Math.cos(a) / q.bend), q.T, Math.sin(a) / q.bend))); } c.stroke(); c.setLineDash([]);
    const from = px(q.r), across = q.bend * q.v * q.v, A = 0.34, tip = px(plus(plus(q.r, q.T, A * q.along), q.N, A * across)), one = px(plus(q.r, q.T, A * q.along)), two = px(plus(q.r, q.N, A * across)), go = px(plus(q.r, q.T, 0.62 * q.v));
    c.strokeStyle = amber; c.lineWidth = 1; c.setLineDash([2, 3]); line(one, tip); line(two, tip); c.setLineDash([]);
    arrow(c, from, one, amber, { width: 1.75, head: 7 }); arrow(c, from, two, amber, { width: 1.75, head: 7 }); arrow(c, from, tip, amber, { width: 3, head: 10 }); arrow(c, from, go, blue, { width: 3, head: 10 });
    c.restore();
    grip(c, from, ink, points[0].focused);
    const off = (p, far) => { const l = Math.hypot(p[0] - from[0], p[1] - from[1]) || 1; return [clamp(p[0] + ((p[0] - from[0]) / l) * far, 14, pw - 14), clamp(p[1] + ((p[1] - from[1]) / l) * far, 12, ph - 12)]; };
    math(c, 'r′', ...off(go, 14), { align: 'center', ink: blue }); math(c, 'r″', ...off(tip, 14), { align: 'center', ink: amber });
    // the speed over one round
    const [x, y, W, H] = graph; c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('Speed over one round', x - 26, y - 20);
    c.strokeStyle = soft; c.lineWidth = 1; for (const v of [0.5, 1, 1.5]) line([x, y + H * (1 - v / 1.75)], [x + W, y + H * (1 - v / 1.75)]); c.strokeStyle = grey; line([x, y + H], [x + W, y + H]);
    c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; for (const v of [0, 0.5, 1, 1.5]) c.fillText(String(v), x - 8, y + H * (1 - v / 1.75)); c.textAlign = 'right'; c.fillText('time', x + W, y + H + 16);
    c.strokeStyle = blue; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= N; k += 4) c[k ? 'lineTo' : 'moveTo'](...at(k)); c.stroke();
    const p = at(i), run = 0.62, dx = (run / CLOCK[N]) * W, dy = ((run * q.along) / 1.75) * H; c.strokeStyle = amber; c.lineWidth = 2; line([p[0] - dx, p[1] + dy], [p[0] + dx, p[1] - dy]); grip(c, p, ink);
    out.innerHTML = `The speed is <b>${num(q.v)}</b>. Along the track the acceleration is <b>${num(q.along)}</b>, so the car ${Math.abs(q.along) < 0.02 ? 'is neither speeding up nor slowing down' : q.along > 0 ? 'is getting faster' : 'is getting slower'}. Across the track it is <b>${num(across)}</b>, because the bend has a radius of ${num(1 / q.bend)}.`;
  }, (w) => (w >= 560 ? 296 : w * 0.72 + 230));

  handles(canvas, points);
  turns(canvas, 'Turn the roller coaster', (x, y) => x < plane[2] && y < plane[3], (dx) => { yaw += dx * 0.01; redraw(); });
  withMath(redraw);
}
