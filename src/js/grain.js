// The blue noise everything on this site is printed with: 64 x 64 thresholds between 0 and 1, spread so
// evenly that dots never clump or line up. A dot is printed where the tone is above its threshold.

let ready = null;
export const grain = () => (ready ??= (async () => {
  const img = new Image(); img.src = new URL('../img/grain.png', import.meta.url); await img.decode();
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  return Float32Array.from(x.getImageData(0, 0, 64, 64).data.filter((_, i) => i % 4 === 0), (v) => v / 256);
})());
