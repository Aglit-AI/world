// The numbers of the answer combo: every hit leaves a slanted number, one total beside the foe counts up and grows with them, and the
// last blow stamps it large on a bar in the hero's colour. ui.js hands over the hits of a combo (index.js tally) and shows all the others.
import { G } from '../../../../core.js';

const CSS = `
.cb{position:absolute;inset:0;pointer-events:none;z-index:5;overflow:hidden;contain:layout style paint;font-family:var(--f-display,serif);font-style:italic;font-weight:700}
.cb>*{position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity;white-space:nowrap}
.cb{--o:-.045em -.045em 0 #1a1030,.045em -.045em 0 #1a1030,-.045em .045em 0 #1a1030,.045em .045em 0 #1a1030,.07em .11em 0 #1a1030}
.cb-hit{font-size:clamp(26px,5vmin,50px);line-height:1;color:#fff;text-shadow:var(--o)}
.cb-hit.crit{color:#ffe27a}
.cb-sum{line-height:.9;text-align:center}
.cb-bar{position:absolute;left:-.55em;right:-.55em;top:.02em;bottom:.02em;background:var(--c,#ff7a3a);clip-path:polygon(9% 0,100% 12%,91% 100%,0 86%);transform:scaleX(0);transform-origin:0 50%;font-size:clamp(44px,9vmin,96px)}
.cb-num{position:relative;display:block;font-size:clamp(44px,9vmin,96px);color:color-mix(in srgb,var(--c,#ffd98a) 45%,#fff6df);text-shadow:var(--o);font-variant-numeric:tabular-nums}
.cb-n{position:relative;display:block;margin-top:.25em;font:700 clamp(15px,2.6vmin,26px)/1 var(--f-body,sans-serif);color:var(--c,#ffd98a);text-shadow:var(--o),0 0 .4em #1a1030}
.cb-sum.end .cb-bar{transform:none;transition:transform .13s cubic-bezier(.1,.8,.2,1)}
/* the big one has the picture to itself: messages step back for its two seconds */
.cb-on .hud-combo{opacity:0!important}
.cb-on .toasts,.cb-big #nanny{opacity:0!important;transition:opacity .15s}
.cb-sum.end .cb-num{color:#fff}.cb-sum.end .cb-n{color:#fff6df}
`;
const HITS = 7, HOLD = 1.35;
let root = null, sum = null, num = null, cnt = null;
const hits = [];
const T = { on: false, foe: null, x: 0, y: 0, z: 0, total: 0, shown: 0, text: '', n: 0, pop: 0, end: 0, side: 1, next: 0, sx: 0, sy: 0, fresh: true };
const say = (v) => Math.round(v).toLocaleString('en-US');

export function init(uiRoot) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  root = document.createElement('div'); root.className = 'cb'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<div class="cb-hit"></div>'.repeat(HITS) + '<div class="cb-sum"><i class="cb-bar"></i><b class="cb-num"></b><span class="cb-n"></span></div>';
  (uiRoot || document.body).append(root);
  for (let i = 0; i < HITS; i++) hits.push({ el: root.children[i], t: 9, x: 0, y: 0, dx: 0, r: 0, k: 1 });
  sum = root.lastChild; [, num, cnt] = sum.children;
}
const mark = (on) => document.body.classList.toggle('cb-on', on);
export function open(foe, col) {
  mark(true);
  Object.assign(T, { on: true, foe, total: 0, shown: 0, text: '', n: 0, pop: 0, end: 0, fresh: true });
  if (root) { root.style.setProperty('--c', col); sum.classList.remove('end'); sum.style.opacity = '0'; }
}
/** One hit of the combo. last: the blow that ends it. */
export function add(amount, crit, last) {
  if (!root || !T.on) return;
  T.total += amount; T.n++; T.pop = 1;
  cnt.textContent = T.n + (T.n === 1 ? ' hit' : ' hits');
  if (last) { T.end = 0.0001; sum.classList.add('end'); return; }
  const h = hits[T.next]; T.next = (T.next + 1) % HITS;
  h.el.textContent = say(amount); h.el.className = 'cb-hit' + (crit ? ' crit' : '');
  h.t = 0; h.dx = (T.n % 2 ? 1 : -1) * (26 + Math.random() * 30); h.r = (T.n % 2 ? -1 : 1) * 9; h.k = 1 + Math.min(5, T.n) * 0.09; h.x = T.sx; h.y = T.sy; h.at = false;
}
/** No more hits: what stands there stays a moment. */
export function close() { if (T.on && !T.end) T.end = 0.0001; }

