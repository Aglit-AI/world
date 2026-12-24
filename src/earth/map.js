// =============================================================================
// Aglitica: earth/map.js — one continuous atlas with zoom-dependent markers, and the small map outside the island.
// Drawn as a piece of sewn cloth: all playable lands are filled in from the start. The Mend is a row of stitches. Everything is painted here from earth/shape.js.
//   mount(body, close)  from ui.js when the map screen is built       mini(ctx, S, ppm, yaw)  from updateMinimap
// =============================================================================
import { WAYPOINTS } from '../data.js';
import { G, C, emit, heightAt } from '../core.js';
import { LANDS, PLACES, WORLD_BOX as W, MEND } from './lands.js';
import { landAt, stitch, isOpen, landId } from './shape.js';
import { lookOf } from './looks.js';
import { PLOTS } from './plots.js';
import { GATES, travel } from './gates.js';

const INK = '#2a2440', SEA = [126, 200, 214], DEEP = [120, 194, 211], LINEN = [226, 216, 226], CHALK = [250, 246, 250];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// Keep the denser overlay local to the island and the original two towns.
const O = { x0: -2330, z0: -1010, x1: 2160, z1: 900 };

// ---- the cloth: two pictures painted a little each frame ------------------------------------------------------------------------------
function sheet(box, m) {
  const c = document.createElement('canvas'); c.width = Math.ceil((box.x1 - box.x0) / m); c.height = Math.ceil((box.z1 - box.z0) / m);
  const g = c.getContext('2d'); return { box, m, c, g, img: g.createImageData(c.width, 1), row: 0 };
}
let wide = null, near = null, isle = null;
function islePixels() {
  const src = G.sys.world && G.sys.world.getMapCanvas ? G.sys.world.getMapCanvas() : null; if (!src || !src.width) return null;
  const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, 300, 300); return g.getImageData(0, 0, 300, 300).data;
}
function pixel(x, z, m, out) {
  const open = isOpen(x, z); let c = open ? ((Math.floor(x / 90) + Math.floor(z / 90)) & 1 ? SEA : DEEP) : LINEN, k = 1;
  if (Math.abs(x) < 598 && Math.abs(z) < 598) {
    const h = heightAt(x, z); if (h > 0 && isle) { const i = (Math.min(299, (z + 600) / 4 | 0) * 300 + Math.min(299, (x + 600) / 4 | 0)) * 4; c = [isle[i], isle[i + 1], isle[i + 2]]; } else if (h > -1.2) k = 1.1;
  } else {
    const L = landAt(x, z), land = LANDS[L.id];
    if (land && L.d > 0) {
      if (!land.open || !open) c = L.d < m * 1.1 && ((x + z) / 70 & 1) ? CHALK : [236, 228, 236];
      else { const q = lookOf(L.id), a = rgb(q.ground[0]), b = rgb(q.leaf[0]), t = L.d > 46 ? 0.45 : 0; c = a.map((v, i) => v + (b[i] - v) * t); if (L.d < m) c = rgb(INK).map((v, i) => (v + c[i]) / 2); }
    } else if (land && open && L.d > -26) k = 1.1;
  }
  k *= ((x / m | 0) + (z / m | 0)) & 1 ? 1 : 0.985;                              // the weave
  out[0] = c[0] * k; out[1] = c[1] * k; out[2] = c[2] * k;
}
// Tint contour bands from the same height field used for walking and flight.
function relief({plot:p,base,dark,gold}, x, z, out) {
  const u=x-p.x,v=z-p.z,y=p.height(u,v);
  if(y<=0) return;
  const rise=y-(p.id==='skyisland'?138:12);
  const light=(p.height(u-3,v-3)-p.height(u+3,v+3))*.035;
  const band=Math.abs(rise)>2 && Math.abs(rise%6)<.85 ? .15 : 0;
  const shade=Math.min(.76,Math.max(0,.08+Math.abs(rise)*.014+light+band));
  const path=Math.abs(u)<3 && v>0 && v<120;
  const ring=Math.abs(Math.hypot(u,v)-45)<1.25;
  for(let i=0;i<3;i++){
    out[i]=path||ring ? gold[i] : base[i]*(1-shade)+dark[i]*shade;
  }
}
const _p = [0, 0, 0];
/** Paint for at most ms. True when something changed. */
function paint(s, ms) {
  const t = performance.now();
  if (s.row >= s.c.height) return false; isle ||= islePixels();
  while (s.row < s.c.height && performance.now() - t < ms) {
    const d = s.img.data, z = s.box.z0 + (s.row + 0.5) * s.m;
    for (let i = 0; i < s.c.width; i++) { const x=s.box.x0+(i+.5)*s.m; pixel(x,z,s.m,_p); if(s.plot) relief(s,x,z,_p); d[i * 4] = _p[0]; d[i * 4 + 1] = _p[1]; d[i * 4 + 2] = _p[2]; d[i * 4 + 3] = 255; }
    s.g.putImageData(s.img, 0, s.row++);
  }
  return true;
}

