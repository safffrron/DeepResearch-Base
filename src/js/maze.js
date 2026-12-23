// A hedge maze for each day, with one way from its left edge to the clearing in its middle.

/** Random numbers that are the same every time for the same seed. */
export function randomFrom(seed) {
  let s = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * A maze of `cols` by `rows` rooms, both odd. It is a grid of blocks, hedge or path, 2 * cols + 1 wide and
 * 2 * rows + 1 high, and `way` lists the blocks from the entrance to the middle.
 */
export function mazeOf(seed, cols, rows) {
  const random = randomFrom(seed), W = 2 * cols + 1, H = 2 * rows + 1, hedge = new Uint8Array(W * H).fill(1), from = new Map();
  const middle = [cols >> 1, rows >> 1], key = (x, y) => y * cols + x, open = (i, j) => { hedge[j * W + i] = 0; };
  // Grow from the middle into rooms not visited yet, until all of them are: that leaves exactly one way between any two.
  // Going on from the latest room makes long winding ways. Going on from any other one now and then makes shorter ones.
  const edge = [middle]; from.set(key(...middle), null); open(2 * middle[0] + 1, 2 * middle[1] + 1);
  while (edge.length) {
    const pick = random() < 0.72 ? edge.length - 1 : Math.floor(random() * edge.length), [x, y] = edge[pick], next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && !from.has(key(a, b)));
    if (!next.length) { edge.splice(pick, 1); continue; }
    const [a, b] = next[Math.floor(random() * next.length)];
    from.set(key(a, b), [x, y]); open(2 * a + 1, 2 * b + 1); open(x + a + 1, y + b + 1); edge.push([a, b]);
  }
  const entrance = [0, Math.floor(random() * rows)], way = [[0, 2 * entrance[1] + 1]]; open(...way[0]);
  for (let room = entrance; room; room = from.get(key(...room))) {
    const [x, y] = room, before = way.at(-1), at = [2 * x + 1, 2 * y + 1];
    if (way.length > 1) way.push([(before[0] + at[0]) / 2, (before[1] + at[1]) / 2]);
    way.push(at);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) open(2 * middle[0] + 1 + i, 2 * middle[1] + 1 + j); // the clearing
  return { W, H, hedge, way };
}
