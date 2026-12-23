// "Try things": one panel (F9, or the button at the bottom left) that starts anything worth testing, in the running game.
import { G, emit, on } from './core.js';

const CSS = `
#trybox-b{position:fixed;left:14px;bottom:44px;z-index:60;font:600 13px/1 system-ui,sans-serif;padding:9px 13px;border-radius:3px;border:1px solid rgba(255,226,160,.35);background:rgba(30,24,52,.8);color:#fff8ea;cursor:pointer;box-shadow:0 3px 0 #2a2440}
#trybox{position:fixed;left:14px;bottom:88px;z-index:61;width:min(320px,calc(100vw - 28px));max-height:min(70vh,560px);overflow:auto;box-sizing:border-box;padding:14px;border-radius:18px;border:2px solid #2a2440;background:#fff8ea;color:#2a2440;font:500 13px/1.35 system-ui,sans-serif;box-shadow:0 5px 0 rgba(42,36,64,.9)}
#trybox h3{margin:12px 0 6px;font-size:12px;opacity:.7}#trybox h3:first-child{margin-top:0}
#trybox .r{display:flex;flex-wrap:wrap;gap:6px}#trybox .r button{font:600 13px/1 system-ui,sans-serif;padding:9px 11px;border-radius:11px;border:1.5px solid #2a2440;background:#ffe9b8;color:#2a2440;cursor:pointer}
#trybox .r button:hover,#trybox-b:hover{background:#57457c}#trybox-b:focus-visible,#trybox button:focus-visible{outline:3px solid #5fb8f0;outline-offset:2px}
#trybox p{margin:6px 0 0;opacity:.8}#trybox[hidden],#trybox-b[hidden]{display:none}`;
let box = null, btn = null, acts = null;

function row(title, items, note) {
  const h = document.createElement('h3'); h.textContent = title; box.appendChild(h);
  const r = document.createElement('div'); r.className = 'r'; box.appendChild(r);
  for (const [label, fn, stay] of items) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    b.addEventListener('click', () => { b.blur(); if (!stay) show(false); try { fn(); } catch (err) { console.warn('[trybox]', label, err); emit('toast', { text: 'That did not work here. Try a flatter, drier spot.', kind: 'warn' }); } });
    r.appendChild(b);
  }
  if (note) { const p = document.createElement('p'); p.textContent = note; box.appendChild(p); }
}
function show(v) {
  if (!box) return;
  if (v && G.mode !== 'play') return;
  box.hidden = !v; G.uiHold = v;                      // uiHold: the mouse points at the panel instead of turning the camera
  if (v && G.sys.input) G.sys.input.exitPointerLock();
}

