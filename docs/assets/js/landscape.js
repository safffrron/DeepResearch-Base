// The landscape of the calculus chapter, f(x, y) = x³ + y³ - 3xy. It has a lake with its deepest point at (1, 1),
// a pass at (0, 0) and a sea in the south-west. Its zero line is the folium of Descartes.

import { clamp, printDots, rgb } from './kit.js';

export const height = (x, y) => x * x * x + y * y * y - 3 * x * y;
export const slope = (x, y) => [3 * x * x - 3 * y, 3 * y * y - 3 * x];
export const hessian = (x, y) => [[6 * x, -3], [-3, 6 * y]];

/** Heights as they are drawn: true near zero, and slower and slower further up and down. The level sets stay the same. */
export const squeeze = (z) => Math.asinh(2 * z) / 2;

/** How dark the land is at (x, y), with light from the north-west, and whether it is under water: [cover, ink]. */
export function tone(x, y, water = 0) {
  const z = height(x, y); if (z < water) return [0.17 + 0.17 * (1 - Math.exp(z - water)), 1];
  const k = 0.75 / Math.sqrt(1 + 4 * z * z), [a, b] = slope(x, y), p = a * k, q = b * k;
  return [clamp(0.53 - 0.42 * ((0.45 * p - 0.5 * q + 0.74) / Math.hypot(p, q, 1)), 0.1, 0.66), 0];
}

/** The map itself in dots, light enough to draw on, for the part [x0, x1, y0, y1] of the plane in the box [x, y, w, h] of the canvas. */
export const printMap = (c, dots, box, [x0, x1, y0, y1], water = 0) => printDots(c, dots, box, (u, v) => { const [cover, ink] = tone(x0 + u * (x1 - x0), y1 - v * (y1 - y0), water); return [0.58 * cover, ink]; }, [rgb('three'), rgb('one')]);

/** The lines where F has the given values, each as a list of short pieces [xa, ya, xb, yb], found on an n by n grid. */
export function contours(F, levels, [x0, x1, y0, y1], n = 88) {
  const dx = (x1 - x0) / n, dy = (y1 - y0) / n, v = Array.from({ length: n + 1 }, (_, j) => Float64Array.from({ length: n + 1 }, (_, i) => F(x0 + i * dx, y0 + j * dy)));
  return levels.map((level) => {
    const pieces = [], add = ([a, b], [c, d]) => pieces.push([x0 + a * dx, y0 + b * dy, x0 + c * dx, y0 + d * dy]);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = v[j][i] - level, b = v[j][i + 1] - level, c = v[j + 1][i + 1] - level, d = v[j + 1][i] - level;
      const south = a < 0 !== b < 0 && [i + a / (a - b), j], east = b < 0 !== c < 0 && [i + 1, j + b / (b - c)], north = c < 0 !== d < 0 && [i + d / (d - c), j + 1], west = d < 0 !== a < 0 && [i, j + a / (a - d)];
      if (south && north && east && west) { if ((a + b + c + d) / 4 < 0 === a < 0) { add(south, east); add(north, west); } else { add(south, west); add(north, east); } continue; }
      const cut = [south, east, north, west].filter(Boolean); if (cut.length === 2) add(...cut);
    }
    return pieces;
  });
}

/** Draws such lines. px turns a point of the plane into one of the canvas. */
export function trace(c, pieces, px, ink, width = 1) {
  c.strokeStyle = ink; c.lineWidth = width; c.lineCap = 'round'; c.beginPath();
  for (const [a, b, p, q] of pieces) { c.moveTo(...px(a, b)); c.lineTo(...px(p, q)); }
  c.stroke(); c.lineCap = 'butt';
}

/** The part of the plane that the maps show, and the heights of their contour lines: close together around the lake. */
export const VIEW = [-1.2, 2.2, -1.2, 2.2];
export const LEVELS = [-7, -5, -4, -3, -2, -1.5, -0.75, -0.5, -0.25, 0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16];