// ---- the view -------------------------------------------------------------------------------------------------------------------------
const CSS = `.earth-map .map-marks{pointer-events:none;bottom:auto;right:auto;overflow:visible}
.earth-map .map-marks .mk{pointer-events:auto}
.earth-map .mk-hero,.earth-map .map-marks[hidden]{display:none}
.earth-map .map-marks:not(.close) > :not(.mk-lamp):not(.mk-boss):not(.mk-obj){display:none}
.earth-map .map-marks .mk-lamp{z-index:4}
.earth-map .map-marks .mk-lamp > span::after{animation:none}
.earth-map .map-marks .mk-lamp:hover::before{content:attr(title);position:absolute;top:1.3em;left:0;transform:translateX(-50%);background:var(--paper);color:var(--ink);padding:.3em .5em;white-space:nowrap;border-radius:.5em}
.earth-map{position:absolute;inset:0;z-index:6;border-radius:inherit;overflow:hidden;background:#e2d8e2;touch-action:none;cursor:grab}.earth-map[hidden]{display:none}.earth-map canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.earth-tabs{position:absolute;left:50%;top:.7em;transform:translateX(-50%);z-index:7;display:flex;gap:.4em}.earth-map~.earth-tabs .btn.on{background:var(--gold);box-shadow:0 0 0 2px var(--ink)}
.earth-tabs{width:max-content;max-width:97%;align-items:center}
.earth-tabs select{font:inherit;font-weight:700;color:var(--ink);background:var(--paper);border:1px solid var(--ink);border-radius:1.4em;min-width:0;padding:.32em .5em}
.earth-tabs .btn{white-space:nowrap;flex:none}
@media(max-width:520px){.earth-tabs{font-size:12px}.earth-tabs .btn{padding:.5em .6em}.earth-tabs select{max-width:30vw}}
.earth-go{position:absolute;left:50%;top:3.5em;transform:translateX(-50%);z-index:7;display:flex;align-items:center;gap:.4em;max-width:calc(100% - 1.5em);width:max-content;padding:.25em .45em;border-radius:1.4em;background:var(--paper);box-shadow:0 0 0 2px var(--ink);color:var(--ink);font-weight:600}
.earth-go select{min-width:0;max-width:17em;font:inherit;color:inherit;background:var(--paper);border:none;padding:.4em;cursor:pointer}
.earth-go button{flex:none}
.earth-card{position:absolute;left:.8em;bottom:.8em;z-index:6;max-width:min(20em,calc(100% - 5em));padding:.7em .9em;border-radius:.9em;background:var(--paper);box-shadow:0 0 0 2px var(--ink);color:var(--ink)}.earth-card[hidden]{display:none}.earth-card b{display:block;font:600 1.1em var(--f-display)}.earth-card p{margin:.3em 0 .5em}
.earth-zoom{position:absolute;right:.7em;bottom:.7em;z-index:6;display:flex;flex-direction:column;gap:.45em}.earth-zoom .btn{width:2.3em;height:2.3em;padding:0!important}`;
const mark = (g, x, y, kind, on) => {
  g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = on ? (kind === 'town' ? '#ffc83a' : kind === 'wild' ? '#ff8a6b' : '#b9a6ff') : '#d9d2e2'; g.beginPath();
  if (kind === 'town') { g.moveTo(x - 7, y + 6); g.lineTo(x - 7, y - 1); g.lineTo(x, y - 8); g.lineTo(x + 7, y - 1); g.lineTo(x + 7, y + 6); g.closePath(); } else if (kind === 'wild') g.arc(x, y, 6, 0, 7); else { g.moveTo(x, y - 8); g.lineTo(x + 7, y); g.lineTo(x, y + 8); g.lineTo(x - 7, y); g.closePath(); }
  g.fill(); g.stroke();
};
function label(g, text, x, y, size, col = INK) { g.font = '600 ' + size + 'px ' + (getComputedStyle(document.documentElement).getPropertyValue('--f-display') || 'sans-serif'); g.textAlign = 'center'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,250,240,.92)'; g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y); }
const landName = (gate) => LANDS[gate.land]?.name || 'Dwamptopia';

