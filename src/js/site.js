// Page setup: the theme, the landscapes, and what this reader has finished.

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

setupTheme();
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
