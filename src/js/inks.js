// The inks each landscape is printed in.
//
// Every material has three: a light one for sunlit parts, a mid one that carries the color, and a
// deep one for shade. After them, a fourth for the same material by moonlight. A landscape only
// lists what differs from the usual set. `one`, `two`, `coat` and `four` are the extra colors a place
// can have: the train, the sails, the stripes of a balloon, the coat of the person in the picture.

const usual = {
  sky: ['#8cc4f2', '#ffb896'],              // high up, and near the horizon
  cloud: '#eda4bf',                         // the shaded side of clouds
  rock: ['#cdc2f0', '#9287db', '#4a47ac', '#aab4f8'],
  snow: ['#ffd8c6', '#b4bff4', '#6b74d6', '#e2e9ff'],
  grass: ['#d3e69c', '#97c66c', '#3f9560', '#8fcba4'],
  pine: ['#84cda4', '#2f9a7d', '#135b5e', '#5cb9a8'],
  water: ['#a5dfe6', '#46b2c6', '#1d66ab', '#7db0ff'],
  wall: ['#ffeed6', '#f3cda6', '#b9866f', '#ffe6c9'],
  roof: ['#f6a98a', '#e2603f', '#8f2c36', '#f0957c'],
  one: ['#f79d9d', '#e5484d', '#94203a', '#ff9d95'],
  two: ['#fff0c9', '#f7cf7a', '#b98426', '#ffe0a0'],
  coat: ['#ffd24a', '#f29f05', '#c2410c', '#ffc94d'],
  four: ['#9fe0dc', '#2aa9b0', '#12617d', '#7fdce0'],
};

// `sun` is a low sun: how far along and how high up the picture it is, its size, and how strong it is.
const places = {
  base: {},
  // late afternoon, warm stone
  foundations: {
    sky: ['#9ccdf0', '#ffc78c'], cloud: '#f2ab9c',
    wall: ['#fff0cb', '#f1c56f', '#b0713a', '#ffe2a6'],
    grass: ['#e4e79b', '#b9c95f', '#728f3c', '#bdd08c'],
    rock: ['#e7cbe8', '#b592d2', '#694aa4', '#c7b4f6'],
    pine: ['#93c99c', '#3f9168', '#1d5349', '#74c2a2'],
  },
  // sunrise in the mist
  uncertainty: {
    sky: ['#9acbf4', '#ffc1ae'], cloud: '#e8a2cd',
    rock: ['#dacbf5', '#a58fe2', '#5c47b9', '#bcaefa'],
  },
  // a spring morning
  learning: {
    sky: ['#8dceea', '#ffd2b6'], cloud: '#f5a8c3',
    one: ['#ffd4e1', '#f78fb4', '#c43c7d', '#ffabd0'],
    two: ['#fff7e0', '#ffe9b9', '#d8b26b', '#ffeccb'],
    grass: ['#cfeba2', '#90cd76', '#3b9b6b', '#92d3a3'],
  },
  modelling: {
    one: ['#ffb79f', '#f36d4c', '#a9332c', '#ff9d85'],
  },
  // sunset
  decisions: {
    sky: ['#a6c1f6', '#ff9e78'], cloud: '#f088a4', sun: [0.505, 0.262, 0.062, 1], disc: '#ff6a48',
    water: ['#a6dbe2', '#419fc6', '#21539d', '#7aabff'],
    four: ['#ffe9d8', '#ebb89c', '#9b585f', '#f2c6b1'],
  },
  // early mist, blue hills, warm brick
  systems: {
    sky: ['#8dd0d8', '#ffcf9b'], cloud: '#efa594',
    rock: ['#c9e2e8', '#82b6ca', '#2f6892', '#a3d3ea'],
    snow: ['#ffe2d0', '#bfdcea', '#6ba0c4', '#e2f1ff'],
    wall: ['#ffead4', '#ecb78d', '#a85b46', '#ffd3b1'],
    one: ['#f68c87', '#da3540', '#801735', '#ff8f8a'],
  },
  // noon in a garden
  puzzles: {
    sky: ['#8bc9f1', '#ffe1a3'], cloud: '#f3b39d',
    one: ['#aade8e', '#47aa69', '#14685b', '#82d8a2'],
    two: ['#fff5d9', '#fbe0a0', '#cfa056', '#ffe9c0'],
    grass: ['#e6f0aa', '#c0da78', '#72b052', '#b4d890'],
    pine: ['#86cfbb', '#2c918f', '#17526f', '#63bcc4'],
  },
};

