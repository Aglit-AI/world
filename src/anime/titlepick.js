// One humanoid per visit. The full roster is available after entering the world.
import { perk } from '../mount/perks.js';
import { randomName } from '../wardrobe/random.js';
import { G, on, getBootSave, heightAt } from '../core.js';
import { account } from '../account.js';
import { KINDS, KIND } from '../shapes/kinds.js';
import { cleanShape } from '../shapes/ids.js';
import { makeAvatar } from '../shapes/avatar.js';
import { HEROES, WORLD } from '../data.js';
import { bodyOf } from './vrmhero.js';
import { file } from './line/files.js';
import { cleanName, nameProblem, NAME_MAX } from '../wardrobe/name.js';

const featured = new Set([
  'rileyna', 'christcrane',
  'enemy_zean', 'treelliot', 'npc_brindle', 'brianton', 'sebowl', 'shivmel', 'npc_felele',
  'npc_brannoc', 'npc_elder_wick', 'npc_sabina_crook', 'npc_dave', 'npc_julie', 'npc_rachel', 'npc_cindy', 'npc_ash', 'npc_quill_haverby', 'npc_magda_thole',
  'npc_rook_dannick', 'npc_cobb_merriday', 'ellie', 'momo', 'shijade', 'kellers', 'somfong', 'alexjen', 'alx', 'elon2x',
  'npc_lucas_npc', 'npc_jichen', 'npc_carshiv', 'npc_mikelex', 'npc_vik', 'npc_matt_ryan',
  'kevin', 'tong', 'angus', 'kaya', 'toro', 'enemy_twirlsam',
]);
const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const STARTERS = ['tock', 'sorrel', 'maren', 'niv'];
export const ORDER = [
  ...STARTERS,
  ...[...featured].filter(id => KIND[id]),
  ...KINDS.map(k => k.id).filter(id => !featured.has(id)),
];
const aliases = { momo:'cat kitten ginger orange peach tabby', rileyna:'Riley human hero moonblade lumen', sahur:'Tung Tung Sahur Tung Tung Sahar Tung Tung Tung Sahar wooden bat', christcrane:'Chris Crane chess king', npc_mikelex: 'Mike Lex robot robotic lantern', sebowl: 'Sebbowl ramen noodle bowl', treelliot: 'Trelliot', brianton: 'Mr Brian Mr. Brian' };
const entry = id => HEROES[id] || KIND[id];

// Only photograph an equipped form. Login never builds creature rigs.
const photos = new Map();
let takingPhoto = false;
export function rosterPortrait(id) {
  if (!id || !KIND[id]) return;
  if (!photos.has(id) && !takingPhoto && G.mode === 'play' && G.world.shape?.s === id) {
    takingPhoto = true;
    const shape = cleanShape(G.world.shape);
    import('../creator/photo.js').then(({ photographFigure }) => {
      const a = makeAvatar(shape, G.three.scene, { portrait: true });
      const end = performance.now() + 12000;
      function shoot() {
        if (!a.failed && !a.ready && performance.now() < end && G.world.shape?.s === id) {
          requestAnimationFrame(shoot); return;
        }
        try {
          photos.set(id, null);
          if (!a.ready || a.failed || G.world.shape?.s !== id) return;
          a.show(true); a.st.floor = 0; a.update(0);
          photos.set(id, photographFigure({ obj: a.root, free() {} }));
        } finally { takingPhoto = false; a.dispose(); }
      }
      requestAnimationFrame(shoot);
    }).catch(() => { takingPhoto = false; photos.set(id, null); });
  }
  return photos.get(id);
}

