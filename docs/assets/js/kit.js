// Small helpers for figures. A figure is a file in js/figures/ that exports one function:
//
//   export default function (fig) { ... }     fig is the <figure data-figure="name"> element
//
// It finds its canvas, controls and readout inside the figure and wires them up.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** A number for a readout, with a real minus sign, but never a minus zero. */
export const num = (v, digits = 2) => { const s = v.toFixed(digits); return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '\u2212'); };
export const still = matchMedia('(prefers-reduced-motion: reduce)');

/** The page's own colors, by name: color('one') to color('four') for figures, color('ink-3'), color('panel')... */
export const color = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
/** Does the page wear its night colors? Then ink-3 is lighter than panel-2, so dark and light squares have to swap them. */
export const night = () => document.documentElement.dataset?.theme === 'dark';

/** Text on a canvas, edged in the panel color so that no line behind it runs through the letters. */
export function label(c, text, x, y, align = 'left') {
  c.save();
  c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = 5; c.strokeStyle = color('panel'); c.strokeText(text, x, y);
  c.fillStyle = color('ink-strong'); c.fillText(text, x, y);
  c.restore();
}

/** Plain words on a canvas, for titles, axes and names. Returns their width. */
export function say(c, text, x, y, { align = 'left', ink = 'ink-3', size = 12, weight = 400, base = 'middle' } = {}) {
  c.fillStyle = color(ink); c.font = `${weight} ${size}px "IBM Plex Sans", sans-serif`; c.textAlign = align; c.textBaseline = base; c.fillText(text, x, y);
  return c.measureText(text).width;
}
/** A straight line in the present color and width. */
export function line(c, a, b) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }

/** An arrow from one point to another. */
export function arrow(c, [x0, y0], [x1, y1], ink, { width = 2.25, head = 9 } = {}) {
  const long = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), h = Math.min(head, long * 0.6);
  c.save(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = width; c.lineCap = 'round'; c.setLineDash([]);
  if (long > 1) {
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - h * 0.7 * Math.cos(a), y1 - h * 0.7 * Math.sin(a)); c.stroke();
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - h * Math.cos(a - 0.42), y1 - h * Math.sin(a - 0.42)); c.lineTo(x1 - h * Math.cos(a + 0.42), y1 - h * Math.sin(a + 0.42)); c.fill();
  } else { c.beginPath(); c.arc(x1, y1, 3, 0, 7); c.fill(); }
  c.restore();
}

/** The ring that says "drag me", at the end of an arrow. */
export function grip(c, [x, y], ink, focused = false) {
  c.save(); c.beginPath(); c.arc(x, y, focused ? 9 : 7, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = ink; c.lineWidth = 2.25; c.stroke(); c.restore();
}

const LEAN = { V: 0.22, U: 0.11 }; // how far these letters lean over what is raised behind them

/**
 * Math on a canvas, in the fonts of the equations around it: math(c, 'σ_1 u_1 = 1.41', x, y). Letters are
 * italic, _ and ^ lower and raise what follows (one sign, or a group in braces), and words in double quotes stand
 * upright, as in '"sin" x'. `on` is the color behind it, and
 * `patch` puts a whole piece of that color there, for a label in the middle of a line.
 */
export function math(c, text, x, y, { align = 'left', ink = color('ink-strong'), size = 17, on = color('panel'), patch = false } = {}) {
  const runs = []; let up = 0;
  for (const [, mark, group, roman, one] of text.matchAll(/([_^])?(?:\{([^}]*)\}|"([^"]*)"|([\s\S]))/gu)) {
    const s = group ?? roman ?? one; if (!s) continue;
    up = mark === '_' ? -1 : mark === '^' ? 1 : 0;
    const px = up ? size * 0.7 : size;
    for (const ch of s) runs.push({ ch: ch === 'ℝ' ? 'R' : ch, up, font: `${ch === 'ℝ' ? `${px}px KaTeX_AMS` : ch === 'T' && up > 0 ? `${px}px KaTeX_SansSerif` : roman === undefined && /[a-zA-Zα-ω]/u.test(ch) ? `italic ${px}px KaTeX_Math` : `${px}px KaTeX_Main`}, "Times New Roman", serif` });
  }
  c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  let wide = 0; for (const [i, r] of runs.entries()) { if (r.up > 0 && !runs[i - 1]?.up) wide += size * (LEAN[runs[i - 1]?.ch] ?? 0); c.font = r.font; r.at = wide; wide += c.measureText(r.ch).width + (r.up ? 0.4 : 0); }
  const left = x - (align === 'right' ? wide : align === 'center' ? wide / 2 : 0), base = y + size * 0.3;
  if (patch) { c.fillStyle = on; c.fillRect(left - 7, y - size * 0.7, wide + 14, size * 1.4); }
  for (const pass of on ? ['stroke', 'fill'] : ['fill']) for (const r of runs) {
    c.font = r.font; c.lineWidth = 5; c.strokeStyle = on; c.fillStyle = ink;
    c[`${pass}Text`](r.ch, left + r.at, base - r.up * size * (r.up > 0 ? 0.36 : 0.17));
  }
  c.restore();
  return wide;
}
/** Draws again once the fonts of math() are there. */
export const withMath = (redraw) => Promise.all([document.fonts.load('italic 17px KaTeX_Math', 'σ'), document.fonts.load('17px KaTeX_Main', '1'), document.fonts.load('17px KaTeX_AMS', 'R'), document.fonts.load('17px KaTeX_SansSerif', 'T')]).then(redraw, () => {});

