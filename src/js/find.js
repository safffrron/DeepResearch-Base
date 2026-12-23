// Finds topics, chapters, sections and puzzles by name. Nothing in this file touches the page.
//
// It forgives a lot: American spelling for British, "rl" for reinforcement learning, a letter or two
// typed wrong, and the name of the chapter next to the thing you want, as in "calculus limits".

const GREEK = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', λ: 'lambda', μ: 'mu', π: 'pi', σ: 'sigma', τ: 'tau', φ: 'phi' };
const SMALL = new Set(['a', 'an', 'and', 'are', 'do', 'does', 'for', 'how', 'in', 'is', 'it', 'of', 'on', 'or', 'the', 'to', 'what', 'why', 'with']);

/** A word as it is compared: one spelling, no accents, no apostrophes. */
const fold = (word) => word.toLowerCase().replace(/[α-ω]/g, (c) => GREEK[c] ?? c).replace('++', 'pp').normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '')
  .replace(/z/g, 's').replace(/(\w\w)our(?=$|s|al|ed|ing|hood)/, '$1or').replace(/ll(?=ing$|ed$|ers?$)/, 'l').replace(/(\w)tre(s?)$/, '$1ter$2');
/** The words of a name, with where each one is, so that a match can be shown. */
const wordsOf = (name) => [...name.matchAll(/[\p{L}\p{N}]+(?:['’]\p{L}+)?(?:\+\+)?/gu)].map((m) => ({ at: m.index, size: m[0].length, raw: m[0].toLowerCase(), word: fold(m[0]) }));

// Short names that initials alone don't give away.
const SHORT = { anova: 'analysis of variance', bfs: 'breadth first', ddp: 'data parallelism', em: 'expectation maximisation', gmm: 'gaussian mixtures', llm: 'language models', map: 'maximum a posteriori', rope: 'rotary embedding', vae: 'variational autoencoder', vit: 'vision transformers' };

/** Everything that can be found. `inside` lists the topics of each section, and `explained` where a written chapter covers them, from contents.js. */
export function listOf(topics, inside, explained = {}) {
  const list = [], put = (kind, name, path, hash, around, place, topic, more = {}) => {
    const words = wordsOf(name);
    list.push({ kind, name, path, hash, place, topic, words, letters: words.map((w) => w.word[0]).join(''), around: wordsOf(around).map((w) => w.word), ...more });
  };
  for (const t of topics) {
    put('topic', t.name, `${t.slug}/`, '', '', `Topic, ${t.chapters.length} chapters`, t);
    for (const c of t.chapters) {
      const path = `${t.slug}/${c.slug}/`;
      put('chapter', c.name, path, '', t.name, `Chapter in ${t.name}`, t);
      for (const [id, name] of c.parts) {
        if (c.puzzles) { put('puzzle', name, path, id.replace('/', '-'), `puzzle ${c.name} ${t.name}`, `Puzzle in ${c.name}`, t); continue; }
        const hash = id.split('/').at(-1);
        put('section', name, path, hash, `${c.name} ${t.name}`, `Section of ${c.name}`, t);
        for (const item of inside[id] ?? []) { const at = explained[path]?.[item]; put('item', item, path, at ?? hash, `${name} ${c.name} ${t.name}`, c.name, t, at ? {} : { text: item }); }
      }
    }
  }
  return list;
}

/** Whether two words are the same but for a slip of the fingers: a letter wrong, missing, added or swapped. */
function slip(typed, word) {
  const most = typed.length > 7 ? 2 : 1, end = Math.min(word.length, typed.length + most);
  let before = [], row = Array.from({ length: end + 1 }, (_, j) => j);
  for (let i = 1; i <= typed.length; i++) {
    const next = [i];
    for (let j = 1; j <= end; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (typed[i - 1] !== word[j - 1]));
      if (i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    before = row; row = next;
  }
  return Math.min(...row.slice(Math.max(0, typed.length - most))) <= most; // the rest of the word may not be typed yet
}

const KIND = { topic: 1.6, chapter: 1.5, section: 0.7, puzzle: 0.6, item: 0 };

/** The best matches for what was typed, best first. Each comes with `marks`, the parts of its name that matched. */
export function find(list, typed, most = 40) {
  const all = wordsOf(typed), big = all.filter((w) => !SMALL.has(w.raw)), asked = (big.length ? big : all).map((w) => { const one = w.word.length > 3 ? w.word.replace(/([^s])s$/, '$1') : w.word; return { ...w, one, short: Object.hasOwn(SHORT, w.raw) ? wordsOf(SHORT[w.raw]) : null }; });
  if (!asked.length) return [];
  const search = (loose) => {
    const found = [];
    for (const x of list) {
      let score = 0, own = 0, sure = 0.2; const marks = new Map();
      for (const q of asked) {
        let best = 0, mark = null, letters = false;
        for (const w of x.words) {
          const full = w.word === q.word || w.raw === q.raw, begins = full || w.word === q.one || w.word.startsWith(q.word) || w.raw.startsWith(q.raw);
          const rate = full ? 4 : begins ? 2.6 + Math.min(1, q.word.length / w.word.length) : q.raw.length > 4 && w.word.includes(q.word) ? 1 : loose && q.word.length > 4 && slip(q.word, w.word) ? 0.8 : 0;
          if (rate > best) { best = rate; mark = begins ? [w.at, w.at + (full ? w.size : Math.min(w.size, q.raw.length))] : [w.at, w.at + w.size]; }
        }
        // Initials: "svd" is singular value decomposition. Better without small words, and best at the start of the name.
        for (let at = x.kind === 'puzzle' ? -1 : x.letters.indexOf(q.word); q.word.length > 1 && at >= 0; at = x.letters.indexOf(q.word, at + 1)) {
          const run = x.words.slice(at, at + q.word.length), last = run.at(-1), rate = 1.6 + (run.some((w) => SMALL.has(w.raw)) ? 0 : 1) + (at ? 0 : 0.7);
          if (rate > best) { best = rate; mark = [run[0].at, last.at + last.size]; letters = run.length < x.words.length; }
        }
        if (q.short) for (let at = 0; at + q.short.length <= x.words.length; at++) {
          const run = x.words.slice(at, at + q.short.length), last = run.at(-1);
          if (run.every((w, i) => w.word.startsWith(q.short[i].word.replace(/s$/, '')))) { best = 6; mark = [run[0].at, last.at + last.size]; letters = false; }
        }
        if (best) { own++; marks.set(mark[0], mark); if (!letters) sure = 1; } else if (x.around.some((w) => w === q.one || w.startsWith(q.word))) best = 0.5;
        if (!best) { score = -1; break; }
        score += best;
      }
      if (score < 0 || !own) continue;
      score = score / asked.length + sure * KIND[x.kind] + 1.6 * marks.size / x.words.length;
      found.push({ ...x, score, marks: [...marks.values()].sort((a, b) => a[0] - b[0]) });
    }
    return found.sort((a, b) => b.score - a.score || a.name.length - b.name.length).slice(0, most);
  };
  const exact = search(false);
  return exact.length ? exact : search(true);
}