const LINE = { npc_mikelex:'Lamp Lane robot', sebowl:'Rolling ramen boss', npc_elder_wick: 'Village elder · Grandma Apu', npc_sabina_crook: 'Lamplighter · Grandma Yi', npc_dave: 'Bard · Church choir', npc_julie: 'Church choir · Julie', npc_brannoc: 'Smith · Baker on the side', shivmel: 'Winged desert camel', npc_felele: 'Sniper · Hold attack for a piercing shot', shijade: 'Jade moth fox', kellers: 'Peach cloud bunny', somfong: 'Sunset owl seal', npc_magda_thole: 'Lighthouse bear', npc_rook_dannick: 'Carved wooden guard', npc_quill_haverby: 'Scholar of ruins', npc_cobb_merriday: 'Traveling coffee maker', enemy_zean: 'Knitting monster · Cross Stitch', npc_rachel: 'Keeper of maps and old stones', npc_ash: 'Post rider · Bramble', npc_cindy: 'Bike builder · Shop bike', npc_brindle: 'Travelling merchant', brianton: 'Pack snail · Sorrel’s moves', sorrel: 'Fire sword · Close combat', maren: 'Briar glaive · Healing', niv: 'Frost bow · Long range', tock: 'Storm orbs · Area attacks' };

const S = { id: null, companion: '', edited: false, fresh: true, last: null, checked: false, shown: false, pad: {}, cast: null };
let reveal, box, tagInput, input, msg;
export const previewHeight = () => HEROES[S.id]?.model.height;

function matchesCast(id, q) {
  if (q === 'friends' || q === 'friend') return featured.has(id);
  const d = entry(id);
  return [d.name, d.meme && 'italian brain rot italian brainrot italian memes', aliases[id], LINE[id], d.line,
    d.boss && 'boss', d.enemy && 'enemy', d.npc && 'npc', HEROES[id] && 'hero']
    .filter(Boolean).join(' ').toLowerCase().includes(q);
}

// Choosing a pet must never replace the player, including when their names match.
let petButton, petDialog, weaponChoice;
function showPetName() {
  if (!petButton) return;
  const name = S.companion ? entry(S.companion).name : 'Classic';
  petButton.querySelector('span').textContent = name;
  petButton.setAttribute('aria-label', 'Choose pet · ' + name);
  petButton.title = 'Choose pet · ' + name;
}

function pickPet() {
  petDialog = document.createElement('dialog');
  petDialog.className = 'tp-pets';
  petDialog.setAttribute('aria-labelledby', 'tp-pets-title');
  petDialog.innerHTML = '<header><h2 id="tp-pets-title">Choose a pet</h2><button type="button" aria-label="Close pet picker">×</button></header>' +
    '<p>Your pet follows you. Press Z or tap the cat button to ride or hop down.</p>' +
    '<input type="search" aria-label="Search pets" autocomplete="off" placeholder="Search by name or role" autofocus>' +
    '<div class="tp-pet-list"></div><p role="status" hidden>No matches. Try another name.</p>';
  const dialog = petDialog, search = dialog.querySelector('input'), list = dialog.querySelector('.tp-pet-list');
  const options = ['', ...ORDER].map(id => {
    const item = document.createElement('button');
    item.type = 'button';
    item.setAttribute('aria-pressed', String(id === S.companion));
    const d = id && entry(id);
    const label = document.createElement('strong'), role = document.createElement('small');
    label.textContent = id ? d.name : 'Classic';
    role.textContent = !id ? 'Slime & Cat Horse' : LINE[id] || (HEROES[id] ? 'Hero' : d.boss ? 'Mini boss' : d.npc ? 'Villager' : d.enemy ? 'Enemy' : 'Creature');
    if (id) role.textContent = perk(id).label;
    item.append(label, role);
    item.onclick = () => { S.companion = id; showPetName(); dialog.close(); };
    list.appendChild(item);
    return { id, item };
  });
  dialog.querySelector('header button').onclick = () => dialog.close();
  dialog.onclose = () => { dialog.remove(); if (petDialog === dialog) petDialog = null; };
  search.oninput = () => {
    const q = search.value.toLowerCase().trim();
    for (const { id, item } of options) {
      item.hidden = !(id ? matchesCast(id, q) || perk(id).label.toLowerCase().includes(q) : 'classic slime cat horse'.includes(q));
    }
    dialog.querySelector('[role="status"]').hidden = options.some(o => !o.item.hidden);
    list.scrollTop = 0;
  };
  dialog.onkeydown = e => {
    const visible = options.filter(o => !o.item.hidden);
    if (e.key === 'Enter' && e.target === search) {
      e.preventDefault();
      const q = search.value.trim().toLowerCase();
      if (q) (visible.find(o => o.id && entry(o.id).name.toLowerCase() === q) || visible[0])?.item.click();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const idx = visible.findIndex(o => o.item === e.target);
      const next = e.key === 'ArrowDown' ? idx + 1 : idx - 1;
      if (next < 0) search.focus(); else visible[next]?.item.focus();
    }
  };
  document.body.appendChild(dialog);
  dialog.showModal();
  list.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
}