// How much of the paper the light ink covers in full sun, and the mid ink in half shade.
const cover = {
  rock: [0.30, 0.62],
  snow: [0.12, 0.45],
  grass: [0.50, 0.60],
  pine: [0.35, 0.70],
  water: [0.55, 0.60],
  wall: [0.25, 0.55],
  roof: [0.30, 0.75],
  one: [0.40, 0.75],
  two: [0.30, 0.65],
  coat: [0.40, 0.80],
  four: [0.40, 0.75],
};

export const KINDS = Object.keys(cover); // in the order the pictures number them
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const ready = new Map();

/** Everything the print needs to know about the colors of one place. */
export function inksFor(place) {
  if (!ready.has(place)) {
    const p = { ...usual, ...places[place] }, c = { ...cover, ...places[place]?.cover };
    ready.set(place, {
      inks: new Float32Array(KINDS.flatMap((k) => p[k].slice(0, 3).flatMap(rgb))),
      moon: new Float32Array(KINDS.flatMap((k) => rgb(p[k][3]))),
      cover: KINDS.map((k) => c[k]),
      sky: new Float32Array([...p.sky, p.cloud].flatMap(rgb)),
      sun: p.sun ?? [0, 0, 0, 0],
      disc: rgb(p.disc ?? '#ff8a5c'),
      hour: [1, 1, 1, 0],
      phase: -1,
    });
  }
  return ready.get(place);
}

// ------------------------------------------------------------------- the time of day
//
// The front page keeps the reader's time. Each of these is what it looks like at an hour, and in between
// it is somewhere in between:
//
//   sky, cloud   the inks of the sky, as above
//   air          how much of the high and of the low sky is printed, next to the usual
//   lean         what the light, mid and deep inks of the land lean towards, and how far
//   lamps        how far the light of the windows reaches

