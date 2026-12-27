// Builds the site into docs/, the folder GitHub Pages serves. Needs Node, nothing else.
//
//   npm run build    build once
//   npm run dev      build, serve at http://localhost:4173/DeepResearch-Base/, rebuild on save

import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync, watch } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shorten, slug } from './src/js/carry.js';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'docs');
const serving = process.argv.includes('--serve');
const katex = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Math can be typed as in LaTeX: $x^2$ in a sentence, and $$x^2$$ on its own line. Code is left alone. */
function typeset(text) {
  const tex = (s) => s.trim().replace(/&(?!amp;|lt;|gt;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return text.split(/(<pre[\s\S]*?<\/pre>|<code>[\s\S]*?<\/code>)/).map((part, i) => (i % 2 ? part : part
    .replace(/\$\$([^$]+)\$\$/g, (_, s) => `<div class="eq">${tex(s)}</div>`)
    // A bracket or a full stop stays on the same line as the formula it belongs to.
    .replace(/([(“]?)\$([^$]+)\$([.,;:!?)”’]*)/g, (_, open, s, after) => (open || after ? `<span class="nb">${open}<span class="m">${tex(s)}</span>${after}</span>` : `<span class="m">${tex(s)}</span>`)))).join('');
}

/** Turns the names in `needs` into the chapters themselves, and stops at a wrong name or a circle. */
function linkNeeds(chapters) {
  const at = new Map(chapters.map((c) => [c.path.slice(0, -1), c]));
  for (const c of chapters) c.needs = (c.needs ?? []).map((n) => { if (!at.has(n)) throw new Error(`content/site.mjs: ${c.path.slice(0, -1)} needs ${n}, which is not a chapter`); return at.get(n); });
  const checked = new Set();
  const follow = (c, way) => {
    if (way.includes(c)) throw new Error(`content/site.mjs: these chapters need each other in a circle: ${[...way.slice(way.indexOf(c)), c].map((x) => x.name).join(', ')}`);
    if (!checked.has(c)) { for (const n of c.needs) follow(n, [...way, c]); checked.add(c); }
  };
  for (const c of chapters) follow(c, []);
}

/** Gives every smaller heading an id, made from its section's id and its own name. Returns the page and what each heading says it covers. */
function nameHeadings(text) {
  let section = ''; const covers = [];
  const named = text.replace(/<h([23])((?: [a-z-]+="[^"]*")*)>(.*?)<\/h\1>/g, (_, level, attributes, name) => {
    const given = attributes.match(/ id="([^"]+)"/)?.[1], id = given ?? (section && `${section}-${slug(name.replace(/<[^>]+>/g, ''))}`); if (level === '2') section = id;
    for (const topic of attributes.match(/ data-covers="([^"]+)"/)?.[1].split('; ') ?? []) covers.push([topic, id]);
    return id ? `<h${level} id="${id}">${name}</h${level}>` : `<h${level}>${name}</h${level}>`;
  });
  return { named, covers };
}

/** Finds the puzzles in a written chapter, the topics each heading covers, and the questions it ends with, by the section each one is about. */
function readChapter(c) {
  c.text = c.text.replace(/<div class="puzzle" data-part="puzzle\/([^"]+)"/g, (tag, id) => `${tag} id="puzzle-${id}"`);
  c.questions = {};
  const note = (what, list) => { if (list.length) console.log(`${c.path} ${what}: ${list.map((x) => x.anchor).join(', ')}`); };
  note(c.puzzles ? 'has no text yet for' : 'has no heading with the id of these sections, so search leads to the list at its end', c.parts.filter((x) => !c.text.includes(`id="${x.anchor}"`)));
  if (c.puzzles) return;
  const { named, covers } = nameHeadings(c.text), topics = c.parts.flatMap((x) => x.items.map((i) => i.name)); c.text = named; c.explained = {};
  for (const [topic, id] of covers) { if (!topics.includes(topic)) throw new Error(`${c.path}: a heading covers "${topic}", which is not in the outline of this chapter`); c.explained[topic] = id; }
  const left = topics.filter((t) => !c.explained[t]); if (left.length) console.log(`${c.path} has no heading that covers: ${left.join('; ')}`);
  for (const [, about, question, answer] of c.text.matchAll(/<details data-about="([^"]+)">\s*<summary>(.*?)<\/summary>(.*?)<\/details>/gs)) {
    const part = c.parts.find((x) => x.anchor === about);
    if (!part) throw new Error(`${c.path}: a question is about "${about}", which is not one of its sections: ${c.parts.map((x) => x.anchor).join(', ')}`);
    (c.questions[part.id] ??= []).push([question.trim(), answer.trim()]);
  }
  note('has no question about', c.parts.filter((x) => !c.questions[x.id]));
}

