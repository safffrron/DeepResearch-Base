// Five servers agree on one list of orders by the rules of Raft. Each of them may fail, and the network may be cut in two.

import { $, $$, color, line, motion, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const N = 5, BEAT = 8, PATIENCE = [30, 70];
const lastTerm = (s) => (s.log.length ? s.log[s.log.length - 1].term : 0);
export class Cluster {
  constructor(seed = 1) { this.R = randomFrom(`five ${seed}`); this.now = 0; this.mail = []; this.cut = new Set(); this.count = 0; this.S = Array.from({ length: N }, (_, id) => ({ id, up: true, state: 'F', term: 0, voted: null, log: [], commit: 0, votes: new Set(), next: [], match: [], due: 0, beat: 0 })); this.S.forEach((s) => this.wait(s)); }
  /** So long a server waits for a sign of life before it wants to lead. Random, so that they don't all begin together. */
  wait(s) { s.due = this.now + PATIENCE[0] + Math.floor(this.R() * (PATIENCE[1] - PATIENCE[0])); }
  reach(a, b) { return this.S[a].up && this.S[b].up && this.cut.has(a) === this.cut.has(b); }
  send(from, to, m) { this.mail.push({ from, to, sent: this.now, due: this.now + 4 + Math.floor(this.R() * 4), ...m }); }
  others(s, f) { for (const o of this.S) if (o !== s) f(o.id); }
  tick() {
    this.now++; const here = this.mail.filter((m) => m.due <= this.now).sort((a, b) => a.due - b.due); this.mail = this.mail.filter((m) => m.due > this.now); for (const m of here) if (this.reach(m.from, m.to)) this.receive(this.S[m.to], m);
    for (const s of this.S) if (s.up) { if (s.state === 'L') { if (this.now >= s.beat) { s.beat = this.now + BEAT; this.others(s, (to) => this.append(s, to)); } } else if (this.now >= s.due) { s.state = 'C'; s.term++; s.voted = s.id; s.votes = new Set([s.id]); this.wait(s); this.others(s, (to) => this.send(s.id, to, { kind: 'ask', term: s.term, last: lastTerm(s), length: s.log.length })); } }
  }
  append(s, to) { const prev = s.next[to] - 1; this.send(s.id, to, { kind: 'add', term: s.term, prev, prevTerm: prev ? s.log[prev - 1].term : 0, entries: s.log.slice(prev, prev + 4), commit: s.commit }); }
  receive(s, m) {
    if (m.term > s.term) { s.term = m.term; s.voted = null; if (s.state === 'L') this.wait(s); s.state = 'F'; }
    if (m.kind === 'ask') { const asNew = m.last > lastTerm(s) || (m.last === lastTerm(s) && m.length >= s.log.length), yes = m.term === s.term && (s.voted === null || s.voted === m.from) && asNew; if (yes) { s.voted = m.from; this.wait(s); } this.send(s.id, m.from, { kind: 'vote', term: s.term, yes }); }
    if (m.kind === 'vote' && s.state === 'C' && m.term === s.term && m.yes) { s.votes.add(m.from); if (s.votes.size > N / 2) { s.state = 'L'; s.beat = this.now; s.next = this.S.map(() => s.log.length + 1); s.match = this.S.map(() => 0); } }
    if (m.kind === 'add') {
      if (m.term < s.term) return this.send(s.id, m.from, { kind: 'done', term: s.term, ok: false }); s.state = 'F'; this.wait(s);
      if (m.prev > s.log.length || (m.prev && s.log[m.prev - 1].term !== m.prevTerm)) return this.send(s.id, m.from, { kind: 'done', term: s.term, ok: false, at: Math.min(m.prev, s.log.length + 1) });
      m.entries.forEach((e, i) => { const k = m.prev + i; if (s.log[k] && s.log[k].term !== e.term) s.log.length = k; if (!s.log[k]) s.log.push(e); }); s.commit = Math.max(s.commit, Math.min(m.commit, m.prev + m.entries.length)); this.send(s.id, m.from, { kind: 'done', term: s.term, ok: true, match: m.prev + m.entries.length });
    }
    if (m.kind === 'done' && s.state === 'L' && m.term === s.term) { if (m.ok) { s.match[m.from] = Math.max(s.match[m.from], m.match); s.next[m.from] = s.match[m.from] + 1; this.decide(s); } else { s.next[m.from] = Math.max(1, Math.min(s.next[m.from], m.at)); this.append(s, m.from); } }
  }
  /** An order is decided as soon as more than half have it. But a leader only counts the copies of orders from its own term. */
  decide(s) { for (let n = s.log.length; n > s.commit; n--) if (s.log[n - 1].term === s.term && 1 + this.S.filter((o) => o !== s && s.match[o.id] >= n).length > N / 2) { s.commit = n; break; } }
  leader() { return this.S.filter((s) => s.up && s.state === 'L').sort((a, b) => b.term - a.term)[0] || null; }
  order() { const s = this.leader(); if (!s) return false; s.log.push({ term: s.term, what: ++this.count }); s.beat = this.now; return true; }
  off(id) { Object.assign(this.S[id], { up: false, state: 'F', votes: new Set() }); }
  on(id) { const s = this.S[id]; if (s.up) return; s.up = true; s.commit = 0; this.wait(s); }
  group(id) { return this.S.filter((o) => o.id === id || this.reach(id, o.id)).length; }
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [add, off, cut, fix, stop] = $$('.fig-controls > .button', fig), C = new Cluster(3); for (let i = 0; i < 260; i++) { C.tick(); if (i === 120 || i === 150 || i === 180) C.order(); } let rest = 0, said = '', refused = 0;
  const redraw = onCanvas(canvas, (c, w) => {
    const wide = w >= 560, r = wide ? 104 : 92, cx = wide ? r + 34 : w / 2, cy = r + 30, at = (i) => [cx + r * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / N), cy + r * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / N)], ink = { L: 'two', C: 'three', F: 'one' };
    c.lineWidth = 1.25; c.strokeStyle = color('panel-2'); for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) if (C.reach(i, j)) line(c, at(i), at(j)); for (const m of C.mail) if (C.reach(m.from, m.to)) { const t = (C.now + rest - m.sent) / (m.due - m.sent), a = at(m.from), b = at(m.to); c.fillStyle = color(m.kind === 'ask' || m.kind === 'vote' ? 'three' : 'two'); c.globalAlpha = 0.9; c.beginPath(); c.arc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, m.entries?.length ? 5.5 : 3.2, 0, 7); c.fill(); c.globalAlpha = 1; }
    for (const s of C.S) { const [x, y] = at(s.id); c.fillStyle = color(s.up ? ink[s.state] : 'panel'); c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); if (!s.up) { c.strokeStyle = color('ink-3'); c.setLineDash([3, 3]); c.lineWidth = 1.5; c.stroke(); c.setLineDash([]); } else if (s.state !== 'L') { c.strokeStyle = color(ink[s.state]); c.globalAlpha = 0.5; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 22.5, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.max(0, Math.min(1, (s.due - C.now - rest) / PATIENCE[1]))); c.stroke(); c.globalAlpha = 1; } say(c, s.id + 1, x, y + 0.5, { align: 'center', size: 15, weight: 700, ink: s.up ? 'panel' : 'ink-3' }); }
    const X = wide ? 2 * r + 92 : 0, Y = wide ? 40 : 2 * r + 86, most = Math.max(...C.S.map((s) => s.log.length)), a = Math.min(26, (w - X - 74) / 9), show = Math.floor((w - X - 74) / a), first = Math.max(0, most - show); say(c, 'the list of each server', X, Y - 20, { size: 12 }); C.S.forEach((s, i) => { const y = Y + i * 32; say(c, s.id + 1, X + 4, y + 12, { align: 'center', size: 13, weight: 700, ink: s.up ? 'ink-strong' : 'ink-3' }); say(c, `term ${s.term}`, X + 18, y + 12, { size: 11.5 }); s.log.slice(first).forEach((e, k) => { const sure = first + k < s.commit, x = X + 70 + k * a; c.fillStyle = color(['one', 'two', 'three', 'four'][(e.term - 1) % 4]); c.globalAlpha = !s.up ? 0.2 : sure ? 0.95 : 0.3; c.fillRect(x, y, a - 2, 24); c.globalAlpha = 1; say(c, e.what, x + a / 2 - 1, y + 12.5, { align: 'center', size: 12, weight: 600, ink: sure && s.up ? 'panel' : 'ink-strong' }); }); });
    const L = C.S.filter((s) => s.up && s.state === 'L'), real = L.find((s) => C.group(s.id) > N / 2), false_ = L.filter((s) => s !== real && C.group(s.id) <= N / 2), big = Math.max(...C.S.filter((s) => s.up).map((s) => C.group(s.id)), 0), t = `${C.now < refused ? 'Nobody took your order. ' : ''}${real ? `Server ${real.id + 1} leads in term ${real.term}. <b>${real.commit} order${real.commit === 1 ? ' is' : 's are'} decided.</b>` : big > N / 2 ? '<b>Nobody leads.</b> The first one whose patience ends asks the others for their votes.' : `<b>Nothing can be decided</b>, because only ${big} can talk to each other. It takes three.`}${false_.length ? ` Server ${false_[0].id + 1} still believes that it leads, but it reaches only ${C.group(false_[0].id)} of 5.` : ''}`; if (t !== said) { said = t; out.innerHTML = t; }
  }, (w) => (w >= 560 ? 236 : 2 * 92 + 86 + 5 * 32));
  const m = motion(canvas, (dt) => { rest += dt * 13; while (rest >= 1) { rest--; C.tick(); } redraw(); }), sign = () => { stop.textContent = m.on ? 'Stop' : 'Go on'; }; sign();
  add.addEventListener('click', () => { refused = C.order() ? 0 : C.now + 40; redraw(); }); off.addEventListener('click', () => { const s = C.leader(); if (s) C.off(s.id); redraw(); }); cut.addEventListener('click', () => { const s = C.leader(), i = s ? s.id : 0; C.cut = new Set([i, (i + 1) % N]); redraw(); }); fix.addEventListener('click', () => { C.cut = new Set(); C.S.forEach((s) => C.on(s.id)); redraw(); }); stop.addEventListener('click', () => { if (m.on) m.stop(); else m.go(); sign(); redraw(); });
}