/** The numbers behind one of the page's colors: rgb('one') is [58, 77, 181] by day. */
export const rgb = (name) => { const h = color(name).replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };

/**
 * Prints a field in dots, like the landscapes. at(u, v), with u and v from 0 to 1, gives how much of the paper to
 * cover, from 0 to 1, and optionally which of the `inks` to use. `thresholds` comes from grain.js.
 */
export function printDots(c, thresholds, [x, y, w, h], at, inks, size = 1.5) {
  const dpr = c.getTransform().a, cell = Math.max(1, Math.round(size * dpr)) / dpr, W = Math.max(1, Math.round(w / cell)), H = Math.max(1, Math.round(h / cell));
  const small = document.createElement('canvas'), s = small.getContext('2d'), img = s.createImageData(small.width = W, small.height = H), out = img.data;
  for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k += 4) {
    const [cover, ink = 0] = at((i + 0.5) / W, (j + 0.5) / H);
    if (thresholds[(j % 64) * 64 + (i % 64)] >= cover) continue;
    out[k] = inks[ink][0]; out[k + 1] = inks[ink][1]; out[k + 2] = inks[ink][2]; out[k + 3] = 255;
  }
  s.putImageData(img, 0, 0);
  c.save(); c.imageSmoothingEnabled = false; c.drawImage(small, x, y, W * cell, H * cell); c.restore();
}

/**
 * Calls draw(ctx, width, height) now, on resize and when the theme changes. Returns a redraw function.
 * `tall`, if given, sets the height from the width, for figures that stack their parts on a phone.
 */
export function onCanvas(canvas, draw, tall) {
  const ctx = canvas.getContext('2d');
  const run = () => {
    if (tall && canvas.clientWidth) canvas.style.height = `${Math.round(tall(canvas.clientWidth))}px`;
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2.5);
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
  };
  let queued = 0;
  const redraw = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; run(); }); };
  new ResizeObserver(redraw).observe(canvas);
  document.addEventListener('themechange', redraw);
  document.fonts?.ready.then(redraw);
  run();
  return redraw;
}

/**
 * Calls tick(seconds) before every frame, as long as the canvas is in sight and nobody has stopped it. Returns an object with
 * on, go() and stop(). If the reader wants less motion, it waits for go().
 */
export function motion(canvas, tick) {
  let seen = false, frame = 0, last = 0;
  const run = (now) => { frame = 0; if (!m.on || !seen) return; const dt = clamp((now - last) / 1000, 0, 0.05); last = now; frame = requestAnimationFrame(run); tick(dt); }, wake = () => { if (!frame && m.on && seen) { last = performance.now(); frame = requestAnimationFrame(run); } }, m = { on: !still.matches, go() { m.on = true; wake(); }, stop() { m.on = false; } };
  new IntersectionObserver((list) => { seen = list[list.length - 1].isIntersecting; wake(); }).observe(canvas);
  return m;
}

/** A row of choices: <div class="seg" role="radiogroup"><button data-value="a">... Arrow keys move the choice. */
export function choices(root, value, onChange) {
  const buttons = $$('button', root);
  const set = (v) => { for (const b of buttons) { const on = b.dataset.value === v; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; } };
  const pick = (b) => { set(b.dataset.value); onChange(b.dataset.value); };
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = buttons[(i + step + buttons.length) % buttons.length];
      next.focus(); pick(next);
    });
  });
  set(value);
}

