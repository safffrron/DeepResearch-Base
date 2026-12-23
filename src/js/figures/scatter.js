// Points spread evenly over a square, and where a map to the disc sends them. A small cell keeps its points, but its
// area changes, and so does the density.

import { $, choices, clamp, color, grip, handles, num, onCanvas } from '../kit.js';
import { randomFrom } from '../maze.js';

const MAPS = {
  plain: { r: (u) => u, slope: () => 1, reach: 1 },
  root: { r: (u) => Math.sqrt(u), slope: (u) => 0.5 / Math.sqrt(u), reach: 1 },
  normal: { r: (u) => Math.sqrt(-2 * Math.log(Math.max(u, 1e-12))), slope: (u) => 1 / (u * Math.sqrt(-2 * Math.log(Math.max(u, 1e-12)))), reach: 3.35 },
};
const TAU = 2 * Math.PI, CELL = 0.12, random = randomFrom('points in a disc'), POINTS = Array.from({ length: 2600 }, () => [random(), random()]);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let name = 'plain', cell = [0.16, 0.1], side = 300, o = [0, 0], R = 100;
  const left = (u, v) => [u * side, 25 + (1 - v) * side], right = (u, v) => { const r = (MAPS[name].r(u) / MAPS[name].reach) * R, a = TAU * v; return [o[0] + r * Math.cos(a), o[1] - r * Math.sin(a)]; };
  const put = (u, v) => { cell = [clamp(u - CELL / 2, 0, 1 - CELL), clamp(v - CELL / 2, 0, 1 - CELL)]; redraw(); };
  const points = [
    { name: 'The marked cell', at: () => left(cell[0] + CELL / 2, cell[1] + CELL / 2), move: (x, y) => put(x / side, 1 - (y - 25) / side) },
    { silent: true, at: () => right(cell[0] + CELL / 2, cell[1] + CELL / 2), move(x, y) { const r = (Math.hypot(x - o[0], o[1] - y) / R) * MAPS[name].reach, a = Math.atan2(o[1] - y, x - o[0]); put(name === 'plain' ? r : name === 'root' ? r * r : Math.exp((-r * r) / 2), (((a / TAU) % 1) + 1) % 1); } },
  ];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, gap = 34; side = wide ? (w - gap) / 2 : w; R = side / 2 - 1; o = wide ? [w - side / 2, 25 + side / 2] : [w / 2, 25 + side + 42 + side / 2];
    const ink = color('ink-strong'), blue = color('one'), amber = color('two'), soft = color('panel-2'), map = MAPS[name], [u0, v0] = cell;
    const title = (text, x, y) => { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, x, y); };
    title('Evenly spread', 0, 9); title({ plain: 'Crowded in the middle', root: 'Evenly spread again', normal: 'A bell curve in every direction' }[name], o[0] - side / 2, o[1] - side / 2 - 16);
    c.strokeStyle = soft; c.lineWidth = 1.5; c.strokeRect(0.75, 25.75, side - 1.5, side - 1.5); if (name !== 'normal') { c.beginPath(); c.arc(...o, R, 0, 7); c.stroke(); }
    // the cell on both sides
    c.fillStyle = amber; c.globalAlpha = 0.24; const a = left(u0, v0 + CELL); c.fillRect(a[0], a[1], CELL * side, CELL * side);
    const outline = () => { c.beginPath(); for (let k = 0; k <= 24; k++) c[k ? 'lineTo' : 'moveTo'](...right(u0 + CELL, v0 + (CELL * k) / 24)); for (let k = 24; k >= 0; k--) c.lineTo(...right(Math.max(u0, 1e-4), v0 + (CELL * k) / 24)); c.closePath(); };
    outline(); c.fill(); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 1.75; c.strokeRect(a[0], a[1], CELL * side, CELL * side); outline(); c.stroke();
    let held = 0; const size = wide ? 1.35 : 1.15;
    for (const [u, v] of POINTS) { const mine = u >= u0 && u < u0 + CELL && v >= v0 && v < v0 + CELL; held += mine; c.fillStyle = mine ? amber : blue; for (const q of [left(u, v), right(u, v)]) { c.beginPath(); c.arc(...q, mine ? size + 0.75 : size, 0, 7); c.fill(); } }
    grip(c, points[0].at(), ink, points[0].focused);
    // the area of the cell in the disc, exactly
    const r1 = map.r(Math.max(u0, 1e-9)), r2 = map.r(u0 + CELL), area = Math.abs(r2 * r2 - r1 * r1) * Math.PI * CELL, um = u0 + CELL / 2, det = TAU * map.r(um) * map.slope(um), grown = area / (CELL * CELL);
    out.innerHTML = `The cell holds <b>${held}</b> points on both sides. Its area is ${(CELL * CELL).toFixed(4)} on the left and <b>${area > 99 ? '∞' : area.toFixed(4)}</b> on the right, ${grown > 60 ? 'far more' : `${num(grown)} times as much`}. In its middle |det <i>J</i>| is <b>${num(det)}</b>${name === 'root' ? ', and it is the same everywhere' : name === 'plain' ? ', and towards the centre it goes to 0' : ', and it grows without end on the way out'}.`;
  }, (w) => (w >= 560 ? (w - 34) / 2 + 27 : 2 * w + 68));

  handles(canvas, points);
  choices($('.seg', fig), name, (v) => { name = v; redraw(); });
}