const night = { sky: ['#6675d8', '#b3a2ec'], cloud: '#8a82d6', air: [1.55, 1.1], lean: [['#b4c2ff', 0.55], ['#5560c6', 0.46], ['#1d2166', 0.52]], lamps: 1 };
const hours = [
  { at: 0, ...night },
  { at: 4.6, ...night },
  { at: 5.6, sky: ['#8f9cec', '#f092a8'], cloud: '#c184cf', air: [1.15, 1.5], lean: [['#dcb0e2', 0.45], ['#8a68c8', 0.28], ['#2c2c80', 0.38]], lamps: 0.6 },    // first light
  { at: 6.6, sky: ['#a6bdf5', '#ffa28c'], cloud: '#f295ab', air: [0.8, 1.9], lean: [['#ffc3a4', 0.38], ['#d784a8', 0.14], ['#45409a', 0.2]], lamps: 0.1 },    // sunrise
  { at: 9, sky: ['#8ccdf0', '#ffdca6'], cloud: '#f2b0bf', air: [1, 0.9], lean: [['#fff0bd', 0.22], ['#f0c060', 0.04], ['#3f4a9c', 0.05]], lamps: 0 },
  { at: 12.5, sky: ['#62b3f4', '#a5dcf6'], cloud: '#9dbdec', air: [1.4, 1], lean: [['#fffbe6', 0.18], ['#ffffff', 0], ['#2f5aa8', 0.04]], lamps: 0 },           // noon
  { at: 15.5, sky: usual.sky, cloud: usual.cloud, air: [1, 1], lean: [['#ffc46b', 0], ['#e8863c', 0], ['#5b3a8c', 0]], lamps: 0 },
  { at: 17.2, sky: ['#93b8f1', '#ffac6c'], cloud: '#f3939c', air: [0.95, 1.6], lean: [['#ffc46b', 0.3], ['#e8863c', 0.12], ['#5b3a8c', 0.14]], lamps: 0 },
  { at: 18.3, sky: ['#97a1ee', '#ff7d58'], cloud: '#ee6d90', air: [1, 2.2], lean: [['#ff9c70', 0.42], ['#d85a80', 0.22], ['#3d2a80', 0.3]], lamps: 0.2 },     // sunset
  { at: 19.2, sky: ['#7d86e4', '#ee7ca6'], cloud: '#a672cf', air: [1.3, 1.6], lean: [['#dca4e0', 0.45], ['#8a5cc4', 0.3], ['#292a7c', 0.42]], lamps: 0.7 },
  { at: 20.4, ...night },
  { at: 24, ...night },
];

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const between = (a, b, v) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/** How old the moon is: 0 new, 0.5 full, 1 new again. */
export const moonAge = (date = new Date()) => ((date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1;

/**
 * The sun and the moon over the station. The sun comes up in the gap on the left and goes down in the valley between
 * the mountains. A narrow window doesn't show all of the picture, only what is right of `edge`, so there it takes the
 * next gap that is in view.
 */
const GAPS = [[0.095, 0.325], [0.408, 0.325], [0.6, 0.475]]; // how far along, and how high the ridge is there
function overhead(hour, edge) {
  const evening = hour > 12, height = evening ? (18.35 - hour) * 0.105 : (hour - 6.3) * 0.105, strong = evening ? between(16.4, 17, hour) * between(19.4, 18.6, hour) : between(5.5, 6.2, hour) * between(8.3, 7.7, hour);
  if (strong > 0) { const [x, ridge] = GAPS.slice(evening ? 1 : 0).find(([x]) => x > edge + 0.045) ?? GAPS.at(-1); return { sun: [x, ridge + height, 0.052, strong], disc: evening ? '#ff5b38' : '#ff8d58', water: between(-0.05, 0.04, height), phase: -1 }; }
  const through = ((hour + 24 - 19.8) % 24) / 9.6; // the night, from 0 to 1
  if (through < 1) return { sun: [0.6 + 0.2 * through, 0.70 + 0.12 * Math.sin(Math.PI * through), 0.044, between(0, 0.06, through) * between(1, 0.94, through)], disc: '#ffd873', water: 0.45, phase: moonAge() };
  return { sun: [0, 0, 0, 0], disc: '#ff5b38', water: 0, phase: -1 };
}

let latest = null;
/** The same as inksFor, at an hour of the day, in a window that shows the picture from `edge` on. */
export function inksAt(place, hour, edge = 0) {
  const key = [place, Math.round(hour * 60), edge.toFixed(2)].join();
  if (latest?.key === key) return latest;
  const i = hours.findIndex((h) => h.at > hour), a = hours[i - 1], b = hours[i], t = between(a.at, b.at, hour), still = inksFor(place), { sun, disc, water, phase } = overhead(hour, edge);
  const lean = a.lean.map(([color, far], k) => [mix(rgb(color), rgb(b.lean[k][0]), t), far + (b.lean[k][1] - far) * t]), inks = new Float32Array(still.inks);
  for (let k = 0; k < inks.length; k += 3) inks.set(mix([...inks.subarray(k, k + 3)], ...lean[(k / 3) % 3]), k);
  latest = {
    ...still, key, inks, sun, disc: rgb(disc), phase,
    sky: new Float32Array([...a.sky, a.cloud].flatMap((c, k) => mix(rgb(c), rgb([...b.sky, b.cloud][k]), t))),
    hour: [...mix(a.air, b.air, t), water, a.lamps + (b.lamps - a.lamps) * t],
  };
  return latest;
}