/** The map screen, straight on the whole world: what a Threadgate opens. */
export function openWorld() { emit('menu:open', { menu: 'map' }); }
export function mount(body, close, returnToDream) {
  const host = body.querySelector('.map-view'); if (!host) return;
  if (!document.getElementById('earth-map-css')) { const st = document.createElement('style'); st.id = 'earth-map-css'; st.textContent = CSS; document.head.append(st); }
  wide ||= sheet(W, 18); near ||= sheet(O, 7);
  const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };
  const view = el('div', 'earth-map'), cv = document.createElement('canvas'), tabs = el('div', 'earth-tabs'), zoom = el('div', 'earth-zoom'), card = el('div', 'earth-card'); card.hidden = true;
  const marks=host.querySelector('.map-marks');
  const center=el('button','btn sm','◎'); center.setAttribute('aria-label','Center on player');
  const bWorld = el('button', 'btn sm', 'Overview'), bIn = el('button', 'btn sm', '+'), bOut = el('button', 'btn sm', '−'); bIn.title = 'Zoom in'; bOut.title = 'Zoom out';
  bIn.setAttribute('aria-label',bIn.title);bOut.setAttribute('aria-label',bOut.title);
  const segment=el('select','');
  segment.setAttribute('aria-label','Map region');
  segment.append(new Option('Regions',''));
  const regions = {skyisland:'Sky World',hell:'Hell World',galaxy:'Galaxy',space:'Space',underwater:'Underwater',volcano:'Volcano'};
  for(const [id,name] of Object.entries(regions)) segment.append(new Option(name,id));
  segment.append(new Option('Dwamptopia','lumenreach'));
  const continents=el('optgroup',''); continents.label='Continents';
  for (const land of new Set(GATES.map(gate => gate.land))) {
    if (land !== 'lumenreach' && !regions[land]) continents.append(new Option(LANDS[land].name, land));
  }
  segment.append(continents);
  tabs.append(bWorld,segment); zoom.append(bIn,bOut,center); view.append(cv,marks,zoom,card); host.append(view, tabs);
  const strip = el('div', 'earth-go'), select = el('select', '');
  const lamps=WAYPOINTS.map(w=>({...w,id:'wp:'+w.id,land:'lumenreach',lamp:true}));
  const landmarks = PLACES.filter(q => !GATES.some(g => g.id === q.id || (g.land === q.land && g.name === q.name)))
    .map(q => ({ ...q, landmark: true })).sort((a,b) => a.name.localeCompare(b.name));
  async function leave(q) {
    if (G.sys.real) {
      returnToDream?.();
      // The room welcome restores its own spawn. Let it finish before
      // starting the fold, even if game:start queued the join for next frame.
      const until=performance.now()+2500;
      do {
        await new Promise(requestAnimationFrame);
        if (G.sys.real || G.mode !== 'play') return;
      } while ((G.sys.net?.status==='connecting'||!G.sys.travel) && performance.now()<until);
    }
    if (q.landmark) {
      // The Mend's pin is over open water. Land beside the closest arch instead.
      const arch = q.id === 'e_mend' ? stitch(Math.round(q.z / MEND.step)) : null;
      const x = arch ? arch.ax - 6 : q.x, z = arch ? arch.az : q.z + 6;
      if (G.sys.travel?.pick('at:' + x + ',' + z) === 'go') close();
    } else if ((q.lamp ? G.sys.travel?.pick(q.id) : travel(q)) === 'go') close();
  }
  const goBtn = q => {
    const b=el('button','btn gold','Travel');
    b.setAttribute('aria-label','Travel to '+q.name);
    b.onclick=()=>leave(q);
    return b;
  };
  // The preview and the campaign share these targets. In preview, restore
  // the campaign before dispatching a waypoint to its travel controller.
  marks.addEventListener('click', e=>{
    const target=e.target.closest('.mk-lamp');
    if(!target)return;
    e.stopPropagation();
    const lamp=destinations.get(target.dataset.arg);
    if(lamp)focusGate(lamp);
  });
  select.setAttribute('aria-label', 'Travel destination');
  select.append(el('option', '', 'Choose destination'));
  const groups=new Map();
  const destinations = new Map();
  for (const q of [...GATES, ...landmarks]) {
    destinations.set(q.id, q);
    const section = q.land === 'quillrise' ? 'UC Berkeley' : regions[q.land] || (q.landmark ? 'Landmarks' : 'Surface');
    if(!groups.has(section)) {
      const group=el('optgroup',''); group.label=section;
      groups.set(section,group); select.append(group);
    }
    const title = q.landmark && section === 'Landmarks' ? q.name + (q.land ? ' · ' + landName(q) : '')
      : landName(q) + (q.name === landName(q) ? '' : ' · ' + q.name);
    groups.get(section).append(new Option(title, q.id));
  }
  const island=el('optgroup',''); island.label='Dwamptopia waypoints';
  for(const q of lamps) { destinations.set(q.id,q); island.append(new Option(q.name,q.id)); }
  select.insertBefore(island,select.children[1]);
  select.options[0].value='';
  const destination=()=>destinations.get(select.value);
  function focusGate(q) {
    overview();
    if(!q) return;
    segment.value=q.land;
    select.value=q.id;
    // Only rasterize the selected region at close range. Discard it on tab change.
    if (!q.landmark && regions[q.land]) detail=sheet({x0:q.x-260,x1:q.x+260,z0:q.z-376,z1:q.z+144},2);
    if(detail) {
      const plot=PLOTS.find(p=>p.id===q.land);
      Object.assign(detail,{plot,base:rgb(plot.look.ground[0]),dark:rgb(plot.look.cliff[1]),gold:rgb(plot.look.path[0])});
    }
    V.x=q.x; V.z=q.z-(regions[q.land]?72:0);
    V.s=Math.min(.86,Math.min(w,h)/(regions[q.land]?480:850));
    if(q.land==='lumenreach') {
      if(q.lamp) V.s=1.45;
      else { V.x=0; V.z=0; V.s=Math.max(.32,Math.min(w,h)/1080); }
    }
    hold();
    const name=el('b','',q.name);
    card.replaceChildren(name,goBtn(q));card.hidden=false;
  }
  segment.onchange=()=>focusGate(GATES.find(q=>q.land===segment.value));
  select.onchange=()=>focusGate(destination());
  strip.append(select); host.append(strip);
  // Tabs and destination buttons share the island viewport. Never treat them as a trip to the ground behind them.
  for (const bar of [tabs, strip]) for (const event of ['pointerdown', 'click', 'dblclick', 'wheel']) {
    bar.addEventListener(event, (e) => e.stopPropagation());
  }
  const V = { x: 0, z: 0, s: 0.1 }, p = G.sys.real?.returnPoint || G.player.pos, g = cv.getContext('2d'), ptrs = new Map(); let w = 1, h = 1, moved = 0, pinch = 0, last = 0;
  let pending = 0, detail = null, dirty = true;
  function overview() {
    cancelAnimationFrame(pending);
    segment.value=select.value=''; detail=null;
    card.hidden=true;dirty=true;
    size(); V.x=(W.x0+W.x1)/2; V.z=(W.z0+W.z1)/2; V.s=fit();
    pending=requestAnimationFrame(frame);
  }
  const fit = () => Math.min(w / (W.x1 - W.x0), h / (W.z1 - W.z0));
  const hold = () => { dirty=true; V.s = Math.min(2.6, Math.max(fit(), V.s)); V.x = Math.min(W.x1, Math.max(W.x0, V.x)); V.z = Math.min(W.z1, Math.max(W.z0, V.z)); };
  function size() { const r = view.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); w = r.width || 1; h = r.height || 1; if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); } g.setTransform(k, 0, 0, k, 0, 0); hold(); }
  const captions = [];
  const sx = (x) => w / 2 + (x - V.x) * V.s, sz = (z) => h / 2 + (z - V.z) * V.s;
  const zoomAt = (px, py, k) => { const x = V.x + (px - w / 2) / V.s, z = V.z + (py - h / 2) / V.s; V.s *= k; if(V.s<=fit()){overview();return;} hold(); V.x = x - (px - w / 2) / V.s; V.z = z - (py - h / 2) / V.s; hold(); };
  function draw() {
    size();
    marks.hidden=V.s<.16;
    if(!marks.hidden){
      marks.classList.toggle('close',V.s>.78);
      marks.style.width=marks.style.height=C.WORLD_SIZE*V.s+'px';
      marks.style.transform='translate('+sx(-C.WORLD_HALF)+'px,'+sz(-C.WORLD_HALF)+'px)';
    }
    const full=Math.abs(V.s-fit())<.0001 && Math.abs(V.x-(W.x0+W.x1)/2)<1 && Math.abs(V.z-(W.z0+W.z1)/2)<1;
    bWorld.classList.toggle('on',full);
    bWorld.setAttribute('aria-pressed',String(full));
    g.fillStyle = '#e2d8e2'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true;
    for (const s of [wide, near, detail]) if (s?.row) g.drawImage(s.c, 0, 0, s.c.width, s.row, sx(s.box.x0), sz(s.box.z0), s.c.width * s.m * V.s, s.row * s.m * V.s);
    if(V.s>.42&&sx(600)>0&&sz(600)>0&&sx(-600)<w&&sz(-600)<h){
      const base=G.sys.world?.getMapCanvas?.();
      if(base?.width)g.drawImage(base,sx(-600),sz(-600),1200*V.s,1200*V.s);
    }
    g.setLineDash([9, 7]); g.lineWidth = 2.5; g.strokeStyle = '#8f7fb8';
    g.strokeRect(sx(W.x0), sz(W.z0), (W.x1 - W.x0) * V.s, (W.z1 - W.z0) * V.s);
    g.setLineDash([]);
    // the Mend, from ice to ice
    g.lineCap = 'round'; const skip = Math.max(1, Math.round(9 / (MEND.step * V.s)));
    for (let i = Math.ceil(W.z0 / MEND.step / skip) * skip; i * MEND.step < W.z1; i += skip) { const s = stitch(i), k = Math.max(1, 5 / (MEND.half * V.s)), X = sx(s.x), Z = sz(s.z), dx = (s.bx - s.ax) / 2 * V.s * k, dz = (s.bz - s.az) / 2 * V.s * k; for (const [lw, col] of [[5, INK], [2.6, '#f3f1ff']]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.moveTo(X - dx, Z - dz); g.lineTo(X + dx, Z + dz); g.stroke(); } }
    if (detail) {
      const q=destination(), court=PLACES.find(site=>site.id===q.land+'_arena');
      if (court) {
        g.beginPath(); g.moveTo(sx(q.x),sz(q.z)); g.lineTo(sx(court.x),sz(court.z));
        g.strokeStyle=INK; g.lineWidth=4; g.stroke();
        g.strokeStyle='#ffdb86'; g.lineWidth=2; g.setLineDash([4,5]); g.stroke(); g.setLineDash([]);
      }
    }
    captions.length=0;
    const big = V.s > 0.11;
    if (big) for (const q of landmarks) {
      if(sx(q.x)<-90||sx(q.x)>w+90||sz(q.z)<-20||sz(q.z)>h+20)continue;
      if (GATES.some(v => Math.hypot(v.x - q.x, v.z - q.z) < Math.max(24, 28 / V.s))) continue;
      mark(g, sx(q.x), sz(q.z), q.kind, true);
      const y = sz(q.z) + (q.kind === 'mark' ? -13 : 22);
      label(g, q.name, sx(q.x), y, 12);
      captions.push({ x:sx(q.x), y, half:q.name.length * 3.6 + 5, place:q });
    }
    // Place the caption on the clearer side of each town, keeping names apart on small screens.
    const townLabels = [];
    for (const q of GATES) {
      if (q.campus && !big) continue;
      const x = sx(q.x), z = sz(q.z);
      if (x < -12 || x > w + 12 || z < -12 || z > h + 12) continue;
      mark(g, x, z, 'town', true);
      const name = big || q.id === 'q_landing' ? q.name : landName(q), size = w < 590 ? 11 : 14;
      const half = name.length * size * 0.3 + 5, left = Math.max(half, Math.min(w - half, x));
      for (const offset of [23, -14, 40, -31]) {
        const y = z + offset;
        if (y < size || y > h - 3 || townLabels.some(c => Math.abs(c.x - left) < c.half + half && Math.abs(c.y - y) < size + 3)) continue;
        label(g, name, left, y, size); townLabels.push({ x: left, y, half, gate:q }); break;
      }
    }
    captions.push(...townLabels);
    const net = G.sys.net; if (net && net.live && net.heroes && net.heroes.all) for (const f of net.heroes.all()) if ((f.seen || f.far) && !f.hidden && f.pos) { g.beginPath(); g.arc(sx(f.pos.x), sz(f.pos.z), 5, 0, 7); g.fillStyle = f.color || '#3fd0c0'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); if (big) label(g, f.name || '', sx(f.pos.x), sz(f.pos.z) - 10, 11); }
    g.save(); g.translate(sx(p.x), sz(p.z)); g.rotate(Math.PI - (p.yaw ?? G.player.yaw)); g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fillStyle = '#fff8ea'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.restore();
  }
  function frame(t) {
    if (!view.isConnected || view.hidden) return;
    const busy = (detail && paint(detail, 3)) || paint(wide, 3) || paint(near, 3);
    const live=!!G.sys.net?.live;
    if (dirty || busy || (live && t-last>100)) {last=t;draw();dirty=false}
    pending=requestAnimationFrame(frame);
  }
  function pick(px, py) {
    let best = null, gate = null, bd = 22;
    for (const q of GATES) {
      if (q.campus && V.s <= .11) continue;
      const d = Math.hypot(sx(q.x) - px, sz(q.z) - py);
      if (d < bd) { bd = d; gate = q; }
    }
    if (V.s > 0.11) for (const q of landmarks) {
      if (GATES.some(v => Math.hypot(v.x - q.x, v.z - q.z) < Math.max(24, 28 / V.s))) continue;
      const d = Math.hypot(sx(q.x) - px, sz(q.z) - py);
      if (d < bd) { bd = d; best = q; gate = null; }
    }
    let player = null;
    const net = G.sys.net;
    if (net?.live && net.heroes?.all) for (const f of net.heroes.all()) {
      if ((!f.seen && !f.far) || f.hidden || !f.pos) continue;
      const d = Math.hypot(sx(f.pos.x)-px, sz(f.pos.z)-py);
      if (d < 14 && d < bd) { player = f; bd = d; }
    }
    // Match the painted caption too, including labels shifted away from crowded pins.
    if (!player && bd > 9) {
      for (let i = captions.length - 1; i >= 0; i--) {
        const c = captions[i];
        if (Math.abs(px-c.x) > c.half || Math.abs(py-c.y) > 9) continue;
        gate = c.gate; best = c.place; break;
      }
    }
    card.replaceChildren(); card.hidden = false; const say = (name, text) => { const b = document.createElement('b'), t = document.createElement('p'); b.textContent = name; t.textContent = text; card.append(b, t); };
    if (player) {
      say(player.name, 'Travel to a nearby landing spot.');
      const go = el('button', 'btn sm gold', 'Join player');
      go.onclick = () => {
        if (net.heroes.get(player.slot) !== player || player.hidden) { card.hidden=true; return; }
        if (G.sys.travel?.pick('friend:' + player.slot) === 'go') close();
      };
      card.append(go);
      return;
    }
    // Gate markers remain selectable at overview scale, even before a first visit.
    if (gate) { say(gate.name, landName(gate)); card.append(goBtn(gate)); return; }
    if (best) {
      say(best.name, best.subtitle);
      card.append(goBtn(best));
      return;
    }
    const x = V.x + (px - w / 2) / V.s, z = V.z + (py - h / 2) / V.s;
    if (V.s < .23 && Math.abs(x) < 600 && Math.abs(z) < 600) { focusGate(GATES[0]); return; }
    const L = landAt(x, z), land = L.d > 0 ? LANDS[L.id] : null;
    if (land && isOpen(x, z)) {
      const q = GATES.find((v) => v.land === L.id);
      say(land.name, land.line || q?.name || '');
      if (q) card.append(goBtn(q));
    } else card.hidden = true;
  }
  view.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (e.target !== cv) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]); try { view.setPointerCapture(e.pointerId); } catch { /* already up */ } if (ptrs.size === 1) moved = 0; pinch = 0; });
  view.addEventListener('pointermove', (e) => {
    const q = ptrs.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (ptrs.size === 1) { if (moved > 8) { V.x -= dx / V.s; V.z -= dy / V.s; hold(); } } else { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = view.getBoundingClientRect(); if (pinch) zoomAt((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, d / pinch); pinch = d; moved = 99; }
  });
  const up = (e) => { if (!ptrs.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && moved <= 8 && !ptrs.size) { const r = view.getBoundingClientRect(); pick(e.clientX - r.left, e.clientY - r.top); } };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  for (const n of ['click', 'dblclick']) view.addEventListener(n, (e) => { if (!marks.contains(e.target)) e.stopPropagation(); });
  view.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); const r = view.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.18 : 1 / 1.18); }, { passive: false });
  bIn.onclick = () => zoomAt(w / 2, h / 2, 1.4); bOut.onclick = () => zoomAt(w / 2, h / 2, 1 / 1.4); bWorld.onclick=overview;
  center.onclick=()=>{overview(); V.x=p.x; V.z=p.z; V.s=1.2; hold();};
  const resize=new ResizeObserver(()=>{dirty=true});
  resize.observe(view);
  overview();
  return ()=>{cancelAnimationFrame(pending);resize.disconnect()};
}

