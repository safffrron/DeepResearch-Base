// What a chapter needs beyond plain HTML: math, figures, copy buttons and a contents list that
// keeps its place.

import { $, $$ } from './kit.js';

// Inline math is <span class="m">x^2</span>, display math is <div class="eq">...</div>. Parts named
// with \term{name}{...} light up together with <span class="term" data-term="name"> in the text.
const macros = { '\\term': '\\htmlClass{term-#1}{#2}' };

export function renderMath(root = document) {
  for (const el of $$('.m, .eq', root)) {
    const tex = (el.dataset.tex ||= el.textContent.trim());
    try { window.katex.render(tex, el, { displayMode: el.matches('.eq'), throwOnError: false, trust: true, strict: false, macros: { ...macros } }); } catch { el.textContent = tex; }
  }
  for (const word of $$('.term', root)) {
    const parts = $$(`.term-${CSS.escape(word.dataset.term)}`, root), light = (on) => { for (const p of [word, ...parts]) p.classList.toggle('lit', on); };
    word.tabIndex = 0;
    for (const el of [word, ...parts]) { el.addEventListener('pointerenter', () => light(true)); el.addEventListener('pointerleave', () => light(false)); }
    word.addEventListener('focus', () => light(true)); word.addEventListener('blur', () => light(false));
  }
}

function setupFigures() {
  for (const fig of $$('[data-figure]')) {
    import(`./figures/${fig.dataset.figure}.js`).then((m) => m.default(fig)).catch((e) => {
      console.error(e);
      const note = document.createElement('p');
      note.className = 'readout'; note.textContent = 'This figure could not load. Reload the page to try again.';
      $('.fig-body', fig)?.replaceChildren(note);
    });
  }
}

function setupCopy() {
  for (const pre of $$('.code')) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('code', pre).textContent); b.textContent = 'Copied'; } catch { b.textContent = 'Select and copy'; }
      setTimeout(() => { b.textContent = 'Copy'; }, 1600);
    });
    pre.append(b);
  }
}

function setupContents() {
  const links = $$('.contents a');
  if (!links.length) return;
  const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
  const update = () => {
    let now = 0;
    heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top < innerHeight * 0.35) now = i; });
    links.forEach((a, i) => { if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } }, { passive: true });
  update();
}

export function setupChapter() {
  if ($('.m, .eq')) { if (window.katex) renderMath(); else addEventListener('load', () => window.katex && renderMath(), { once: true }); }
  setupFigures();
  setupCopy();
  setupContents();
}
