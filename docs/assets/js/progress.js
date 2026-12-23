// What this reader knows by heart. It stays in the browser, under one key, as {v: 1, done: {part: day}}.
// Whenever it changes, here or in another tab, the document gets a "progress" event.

const KEY = 'base-progress';
let done = read(), kept = true;

function read() {
  try { return new Map(Object.entries(JSON.parse(localStorage.getItem(KEY))?.done ?? {})); } catch { return new Map(); }
}
const tell = () => document.dispatchEvent(new CustomEvent('progress'));
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ v: 1, done: Object.fromEntries(done) })); kept = true; } catch { kept = false; }
  tell();
}
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { done = read(); tell(); } });
addEventListener('pageshow', (e) => { if (e.persisted) { done = read(); tell(); } }); // coming back with the back button

/** A date as 2026-12-23, in the reader's own time zone. */
export const dayName = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** 2026-12-23 as 23 December 2026. */
export const longDay = (day) => new Date(`${day}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const all = () => done;
export const has = (id) => done.has(id);
/** False when the browser refuses to store anything, as some private windows do. */
export const isKept = () => kept;

export function tick(ids, on) {
  for (const id of ids) if (!on) done.delete(id); else if (!done.has(id)) done.set(id, dayName());
  save();
}
/** Adds progress from somewhere else. Nothing already here is lost, and the earlier date wins. */
export function add(entries) {
  let fresh = 0;
  for (const [id, day] of entries) { if (!done.has(id)) fresh++; if (!done.has(id) || day < done.get(id)) done.set(id, day); }
  save();
  return fresh;
}
export function clear() { done = new Map(); save(); }

/** How far along a chapter is: parts known, parts in all, and the day it was finished. */
export function standing(chapter) {
  const days = chapter.parts.map(([id]) => done.get(id)).filter(Boolean), of = chapter.parts.length;
  return { known: days.length, of, finished: days.length === of ? days.sort().at(-1) : null };
}
