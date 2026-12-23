// What this reader knows by heart. It stays in the browser, under one key:
//
//   {v: 1, done: {part: day it was ticked}, again: {part: ['2027-01-06 yes', '2027-02-05 no', ...]}}
//
// `again` holds each time a part was revisited, and whether it was still known. Whenever anything
// changes, here or in another tab, the document gets a "progress" event.

const KEY = 'base-progress';
let done, again, kept = true;
read();

function read() {
  let from = {};
  try { from = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* nothing kept, or nothing readable */ }
  done = new Map(Object.entries(from.done ?? {})); again = new Map(Object.entries(from.again ?? {}));
}
const tell = () => document.dispatchEvent(new CustomEvent('progress'));
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ v: 1, done: Object.fromEntries(done), again: Object.fromEntries(again) })); kept = true; } catch { kept = false; }
  tell();
}
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { read(); tell(); } });
addEventListener('pageshow', (e) => { if (e.persisted) { read(); tell(); } }); // coming back with the back button

/** A date as 2026-12-23, in the reader's own time zone. */
export const dayName = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** 2026-12-23 as 23 December 2026. */
export const longDay = (day) => new Date(`${day}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** Everything ticked, as a list of [part, day, times it was revisited]. */
export const all = () => [...done].map(([id, day]) => [id, day, timesOf(id)]);
export const has = (id) => done.has(id);
export const dayOf = (id) => done.get(id);
export const timesOf = (id) => again.get(id) ?? [];
/** False when the browser refuses to store anything, as some private windows do. */
export const isKept = () => kept;

export function tick(ids, on) {
  for (const id of ids) if (!on) { done.delete(id); again.delete(id); } else if (!done.has(id)) done.set(id, dayName());
  save();
}
// In order, and on the same day "no" before "yes".
const addTimes = (id, times) => again.set(id, [...new Set([...timesOf(id), ...times])].sort());
/** A part was looked at again, and was still known or wasn't. */
export function revisit(id, known) {
  if (!done.has(id)) return;
  addTimes(id, [`${dayName()} ${known ? 'yes' : 'no'}`]);
  save();
}
/** Adds progress from somewhere else. Nothing already here is lost, and the earlier date wins. Returns how much of it was new. */
export function add(entries) {
  const fresh = entries.filter(([id]) => !done.has(id)).length; let revisits = 0;
  for (const [id, day, times = []] of entries) {
    if (!done.has(id) || day < done.get(id)) done.set(id, day);
    revisits += times.filter((t) => !timesOf(id).includes(t)).length;
    if (times.length) addTimes(id, times);
  }
  save();
  return { fresh, revisits };
}
export function clear() { done = new Map(); again = new Map(); save(); }

// ------------------------------------------------------------------------- fading
//
// What was learned fades, quickly at first and more slowly after each time it was still known. A part
// keeps half its light for this many days, and then it is time to revisit it.

export const LASTS = [14, 30, 75, 180, 365];

/** When a part was last known, and how many times in a row it has been since it was learned or forgotten. */
function memory(id) {
  let last = done.get(id), times = 0;
  for (const [day, answer] of timesOf(id).map((x) => x.split(' '))) if (answer === 'yes') { last = day; times++; } else times = 0;
  return { last, lasts: LASTS[Math.min(times, LASTS.length - 1)] };
}
/** How bright a part is: 1 when it was known today, a half when it is time to revisit it, 0 if it isn't ticked. */
export function light(id, today = dayName()) {
  if (!done.has(id)) return 0;
  const { last, lasts } = memory(id);
  return 2 ** (-Math.max(0, Date.parse(today) - Date.parse(last)) / 864e5 / lasts);
}
export const isFading = (id) => done.has(id) && light(id) <= 0.5;
export const lastsNow = (id) => memory(id).lasts;

/** How far along a chapter is: parts known, parts in all, the day it was finished, how bright it is and how many parts are fading. */
export function standing(chapter) {
  const mine = chapter.parts.map(([id]) => id).filter(has), of = chapter.parts.length;
  return {
    known: mine.length, of, finished: mine.length === of ? mine.map(dayOf).sort().at(-1) : null,
    light: mine.reduce((sum, id) => sum + light(id), 0) / (mine.length || 1), fading: mine.filter(isFading).length,
  };
}