/** A slider: <label class="slider">Name <input type="range"> <output></output></label> */
export function slider(root, onInput, format = String) {
  const input = $('input', root), out = $('output', root);
  const run = () => { out.textContent = format(Number(input.value)); onInput(Number(input.value)); };
  input.addEventListener('input', run);
  run();
  // Moved before the figure was there, or put back by the browser after a reload: tell the figure once more when all of it is ready.
  if (input.value !== input.defaultValue) queueMicrotask(run);
  return input;
}

/**
 * Points that can be dragged, or moved with the arrow keys. at() gives [x, y] in px; move(x, y) receives them.
 * A `silent` point is a second way to move something that already has one, so the keyboard skips it.
 */
export function handles(canvas, points) {
  let held = null;
  const where = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const near = ([x, y]) => points.map((p) => [Math.hypot(p.at()[0] - x, p.at()[1] - y), p]).sort((a, b) => a[0] - b[0])[0];
  // On a touch screen the page still scrolls, unless the finger lands on a point.
  canvas.addEventListener('touchstart', (e) => { const t = e.touches[0], r = canvas.getBoundingClientRect(); if (near([t.clientX - r.left, t.clientY - r.top])[0] <= 34) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointerdown', (e) => { const [d, p] = near(where(e)); if (d > 34) return; held = p; canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => { const at = where(e); if (held) held.move(...at); else canvas.style.cursor = near(at)[0] < 24 ? 'grab' : ''; });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { held = null; });
  // A focusable stand-in for each point, so that the keyboard can do everything the mouse can.
  for (const p of points.filter((q) => !q.silent)) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', `${p.name}. Use the arrow keys to move it.`);
    b.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      const [x, y] = p.at(), s = e.shiftKey ? 24 : 6;
      p.move(x + d[0] * s, y + d[1] * s);
    });
    b.addEventListener('focus', () => { p.focused = true; p.move(...p.at()); });
    b.addEventListener('blur', () => { p.focused = false; p.move(...p.at()); });
    canvas.after(b);
  }
}

/**
 * Something that turns when you drag beside the points: onTurn(dx, dy) gets the way in px. Call it after handles(), so
 * that points come first. `inside(x, y)` says where on the canvas it works, and `name` is for the keyboard.
 */
export function turns(canvas, name, inside, onTurn) {
  let last = null;
  const where = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.style.touchAction = 'pan-y'; // sideways it turns, up and down the page still scrolls
  canvas.addEventListener('pointerdown', (e) => { const p = where(e); if (e.defaultPrevented || !inside(...p)) return; last = p; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { const p = where(e); if (last) { onTurn(p[0] - last[0], p[1] - last[1]); last = p; canvas.style.cursor = 'grabbing'; } else if (inside(...p)) canvas.style.cursor ||= 'ew-resize'; else if (canvas.style.cursor === 'ew-resize') canvas.style.cursor = ''; });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { if (last) canvas.style.cursor = ''; last = null; });
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', `${name}. Use the left and right arrow keys.`);
  b.addEventListener('keydown', (e) => { const d = { ArrowLeft: -12, ArrowRight: 12 }[e.key]; if (d) { e.preventDefault(); onTurn(d, 0); } });
  canvas.after(b);
}

/**
 * Things on a canvas that can be clicked, such as hats or cells. spots() gives them as [x, y, width, height, what], in the order in which the
 * arrow keys go through them, and onPick(what) receives the chosen one. Returns a function that gives the spot at which the keyboard is, or
 * null, so that the figure can draw a ring around it. Call it before onCanvas().
 */
export function picks(canvas, name, spots, onPick, redraw) {
  const b = document.createElement('button'), under = (e) => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return spots().find((s) => x >= s[0] && x < s[0] + s[2] && y >= s[1] && y < s[1] + s[3]); };
  let at = 0, held = false;
  b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', `${name}. Choose one with the arrow keys, then press Enter.`);
  b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = spots().length; if (!d || !n) return; e.preventDefault(); at = (at + d + n) % n; redraw(); });
  b.addEventListener('click', () => { const s = spots()[at]; if (s) onPick(s[4]); });
  for (const type of ['focus', 'blur']) b.addEventListener(type, () => { held = type === 'focus'; redraw(); });
  canvas.after(b);
  canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = under(e) ? 'pointer' : ''; });
  canvas.addEventListener('click', (e) => { const s = under(e); if (s) onPick(s[4]); });
  return () => (held ? spots()[at] ?? null : null);
}
