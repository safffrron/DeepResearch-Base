// A budget for image tokens. The display separates pair scores and per-token work.
import { color, num, say } from '../kit.js';
import { centred, exhibit } from '../waymarks.js';

export function counts(edge, side, queries, text) {
  const patches = (edge / side) ** 2, keep = Math.min(queries || patches, patches);
  const n = keep + text;
  return { patches, keep, n, pairs: n * (n + 1) / 2, extra: n * (n + 1) / (text * (text + 1)) };
}
export default function (fig) {
  exhibit(fig, 206, (c, w, h, [pages, words], [kind]) => {
    const { patches, keep, n, pairs, extra } = counts(pages * 224, 16, Number(kind), words);
    const width = w - 24, cols = Math.floor(width / 5), rows = Math.ceil(n / cols);
    const dy = Math.min(12, 135 / rows);
    for (let j = 0; j < n; j++) {
      c.fillStyle = color(j < keep ? 'one' : 'two');
      c.fillRect(12 + j % cols * width / cols, 34 + Math.floor(j / cols) * dy, width / cols - 1, dy * .8);
    }
    say(c, 'Image  ' + keep, 12, 12, { ink: 'one' });
    say(c, 'Text  ' + words, w - 12, 12, { ink: 'two', align: 'right' });
    centred(c, n + ' tokens in the language model', w / 2, 191);
    return '<b>' + patches + '</b> image patches become <b>' + keep + '</b> tokens. The causal triangle has <b>' + pairs.toLocaleString('en-US') + '</b> positions, ' + num(extra, 1) + ' times as many as for text alone. The image encoder and any resampler cost extra.';
  }, { format: [(v) => String(v * 224), String] });
}
