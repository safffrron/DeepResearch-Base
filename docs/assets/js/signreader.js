// Run a frozen sign reader. Offsets follow net.parameters(), then the two least-squares fits.
import { weights } from './sign-weights.js';

export function unpack(blob) {
  const bytes = Uint8Array.from(atob(blob), (s) => s.charCodeAt(0));
  const values = new DataView(bytes.buffer);
  let offset = 0;
  function layer(n, m, rectify) {
    const w = Float32Array.from({ length: (n + 1) * m }, () => values.getFloat32(4 * offset++, true));
    return (x) => Array.from({ length: m }, (_, i) => {
      let s = w[n * m + i];
      for (let j = 0; j < n; j++) s += w[n * i + j] * x[j];
      return rectify ? Math.max(s, 0) : s;
    });
  }
  const first = layer(144, 48, true), second = layer(48, 32, true), last = layer(32, 4);
  const hProbe = layer(32, 2), zProbe = layer(4, 2);
  if (4 * offset !== values.byteLength) throw Error('Unexpected length of sign model');
  return (pixels) => {
    const h = second(first(pixels)), v = last(h);
    const length = Math.max(1e-12, Math.hypot(...v)), z = v.map((x) => x / length);
    return { h, z, hidden: hProbe(h), code: zProbe(z) };
  };
}
const cache = new Map();
export function read(net, pixels) {
  if (!cache.has(net)) cache.set(net, unpack(weights[net]));
  return cache.get(net)(pixels);
}