function place(camera, vw, vh) {
  const e = T.foe; if (e && !e.removed) { T.x = e.x; T.y = (e.y || 0) + Math.min((e.height || 1.4) * 0.65, 3); T.z = e.z; }
  const m = camera.matrixWorldInverse.elements, p = camera.projectionMatrix.elements, x = T.x, y = T.y, z = T.z;
  const w = -(m[2] * x + m[6] * y + m[10] * z + m[14]); if (w < 0.05) return false;
  T.sx = ((p[0] * (m[0] * x + m[4] * y + m[8] * z + m[12])) / w * 0.5 + 0.5) * vw; T.sy = (0.5 - (p[5] * (m[1] * x + m[5] * y + m[9] * z + m[13])) / w * 0.5) * vh;
  return true;
}
export function update(dt, camera) {
  if (!T.on || !root || !camera) return;
  const vw = root.clientWidth, vh = root.clientHeight, seen = place(camera, vw, vh), calm = G.settings.flashes === 'reduced';
  if (T.end) T.end += dt;
  if (G.mode !== 'play' || T.end > HOLD) { T.on = false; mark(false); sum.style.opacity = '0'; for (const h of hits) { h.t = 9; h.el.style.opacity = '0'; } return; }
  // the total stands beside the foe, away from the hero where there is room, and does not swap sides in the middle
  if (T.fresh && seen) { const c = camera.matrixWorldInverse.elements, q = G.player.pos, right = c[0] * (q.x - T.x) + c[8] * (q.z - T.z) > 0; T.side = right ? (T.sx > vw * 0.38 ? -1 : 1) : T.sx < vw * 0.62 ? 1 : -1; T.fresh = false; T.px = T.sx; T.py = T.sy; }
  const off = Math.min(190, vw * 0.24), ease = 1 - Math.exp(-14 * dt);
  T.px += (Math.min(vw * (vw < vh ? 0.72 : 0.76), Math.max(vw * (vw < vh ? 0.28 : 0.2), T.sx + T.side * off)) - T.px) * ease;
  T.py += (Math.min(vh * 0.52, Math.max(vh * 0.24, T.sy - vh * 0.1)) - T.py) * ease;
  if (T.n) {
    T.shown += (T.total - T.shown) * (1 - Math.exp(-(T.end ? 9 : 16) * dt)); if (T.total - T.shown < 1) T.shown = T.total;
    const s = say(T.shown); if (s !== T.text) { T.text = s; num.textContent = s; }
    T.pop = Math.max(0, T.pop - dt * (T.end ? 4 : 7));
    const base = 0.62 + Math.min(6, T.n) * 0.07, big = T.end ? 1.35 : base, k = big * (1 + T.pop * T.pop * (T.end ? (calm ? 0.25 : 0.9) : 0.3));
    const out = T.end > HOLD - 0.3 ? (HOLD - T.end) / 0.3 : 1;
    sum.style.transform = `translate(${T.px.toFixed(1)}px,${T.py.toFixed(1)}px) translate(-50%,-50%) rotate(-5deg) scale(${k.toFixed(3)})`; sum.style.opacity = Math.max(0, out).toFixed(2);
  }
  for (const h of hits) {
    if (h.t > 0.7) continue;
    if (!h.at) { h.at = true; h.x = T.sx; h.y = T.sy; }
    h.t += dt; const u = h.t / 0.62, e = 1 - (1 - Math.min(1, u)) ** 3;
    if (u >= 1) { h.t = 9; h.el.style.opacity = '0'; continue; }
    h.el.style.transform = `translate(${(h.x + h.dx * e).toFixed(1)}px,${(h.y - 46 * e).toFixed(1)}px) translate(-50%,-50%) rotate(${h.r}deg) scale(${(h.k * (u < 0.15 ? 1.7 - u * 4.6 : 1)).toFixed(2)})`;
    h.el.style.opacity = u > 0.65 ? ((1 - u) / 0.35).toFixed(2) : '1';
  }
}
export const info = () => ({ on: T.on, total: T.total, hits: T.n, end: T.end > 0 });
