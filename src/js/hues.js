// More colours than the four of the page: mixtures of them, for figures with many groups.

import { rgb } from './kit.js';

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
/** Ten colours as [red, green, blue]. The first four are those of the page. */
export const hues = () => { const [a, b, c, d] = ['one', 'two', 'three', 'four'].map(rgb), k = rgb('ink-3'), p = rgb('panel'); return [a, b, c, d, mix(a, d, 0.5), mix(b, c, 0.5), mix(a, c, 0.55), mix(b, d, 0.5), k, mix(a, p, 0.5)]; };
export const css = (c) => `rgb(${c.join()})`;
