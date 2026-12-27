// The clock of a mock interview. It keeps the questions closed until it starts, notes how long each of them took, and sums up in the end.

import { $, $$ } from '../kit.js';

/** 754 seconds as 12:34. */
export const clock = (s) => { const t = Math.max(0, Math.floor(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
/** The seconds that each question took: the time from the end of the one that was finished before it, or from the beginning. */
export function times(start, done) { const order = done.map((t, i) => [t, i]).filter(([t]) => t !== null).sort((a, b) => a[0] - b[0]), out = done.map(() => null); let last = start; for (const [t, i] of order) { out[i] = (t - last) / 1000; last = t; } return out; }
/** What one says at the end. `how` holds for each question 'solved', 'hint', 'looked' or null. */
export function verdict(how) { const n = how.length, alone = how.filter((h) => h === 'solved').length, hint = how.filter((h) => h === 'hint').length, k = alone + hint; return `${k === n ? `All ${n} solved` : k ? `${k} of ${n} solved` : 'None solved this time'}${hint ? `, ${hint} of them with a hint` : ''}`; }

const el = (name, props = {}, ...children) => { const e = Object.assign(document.createElement(name), props); e.append(...children); return e; }, WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'], SAYS = { solved: 'solved', hint: 'solved with a hint', looked: 'looked up' };

export default function (fig) {
  const room = document.getElementById(fig.dataset.room), Q = $$('.problem', room), out = $('.readout', fig), [main, side] = $$('.fig-controls > .button', fig), KEY = `interview-${fig.dataset.room}`, plan = Q.map((q) => Number(q.dataset.minutes)), whole = 60 * plan.reduce((a, b) => a + b, 0), name = (q) => $('h4', q).firstChild.textContent.replace(/^\d+\.\s*/, '').trim();
  const fresh = () => ({ start: null, stop: null, open: false, done: Q.map(() => null), how: Q.map(() => null), hint: Q.map(() => false) }); let S = fresh(), timer = 0;
  try { const kept = JSON.parse(sessionStorage.getItem(KEY)); if (kept && kept.done.length === Q.length) S = kept; } catch { /* nothing kept */ }
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private window */ } };
  const face = el('p', { className: 'face' }), rows = Q.map((q, i) => { q.id ||= `${fig.dataset.room}-${i + 1}`; const mine = el('td'), state = el('td'), a = el('a', { href: `#${q.id}`, textContent: `${i + 1}. ${name(q)}` }), th = el('th', {}, a); th.scope = 'row'; return { mine, state, tr: el('tr', {}, th, el('td', { textContent: `${plan[i]} min` }), mine, state) }; });
  const head = el('tr', {}, ...['Question', 'Planned', 'Taken', ''].map((t) => { const h = el('th', { textContent: t }); h.scope = 'col'; return h; })); $('.fig-body', fig).replaceChildren(el('div', { className: 'rounds' }, face, el('div', { className: 'table' }, el('table', {}, el('thead', {}, head), el('tbody', {}, ...rows.map((r) => r.tr))))));
  const running = () => S.start !== null && S.stop === null, now = () => (S.stop ?? Date.now()), current = () => S.how.findIndex((h) => h === null);
  const tick = () => { const gone = S.start === null ? 0 : (now() - S.start) / 1000, T = times(S.start ?? 0, S.done), c = current(), last = Math.max(S.start ?? 0, ...S.done.filter((t) => t !== null)); face.textContent = gone <= whole ? clock(whole - gone) : `+${clock(gone - whole)}`; face.classList.toggle('over', gone > whole); rows.forEach((r, i) => { r.mine.textContent = T[i] !== null ? clock(T[i]) : running() && i === c ? clock((now() - last) / 1000) : ''; r.state.textContent = S.how[i] ? SAYS[S.how[i]] : running() && i === c ? 'now' : ''; r.tr.classList.toggle('now', running() && i === c); }); };
  const draw = () => {
    room.dataset.state = S.open ? 'open' : 'closed'; clearInterval(timer); if (running()) timer = setInterval(tick, 500); tick(); const c = current();
    main.textContent = running() ? 'Finish' : S.start === null ? 'Start the clock' : 'Begin again'; side.hidden = S.open; side.textContent = 'Read without a clock';
    if (S.start === null) out.innerHTML = S.open ? 'The questions are open, and no clock is running.' : `${WORDS[Q.length] ?? Q.length} questions in ${whole / 60} minutes. Take paper, and speak aloud. The questions open when the clock starts.`;
    else if (running()) out.innerHTML = `The clock is running. ${c === 0 ? 'Begin with the first question below.' : `Next: <b>${name(Q[c])}</b>, ${plan[c]} minutes.`} A right answer or an open solution ends a question.`;
    else { const T = times(S.start, S.done), over = T.map((t, i) => (t === null ? -Infinity : t / 60 / plan[i])), worst = over.indexOf(Math.max(...over)); out.innerHTML = `<b>${verdict(S.how)}</b>, in ${clock((S.stop - S.start) / 1000)} minutes. ${over[worst] > 1.25 ? `${name(Q[worst])} took ${over[worst].toFixed(1)} times as long as planned.` : S.how.some((h) => h === 'looked' || h === null) ? 'Try the others again tomorrow, without looking.' : 'Now explain one of them to somebody else.'}`; }
  };
  const look = () => { if (!running()) return; let news = false; Q.forEach((q, i) => { if (S.how[i]) return; const [hint, solution] = $$(':scope > details', q); if (hint?.open && !S.hint[i]) { S.hint[i] = true; news = true; } const how = $('form.guess', q)?.dataset.how === 'right' ? (S.hint[i] ? 'hint' : 'solved') : solution?.open ? 'looked' : null; if (how) { S.how[i] = how; S.done[i] = Date.now(); news = true; } }); if (news) { if (S.how.every(Boolean)) S.stop = Date.now(); keep(); draw(); } };
  main.addEventListener('click', () => { if (running()) S.stop = Date.now(); else { S = fresh(); S.start = Date.now(); S.open = true; for (const q of Q) { for (const d of $$('details', q)) d.open = false; const f = $('form.guess', q); if (f) { delete f.dataset.how; const v = $('.verdict', f), t = $('input', f); if (v) v.textContent = ''; if (t) t.value = ''; for (const b of $$('.picks .button', f)) b.setAttribute('aria-pressed', 'false'); } } } keep(); draw(); });
  side.addEventListener('click', () => { S.open = true; keep(); draw(); }); new MutationObserver(look).observe(room, { subtree: true, attributes: true, attributeFilter: ['data-how', 'open'] }); draw();
}