function build() {
  if (box || typeof document === 'undefined') return;
  const actions = document.querySelector('.title-actions'); if (!actions || !G.sys.ui) return;
  box = document.createElement('div'); box.className = 'tp';
  box.innerHTML = '<div class="tp-name"><label for="tp-in">Name</label><input id="tp-in" maxlength="' + NAME_MAX + '" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Your name"><span class="tp-suffix">#</span><input id="tp-tag-input" aria-label="Player tag" aria-describedby="tp-reservation" value="TRAV" readonly maxlength="12" autocomplete="off" spellcheck="false"></div><small id="tp-reservation">Guests use #TRAV. Sign in to choose and reserve your name + tag.</small><div class="tp-msg"></div>';
  actions.prepend(box);
  reveal = document.createElement('div');
  reveal.className = 'character-reveal';
  reveal.setAttribute('aria-hidden','true');
  reveal.innerHTML = '<span></span><strong></strong>';
  document.body.append(reveal);
  input = box.querySelector('#tp-in');
  msg = box.querySelector('.tp-msg');
  const identity = document.createElement('div'), nameField = box.querySelector('.tp-name');
  identity.className = 'tp-identity';
  petButton = document.createElement('button');
  petButton.className = 'tp-pet'; petButton.type = 'button';
  petButton.setAttribute('aria-haspopup', 'dialog');
  petButton.innerHTML = 'Pet <span></span> ▾';
  petButton.onclick = pickPet;
  showPetName();
  weaponChoice = document.createElement('select');
  weaponChoice.className = 'tp-pet tp-weapon';
  weaponChoice.setAttribute('aria-label', 'Starting weapon');
  for (const type of ['', 'sword', 'hammer', 'broom', 'bow', 'focus', 'glaive', 'spear']) {
    const label = type ? type[0].toUpperCase() + type.slice(1) : 'Weapon · Auto';
    weaponChoice.add(new Option(label + (['sword', 'hammer'].includes(type) ? ' · Parry' : ''), type));
  }
  nameField.before(identity); identity.append(nameField);
  identity.after(petButton, weaponChoice);
  tagInput = box.querySelector('#tp-tag-input');
  tagInput.addEventListener('input', () => { msg.textContent = ''; });
  tagInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); }
  });
  input.addEventListener('input', () => { S.edited = true; msg.textContent = ''; });
  input.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); e.stopPropagation(); go(); }
    else if (e.code === 'Escape') { input.blur(); }
  });
  window.addEventListener('keydown', onKey, true);
  // A name that cannot be used stops every way in, with one line saying why (a sign-in click included).
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.title-btns [data-act]');
    if (!b || !visible() || !['enter','local','signin'].includes(b.dataset.act)) return;
    const p = publicProblem();
    if (p) {
      e.preventDefault(); e.stopPropagation(); msg.textContent = p;
      const field = !tagInput.readOnly && tagInput.value && (/^trav$/i.test(tagInput.value) || !/^[a-zA-Z0-9_-]{1,12}$/.test(tagInput.value)) ? tagInput : input;
      field.focus({ preventScroll: true });
    }
  }, true);
}

