// Exact inference on 36 possible images. Hiding an empty patch changes the evidence too.
import { color, num, picks } from '../kit.js';
import { centred, exhibit, mean, patch, picture, pixels, seq, signs } from '../waymarks.js';

export const atlas = signs.flatMap((s) => seq(9, (k) => pixels(s, k % 3 - 1, Math.floor(k / 3) - 1)));
export function infer(target, hidden) {
  const left = atlas.filter((x) => x.every((v, i) => v === target[i] || hidden.has(patch(i))));
  const avg = target.map((_, i) => mean(left.map((x) => x[i])));
  const error = hidden.size ? mean(avg.map((a, i) => mean(left.map((x) => (x[i] - a) ** 2))).filter((_, i) => hidden.has(patch(i)))) : 0;
  return { avg, error, count: left.length };
}
export default function (fig) {
  let k = 4, focus, areas = [];
  const hidden = new Set(), reset = () => { for (let j = 0; j < 16; j++) if (![0, 3, 8, 15].includes(j)) hidden.add(j); };
  reset();
  exhibit(fig, (w) => Math.min(204, (w - 24) / 2) + 48, (c, w, h) => {
    const n = h - 48, x = (w / 2 - n) / 2, s = n / 4, y = 30;
    const { avg, count, error } = infer(atlas[k], hidden);
    centred(c, 'What is visible', w / 4, 10); centred(c, 'Best reconstruction', w * .75, 10);
    picture(c, atlas[k], x, y, n, hidden); picture(c, avg, x + w / 2, y, n);
    areas = seq(16, (j) => [x + (j % 4) * s, y + Math.floor(j / 4) * s, s, s, j]);
    for (const [l, t] of areas) {
      c.strokeStyle = color('ink-3'); c.globalAlpha = .48; c.lineWidth = 1; c.strokeRect(l, t, s, s); c.globalAlpha = 1;
    }
    const box = focus();
    if (box) { c.lineWidth = 2; c.strokeStyle = color('focus'); c.strokeRect(...box.slice(0, 4)); }
    return '<b>' + hidden.size + '</b> of 16 patches hidden. Matching drawings <b>' + count + '</b> of 36. ' + (hidden.size ? 'Expected loss per hidden pixel <b>' + num(error, 4) + '</b>.' : 'There is nothing left to predict.');
  }, {
    prepare(canvas, draw) {
      focus = picks(canvas, 'Hide or show a patch', () => areas, (j) => {
        if (hidden.has(j)) hidden.delete(j); else hidden.add(j);
        draw();
      }, draw);
    },
    action(i) { if (i === 0) k = (k + 13) % 36; else { hidden.clear(); if (i === 1) reset(); } }
  });
}
