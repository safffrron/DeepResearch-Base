// Small helpers for figures. A figure is a file in js/figures/ that exports one function:
//
//   export default function (fig) { ... }     fig is the <figure data-figure="name"> element
//
// It finds its canvas, controls and readout inside the figure and wires them up.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** A number for a readout, with a real minus sign. */
export const num = (v, digits = 2) => v.toFixed(digits).replace('-', '\u2212');
export const still = matchMedia('(prefers-reduced-motion: reduce)');

/** The page's own colors, by name: color('indigo'), color('saffron'), color('ink-3')... */
export const color = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();

/** Text on a canvas, edged in the panel color so that no line behind it runs through the letters. */
export function label(c, text, x, y, align = 'left') {
  c.save();
  c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = 5; c.strokeStyle = color('panel'); c.strokeText(text, x, y);
  c.fillStyle = color('ink-strong'); c.fillText(text, x, y);
  c.restore();
}

/** Calls draw(ctx, width, height) now, on resize and when the theme changes. Returns a redraw function. */
export function onCanvas(canvas, draw) {
  const ctx = canvas.getContext('2d');
  const run = () => {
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
  return input;
}

/** Points that can be dragged, or moved with the arrow keys. at() gives [x, y] in px; move(x, y) receives them. */
export function handles(canvas, points) {
  let held = null;
  const where = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const near = ([x, y]) => points.map((p) => [Math.hypot(p.at()[0] - x, p.at()[1] - y), p]).sort((a, b) => a[0] - b[0])[0];
  canvas.addEventListener('pointerdown', (e) => { const [d, p] = near(where(e)); if (d > 34) return; held = p; canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => { const at = where(e); if (held) held.move(...at); else canvas.style.cursor = near(at)[0] < 24 ? 'grab' : ''; });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { held = null; });
  // A focusable stand-in for each point, so that the keyboard can do everything the mouse can.
  for (const p of points) {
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