/** True while the chooser is the thing on screen. */
function visible() {
  if (G.mode !== 'title' || typeof document === 'undefined') return false;
  const b = document.body;
  if (b.classList.contains('op-on') || b.classList.contains('menu-open') || b.classList.contains('shapes-open')) return false;
  const modal = document.querySelector('.L-modal.on');
  return !modal && !!S.cast;
}

function guestName() {
  try { return localStorage.getItem('world.guest-name') || ''; } catch { return ''; }
}
function publicProblem() {
  if (box?.querySelector('.channel-pick input[aria-invalid="true"]')) return 'Enter a valid secret code or choose a numbered channel.';
  if (!tagInput.readOnly && /^trav$/i.test(tagInput.value)) return '#TRAV is reserved for guests. Choose another tag.';
  if (!tagInput.readOnly && tagInput.value && !/^[a-zA-Z0-9_-]{1,12}$/.test(tagInput.value)) return 'Use up to 12 letters, numbers, underscores or dashes for your tag.';
  const value = input.value.trim().normalize('NFKC');
  return nameProblem(value) || (/^\p{L}[\p{L}\p{M}\p{N} _.'-]{0,15}$/u.test(value) ? '' : 'Start with a letter and use up to 16 characters.');
}
export function nameError(text) { msg.textContent = text; input.focus({ preventScroll: true }); }


function prepareHero() {
  const id = S.id, m = S.cast.find(c => c.id === id);
  if (!m) {
    if (!navigator.connection?.saveData) Promise.all([file(bodyOf(id).file), file('moves.bin')]).catch(() => {});
    return;
  }
  m.h ||= G.sys.player.loadHero(id);
  m.offset = 0;
  m.wait = 0; m.smile = 0;
  m.greeted = false;
  G.sys.player.stowWeapon(m.h, true);
  m.h.setAnim('idle', { restart: true });
  m.h.setFace('neutral');
}

/** Enter, A on a pad: take the first way in the title offers. */
function go() {
  const p = publicProblem();
  if (p) { msg.textContent = p; return; }
  const btns = document.querySelector('.title-btns');
  const b = btns && (S.fresh ? btns.querySelector('[data-act="local"]') || btns.querySelector('[data-act="enter"]') : btns.querySelector('[data-act="enter"]') || btns.querySelector('[data-act="local"]')) || btns && btns.querySelector('[data-act="signin"]');
  if (b) b.click();
}

function onKey(e) {
  if (petDialog?.open || !visible() || e.target?.closest?.('.channel-pick')) return;
  if (!['Enter', 'NumpadEnter'].includes(e.code) || document.activeElement?.closest('button,a,input,select')) return;
  go();
  e.preventDefault(); e.stopPropagation();
}

function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && Array.from(pads).find((x) => x && x.connected);
  if (!p) return;
  const now = { a: !!(p.buttons[0]?.pressed || p.buttons[9]?.pressed) }, was = S.pad;
  S.pad = now;
  if (now.a && !was.a && was.a !== undefined) go();
}

/** What the saved journey says: the hero last played and their name, or null when there is none. */
function readSave() {
  S.checked = true; S.stale = false; S.shown = false; S.last = null;
  let d = null; try { d = getBootSave(); } catch (err) { d = null; }
  const p = d && d.party;
  S.companion = ORDER.includes(d?.world?.companion) ? d.world.companion : '';
  showPetName();
  S.fresh = !d;
  const id = p?.members?.[p.active | 0] || p?.members?.[0];
  if (STARTERS.includes(id)) S.last = { id, name: cleanName(p.heroes?.[id]?.name || '') };
  // Rechecking the account or loading the renderer must not reroll a preview.
  S.id ??= STARTERS[Math.floor(Math.random() * STARTERS.length)];
}
on('mode:changed', (e) => { if (e && e.mode === 'title') S.checked = false; });
on('boot:ready', () => { S.checked = false; });
on('game:start', () => { S.stale = true; }); // opening.js still needs the current choice

/** Every title frame, from titlecast.update, while its line-up stands and the opening is not playing. */
export function update(dt, cast) {
  build(); if (!box) return;
  const gainedCast = S.cast?.length === 0 && cast.length > 0;
  S.cast = cast;
  if (S.stale) S.id = null;
  if (!S.checked || S.stale) readSave();
  if (!S.shown) {                                                    // the save may have been read early by chosen(); the screen follows here
    S.shown = true; S.edited = false;
    input.value = account.name.split('#')[0] || guestName() || S.last?.name || (S.suggestion ??= randomName()); box.classList.toggle('saved', !S.fresh);
    prepareHero();
  } else if (gainedCast) prepareHero();
  const show = visible();
  box.style.display = show ? 'flex' : 'none';
  document.body.classList.toggle('tp-on', show);
  if (show && !petDialog?.open) pollPad(); else S.pad = {};
  const forward = S.id;
  let ready = false;
  const c = WORLD.overlook;
  for (const m of cast) {
    if (!m.h || m.mine) continue;
    const r = m.h.root;
    m.h.titleSelected = m.id === forward;
    // If the dressed rig fails, show its animated humanoid fallback.
    m.wait = (m.wait || 0) + dt;
    r.visible = m.h.titleSelected && (!!m.h.skin || !!m.h.stand || m.wait > 12);
    if (!r.visible) continue;
    ready = true;
    if (show && m.h.skin && !m.greeted && !reducedMotion?.matches) {
      m.greeted = true;
      m.h.setAnim('wave', { once: true });
      m.h.setFace('happy');
      m.smile = 1.65;
    }
    if (m.h.anim === 'wave' && m.h.animT >= 1) m.h.setAnim('idle');
    if (m.smile > 0 && (m.smile -= dt) <= 0) m.h.setFace('neutral');
    const x = c.x + 0.42, z = c.z + 0.2;
    r.position.set(x, heightAt(x, z), z);
    r.rotation.y = c.yaw - .24;
  }
  const pending = show && !ready && !petDialog?.open;
  if (pending && reveal.dataset.hero !== forward) {
    reveal.dataset.hero = forward;
    reveal.lastChild.textContent = entry(forward).name;
    reveal.firstChild.innerHTML = '<span class="tp-face">' + G.sys.ui.heroPortrait(forward) + '</span>';
  }
  reveal.hidden = !pending;
  const owner = account.name.split('#')[0];
  if (owner && !S.edited && input.value !== owner) input.value = owner;
  if (S.identity !== account.name) {
    S.identity = account.name;
    tagInput.readOnly = account.state !== 'in';
    const savedTag = account.name.split('#')[1] || '';
    tagInput.value = tagInput.readOnly ? 'TRAV' : /^trav$/i.test(savedTag) ? '' : savedTag;
    tagInput.placeholder = tagInput.value;
    tagInput.title = tagInput.readOnly ? 'Guest tag locked' : 'Choose your tag';
    box.querySelector('#tp-reservation').textContent = tagInput.readOnly
      ? 'Guest tag locked · Sign in to reserve a custom name + tag.'
      : 'Play reserves your name and tag. #TRAV is for guests only.';
  }
}

export function hide() {
  if (reveal) reveal.hidden = true;
  if (petDialog?.open) petDialog.close();
  if (!box || box.style.display === 'none') return;
  box.style.display = 'none'; document.body.classList.remove('tp-on'); S.pad = {};
}

/** The opening asks: who walks first and under what name. `fresh` is false on a title with a saved journey. */
export function chosen() {
  if (!S.checked) readSave();
  const id = S.id;
  const name = cleanName(input?.value) || guestName() || S.last?.name || (S.suggestion ??= randomName());
  return { id, name, tag: tagInput?.value || account.name.split('#')[1], shape: null,
    companion: S.companion, weapon: weaponChoice?.value || '', fresh: S.fresh, last: S.last?.id };
}

G.sys.titlepick = { update, hide, chosen };
