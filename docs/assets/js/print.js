// Prints the landscapes.
//
// Each scene in img/scenes/ is a small greyscale picture of a place: brightness on top,
// then a mask of what is land, then where its lamps are. A second, smaller picture says what
// every point is made of. This file turns them into dots of ink at the resolution of the
// screen, by day or by night, with clouds drifting behind. The inks are in inks.js.
//
//   <canvas class="print" data-scene="base"></canvas>
//
//   data-focus="0.8"     which part to keep when the canvas is narrower than the picture
//   data-tall="1"        the picture is at least this much of the canvas height
//   data-fade="0.2"      how much of the bottom dissolves into the page
//   data-soft="0.1"      how much of the left and right edges dissolve
//   data-sink="0.1"      how much of the picture is below the bottom edge
//   data-dot="1.5"       size of one dot, in CSS pixels
//   data-clouds="0.6 0.5" where the largest cloud starts, from the left, and how high the clouds
//                        sit, from the bottom; leave out for a clear sky
//   data-clear=".words"  keep the sky empty behind this element, which is next to the canvas
//   data-corner          and from there all the way up to the top left corner
//   data-dusk="0 0.4"    the page turns to night between these heights, measured from the top
//   data-dawn="0.2"      always night, except for this much of the picture at the bottom
//   data-clock           keeps the reader's time: dawn in the morning, a moon at night. To see another
//                        hour, add it to the address, as in ?hour=18.4
//
// Everything is drawn by one shared WebGL context and copied to the canvases on the page.

import { inksAt, inksFor, KINDS } from './inks.js';