// ---- the small map ---------------------------------------------------------------------------------------------------------------------
const M = { c: null, g: null, img: null, x: 1e9, z: 0, n: 96, m: 3 };
export function mini(ctx, S, ppm, yaw) {
  const p = G.player.pos; if (Math.max(Math.abs(p.x), Math.abs(p.z)) < 520) return;
  if (!M.c) { M.c = document.createElement('canvas'); M.c.width = M.c.height = M.n; M.g = M.c.getContext('2d'); M.img = M.g.createImageData(M.n, M.n); }
  const half = M.n * M.m / 2;
  if (Math.hypot(p.x - M.x, p.z - M.z) > 34) {
    M.x = Math.round(p.x / 6) * 6; M.z = Math.round(p.z / 6) * 6; const d = M.img.data;
    for (let j = 0, k = 0; j < M.n; j++) for (let i = 0; i < M.n; i++, k += 4) {
      const x = M.x - half + (i + 0.5) * M.m, z = M.z - half + (j + 0.5) * M.m, home = Math.abs(x) < 600 && Math.abs(z) < 600; if (home) { d[k + 3] = 0; continue; }     // the island's own picture shows through
      const h = heightAt(x, z); let c = isOpen(x, z) ? (h > -1.2 ? [150, 214, 222] : SEA) : LINEN;
      if (h > 0) { const id = landId(x, z), q = lookOf(id); if (!cols[id]) cols[id] = [rgb(q.sand[0]), rgb(q.ground[0]), rgb(q.cliff[0])]; c = cols[id][h < 1.6 ? 0 : heightAt(x + 3, z) - h > 3 || h - heightAt(x + 3, z) > 3 ? 2 : 1]; const s = 1 + Math.max(-0.14, Math.min(0.14, (h - heightAt(x + 3, z + 3)) * 0.05)); c = [c[0] * s, c[1] * s, c[2] * s]; }
      d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
    }
    M.g.putImageData(M.img, 0, 0);
  }
  ctx.save(); ctx.translate(S / 2, S / 2); ctx.rotate(yaw + Math.PI); ctx.scale(ppm, ppm); ctx.drawImage(M.c, M.x - half - p.x, M.z - half - p.z, half * 2, half * 2); ctx.restore();
}
const cols = {};
