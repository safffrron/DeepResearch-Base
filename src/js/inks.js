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

// `sun` is a low sun: how far along and how high up the picture it is, and its size.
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
    sky: ['#a6c1f6', '#ff9e78'], cloud: '#f088a4', sun: [0.505, 0.262, 0.062], disc: '#ff6a48',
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
      sun: p.sun ?? [0, 0, 0],
      disc: rgb(p.disc ?? '#ff8a5c'),
    });
  }
  return ready.get(place);
}
