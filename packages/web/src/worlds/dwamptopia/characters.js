// Character transformations are available only after entering Dream Land.
import { G, emit, heroStats } from '../../core.js';
import { HEROES } from './content/data.js';
import { loadoutLock } from './equipment/loadout.js';
import { registerCompanions } from '../../mechanics/mount/perks.js';
import { faceOf } from '../../characters/portraits.js';
import { KINDS, KIND } from './creatures/shapes/kinds.js';
import { cleanShape } from './creatures/shapes/ids.js';
import { makeAvatar } from './creatures/shapes/avatar.js';

export function registerPerks() {
  registerCompanions(({ swift, wind, might, ward, song }) => [
    ['npc_dave', song], ['npc_cindy', swift], ['npc_ash', swift], ['ellie', swift],
    ['somfong', wind], ['shijade', wind], ['niv', wind], ['sorrel', might],
    ['enemy_zean', might], ['npc_brannoc', might], ['tock', swift], ['maren', ward],
    ['brianton', ward], ['treelliot', ward], ['npc_magda_thole', ward],
  ]);
}

const toast = (text, kind) => emit('toast', { text, kind });
const featured = new Set([
  'rileyna', 'christcrane',
  'enemy_zean', 'treelliot', 'npc_brindle', 'brianton', 'sebowl', 'shivmel', 'npc_felele',
  'npc_brannoc', 'npc_elder_wick', 'npc_sabina_crook', 'npc_dave', 'npc_julie', 'npc_rachel', 'npc_cindy', 'npc_ash', 'npc_quill_haverby', 'npc_magda_thole',
  'npc_rook_dannick', 'npc_cobb_merriday', 'ellie', 'momo', 'shijade', 'kellers', 'somfong', 'alexjen', 'alx', 'elon2x',
  'npc_lucas_npc', 'npc_jichen', 'npc_carshiv', 'npc_mikelex', 'npc_vik', 'npc_matt_ryan',
  'kevin', 'tong', 'angus', 'kaya', 'toro', 'enemy_twirlsam',
]);
const order = [
  'tock', 'sorrel', 'maren', 'niv',
  ...[...featured].filter(id => KIND[id]),
  ...KINDS.map(k => k.id).filter(id => !featured.has(id)),
];
// Only photograph an equipped form. Login never builds creature rigs.
const photos = new Map();
let takingPhoto = false;
export function portrait(id = G.world.shape?.s) {
  if (G.sys.real || !id || !KIND[id]) return;
  if (!photos.has(id) && !takingPhoto && G.mode === 'play' && G.world.shape?.s === id) {
    takingPhoto = true;
    const shape = cleanShape(G.world.shape);
    import('../../buildings/creator/photo.js').then(({ photographFigure }) => {
      const a = makeAvatar(shape, G.three.scene, { portrait: true });
      const end = performance.now() + 12000;
      function shoot() {
        if (!G.sys.real && !a.failed && !a.ready && performance.now() < end && G.world.shape?.s === id) {
          requestAnimationFrame(shoot); return;
        }
        try {
          photos.set(id, null);
          if (G.sys.real || !a.ready || a.failed || G.world.shape?.s !== id) return;
          a.show(true); a.st.floor = 0; a.update(0);
          photos.set(id, photographFigure({ obj: a.root, free() {} }));
        } finally { takingPhoto = false; a.dispose(); }
      }
      requestAnimationFrame(shoot);
    }).catch(() => { takingPhoto = false; photos.set(id, null); });
  }
  return photos.get(id);
}

export function build(host, close) {
  if (G.sys.real) return;
  const active=G.world.shape?.s || G.player.heroId;
  host.innerHTML='<div class="swap-page"><input type="search" aria-label="Search characters" placeholder="Search heroes, animals, villagers and bosses"><div class="swap-grid scroll"></div></div>';
  const search=host.querySelector('input'), grid=host.querySelector('.swap-grid');
  const lock=loadoutLock();
  if (lock) {
    const note=document.createElement('small');
    note.textContent=lock; host.querySelector('.swap-page').prepend(note);
  }
  for (const id of order) {
    const human=HEROES[id], entry=human || KIND[id];
    if (!entry) continue;
    const button=document.createElement('button'), picture=human ? faceOf(id) : portrait(id);
    button.className='btn'; button.type='button'; button.dataset.arg=id;
    button.onclick = () => become(id, close);
    button.setAttribute('aria-current',String(id===active));
    if (picture) { const img=document.createElement('img'); img.src=picture; img.alt=''; button.append(img); }
    else { const initials=document.createElement('strong'); initials.textContent=entry.name.slice(0,1); button.append(initials); }
    button.append(document.createTextNode(entry.name)); grid.append(button);
  }
  search.oninput=()=>{ const q=search.value.trim().toLowerCase(); for(const b of grid.children) b.hidden=!(b.lastChild.textContent+' '+b.dataset.arg).toLowerCase().includes(q); };
  search.onkeydown=e=>{ if(e.key==='ArrowDown'||e.key==='Enter') { e.preventDefault(); grid.querySelector('button:not([hidden])')?.focus(); } };
  grid.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
}

function become(id, close) {
  if (G.sys.real || !order.includes(id)) return;
  const lock=loadoutLock(); if (lock) return toast(lock,'warn');
  const p=G.player, prev=p.heroId, shape=HEROES[id] ? null : cleanShape({s:id});
  if (!HEROES[id] && (!shape || !G.sys.shapes)) return;
  const target=shape ? (id==='npc_felele' ? 'niv' : 'sorrel') : id;
  const party=G.party, old=party.heroes[prev], next=party.heroes[target];
  if (!(old.hp>0) || p.ride || p.seat || p.action) { toast('Finish your action and dismount before switching.', 'warn'); return; }
  if (prev!==target) {
    emit('party:changing',{});
    const ratio=old.hp / Math.max(1,heroStats(prev).maxHp);
    const prior={ hp:next.hp, unlocked:next.unlocked };
    next.hp=Math.max(1,Math.round(heroStats(target).maxHp*Math.min(1,ratio)));
    next.unlocked=true; party.members[0]=target;
    if (!G.sys.player.switchTo(0,true)) { party.members[0]=prev; Object.assign(next,prior); return; }
    if (old.name) next.name=old.name; else delete next.name;
  }
  if (prev!==target) emit('party:changed',{});
  G.world.shape=shape;
  G.sys.shapes?.wear(shape);
  G.sys.names?.shareName();
  close(); emit('save:request',{});
}
