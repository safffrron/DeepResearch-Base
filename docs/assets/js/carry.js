// Turns progress into a Markdown checklist or a link, and back again.
//
// Progress is a list of [part, day, times]: "foundations/calculus/limits", the day it was ticked, and
// each time it was revisited, as "2027-01-06 yes" or "2027-02-05 no". `topics` is the structure of the
// site, from outline.js. Nothing in this file touches the page.

export const slug = (name) => name.toLowerCase().normalize('NFKD').replace(/[̀-ͯ’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const partsOf = (topics) => topics.flatMap((t) => t.chapters.flatMap((c) => c.parts.map(([id]) => id)));
const isDay = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s));
const WORDS = { yes: 'revisited', no: 'forgotten' };

// ------------------------------------------------------------------------- Markdown

/** A checklist of the whole site that reads well anywhere, with the finished parts ticked. */
export function toMarkdown(topics, entries, { title, url, savedOn, summary }) {
  const done = new Map(entries.map(([id, day, times = []]) => [id, [day, ...times.map((t) => { const [when, answer] = t.split(' '); return `${WORDS[answer]} ${when}`; })].join(', ')]));
  const lines = [`# ${title}: my progress`, '', `Saved on ${savedOn}. ${summary}`, '',
    `To bring this into another browser, open ${url}progress/ there and load this file. You can also edit it by hand: an x between the brackets means you know that part by heart.`];
  for (const t of topics) {
    lines.push('', `## ${t.name}`);
    for (const c of t.chapters) {
      lines.push('', `### [${c.name}](${url}${t.slug}/${c.slug}/)`, '');
      for (const [id, name] of c.parts) lines.push(done.has(id) ? `- [x] ${name} (${done.get(id)})` : `- [ ] ${name}`);
    }
  }
  return `${lines.join('\n')}\n`;
}

/** Reads a checklist. Returns the ticked parts it knows, and the ticked lines it doesn't. */
export function fromMarkdown(text, topics, today) {
  const chapters = topics.flatMap((t) => t.chapters.map((c) => ({ ...c, path: `${t.slug}/${c.slug}` })));
  const entries = [], unknown = []; let chapter = null, lists = 0;
  for (const line of text.split(/\r?\n/)) {
    const head = line.match(/^#{2,4}\s+(.*?)\s*$/);
    if (head) {
      const [, name, link] = head[1].match(/^\[(.*)\]\((.*)\)$/) ?? [null, head[1], ''];
      chapter = chapters.find((c) => link.replace(/[#?].*$/, '').replace(/\/$/, '').endsWith(c.path)) ?? chapters.find((c) => slug(c.name) === slug(name)) ?? null;
      continue;
    }
    const item = line.match(/^\s*[-*+]\s+\[([ xX])\]\s+(.*?)(?:\s+\((\d{4}-\d\d-\d\d)((?:, (?:revisited|forgotten) \d{4}-\d\d-\d\d)*)\))?\s*$/);
    if (!item) continue;
    lists++;
    if (item[1] === ' ') continue;
    const name = item[2].replace(/^\[(.*)\]\(.*\)$/, '$1');
    const part = chapter?.parts.find(([, n]) => slug(n) === slug(name));
    if (!part) { unknown.push(name); continue; }
    const times = (item[4] ?? '').split(', ').slice(1).map((t) => t.split(' ')).filter(([, day]) => isDay(day)).map(([word, day]) => `${day} ${word === WORDS.yes ? 'yes' : 'no'}`);
    entries.push([part[0], isDay(item[3] ?? '') ? item[3] : today, times]);
  }
  return { entries, unknown, isChecklist: lists > 0 };
}

// ----------------------------------------------------------------------------- links

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const START = Date.UTC(2020, 0, 1);

/** Four letters that stand for a part. The build checks that no two parts share them. */
export function shorten(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return [18, 12, 6, 0].map((s) => LETTERS[(h >>> s) & 63]).join('');
}

/** The end of a link that carries everything: days, each followed by the parts ticked that day. Then the same for revisits. */
export function toHash(entries) {
  const groups = new Map(), put = (day, answer, id) => { const key = `${Math.round((Date.parse(day) - START) / 864e5).toString(36)}${answer}`; groups.set(key, (groups.get(key) ?? '') + shorten(id)); };
  for (const [id, day] of entries) put(day, '', id);
  for (const [id, , times = []] of entries) for (const t of times) { const [day, answer] = t.split(' '); put(day, answer === 'yes' ? '.y' : '.n', id); }
  return `#from=1${[...groups].map(([key, ids]) => `~${key}.${ids}`).join('')}`;
}

/** Reads the end of such a link. Returns null if it isn't one. */
export function fromHash(hash, topics) {
  if (!hash.startsWith('#from=1')) return null;
  const known = new Map(partsOf(topics).map((id) => [shorten(id), id])), entries = new Map(); let unknown = 0;
  for (const group of decodeURIComponent(hash).slice(7).split('~').filter(Boolean)) {
    const [day, ...rest] = group.split('.'), ids = rest.pop() ?? '', answer = { y: 'yes', n: 'no' }[rest[0]], n = /^[0-9a-z]{1,4}$/.test(day) ? parseInt(day, 36) : NaN;
    if (Number.isNaN(n)) { unknown++; continue; }
    const date = new Date(START + n * 864e5).toISOString().slice(0, 10);
    for (const s of ids.match(/.{4}/g) ?? []) {
      const id = known.get(s);
      if (!id) unknown++; else if (!answer) entries.set(id, [id, date, []]); else entries.get(id)?.[2].push(`${date} ${answer}`);
    }
  }
  return { entries: [...entries.values()], unknown };
}
