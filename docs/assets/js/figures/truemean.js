// Denoising an equiprobable bit in additive Gaussian noise.
import { color, line, num } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';
import { centred, exhibit } from '../waymarks.js';

export const denoise = (y, sigma) => Math.tanh(y / sigma ** 2);
export default function (fig) {
  exhibit(fig, 267, (c, w, h, [a, b]) => {
    const y = a / 100, s = b / 100, d = denoise(y, s);
    const P = plane([21, 28, w - 36, 145], [-2.3, 2.3, -1.22, 1.22]);
    axes(c, P, { xs: [-2, -1, 0, 1, 2], ys: [-1, 0, 1] });
    graph(c, P, (x) => denoise(x, s), color('one'));
    graph(c, P, (x) => x, color('ink-3'), { a: -1.22, b: 1.22, width: 1, dash: [4, 4] });
    c.strokeStyle = color('two'); line(c, P.at(y, -1.22), P.at(y, d));
    dot(c, P.at(y, d), color('two'));
    centred(c, 'Best guess for each reading', w / 2, 10);
    const a0 = (w - 16) * (1 - d) / 2;
    c.fillStyle = color('two'); c.fillRect(8, 212, a0, 16);
    c.fillStyle = color('one'); c.fillRect(8 + a0, 212, w - 16 - a0, 16);
    centred(c, '−1', 18, 244, 'two'); centred(c, '+1', w - 18, 244, 'one');
    centred(c, 'Posterior chances', w / 2, 244);
    return 'Probability of +1 given the reading <b>' + num(50 * (1 + d), 1) + '%</b>. Report <b>' + num(d, 3) + '</b> for squared error. The remaining conditional variance is ' + num(1 - d * d, 3) + '.';
  }, { format: [(v) => num(v / 100), (v) => num(v / 100)] });
}