/** a: { beast(), foe(id), heal(), unlock(), level(n), tp(x, z), time(h) } */
export function init(a) {
  acts = a;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  btn = document.createElement('button'); btn.id = 'trybox-b'; btn.type = 'button'; btn.textContent = 'Try things (F9)'; btn.hidden = true;
  btn.addEventListener('click', () => { btn.blur(); show(box.hidden); });
  box = document.createElement('div'); box.id = 'trybox'; box.hidden = true;
  document.body.append(btn, box);
  row('Fight', [['Veyrhowl, giant wolf', () => acts.beast()], ['Hammer brute', () => acts.foe('gloomkin_lampbreaker')], ['Frost stalker', () => acts.foe('rimefang_stalker')], ['Glass sentinel', () => acts.foe('glasswright_sentinel')]]);
  row('Marsh', [['Three Lillops', () => { for (let i = 0; i < 3; i++) acts.foe('lillop'); }], ['Tottereed', () => acts.foe('tottereed')], ['Mirebellow', () => acts.foe('mirebellow')], ['Ferrygrudge', () => acts.foe('ferrygrudge')]]);
  row('Badlands', [['Quernling', () => acts.foe('quernling')], ['Three Ashkites', () => { for (let i = 0; i < 3; i++) acts.foe('ashkite'); }], ['Three Flintpecks', () => { for (let i = 0; i < 3; i++) acts.foe('flintpeck'); }], ['Whorlbore', () => acts.foe('whorlbore')], ['Lintelgrim', () => acts.foe('lintelgrim')]]);
  row('Hunts', [['Thatchback, field hauler', () => acts.hunt('w_furrow')], ['Cairn ram', () => acts.hunt('w_masonry')], ['Kilnback', () => acts.hunt('w_crockery')], ['The Hart, Unlit', () => acts.hunt('w_unlit')]], 'Takes you to the hunting ground with the beast already found. Hunts add gear and materials to your saved game.');
  row('Inventions', [['Workshop (8)', () => { show(false); G.sys.invent.openShop(); }], ['Slime cart', () => G.sys.invent.sample('cart')], ['Cask raft', () => G.sys.invent.sample('raft')], ['Lantern flyer', () => G.sys.invent.sample('flyer')]], 'Puts one in front of you, on land or water. Press F at its seat to drive.');
  row('Potions', [['Five of each', () => G.sys.potions.sample(), true], ['Hurt my party', () => G.sys.potions.hurt(), true]], 'Tab uses the chosen potion, 5 picks the next.');
  row('Friends', [['Call your slime', () => acts.slime()], ['Slime meadow', () => acts.tp(-28, 384)]]);
  row('Kevins', [['Go to Kevin Works', () => { G.sys.kevins.visit(); show(false); }]], 'Pull the lever, or give the funnel something to eat. Now and then a green one comes out.');
  row('Graceful Kaya and Toro', [['Go to Graceful Kaya', () => { G.sys.strays.visit(0); show(false); }], ['Go to Toro', () => { G.sys.strays.visit(1); show(false); }], ['Let them meet', () => { if (!G.sys.strays.together()) throw new Error('only when you play alone'); show(false); }]], 'F strokes them.');
  row('Animals', [['Call my Cat Horse (Z)', () => G.sys.mount.call()], ['Change its look (hold Z)', () => G.sys.mount.openStyler()], ['Visit wild animals', () => { if (!G.sys.wildlife.visit()) throw new Error('no herd here'); }], ['Wildlife journal', () => G.sys.wildlife.journal.toggle(true)]], 'Visit goes to a different kind each time. Walk up slowly with food it likes and press F to feed it until it is your pet (0 shows your pets), or fight it. Run and they flee, each in its own way.');
  row('Sea', [['Go to the shore', () => G.sys.sea.visit()], ['Call my boat (9)', () => G.sys.sea.callBoat()], ['Freeze the water (-)', () => G.sys.sea.freeze()]], 'Stand at the shore and face the sea. 9 calls your Petalskiff, steps aboard and steps off again. Friends can come along.');
  row('Flying', [['Fly on / off', () => acts.fly()]], 'Jump, then press Space again in the air. Hold Space to climb, look up or down to steer, Shift for speed, X to let go.');
  row('My world', [['Go there', () => acts.own('go')], ['Bring anything', () => acts.own('things')], ['Bring company', () => acts.own('company')], ['Pink slime in hand', () => acts.own('hold', 'creature:slime')], ['Hour and weather', () => acts.own('sky')], ['Back to the island', () => acts.own('back')]], 'Your own meadow: place, move, size, copy and remove what you like. Z undoes. The story island is never changed.');
  row('Homestead', [['Visit the homestead', () => acts.home(false)], ['Free build', () => acts.home(true)]], 'Shape the land, dig ponds and brooks. Free build opens every pattern. It changes your saved homestead.');
  row('Heroes', [['Heal everyone', () => acts.heal(), true], ['Unlock all four', () => acts.unlock()]], 'Unlocking changes your saved game. Switch heroes with 1 to 4.');
  row('Go to', [['Village', () => acts.tp(-18.6, 323)], ['Marsh boss', () => acts.tp(372, 340)], ['First camp', () => acts.tp(118, 180)]]);
  row('Time of day', [['Morning', () => acts.time(9), true], ['Sunset', () => acts.time(18.5), true], ['Night', () => acts.time(23), true]]);
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'F9') show(box.hidden);
  });
  on('mode:changed', () => { btn.hidden = G.mode !== 'play'; if (G.mode !== 'play') show(false); });
}