const VERTEX = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D scene, kinds, cloud, grain;
uniform vec2 size;          // canvas, device pixels
uniform float cell;         // one dot, device pixels
uniform vec4 place;         // the picture: left, bottom, width, height
uniform vec4 sky;           // the clouds: left, bottom, width, height (0 height: none)
uniform float fade, soft, night, develop, time, bar;  // bar: where the words at the very top end
uniform vec4 clear;          // an empty sky behind the words: left, bottom, right, top
uniform vec2 dusk;          // from the top; x > 1 means no dusk
uniform vec3 lamp;          // pointer x, y, strength
uniform vec3 dayPaper, nightPaper, nightInk, saffron, amber;
uniform vec3 inks[33], moon[11], skies[3], disc;   // three inks and a moonlit one for each material
uniform vec4 tone[11];      // brightness in shade and in sun, paper covered by the light and mid inks
uniform vec4 sun;           // the sun or the moon: x, y, radius, as parts of the picture, and how strong it is
uniform vec4 hour;          // how much of the high and of the low sky is printed, light on the water, light from the windows
uniform float phase;        // of the moon: 0 new, 0.5 full. Below 0 it is the sun
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float soften(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float part(sampler2D t, vec2 uv, float k, float n, float lod, float inset) {
  return textureLod(t, vec2(uv.x, (k + clamp(1.0 - uv.y, inset, 1.0 - inset)) / n), lod).r;
}

/** What a point of the picture is made of. Near an edge the two pictures can disagree, so look around. */
int made(vec2 at) {
  for (int i = 0; i < 4; i++) {
    vec2 q = at + vec2(i == 2 ? 0.003 : i == 3 ? -0.003 : 0.0, i == 1 ? -0.004 : 0.0);
    int k = int(texture(kinds, vec2(q.x, 1.0 - q.y)).r * 15.0 + 0.5);
    if (k < 11) return k;
  }
  return 0;
}

void main() {
  vec2 id = floor(gl_FragCoord.xy / cell), p = (id + 0.5) * cell, q = p / size;
  float dot1 = texelFetch(grain, ivec2(mod(id, 64.0)), 0).r * 0.985 + 0.0125;
  float dot2 = texelFetch(grain, ivec2(mod(id + vec2(23.0, 41.0), 64.0)), 0).r * 0.985 + 0.0125;

  vec2 at = (p - place.xy) / place.zw;
  float inside = step(0.0, at.x) * step(at.x, 1.0) * step(at.y, 1.0) * step(0.0, at.y);
  float lod = log2(max(1.0, cell * 1600.0 / place.z));
  float bright = part(scene, at, 0.0, 3.0, lod, 0.004), land = part(scene, at, 1.0, 3.0, lod, 0.004) * inside;
  float lit = part(scene, at, 2.0, 3.0, lod, 0.004) * inside, halo = part(scene, at, 2.0, 3.0, 5.3, 0.15) * inside * step(at.y, 0.85);

  float puff = 0.0, side = 1.0;
  if (sky.w > 0.0) {
    vec2 c = (p - sky.xy) / sky.zw;
    if (c.y > 0.0 && c.y < 1.0) { c.x = fract(c.x); puff = part(cloud, c, 1.0, 2.0, lod, 0.004) * (1.0 - land); side = part(cloud, c, 0.0, 2.0, lod, 0.004); }
  }
  // Clouds level with the words dissolve before they reach them. Clouds lower down can pass underneath.
  vec2 away = max(max(clear.xy - q, q - clear.zw), 0.0);
  float beside = smoothstep(clear.z, clear.z + 0.22, q.x), open = smoothstep(0.0, 1.0, length(away / vec2(0.34, 0.24)));
  puff *= max(beside, step(sky.y + sky.w * 0.8, clear.y * size.y));
  float glow = lamp.z * exp(-dot(p - lamp.xy, p - lamp.xy) / (0.022 * size.x * size.x));
  float margin = smoothstep(0.0, max(fade, 0.001), q.y) * smoothstep(0.0, max(soft, 0.001), min(q.x, 1.0 - q.x));
  int k = land > 0.5 ? made(at) : -1;

  // By day. Each dot is one ink: the deep one in the shade, then the mid one, then the light one, then paper.
  vec3 day = dayPaper;
  float reach = margin * develop, far = (at.x - sun.x) * place.z / place.w, low = at.y - sun.y;
  float x = k >= 0 ? clamp((bright - tone[k].x) / (tone[k].y - tone[k].x), 0.0, 1.0) : 0.0; // 0 in deep shade, 1 in full sun
  if (k >= 0) {
    // A thin contour where land meets sky, or a sunlit edge would vanish into the paper.
    vec2 thin = 1.3 * cell / place.zw;
    float rim = 1.0 - min(part(scene, at - vec2(thin.x, 0.0), 1.0, 3.0, lod, 0.004), part(scene, at + vec2(0.0, thin.y), 1.0, 3.0, lod, 0.004));
    float deep = max(smoothstep(0.62, 0.0, x) * 0.92, rim * 0.5) * (1.0 - 0.6 * glow);
    float mid = deep + (1.0 - deep) * smoothstep(1.05, 0.30, x) * tone[k].w * (1.0 - 0.4 * glow), light = mid + (1.0 - mid) * tone[k].z;
    day = dot1 < deep * reach ? inks[k * 3 + 2] : dot1 < mid * reach ? inks[k * 3 + 1] : dot1 < light * reach ? inks[k * 3] : dayPaper;
    // A low sun on the slopes around it, and on the water.
    if (sun.w > 0.0 && phase < 0.0 && dot2 < 0.7 * reach * x * sun.w * exp(-max(0.0, length(vec2(far, low)) - sun.z) * 13.0)) day = skies[1];
    if (sun.w > 0.0 && k == 4 && low < 0.0 && dot2 < 0.75 * reach * sun.w * hour.z * smoothstep(1.0, 0.0, abs(far) / (sun.z * 0.9 - low * 0.55)) * smoothstep(0.35, 0.75, soften(vec2(at.x * 90.0, at.y * 260.0)))) day = disc;
  } else if (inside > 0.5 || sky.w > 0.0) {
    float body = max(puff, 0.0), air = sky.w > 0.0 ? (1.0 - body) * open * smoothstep(1.0, 0.62, q.y) * smoothstep(bar, bar - 0.05, q.y) : 0.0;
    float wisp = soften(vec2(q.x * size.x / size.y * 5.0, q.y * 9.0)), up = smoothstep(0.36, 0.80, at.y);
    float high = air * up * (0.10 + 0.34 * wisp) * hour.x, warm = air * (1.0 - up) * (0.16 + 0.26 * wisp) * hour.y, under = (1.0 - side) * body * open * 0.85;
    float from = length(vec2(far, low)) - sun.z, lune = far * (phase < 0.5 ? 1.0 : -1.0) - cos(6.2832 * phase) * sqrt(max(0.0, sun.z * sun.z - low * low));
    if (sun.w > 0.0) warm += air * 0.55 * sun.w * exp(-max(0.0, from) * 9.0);
    day = dot1 < under * reach ? skies[2] : dot1 < (under + high) * reach ? skies[0] : dot1 < (under + high + warm) * reach ? skies[1] : dayPaper;
    if (sun.w > 0.0 && body < 0.5 && from < 0.0) { if (phase < 0.0 || lune > 0.0) day = dot1 < 0.94 * reach * sun.w ? disc : day; else if (dot1 > high * 1.4) day = dayPaper; }
  }
  day = mix(day, saffron, step(dot2, clamp(halo * 2.6 * hour.w, 0.0, 0.7) * reach));
  day = mix(day, amber, step(0.42, lit * margin * develop));

  // By night, dots are moonlight on a faint tint of each material, and the lamps are on.
  float shine = land * (0.03 + 0.50 * pow(bright, 2.4)) + puff * (0.05 + 0.20 * side * side) + (1.0 - land) * 0.05 * exp(-14.0 * max(0.0, at.y - 0.40));
  if (k >= 6) shine = max(shine, 0.04 + 0.30 * pow(x, 1.4)); // roofs, sails, blossom: dark things that should still show their color
  shine = (shine + glow * land * bright * 0.45) * margin;
  vec3 dark = nightPaper;
  if (k >= 0 && dot2 < 0.62 * margin) dark = mix(nightPaper, moon[k], 0.17);
  if (dot1 < shine * develop) dark = k >= 0 ? moon[k] : nightInk;
  vec2 g = floor(id / 19.0), h = floor(vec2(hash(g), hash(g + 7.7)) * 19.0);
  if (land < 0.4 && puff < 0.3 && hash(g + 3.3) < 0.22 * smoothstep(0.0, 0.08, length(away)) * smoothstep(0.92, 0.84, q.y) && all(equal(id - g * 19.0, h)) && sin(time * (0.5 + hash(g)) + hash(g + 1.0) * 40.0) > -0.75) dark = nightInk;
  dark = mix(dark, saffron, step(dot2, clamp(halo * 2.6, 0.0, 0.8) * margin));
  dark = mix(dark, saffron, step(0.42, lit * margin));

  float falls = clamp(night * 1.9 - 0.9 * q.y, 0.0, 1.0);
  if (dusk.x <= 1.0) falls = max(falls, dusk.x < dusk.y ? smoothstep(dusk.x, dusk.y, 1.0 - q.y) : 1.0 - smoothstep(dusk.y, dusk.x, 1.0 - q.y));
  color = vec4(mix(day, dark, step(dot2, falls)), 1.0);
}`;

const still = matchMedia('(prefers-reduced-motion: reduce)');
const base = new URL('../img/scenes/', import.meta.url);

class Press {
  constructor() {
    this.canvas = document.createElement('canvas');
    const gl = this.gl = this.canvas.getContext('webgl2', { antialias: false, alpha: false });
    if (!gl) throw new Error('no webgl2');
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
    }
    gl.linkProgram(program); gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    this.at = {};
    for (let i = 0, n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i < n; i++) { const { name } = gl.getActiveUniform(program, i); this.at[name.replace('[0]', '')] = gl.getUniformLocation(program, name); }
    gl.uniform1i(this.at.scene, 0); gl.uniform1i(this.at.cloud, 1); gl.uniform1i(this.at.grain, 2); gl.uniform1i(this.at.kinds, 3);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    this.plates = new Map();
    this.canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    this.canvas.addEventListener('webglcontextrestored', () => { press = null; for (const p of prints) { p.scene = null; p.load().catch(() => {}); } });
  }

  /** Blue noise: 64 x 64 thresholds spread so evenly that dots never clump or line up. */
  async grain() {
    const img = new Image(), { gl } = this;
    img.src = new URL('../grain.png', base);
    await img.decode();
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  }

  plate(name) {
    if (!this.plates.has(name)) this.plates.set(name, (async () => {
      const img = new Image();
      img.src = new URL(`${name}.webp`, base);
      await img.decode();
      const { gl } = this, texture = gl.createTexture(), exact = name.endsWith('-kinds');
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      if (!exact) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, exact ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR);
      if (exact) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, name === 'clouds' ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { img, texture, ratio: img.naturalWidth / (img.naturalHeight / (name === 'clouds' ? 2 : 3)) };
    })());
    return this.plates.get(name);
  }
}

/** The reader's own time, as hours since midnight. */
const asked = Number(new URLSearchParams(location.search).get('hour') || NaN);
const hourNow = () => { const d = new Date(); return Number.isNaN(asked) ? d.getHours() + d.getMinutes() / 60 : asked % 24; };

const LARGEST = 0.176; // the middle of the largest cloud in clouds.webp, 0 left to 1 right
let press = null;
const prints = [];

/** Finds how dark and how bright each material gets in a scene, so that its three inks cover that range. */
const measured = new Map();
function tonesOf(name, scene, kinds, cover) {
  if (!measured.has(name)) {
    const w = 200, h = 112, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    c.width = w; c.height = h;
    const read = (img, height) => { x.drawImage(img, 0, 0, img.naturalWidth, height, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
    const light = read(scene.img, scene.img.naturalHeight / 3); x.imageSmoothingEnabled = false;
    const made = read(kinds.img, kinds.img.naturalHeight), seen = KINDS.map(() => []);
    for (let i = 0; i < light.length; i += 4) seen[Math.round(made[i] / 17)]?.push(light[i] / 255);
    measured.set(name, new Float32Array(seen.flatMap((v, k) => {
      v.sort((a, b) => a - b);
      const at = (q) => v[Math.floor(q * (v.length - 1))], sun = v.length > 12 ? at(0.96) : 0.95;
      return [Math.min(v.length > 12 ? at(0.04) : 0.2, sun - 0.36), sun, ...cover[k]]; // far, hazy things stay pale
    })));
  }
  return measured.get(name);
}
const rgb = (name) => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
};
let inks = null;
const palette = () => inks ||= { dayPaper: rgb('--day-paper'), nightPaper: rgb('--night-paper'), nightInk: rgb('--night-ink'), saffron: rgb('--saffron'), amber: rgb('--amber') };

export class Print {
  constructor(canvas) {
    const d = canvas.dataset, nums = (v) => v.split(' ').map(Number);
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.name = d.scene;
    this.colors = inksFor(d.scene);
    this.focus = Number(d.focus ?? 0.8);
    this.tall = Number(d.tall ?? 1);
    this.fade = Number(d.fade ?? 0);
    this.soft = Number(d.soft ?? 0);
    this.sink = Number(d.sink ?? 0);
    this.dot = Number(d.dot ?? 1.5);
    this.words = d.clear ? canvas.parentElement.querySelector(d.clear) : null;
    this.corner = 'corner' in d;
    this.clear = [-9, -9, -9, -9];
    this.bar = 1.1;
    this.clouds = d.clouds ? nums(d.clouds) : null;
    this.dusk = d.dusk ? nums(d.dusk) : [2, 3];
    this.dawn = Number(d.dawn ?? 0);
    this.clock = 'clock' in d;
    this.night = this.nightGoal = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0, on: 0, goal: 0 };
    this.drift = 0; this.develop = still.matches ? 1 : 0; this.born = 0; this.visible = false; this.last = 0; this.drawn = 0;
  }

  async load() {
    if (!press) { press = new Press(); press.ready = press.grain(); }
    [this.kinds, this.cloud, this.scene] = await Promise.all([press.plate(`${this.name}-kinds`), press.plate('clouds'), press.plate(this.name), press.ready]);
    this.tone = tonesOf(this.name, this.scene, this.kinds, this.colors.cover);
    this.wake(true);
  }

  async start() {
    // The pictures at the top come first. The others are fetched when they are about to come into view.
    if (!this.canvas.closest('.hero')) await new Promise((near) => { const o = new IntersectionObserver((es) => { if (es.at(-1).isIntersecting) { o.disconnect(); near(); } }, { rootMargin: '700px' }); o.observe(this.canvas); });
    await this.load();
    prints.push(this);
    new ResizeObserver(() => { this.measure(); this.wake(true); }).observe(this.canvas);
    document.fonts.ready.then(() => { this.measure(); this.wake(true); });
    new IntersectionObserver((es) => { this.visible = es.at(-1).isIntersecting; if (this.visible) this.wake(true); }, { rootMargin: '80px' }).observe(this.canvas);
    document.addEventListener('themechange', () => { this.nightGoal = document.documentElement.dataset.theme === 'dark' ? 1 : 0; if (still.matches) this.night = this.nightGoal; this.wake(true); });
    const area = this.canvas.closest('[data-light]') || this.canvas, p = this.pointer;
    area.addEventListener('pointermove', (e) => { const r = this.canvas.getBoundingClientRect(); p.tx = (e.clientX - r.left) / r.width; p.ty = 1 - (e.clientY - r.top) / r.height; if (!p.goal) { p.x = p.tx; p.y = p.ty; } p.goal = 1; this.wake(true); });
    area.addEventListener('pointerleave', () => { p.goal = 0; this.wake(true); });
    return this;
  }

  /** Finds the edges of the words, as fractions of the canvas, so that nothing in the sky is printed behind them. */
  measure() {
    const box = this.canvas.getBoundingClientRect(), bar = this.canvas.parentElement.querySelector(':scope > .bar')?.getBoundingClientRect();
    this.bar = bar && box.height ? 1 - (bar.bottom + 4 - box.top) / box.height : 1.1;
    if (!this.words) return;
    const range = document.createRange(), lines = [];
    // Line by line, because a paragraph is often wider than the words in it.
    for (const w = document.createTreeWalker(this.words, NodeFilter.SHOW_TEXT); w.nextNode();) if (w.currentNode.data.trim()) { range.selectNodeContents(w.currentNode); lines.push(...range.getClientRects()); }
    if (!lines.length || !box.width) return;
    const most = (side) => Math.max(...lines.map((r) => r[side])), least = (side) => Math.min(...lines.map((r) => r[side]));
    const x = (v) => (v - box.left) / box.width, y = (v) => 1 - (v - box.top) / box.height;
    this.clear = [this.corner ? -9 : x(least('left') - 20), y(most('bottom') + 20), x(most('right') + 20), this.corner ? 9 : y(least('top') - 20)];
  }

  wake(now) { if (now) this.busy = true; if (!this.raf && this.visible) this.raf = requestAnimationFrame((t) => this.frame(t)); }

  frame(t) {
    this.raf = 0;
    if (!this.visible) return;
    const dt = Math.min(1, (t - this.last) / 1000 || 0.016), p = this.pointer;
    this.last = t;
    this.born ||= t;
    const ease = (v, goal, time) => (still.matches || Math.abs(goal - v) < 0.002 ? goal : v + (goal - v) * (1 - Math.exp(-dt / time)));
    const before = [this.night, this.develop, p.on, p.x, p.y].join();
    this.night = this.night + Math.sign(this.nightGoal - this.night) * Math.min(Math.abs(this.nightGoal - this.night), dt / 1.1);
    this.develop = still.matches ? 1 : Math.min(1, (t - this.born + 60) / 1500); // the picture develops, like a print
    p.on = ease(p.on, p.goal, 0.25); p.x = ease(p.x, p.tx, 0.09); p.y = ease(p.y, p.ty, 0.09);
    const moving = before !== [this.night, this.develop, p.on, p.x, p.y].join();
    if (!still.matches) this.drift += dt * 5;
    // Clouds and stars change slowly, so twelve pictures a second is plenty. Anything else is drawn every frame.
    if (moving || this.busy || t - this.drawn > 83) { this.draw(t / 1000); this.drawn = t; this.busy = false; }
    if (moving || !still.matches) this.wake();
  }

  draw(time) {
    const { canvas, scene, cloud, pointer: p } = this, { gl, at } = press, dpr = Math.min(devicePixelRatio || 1, 2);
    const W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr);
    if (!W || !H || !scene || gl.isContextLost()) return; // the last picture stays on the page
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    if (press.canvas.width < W) press.canvas.width = W;
    if (press.canvas.height < H) press.canvas.height = H;
    gl.viewport(0, 0, W, H);
    // On a tall screen the words take more of the width, so the picture is smaller and starts lower.
    const upright = W < H * 0.9, w = Math.max(W, H * this.tall * (upright ? 0.64 : 1) * scene.ratio), h = w / scene.ratio, sway = (p.x - 0.5) * p.on * -10 * dpr;
    const ch = h * 0.36, cw = ch * cloud.ratio;
    if (this.clouds) gl.uniform4f(at.sky, W * this.clouds[0] - cw * LARGEST - this.drift * dpr + sway * 0.3, h * this.clouds[1] * (upright ? 0.86 : 1), cw, ch);
    else gl.uniform4f(at.sky, 0, 0, 0, 0);
    gl.uniform2f(at.size, W, H); gl.uniform1f(at.cell, Math.max(2, Math.round(this.dot * dpr)));
    gl.uniform1f(at.fade, this.fade); gl.uniform1f(at.soft, this.soft); gl.uniform4f(at.clear, ...this.clear); gl.uniform1f(at.bar, this.bar); gl.uniform1f(at.night, this.night); gl.uniform1f(at.develop, 1 - (1 - this.develop) ** 2); gl.uniform1f(at.time, time);
    gl.uniform2f(at.dusk, ...(this.dawn ? [1 - 0.015 * h / H, 1 - this.dawn * h / H] : this.dusk)); gl.uniform3f(at.lamp, p.x * W, p.y * H, p.on);
    for (const [n, v] of Object.entries(palette())) gl.uniform3fv(at[n], v);
    const from = Math.min(0, Math.max(W - w, W * 0.5 - w * this.focus)), px = from + (w > W + 24 * dpr ? sway : 0), py = -h * this.sink;
    const { inks, moon, sky, disc, hour, phase, sun } = this.clock ? inksAt(this.name, this.hour ?? hourNow(), -from / w) : this.colors;
    // Nothing in the sky goes behind the words, not even the sun.
    const r = sun[2] * h, [left, bottom, right, top] = this.clear;
    const sx = px + sun[0] * w, sy = py + sun[1] * h, behind = sx + r > left * W && sx - r < right * W && sy + r > bottom * H && sy - r < top * H;
    gl.uniform3fv(at.inks, inks); gl.uniform3fv(at.moon, moon); gl.uniform4fv(at.tone, this.tone); gl.uniform3fv(at.skies, sky); gl.uniform3fv(at.disc, disc);
    gl.uniform4f(at.place, px, py, w, h); gl.uniform4f(at.sun, sun[0], sun[1], sun[2], behind ? 0 : sun[3]); gl.uniform4fv(at.hour, hour); gl.uniform1f(at.phase, phase);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.kinds.texture);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, cloud.texture);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene.texture);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.ctx.drawImage(press.canvas, 0, press.canvas.height - H, W, H, 0, 0, W, H);
  }
}
