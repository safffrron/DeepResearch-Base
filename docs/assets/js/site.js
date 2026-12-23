// Page setup: the theme, search, the landscapes, and what this reader has finished.

import { Print } from './print.js';

const root = document.documentElement;

function setupTheme() {
  const button = document.querySelector('.theme');
  const render = () => {
    const dark = root.dataset.theme === 'dark';
    button.textContent = dark ? 'Light' : 'Dark';
    button.setAttribute('aria-label', dark ? 'Switch to the light theme' : 'Switch to the dark theme');
  };
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private mode */ }
    render();
    document.dispatchEvent(new CustomEvent('themechange'));
  });
  render();
}

/** Search opens from the bar, with "/", or with K and Cmd or Ctrl. What it needs is fetched the first time. */
function setupSearch() {
  const button = document.querySelector('.search'), fetched = () => import('./search.js'), open = () => fetched().then((m) => m.open()).catch(() => { button.textContent = 'Search didn’t load'; });
  button.addEventListener('click', open);
  for (const kind of ['pointerenter', 'focus']) button.addEventListener(kind, () => fetched().catch(() => {}), { once: true });
  addEventListener('keydown', (e) => {
    const typing = e.target.matches?.('input:not([type="checkbox"], [type="range"], [type="file"]), textarea, select, [contenteditable]');
    if (typing || e.altKey || !(e.key === '/' ? !e.metaKey && !e.ctrlKey : e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) return;
    e.preventDefault(); open();
  });
}

setupTheme();
setupSearch();
for (const canvas of document.querySelectorAll('canvas.print')) {
  new Print(canvas).start().catch((e) => {
    console.warn('Landscape not drawn:', e.message);
    if (e.message === 'no webgl2') root.classList.add('plain'); // simply a plain page
    else canvas.style.visibility = 'hidden';
  });
}
if (document.querySelector('.article')) import('./chapter.js').then((m) => m.setupChapter());
if (document.querySelector('[data-chapter], .known, .puzzle')) import('./marks.js').then((m) => m.setupMarks());
if (document.querySelector('.sky')) import('./sky.js').then((m) => m.setupSky());
if (document.querySelector('.today')) import('./today.js').then((m) => m.setupToday());
