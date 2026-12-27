// A duck in the middle of a round lake and a fox on the shore who runs several times as fast: three plans of the duck.

import { $, choices, color, motion, num, onCanvas, say, slider, still } from '../kit.js';

/**
 * The whole chase for a lake with the radius 1. The duck swims with speed 1 and the fox runs with speed v, always the shorter way.
 * Returns the ways of both, whether the duck gets away, and how much time is between the two arrivals.
 */
export function chase(plan, v, dt = 0.002) {
  const D = [], F = [], start = -Math.PI / 2; let t = 0, x = 0, y = 0, fox = start; const put = () => { D.push([x, y]); F.push(fox); }; put(); let dir = [0, 1];
  if (plan !== 'straight') { const T = Math.PI / (2 * v); while (t + dt < T) { t += dt; fox = start + v * t; const r = Math.sin(v * t) / v; x = r * Math.cos(fox + Math.PI); y = r * Math.sin(fox + Math.PI); put(); } t = T; fox = start + v * T; const a = fox + Math.PI; x = Math.cos(a) / v; y = Math.sin(a) / v; put(); dir = plan === 'tangent' ? [-Math.sin(a), Math.cos(a)] : [Math.cos(a), Math.sin(a)]; }
  const r2 = x * x + y * y, s = x * dir[0] + y * dir[1], way = -s + Math.sqrt(s * s + 1 - r2), land = Math.atan2(y + way * dir[1], x + way * dir[0]), x0 = x, y0 = y, t0 = t, f0 = fox; let turn = (land - fox) % (2 * Math.PI); if (turn < 0) turn += 2 * Math.PI;
  const need = Math.abs(turn) / v; for (let k = 1; k * dt < way; k++) { x = x0 + k * dt * dir[0]; y = y0 + k * dt * dir[1]; fox = f0 + Math.sign(turn) * Math.min(Math.abs(turn), v * k * dt); put(); } x = x0 + way * dir[0]; y = y0 + way * dir[1]; fox = f0 + Math.sign(turn) * Math.min(Math.abs(turn), v * way); put(); return { duck: D, fox: F, land, time: t0 + way, margin: need - way, escapes: need > way };
}
export const LIMIT = { straight: Math.PI, circle: Math.PI + 1, tangent: 4.603339 };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let plan = 'circle', v = 4, C = chase(plan, v), at = still.matches ? 1 : 0, ready = false, redraw = () => {}, m = null; const again = () => { C = chase(plan, v); at = still.matches ? 1 : 0; m?.go(); redraw(); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = h / 2 - 22, cx = w / 2, cy = h / 2, P = ([x, y], q = 1) => [cx + R * q * x, cy - R * q * y], n = Math.max(1, Math.round(at * (C.duck.length - 1))); c.fillStyle = color('one'); c.globalAlpha = 0.16; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.stroke(); c.setLineDash([4, 4]); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R / v, 0, 7); c.stroke(); c.setLineDash([]);
    c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = color('two'); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...P(C.duck[i])); c.stroke(); c.strokeStyle = color('four'); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...P([Math.cos(C.fox[i]), Math.sin(C.fox[i])], 1 + 7 / R)); c.stroke(); const d = P(C.duck[n]), f = P([Math.cos(C.fox[n]), Math.sin(C.fox[n])], 1 + 7 / R), land = P([Math.cos(C.land), Math.sin(C.land)]); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.arc(...land, 7, 0, 7); c.stroke();
    c.fillStyle = color('two'); c.beginPath(); c.ellipse(d[0], d[1], 9, 6, 0, 0, 7); c.arc(d[0] + 7, d[1] - 6, 4.2, 0, 7); c.fill(); c.fillStyle = color('four'); c.beginPath(); c.arc(...f, 8, 0, 7); c.moveTo(f[0] - 8, f[1] - 3); c.lineTo(f[0] - 7, f[1] - 13); c.lineTo(f[0] - 1, f[1] - 7); c.moveTo(f[0] + 8, f[1] - 3); c.lineTo(f[0] + 7, f[1] - 13); c.lineTo(f[0] + 1, f[1] - 7); c.fill(); if (Math.hypot(d[0] - cx, d[1] - cy) < 0.8 * R) say(c, 'duck', d[0] + 14, d[1] + 9, { size: 12, ink: 'ink-2' });
    const gap = Math.abs(C.margin * v); out.innerHTML = `${C.escapes ? `<b>The duck gets away.</b> When it lands, the fox still has to run ${num(gap)} of the radius.` : `<b>The fox is there first</b>, by ${num(gap)} of the radius.`} This plan works as long as the fox is less than <b>${LIMIT[plan].toFixed(2)}</b> times as fast.`;
  }, (w) => Math.min(330, w));
  m = motion(canvas, (dt) => { if (at >= 1) { m.stop(); return; } at = Math.min(1, at + dt / 3.2); redraw(); }); slider($('.slider', fig), (q) => { v = q / 10; if (ready) again(); }, (q) => `${(q / 10).toFixed(1)} times`); choices($('.seg', fig), plan, (q) => { plan = q; again(); }); $('.fig-controls > .button', fig).addEventListener('click', again); ready = true; redraw();
}
