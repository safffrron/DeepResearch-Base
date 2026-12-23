// A round piece of land, seen from the side and from above, with water up to a chosen height. The shoreline is a
// level set. Land, water and earth are printed in dots, like the landscapes at the top of each page.

import { $, clamp, color, label, num, onCanvas, printDots, rgb, slider, turns } from '../kit.js';
import { grain } from '../grain.js';
import { contours, height, slope, squeeze, tone, trace } from '../landscape.js';

const MID = 0.5, R = 1.85, TILT = 0.64, UP = 0.56, FLOOR = -1.55, TALL = 4.3; // TALL is the height of the block, when its radius is R

/** The block as W by H cells: how much of each is covered, and with which ink. From front to back, so that hills hide what is behind them. */
function block(W, H, yaw, water) {
  const cover = new Float32Array(W * H), ink = new Uint8Array(W * H), S = W / (2 * R), cos = Math.cos(yaw), sin = Math.sin(yaw), base = H - 1 + (FLOOR * UP - R * TILT) * S, level = squeeze(water);
  const row = (d, z) => base - (d * TILT + z * UP) * S;
  for (let i = 0; i < W; i++) {
    const a = (i + 0.5) / S - R, far = Math.sqrt(R * R - a * a), steps = Math.ceil(2.6 * far * S); let top = H;
    for (let k = 0; k <= steps; k++) {
      const d = far * ((2 * k) / steps - 1), x = MID + a * cos - d * sin, y = MID + a * sin + d * cos, z = height(x, y), wet = z < water, at = Math.max(0, Math.round(row(d, wet ? level : squeeze(z))));
      if (!k) { // the cut at the front: water above, earth below
        const ground = row(d, squeeze(z)), side = Math.abs(a) / R; top = Math.min(H, Math.round(row(d, FLOOR)));
        for (let j = at; j < top; j++) { const under = j >= ground; cover[j * W + i] = (under ? 0.34 : 0.5) + 0.26 * side ** 3; ink[j * W + i] = under ? 2 : 1; }
        top = at; continue;
      }
      if (at >= top) continue;
      const [gx, gy] = slope(x, y), shore = Math.abs(z - water) < 0.013 * Math.hypot(gx, gy) + 0.002, [dark, kind] = tone(x, y, water);
      for (let j = at; j < top; j++) { cover[j * W + i] = shore ? 1 : dark; ink[j * W + i] = shore ? 3 : kind; }
      top = at;
    }
  }
  return { cover, ink };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), LEVELS = [-3, -2, -1.5, -0.75, -0.5, -0.25, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9], view = [MID - R, MID + R, MID - R, MID + R];
  let water = -0.4, yaw = -0.42, dots = null, left = [0, 0, 1, 1]; const lines = contours(height, LEVELS, view);

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!dots) return;
    const wide = w >= 560, side = wide ? (w - 34) / 2 : w, bh = (side * TALL) / (2 * R), W = Math.round(side / 1.5), H = Math.round(bh / 1.5), land = block(W, H, yaw, water);
    const inks = [rgb('three'), rgb('one'), rgb('two'), rgb('ink-strong')];
    left = [0, wide ? (h - bh) / 2 : 0, side, bh];
    printDots(c, dots, left, (u, v) => { const k = Math.min(H - 1, Math.floor(v * H)) * W + Math.min(W - 1, Math.floor(u * W)); return [land.cover[k], land.ink[k]]; }, inks);
    // the map
    const r = wide ? side / 2 - 4 : Math.min(side / 2, 150), o = wide ? [w - side / 2, h / 2] : [w / 2, bh + 26 + r], px = (x, y) => [o[0] + ((x - MID) / R) * r, o[1] - ((y - MID) / R) * r];
    printDots(c, dots, [o[0] - r, o[1] - r, 2 * r, 2 * r], (u, v) => { const a = 2 * u - 1, b = 1 - 2 * v; return a * a + b * b > 1 ? [0] : tone(MID + a * R, MID + b * R, water); }, inks);
    c.save(); c.beginPath(); c.arc(...o, r, 0, 7); c.clip();
    c.globalAlpha = 0.32; lines.forEach((l) => trace(c, l, px, color('ink-2'), 0.8)); c.globalAlpha = 1;
    trace(c, contours(height, [water], view, 150)[0], px, color('ink-strong'), 2.25); c.restore();
    c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.arc(...o, r, 0, 7); c.stroke();
    const name = (text, x, y, align = 'center') => { c.save(); label(c, text, ...px(x, y), align); c.restore(); }, dot = (x, y) => { c.beginPath(); c.arc(...px(x, y), 3.5, 0, 7); c.fillStyle = color('ink-strong'); c.fill(); };
    dot(0, 0); name('pass', -0.13, 0.17, 'right'); if (water < 0.06) { dot(1, 1); name(water < -0.985 ? 'hollow' : 'lake', 1, 0.8); }
    if (water > -2.6) name('sea', -0.52, -0.44);
    const zero = Math.abs(water) < 1e-9, drop = Math.abs(water + 1) < 1e-9;
    out.innerHTML = `The water stands at <b>${num(water)}</b>. ${zero ? 'The lake has just reached the sea. The shoreline crosses itself at the pass: <b>the folium of Descartes</b>.'
      : drop ? 'The lake is a single point, the deepest place of the hollow.' : water < -1 ? 'There is only the sea. The hollow is still dry.' : water < 0 ? 'The shoreline has <b>two pieces</b>: the coast of the sea, and a closed curve around the lake.' : 'Sea and lake are one, and the shoreline is a <b>single curve</b>.'}`;
  }, (w) => (w >= 560 ? Math.max(((w - 34) / 2) * (TALL / (2 * R)), (w - 34) / 2) + 4 : (w * TALL) / (2 * R) + 34 + 2 * Math.min(w / 2, 150)));

  turns(canvas, 'Turn the landscape', (x, y) => x < left[2] && y < left[1] + left[3], (dx) => { yaw -= dx * 0.012; redraw(); });
  slider($('.slider', fig), (v) => { water = v / 20; redraw(); }, (v) => num(v / 20));
  grain().then((g) => { dots = g; redraw(); });
}
