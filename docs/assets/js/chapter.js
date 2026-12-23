// What a chapter needs beyond plain HTML: math, figures, copy buttons and a contents list that
// keeps its place.

import { $, $$ } from './kit.js';

// Inline math is <span class="m">x^2</span>, display math is <div class="eq">...</div>; the build makes them from
// $x^2$ and $$x^2$$. Parts named with \term{name}{...} light up together with <span class="term" data-term="name">
// in the text. The rest is shorthand: A\T is a transpose, \norm{x} a norm.
const macros = {
  '\\term': '\\htmlClass{term-#1}{#2}', '\\T': '^{\\mathsf{T}}', '\\norm': '\\lVert #1\\rVert', '\\R': '\\mathbb{R}', '\\C': '\\mathbb{C}', '\\E': '\\mathbb{E}', '\\Var': '\\operatorname{Var}', '\\Cov': '\\operatorname{Cov}',
  '\\tr': '\\operatorname{tr}', '\\rank': '\\operatorname{rank}', '\\diag': '\\operatorname{diag}', '\\nul': '\\operatorname{null}', '\\spn': '\\operatorname{span}', '\\vc': '\\operatorname{vec}', '\\bm': '\\begin{pmatrix}#1\\end{pmatrix}',
  '\\pd': '\\frac{\\partial #1}{\\partial #2}', '\\Div': '\\operatorname{div}', '\\curl': '\\operatorname{curl}',
};

/** Several formulas on one line, with \qquad between them, are set one by one, so that a narrow screen can put them under each other. */
function pieces(tex) {
  const out = ['']; let depth = 0;
  for (const [token] of tex.matchAll(/\\(?:begin|end)\{\w+\}|\\left|\\right(?!arrow)|\\[a-zA-Z]+|\\.|[\s\S]/g)) {
    if (token === '\\qquad' && !depth) { out.push(''); continue; }
    if (token === '{' || token === '\\left' || token.startsWith('\\begin{')) depth++; else if (token === '}' || token === '\\right' || token.startsWith('\\end{')) depth--;
    out[out.length - 1] += token;
  }
  return out.map((s) => s.trim()).filter(Boolean);
}

export function renderMath(root = document) {
  const set = (tex, el, displayMode) => { try { window.katex.render(tex, el, { displayMode, throwOnError: false, trust: true, strict: false, macros: { ...macros } }); } catch { el.textContent = tex; } };
  for (const el of $$('.m, .eq', root)) {
    const tex = (el.dataset.tex ||= el.textContent.trim()), parts = el.matches('.eq') ? pieces(tex) : [];
    if (parts.length < 2) { set(tex, el, el.matches('.eq')); continue; }
    el.classList.add('several'); el.replaceChildren(...parts.map((part) => { const box = document.createElement('div'); set(part, box, true); return box; }));
  }
  for (const part of $$('.nb .base + .base', root)) part.before(document.createElement('wbr')); // where a formula that is tied to its full stop may still break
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
    for (const li of $$('.contents > ol > li')) li.classList.toggle('here', li.contains(links[now])); // only this section shows its parts
  };
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } }, { passive: true });
  update();
}

/** Equations take more room than their source, so a link into the page has to be followed again once they are set. */
function setMath() { const y = scrollY; renderMath(); if (location.hash && Math.abs(scrollY - y) < 2) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); }

export function setupChapter() {
  if ($('.m, .eq')) { if (window.katex) setMath(); else addEventListener('load', () => window.katex && setMath(), { once: true }); }
  setupFigures();
  setupCopy();
  setupContents();
}