async function build() {
  // A fresh import each time, so that `npm run dev` picks up edits.
  const { site, topics } = await import(`./content/site.mjs?${Date.now()}`), { outline } = await import(`./content/outline.mjs?${Date.now()}`);

  for (const t of topics) {
    t.path = `${t.slug}/`;
    for (const c of t.chapters) {
      c.topic = t;
      c.path = `${t.slug}/${c.slug}/`;
      c.file = join(here, 'content/chapters', t.slug, `${c.slug}.html`);
      c.written = existsSync(c.file);
      c.sections = outline[`${t.slug}/${c.slug}`];
      if (!c.sections) throw new Error(`content/outline.mjs has no sections for ${t.slug}/${c.slug}`);

      // The parts a reader ticks off: sections, or in quant puzzles the puzzles themselves.
      c.puzzles ??= t.puzzles ?? false;
      c.sections = c.sections.map(([name, items, old]) => c.puzzles
        ? { name, items: items.map((item) => { const [title, id] = [item].flat(); return { name: title, id: `puzzle/${typeof id === 'number' ? id : slug(id ?? title)}`, link: typeof id === 'number' ? `https://brainstellar.com/puzzles/${id}` : '' }; }) }
        : { name, id: `${t.slug}/${c.slug}/${slug(old ?? name)}`, items: items.map((item) => ({ name: item })) });
      c.parts = c.puzzles ? c.sections.flatMap((x) => x.items) : c.sections;
      for (const x of c.parts) x.anchor = c.puzzles ? x.id.replace('/', '-') : x.id.split('/').at(-1); // its place on the chapter's page
      c.text = c.written ? typeset(await readFile(c.file, 'utf8')) : '';
    }
  }
  const chapters = topics.flatMap((t) => t.chapters);
  linkNeeds(chapters);
  for (const c of chapters.filter((x) => x.written)) readChapter(c);
  const written = chapters.filter((c) => c.written).length;
  const parts = chapters.flatMap((c) => c.parts.map((x) => x.id));
  for (const [what, list] of [['name', parts], ['short code', parts.map(shorten)]]) {
    const twice = parts.filter((_, i) => list.indexOf(list[i]) !== i);
    if (twice.length) throw new Error(`These parts share a ${what} with another one, so rename them in content/outline.mjs: ${twice.join(', ')}`);
  }
  const updated = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  // --------------------------------------------------------------------- shared parts

  const themeButton = '<button class="theme" type="button">Dark</button>';

  /** A topic's own color, for everything inside the element this is put on. */
  const hue = (t) => `--by-day: ${t.hue[0]}; --by-night: ${t.hue[1]}`;

  /** The bar at the top: where you are on the left, search, progress, the author and the theme on the right. */
  const bar = (root, trail = [], here = '') => `<nav class="bar" aria-label="Site">
  <p class="trail"><a class="home" href="${root || './'}">${esc(site.title)}</a>${trail.map(([name, href]) => ` <span aria-hidden="true">/</span> <a href="${href}">${esc(name)}</a>`).join('')}</p>
  <p class="aside"><button class="search" type="button" title="Search (press /)" aria-keyshortcuts="/">Search</button> <a class="to-progress" href="${root}progress/"${here === 'progress' ? ' aria-current="page"' : ''}>Progress</a> <a class="author" href="${site.authorUrl}">${esc(site.author)}</a> ${themeButton}</p>
</nav>`;

  const print = (scene, attributes, alt) => `<canvas class="print" data-scene="${scene}" ${attributes} ${alt ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"'}></canvas>`;

  /** The same place as the front page, after dark. */
  const footer = (root) => `<footer class="foot" data-light>
  ${print('base', 'data-focus="0.86" data-tall="0.84" data-sink="0.09" data-dusk="0 0.36" data-clear=".foot-text"', 'The research station by the lake at night, with its windows lit.')}
  <div class="foot-text">
    <div>
      <p class="foot-name">${esc(site.title)}</p>
      <p>${esc(site.about)}</p>
    </div>
    <ul>
${topics.map((t) => `      <li><a href="${root}${t.path}">${esc(t.name)}</a></li>`).join('\n')}
    </ul>
    <ul>
${site.links.map(([name, href]) => `      <li><a href="${href}">${esc(name)}</a></li>`).join('\n')}
    </ul>
    <p class="foot-state"><span>${written ? `${written} of ${chapters.length} chapters written.` : `${chapters.length} chapters planned, none written yet.`}</span> <span>Last updated ${updated}.</span></p>
  </div>
</footer>`;

  /** Every page. `root` is the way back to the front page: '', '../' or '../../'. */
  const page = ({ title, description, path = '', root, body, kind, topic, math = false, base = '', listed = true }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">${base && `\n<base href="${base}">`}
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(site.author)}">
${listed ? `<link rel="canonical" href="${site.url}${path}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="${kind === 'chapter' ? 'article' : 'website'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site.url}${path}">
<meta property="og:image" content="${site.url}assets/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}assets/img/favicon.svg" type="image/svg+xml">
<script>
  // Light unless the reader has chosen dark, here or on the main site: both share this setting.
  (function () {
    var t = null;
    try { t = localStorage.getItem('theme'); } catch (e) {}
    document.documentElement.dataset.theme = t === 'dark' ? 'dark' : 'light';
  })();
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Outfit:wght@400..600&display=swap">${math ? `
<link rel="stylesheet" href="${katex}.css" crossorigin="anonymous">
<script defer src="${katex}.js" crossorigin="anonymous"></script>` : ''}
<link rel="stylesheet" href="${root}assets/css/site.css">
<script type="module" src="${root}assets/js/site.js"></script>
</head>
<body class="${kind}${topic ? ' hue' : ''}"${topic ? ` style="${hue(topic)}" data-topic="${topic.slug}"` : ''}>
<a class="skip" href="#content">Skip to the content</a>
${body}
</body>
</html>
`;

  // --------------------------------------------------------------------- front page

  const count = (t) => { const n = t.chapters.filter((c) => c.written).length; return n ? `${n} of ${t.chapters.length} chapters written` : `${t.chapters.length} chapters`; };

  const front = () => page({
    title: site.title,
    description: site.description,
    root: '',
    kind: 'index',
    body: `<header class="hero" data-light>
  ${print('base', 'data-focus="0.86" data-tall="1" data-fade="0.13" data-clouds="0.72 0.5" data-clear=".hero-text" data-corner data-clock', 'A small research station beside a lake, below a range of high mountains.')}
  ${bar('')}
  <div class="hero-text">
    <h1>${esc(site.headline)}</h1>
    <p>${esc(site.lede)}</p>
  </div>
</header>
<main id="content" class="topics">
${topics.filter((t) => t.puzzles).map((t) => `  <section class="today hue" style="${hue(t)}" aria-label="Puzzle of the day"></section>\n`).join('')}${topics.map((t) => `  <section class="topic-row hue" style="${hue(t)}" data-topic="${t.slug}" data-light>
    <a class="plate" href="${t.path}" tabindex="-1" aria-hidden="true">${print(t.scene, `data-focus="${t.focus}" data-tall="1.32" data-fade="0.2" data-soft="0.13" data-dot="1"`)}</a>
    <div>
      <h2><a href="${t.path}">${esc(t.name)}</a></h2>
      <p>${esc(t.line)}</p>
      <ul class="inline">
${t.chapters.map((c) => `        <li data-chapter="${t.slug}/${c.slug}"><a href="${c.path}">${esc(c.name)}</a></li>`).join('\n')}
      </ul>
    </div>
  </section>`).join('\n')}
</main>
${footer('')}`,
  });

  // -------------------------------------------------------------------- topic pages

  const topicPage = (t, i) => {
    const next = topics[i + 1];
    return page({
      title: `${t.name}, ${site.title}`,
      description: `${t.line} ${count(t)}: ${t.chapters.map((c) => c.name).join(', ')}.`,
      path: t.path,
      root: '../',
      kind: 'topic',
      topic: t,
      body: `<header class="hero" data-light>
  ${print(t.scene, `data-focus="${t.focus}" data-tall="1.02" data-sink="${t.rises < 0.7 ? 0 : 0.08}" data-fade="0.13" data-clouds="${t.cloud} 0.5" data-clear=".hero-text" data-corner`, t.alt)}
  ${bar('../')}
  <div class="hero-text">
    <h1>${esc(t.name)}</h1>
    <p>${esc(t.line)}</p>
  </div>
</header>
<main id="content" class="chapters">
  <ol>
${t.chapters.map((c) => `    <li data-chapter="${t.slug}/${c.slug}">
      <h2><a href="${c.slug}/">${esc(c.name)}</a></h2>
      <p>${esc(c.line)}</p>
      <p class="state">${c.written ? 'Read' : 'Not written yet'}</p>
    </li>`).join('\n')}
  </ol>
${next ? `  <p class="onward">Next topic: <a href="../${next.path}">${esc(next.name)}</a></p>\n` : ''}</main>
${footer('../')}`,
    });
  };

  // ------------------------------------------------------------------ chapter pages

  /** A contents list made from the chapter's own headings, placed before the first of them. */
  const withContents = (body) => {
    const heads = [];
    for (const [tag, level, id, name] of body.matchAll(/<h([23]) id="([^"]+)">(.*?)<\/h\1>/g)) if (level === '2') heads.push({ id, name, tag, under: [] }); else heads.at(-1)?.under.push([id, name]);
    if (heads.length < 3) return body;
    const list = `<nav class="contents" aria-label="Contents"><ol>\n${heads.map((h) => `  <li><a href="#${h.id}">${h.name}</a>${h.under.length ? `<ol>${h.under.map(([id, name]) => `<li><a href="#${id}">${name}</a></li>`).join('')}</ol>` : ''}</li>`).join('\n')}\n</ol></nav>\n`;
    return body.replace(heads[0].tag, () => list + heads[0].tag);
  };

  /** The page around a chapter: its topic's landscape as a vignette, then the title, then the words. */
  const chapterShell = ({ root, trail, scene, focus, rises, name, line, needs = '', body, turn = '' }) => `${bar(root, trail)}
<main id="content" class="article">
  <div class="vignette" style="--rises: ${rises}" data-light>${print(scene, `data-focus="${focus}" data-tall="0" data-fade="0.2" data-soft="0.12" data-dot="1"`)}</div>
  <header class="masthead">
    <h1>${esc(name)}</h1>
    <p class="subtitle">${esc(line)}</p>${needs && `\n    <p class="needs">${needs}</p>`}
  </header>
${withContents(body)}${turn}
</main>
${footer(root)}`;

  /**
   * What a chapter covers, as a list to tick off. A written chapter ends with it, an unwritten one is it.
   * Every part has one place on the page that a search result can lead to: in the text if it is there, or else here.
   */
  const known = (c, body = '') => {
    let n = 0;
    const here = (x) => (x.anchor && !body.includes(`id="${x.anchor}"`) ? ` id="${x.anchor}"` : '');
    const tick = (x, label = '') => `<input type="checkbox" class="tick" id="known-${++n}" data-part="${x.id}"${label ? ` aria-label="${esc(label)}"` : ''}>`;
    const place = (x) => (here(x) ? x.link : `#${x.anchor}`);
    const puzzle = (x) => (place(x) ? `${tick(x, `Solved: ${x.name}`)} <a href="${place(x)}">${esc(x.name)}</a>` : `${tick(x)} <label for="known-${n}">${esc(x.name)}</label>`);
    return `<ul class="outline">
${c.sections.map((x) => (c.puzzles
    ? `  <li class="set"><b>${esc(x.name)}</b>\n    <ul>\n${x.items.map((i) => `      <li${here(i)}>${puzzle(i)}</li>`).join('\n')}\n    </ul>\n  </li>`
    : `  <li${here(x)}>${tick(x)}<div><label for="known-${n}">${esc(x.name)}.</label> ${x.items.map((i) => esc(i.name)).join('; ')}</div></li>`)).join('\n')}
</ul>
<p class="tally" aria-live="polite"></p>`;
  };

  /** The line under a title that says what to know first. */
  const needs = (c) => (c.needs.length ? `Builds on: ${c.needs.map((n) => `<a href="../../${n.path}" data-needs="${n.path.slice(0, -1)}">${esc(n.name)}</a>`).join(', ')}` : 'Builds on nothing else, so you can start here.');

  const chapterPage = (c, i) => {
    const t = c.topic, before = chapters[i - 1], after = chapters[i + 1];
    let body;
    if (c.written) {
      body = `${c.text}<section class="known" data-chapter="${t.slug}/${c.slug}">
<h2>${c.puzzles ? 'Which of these can you solve?' : 'What do you know by heart?'}</h2>
${known(c, c.text)}
</section>
`;
    } else body = `<section class="known" data-chapter="${t.slug}/${c.slug}">
<p class="unwritten">This chapter isn’t written yet. ${c.puzzles ? 'These are its puzzles. Tick the ones you have solved.' : 'It will cover the sections below. Tick the ones you already know by heart.'}</p>
${known(c)}
</section>
`;
    return page({
      title: `${c.name}, ${site.title}`,
      description: c.written ? c.line : `${c.line} Coming to ${site.title}.`,
      path: c.path,
      root: '../../',
      kind: 'chapter',
      topic: t,
      math: c.written,
      body: chapterShell({
        root: '../../', trail: [[t.name, '../']], scene: t.scene, focus: t.focus, rises: t.rises, name: c.name, line: c.line, needs: needs(c), body,
        turn: `<nav class="turn" aria-label="Chapters">
  ${before ? `<p><span>Previous</span><a href="../../${before.path}">${esc(before.name)}</a></p>` : '<p></p>'}
  ${after ? `<p><span>Next</span><a href="../../${after.path}">${esc(after.name)}</a></p>` : ''}
</nav>`,
      }),
    });
  };

  const template = async () => page({
    title: `Chapter template, ${site.title}`,
    description: 'Every part a chapter can use, on one page.',
    path: 'template/',
    root: '../',
    kind: 'chapter',
    listed: false,
    math: true,
    body: chapterShell({
      root: '../', trail: [], scene: 'learning', focus: 0.7, rises: 0.95, name: 'Chapter template', line: 'Every part a chapter can use, on one page.',
      body: `${nameHeadings(typeset(await readFile(join(here, 'content/template.html'), 'utf8'))).named}<section class="known" data-demo>
<h2>What do you know by heart?</h2>
${known({ sections: [['Words', 'Side notes, references and links'], ['Equations', 'Symbols tied to the words that explain them'], ['Figures', 'Things to drag, choose and slide']].map(([name, line]) => ({ name, id: `template/${slug(name)}`, items: [{ name: line }] })) })}
</section>
`,
    }),
  });

  // ----------------------------------------------------------------------- progress

  const progress = () => page({
    title: `Progress, ${site.title}`,
    description: `What you know by heart, chapter by chapter, and how to take it to another browser.`,
    path: 'progress/',
    root: '../',
    kind: 'progress',
    body: `<header class="hero sky night" data-light>
  ${print('base', 'data-focus="0.86" data-tall="0.45" data-sink="0.1" data-fade="0.05" data-dawn="0.24" data-clear=".hero-text" data-corner', 'The research station by the lake at night, under the stars.')}
  ${bar('../', [], 'progress')}
  <div class="hero-text">
    <h1>Progress</h1>
    <p class="standing" aria-live="polite">Every chapter is a star. Tick off its parts as you learn them, and it lights up. Leave it for long and it fades, until you revisit it.</p>
  </div>
  <div class="constellations"></div>
</header>
<main id="content" class="ledger">
  <section class="bring" hidden></section>
  <section class="again" data-katex="${katex}" hidden></section>
  <section class="days" hidden></section>
  <section class="by-topic">
    <h2>Topic by topic</h2>
${topics.map((t) => `    <div class="hue" style="${hue(t)}" data-topic="${t.slug}">
      <h3><a href="../${t.path}">${esc(t.name)}</a></h3>
      <ul class="inline">
${t.chapters.map((c) => `        <li data-chapter="${t.slug}/${c.slug}"><a href="../${c.path}">${esc(c.name)}</a></li>`).join('\n')}
      </ul>
    </div>`).join('\n')}
  </section>
  <section class="carry">
    <h2>Take it with you</h2>
    <p>Your progress is kept in this browser and nowhere else. To move it, save it as a file or copy a link, and open that in the other browser. Whatever is already there stays: the two are added together.</p>
    <p class="actions"><button type="button" class="button" data-do="download">Download a Markdown file</button> <button type="button" class="button" data-do="copy">Copy a link</button> <label class="button">Load a file<input type="file" accept=".md,.markdown,.txt,text/markdown,text/plain"></label></p>
    <p class="said" role="status"></p>
    <p class="over"><button type="button" class="quiet" data-do="clear">Start over</button></p>
  </section>
</main>
${footer('../')}`,
  });

  const lost = () => page({
    title: `Page not found, ${site.title}`,
    description: 'There is no page at this address.',
    root: '',
    base: site.basePath,
    kind: 'topic',
    listed: false,
    body: `<header class="hero" data-light>
  ${print('decisions', 'data-focus="0.8" data-tall="1.02" data-sink="0.08" data-fade="0.13" data-clouds="0.58 0.5" data-clear=".hero-text" data-corner', 'A lighthouse on a cliff above the sea.')}
  ${bar('')}
  <div class="hero-text">
    <h1>Nothing here</h1>
    <p>There is no page at this address. <a href="./">Go back to the front page</a>.</p>
  </div>
</header>
<main id="content"></main>
${footer('')}`,
  });

  // -------------------------------------------------------------------------- write

  // A one-off build starts clean. While serving, files are replaced in place so that a page
  // loaded mid-build still finds everything it needs.
  if (!serving) await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const js = JSON.stringify;
  const outlineScript = `// Made by build.mjs from content/. Topics, their chapters, what each builds on, and its parts: [id, name],
// and for a puzzle whether its text is on this site.
export const site = ${JSON.stringify({ title: site.title, url: site.url })};
export const topics = [
${topics.map((t) => `  { slug: ${JSON.stringify(t.slug)}, name: ${JSON.stringify(t.name)}, hue: ${JSON.stringify(t.hue)}, chapters: [\n${t.chapters.map((c) => `    { slug: ${js(c.slug)}, name: ${js(c.name)}, puzzles: ${c.puzzles}, needs: ${js(c.needs.map((n) => n.path.slice(0, -1)))}, parts: ${js(c.parts.map((x) => (c.puzzles ? [x.id, x.name, c.text.includes(`id="${x.anchor}"`)] : [x.id, x.name])))} },`).join('\n')}\n  ] },`).join('\n')}
];
`;
  const contentsScript = `// Made by build.mjs from content/. What is inside every part, for the search box and for revisiting:
// the topics of a section, the place where a written chapter explains each of them, and the questions about it
// with their answers. Only fetched when needed.
export const inside = {
${chapters.filter((c) => !c.puzzles).flatMap((c) => c.parts.map((x) => `  ${js(x.id)}: ${js(x.items.map((i) => i.name))},`)).join('\n')}
};
export const explained = {
${chapters.filter((c) => c.explained).map((c) => `  ${js(c.path)}: ${js(c.explained)},`).join('\n')}
};
export const questions = {
${chapters.flatMap((c) => Object.entries(c.questions ?? {}).map(([id, list]) => `  ${js(id)}: ${js(list)},`)).join('\n')}
};
`;
  const save = async (path, html) => { const f = join(out, path); await mkdir(dirname(f), { recursive: true }); await writeFile(f, html); };
  // Everything is ready before the first file is written, and the copy makes the folder assets/ that two of the files go into.
  const pattern = await template();
  await cp(join(here, 'src'), join(out, 'assets'), { recursive: true });
  await Promise.all([
    save('.nojekyll', ''),
    save('index.html', front()),
    save('404.html', lost()),
    save('template/index.html', pattern),
    save('progress/index.html', progress()),
    save('assets/js/outline.js', outlineScript),
    save('assets/js/contents.js', contentsScript),
    ...topics.map((t, i) => save(`${t.path}index.html`, topicPage(t, i))),
    ...chapters.map((c, i) => save(`${c.path}index.html`, chapterPage(c, i))),
  ]);
  console.log(`Built ${topics.length} topics and ${chapters.length} chapters (${written} written) into docs/`);
  return site;
}

// ---------------------------------------------------------------------------- dev server

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.mp4': 'video/mp4' };

async function serve(site) {
  const port = Number(process.env.PORT) || 4173;
  createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!path.startsWith(site.basePath)) { res.writeHead(302, { location: site.basePath }).end(); return; }
    path = normalize(path.slice(site.basePath.length - 1));
    if (!extname(path) && !path.endsWith('/')) { res.writeHead(301, { location: `${site.basePath.slice(0, -1)}${path}/` }).end(); return; }
    const send = async (file, code) => { const body = await readFile(join(out, file)); res.writeHead(code, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body); };
    try { await send(path.endsWith('/') ? `${path}index.html` : path, 200); } catch { try { await send('404.html', 404); } catch { res.writeHead(404).end(); } }
  }).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${site.basePath}`));

  let timer;
  for (const dir of ['content', 'src']) {
    watch(join(here, dir), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(() => build().catch((e) => console.error(e.message)), 80); });
  }
}

const site = await build();
if (serving) await serve(site);
