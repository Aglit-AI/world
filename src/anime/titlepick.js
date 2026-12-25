// Preview one character and choose a public name before entering the world.
import { roleNames, roleOf } from '../net/roles.js';
import { perk } from '../mount/perks.js';
import { randomName } from '../wardrobe/random.js';
import { G, on, emit, getBootSave, heightAt } from '../core.js';
import { account } from '../account.js';
import { KINDS, KIND } from '../shapes/kinds.js';
import { cleanShape } from '../shapes/ids.js';
import { makeAvatar } from '../shapes/avatar.js';
import { HEROES, WORLD } from '../data.js';
import { bodyOf } from './vrmhero.js';
import { file } from './line/files.js';
import { cleanName, nameProblem, NAME_MAX } from '../wardrobe/name.js';

// Picker order only. Persisted forms and multiplayer use the original stable IDs.
const featured = new Set([
  'rileyna', 'christcrane',
  'enemy_zean', 'treelliot', 'npc_brindle', 'brianton', 'sebowl', 'shivmel', 'npc_felele',
  'npc_brannoc', 'npc_elder_wick', 'npc_sabina_crook', 'npc_dave', 'npc_julie', 'npc_rachel', 'npc_cindy', 'npc_ash', 'npc_quill_haverby', 'npc_magda_thole',
  'npc_rook_dannick', 'npc_cobb_merriday', 'ellie', 'momo', 'shijade', 'kellers', 'somfong', 'alexjen', 'alx', 'elon2x',
  'npc_lucas_npc', 'npc_jichen', 'npc_carshiv', 'npc_mikelex', 'npc_vik', 'npc_matt_ryan',
  'kevin', 'tong', 'angus', 'kaya', 'toro', 'enemy_twirlsam',
]);
export const ORDER = [
  'tock', 'sorrel', 'maren', 'niv',
  ...[...featured].filter(id => KIND[id]),
  ...KINDS.map(k => k.id).filter(id => !featured.has(id)),
];
const aliases = { momo:'cat kitten ginger orange peach tabby', rileyna:'Riley human hero moonblade lumen', sahur:'Tung Tung Sahur Tung Tung Sahar Tung Tung Tung Sahar wooden bat', christcrane:'Chris Crane chess king', npc_mikelex: 'Mike Lex robot robotic lantern', sebowl: 'Sebbowl ramen noodle bowl', treelliot: 'Trelliot', brianton: 'Mr Brian Mr. Brian' };
const entry = id => HEROES[id] || KIND[id];
const form = id => KIND[id] ? cleanShape(S.saved?.s === id ? S.saved : { s: id }) : null;
let preview, photo, shoot;
// Title-only framing. Keep short creatures above the portrait tray without
// scaling up their models or touching the gameplay camera.
export function previewHeight(){
  const id=ORDER[S.sel];
  return preview?.kind.id===id?preview.tall:KIND[id]?.tall;
}
const photos = new Map();
export const rosterPortrait = id => photos.get(id);

// Photograph only visible entries, one at a time, with the game's existing model renderer.
let scanPortraits = true;
function portraits() {
  if (!shoot) return;
  if (photo) {
    if (photo.failed) { photos.set(photo.kind.id, null); photo.dispose(); photo = null; }
    else if (photo.ready) {
      const a = photo; photo = null; a.show(true); a.st.floor = 0; a.update(0);
      const url = shoot({ obj: a.root, free: () => a.dispose() });
      photos.set(a.kind.id, url);
      if (url) row.children[ORDER.indexOf(a.kind.id)].firstChild.innerHTML = '<img alt="" draggable="false" src="' + url + '">';
    }
    return;
  }
  if (!scanPortraits) return;
  scanPortraits = false;
  for (const i of matches) {
    if (i < 4) continue;
    const tile = row.children[i];
    if (tile.offsetLeft >= row.scrollLeft + row.clientWidth) break;
    if (tile.offsetLeft + tile.offsetWidth <= row.scrollLeft) continue;
    if (!photos.has(ORDER[i])) { scanPortraits = true; photo = makeAvatar(form(ORDER[i]), G.three.scene, { portrait: true }); break; }
  }
}
function showCreature(id, dt) {
  if (preview && preview.kind.id !== id) { preview.dispose(); preview = null; }
  if (!KIND[id]) return;
  if (!preview) preview = makeAvatar(form(id), G.three.scene);
  if (!preview.ready) return;
  const c = WORLD.overlook, x = c.x + 0.42, z = c.z + 0.2;
  Object.assign(preview.st, { x, y: heightAt(x,z), z, yaw: c.yaw - .24 + (id === 'npc_ash' || id === 'npc_cindy' ? 0.85 : 0) + 0.23 * Math.sin(S.t * 0.85) });
  preview.show(true); preview.update(dt);
}

const LINE = { npc_mikelex:'Lamp Lane robot', sebowl:'Rolling ramen boss', npc_elder_wick: 'Village elder · Grandma Apu', npc_sabina_crook: 'Lamplighter · Grandma Yi', npc_dave: 'Bard · Church choir', npc_julie: 'Church choir · Julie', npc_brannoc: 'Smith · Baker on the side', shivmel: 'Winged desert camel', npc_felele: 'Sniper · Hold attack for a piercing shot', shijade: 'Jade moth fox', kellers: 'Peach cloud bunny', somfong: 'Sunset owl seal', npc_magda_thole: 'Lighthouse bear', npc_rook_dannick: 'Carved wooden guard', npc_quill_haverby: 'Scholar of ruins', npc_cobb_merriday: 'Traveling coffee maker', enemy_zean: 'Knitting monster · Cross Stitch', npc_rachel: 'Keeper of maps and old stones', npc_ash: 'Post rider · Bramble', npc_cindy: 'Bike builder · Shop bike', npc_brindle: 'Travelling merchant', brianton: 'Pack snail · Sorrel’s moves', sorrel: 'Fire sword · Close combat', maren: 'Briar glaive · Healing', niv: 'Frost bow · Long range', tock: 'Storm orbs · Area attacks' };
let matches = ORDER.map((_, i) => i);

const S = { sel: 1, companion: '', edited: false, fresh: true, last: null, names: {}, checked: false, shown: false, pad: {}, down: null, t: 0, cast: null, lineT: 0 };
let reveal;
let box = null, tagInput = null, jump = null, row = null, line = null, input = null, msg = null;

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
  box.innerHTML = '<button class="tp-prev" aria-label="Previous character">‹</button><div class="tp-row" role="radiogroup" aria-label="Character"></div><button class="tp-next" aria-label="Next character">›</button><div class="tp-line" aria-live="polite"></div>' +
    '<div class="tp-name"><label for="tp-in">Name</label><input id="tp-in" maxlength="' + NAME_MAX + '" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Your name"><span class="tp-suffix">#</span><input id="tp-tag-input" aria-label="Player tag" aria-describedby="tp-reservation" value="TRAV" readonly maxlength="12" autocomplete="off" spellcheck="false"></div><small id="tp-reservation">Guests use #TRAV. Sign in to choose and reserve your name + tag.</small><div class="tp-msg"></div>';
  actions.prepend(box);
  reveal = document.createElement('div');
  reveal.className = 'character-reveal';
  reveal.setAttribute('aria-hidden','true');
  reveal.innerHTML = '<span></span><strong></strong>';
  document.body.append(reveal);
  row = box.querySelector('.tp-row'); line = box.querySelector('.tp-line'); input = box.querySelector('input'); msg = box.querySelector('.tp-msg');
  for (let i = 0; i < ORDER.length; i++) {
    const d = entry(ORDER[i]), b = document.createElement('button');
    b.className = 'tp-h'; b.dataset.i = i; b.title = d.name; b.setAttribute('aria-label', d.name); b.setAttribute('role', 'radio'); b.style.setProperty('--hc', d.colors?.ui || (d.boss ? "#844749" : "#397074"));
    b.innerHTML = '<span class="tp-face">' + (d.colors ? G.sys.ui.heroPortrait(ORDER[i]) : d.name[0]) + '</span><span>' + d.name + '</span>'; row.appendChild(b);
  }
  // Filter the existing row so portraits keep their place and loaded images.
  jump = document.createElement('input');
  jump.type = 'search'; jump.className = 'tp-find'; jump.placeholder = 'Search characters'; jump.id = 'tp-search-input'; jump.hidden = true;
  jump.setAttribute('aria-label', 'Search characters'); jump.autocomplete = 'off';
  jump.oninput = () => {
    const q = jump.value.trim().toLowerCase();
    scanPortraits = true; matches = [];
    ORDER.forEach((id, i) => {
      const hit = matchesCast(id, q);
      row.children[i].hidden = !hit;
      if (hit) matches.push(i);
    });
    row.classList.toggle('empty', !matches.length);
    if (!matches.length) { msg.textContent = ''; return; }
    if (!q) { select(S.sel); return; }
    const nameAt = i => entry(ORDER[i]).name.toLowerCase();
    select(matches.find(i => nameAt(i) === q)
      ?? matches.find(i => nameAt(i).startsWith(q) || aliases[ORDER[i]]?.toLowerCase().includes(q))
      ?? matches.find(i => nameAt(i).includes(q))
      ?? matches[0]);
  };
  const identity = document.createElement('div'), nameField = box.querySelector('.tp-name');
  identity.className = 'tp-identity';
  const search = document.createElement('button');
  search.type = 'button'; search.className = 'tp-search';
  search.setAttribute('aria-controls', jump.id);
  search.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><g><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></g><path d="M5 5l14 14M19 5 5 19"/></svg>';
  function showSearch(open) {
    nameField.hidden = open; jump.hidden = !open;
    search.setAttribute('aria-expanded', String(open));
    search.setAttribute('aria-label', open ? 'Close search' : 'Search characters');
    if (open) jump.focus();
    else if (jump.value) { jump.value = ''; jump.oninput(); }
  }
  showSearch(false);
  search.onclick = () => showSearch(jump.hidden);
  jump.onkeydown = e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') return;
    if (e.key === 'Escape') { showSearch(false); search.focus(); }
    else if (e.key === 'Enter' && matches.length) { showSearch(false); select(S.sel, true); }
    else if (e.key === 'ArrowDown') select(S.sel + 1);
    else if (e.key === 'ArrowUp') select(S.sel - 1);
    else return;
    e.preventDefault(); e.stopPropagation();
  };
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
  nameField.before(identity); identity.append(nameField, jump, search);
  identity.after(petButton, weaponChoice);
  const rescan = () => { scanPortraits = true; };
  row.addEventListener('scroll', rescan, { passive: true });
  new ResizeObserver(rescan).observe(row);
  row.addEventListener('click', (e) => { const b = e.target.closest('.tp-h'); if (b) { showSearch(false); select(+b.dataset.i, true); } });
  import('../creator/photo.js').then(m => { shoot = m.photographFigure; });
  box.querySelector('.tp-prev').onclick = () => select(S.sel - 1, true);
  box.querySelector('.tp-next').onclick = () => select(S.sel + 1, true);
  row.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) >= Math.abs(e.deltaY) || e.ctrlKey) return;
    const left = row.scrollLeft;
    row.scrollLeft += e.deltaY * (e.deltaMode ? 18 : 1);
    if (left !== row.scrollLeft) e.preventDefault();
  }, { passive: false });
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
  window.addEventListener('pointerdown', (e) => { S.down = { x: e.clientX, y: e.clientY }; }, true);
  window.addEventListener('pointerup', onPointerUp, true);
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
  if (!matches.length) return 'Clear the search to choose a character.';
  if (!tagInput.readOnly && /^trav$/i.test(tagInput.value)) return '#TRAV is reserved for guests. Choose another tag.';
  if (!tagInput.readOnly && tagInput.value && !/^[a-zA-Z0-9_-]{1,12}$/.test(tagInput.value)) return 'Use up to 12 letters, numbers, underscores or dashes for your tag.';
  const value = input.value.trim().normalize('NFKC');
  return nameProblem(value) || (/^\p{L}[\p{L}\p{M}\p{N} _.'-]{0,15}$/u.test(value) ? '' : 'Start with a letter and use up to 16 characters.');
}
export function nameError(text) { msg.textContent = text; input.focus({ preventScroll: true }); }

// The first picker is interactive before player.init and the title cast.
// Warm the selected files in the same cache the rig queue uses. Leave
// decoding and all scene changes to the queue once the renderer is ready.
let primeTimer, primed = false;
function primeSelection(id) {
  clearTimeout(primeTimer);
  if (S.cast?.length || !HEROES[id] || navigator.connection?.saveData) return;
  function prime() {
    if (G.mode !== 'title' || ORDER[S.sel] !== id || S.cast?.length) return;
    primed = true;
    Promise.all([file(bodyOf(id).file), file('moves.bin')]).catch(() => {});
  }
  if (!primed) prime();
  else primeTimer = setTimeout(prime, 150); // skip intermediate choices during a scroll
}

function select(i, byPointer) {
  if (!matches.length) return;
  if (!matches.includes(i)) {
    const step = i < S.sel ? -1 : 1;
    i = matches[(matches.indexOf(S.sel) + step + matches.length) % matches.length];
  }
  S.sel = i;
  const id = ORDER[S.sel], d = entry(id);
  if (row) row.querySelectorAll('.tp-h').forEach((b, k) => { b.tabIndex = k === S.sel ? 0 : -1; b.classList.toggle('sel', k === S.sel); b.setAttribute('aria-checked', k === S.sel ? 'true' : 'false'); });
  if (line) { line.style.setProperty('--hc', d.colors?.ui || (d.boss ? "#844749" : "#397074")); line.innerHTML = '<b></b><span></span>'; line.firstChild.textContent = d.name; line.lastChild.textContent = LINE[id] || ''; S.miss = null; }
  if (box) box.style.setProperty('--hc', d.colors?.ui || (d.boss ? "#844749" : "#397074"));

  if (msg) msg.textContent = '';
  const m = castOf(id);
  primeSelection(id);
  // Only the selected hero needs a live rig. The opening loads its full cast separately.
  if (m) {
    m.h ||= G.sys.player.loadHero(id);
    m.offset = m.start;
    m.requested = S.t;
    G.sys.player.stowWeapon(m.h, true);
    m.h.setAnim('idle', { restart: true });
  }
  checkFigure();
  for (const c of S.cast || []) if (c.h && !c.mine) {
    c.smile = c === m && byPointer ? .75 : 0;
    c.h.setFace(c.smile ? 'happy' : 'neutral');
  }
  emit('ui:hover', {});
  if (row && row.clientWidth) {
    const item = row.children[S.sel], x = item.offsetLeft - row.scrollLeft;
    if (x < 0 || x + item.offsetWidth > row.clientWidth + 1) row.scrollLeft = item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2;
  }
  if (byPointer || row?.contains(document.activeElement)) row.children[S.sel].focus({ preventScroll: true });
}
const castOf = (id) => (S.cast || []).find((c) => c.id === id) || null;
// A figure that has not appeared after the cast's patience (allow extra time on slow devices) is treated as not loading.
const missing = (id) => { const m = castOf(id); return S.t - (m?.requested || 0) > 18 && !m?.h?.skin; };
function checkFigure() {
  if (!line || !line.lastChild) return;
  const id = ORDER[S.sel];
  if (KIND[id]) {
    const hint = preview?.failed ? 'Model unavailable' : (LINE[id] || (KIND[id].meme ? KIND[id].line : KIND[id].boss ? 'Mini boss' : KIND[id].npc ? 'NPC' : KIND[id].enemy ? 'Enemy' : 'Creature')) + ' · ' + roleNames[roleOf(id)];
    if (line.lastChild.textContent !== hint) line.lastChild.textContent = hint;
    return;
  }
  const miss = missing(id);
  if (S.miss === miss) return;
  S.miss = miss; line.classList.toggle('miss', miss);
  line.lastChild.textContent = miss ? 'Their figure did not load here. You can still choose them.' : LINE[id] + ' · ' + roleNames[roleOf(id)];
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
  const k = e.code, inField = document.activeElement === input;
  if (inField || document.activeElement === weaponChoice || document.activeElement === tagInput || document.activeElement === jump) return;          // typing a name: keys are letters
  if (k === 'Home') select(matches[0]);
  else if (k === 'End') select(matches.at(-1));
  else if (k === 'ArrowLeft' || k === 'KeyA') select(S.sel - 1);
  else if (k === 'ArrowRight' || k === 'KeyD') select(S.sel + 1);
  else if ((k === 'Enter' || k === 'NumpadEnter') && (row.contains(document.activeElement) || !document.activeElement?.closest('button,a,input,select'))) go();
  else return;
  e.preventDefault(); e.stopPropagation();
}

// A tap or click on one of the figures chooses them (not a drag, not on a button or field).
function onPointerUp(e) {
  if (petDialog?.open || !visible() || !S.down) return;
  if (Math.hypot(e.clientX - S.down.x, e.clientY - S.down.y) > 12) return;
  if (e.target.closest && e.target.closest('button,a,input,select,textarea,.tp,.title-actions,.toasts')) return;
  const cam = G.three && G.three.camera; if (!cam) return;
  let best = -1, bd = 1e9;
  for (let i = 0; i < ORDER.length; i++) {
    const m = castOf(ORDER[i]); if (!m || !m.h || !m.h.root.visible) continue;
    const foot = toScreen(m.h.root.position, 0, cam), head = toScreen(m.h.root.position, 1.7, cam);
    if (!foot || !head) continue;
    const half = Math.max(28, (foot.y - head.y) * 0.22);
    if (e.clientY < head.y - 16 || e.clientY > foot.y + 12) continue;
    const dx = Math.abs(e.clientX - (foot.x + head.x) / 2);
    if (dx < half && dx < bd) { bd = dx; best = i; }
  }
  if (best >= 0) select(best, true);
}
function toScreen(p, up, cam) {
  cam.updateMatrixWorld();                                                                       // the title camera moved this frame
  const v = p.clone(); v.y += up; v.project(cam);
  if (v.z > 1) return null;
  return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight };
}

function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && Array.from(pads).find((x) => x && x.connected);
  if (!p) return;
  const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes[0] || 0;
  const now = { a: b(0) || b(9), l: b(14) || b(4) || ax < -0.6, r: b(15) || b(5) || ax > 0.6 }, was = S.pad;
  S.pad = now;
  if (now.l && !was.l) select(S.sel - 1);
  if (now.r && !was.r) select(S.sel + 1);
  if (now.a && !was.a && was.a !== undefined) go();
}

/** What the saved journey says: the hero last played and their name, or null when there is none. */
function readSave() {
  if (jump?.value) {
    jump.value = '';
    scanPortraits = true; matches = ORDER.map((_, i) => i);
    for (const tile of row.children) tile.hidden = false;
    row.classList.remove('empty');
  }
  S.checked = true; S.stale = false; S.shown = false; S.last = null; S.names = {};
  let d = null; try { d = getBootSave(); } catch (err) { d = null; }
  const p = d && d.party;
  S.saved = cleanShape(d?.world?.shape);
  S.companion = ORDER.includes(d?.world?.companion) ? d.world.companion : '';
  showPetName();
  if (!d) { S.fresh = true; return; }
  S.fresh = false;
  const id = p && Array.isArray(p.members) ? p.members[p.active | 0] || p.members[0] : null;
  for (const k of Object.keys(HEROES)) { const h = p && p.heroes && p.heroes[k]; S.names[k] = (h && typeof h.name === 'string' && cleanName(h.name)) || HEROES[k].name; }
  if (id && HEROES[id]) S.last = { id, name: p.heroes?.[id]?.name ? S.names[id] : '' };
  const i = S.saved ? ORDER.indexOf(S.saved.s) : S.last ? ORDER.indexOf(S.last.id) : -1;
  if (i >= 0) S.sel = i;                                             // the hero last played is the one already chosen
}
on('mode:changed', (e) => { if (e && e.mode === 'title') S.checked = false; });
on('boot:ready', () => { S.checked = false; });
on('game:start', () => { S.stale = true; });                        // read again on the next title, not now: opening.js still asks chosen() on this start

/** Every title frame, from titlecast.update, while its line-up stands and the opening is not playing. */
export function update(dt, cast) {
  build(); if (!box) return;
  const gainedCast = S.cast?.length === 0 && cast.length > 0;
  S.cast = cast; S.t += dt;
  if (!S.checked || S.stale) readSave();
  if (!S.shown) {                                                    // the save may have been read early by chosen(); the screen follows here
    box.style.display = 'flex'; scanPortraits = true; S.shown = true; S.edited = false;
    input.value = account.name.split('#')[0] || guestName() || S.last?.name || (S.suggestion ??= randomName()); box.classList.toggle('saved', !S.fresh);
    box.querySelector('.tp-row').setAttribute('aria-label', S.fresh ? 'First hero' : 'Continue as'); select(S.sel);
  }
  if (gainedCast) select(S.sel);
  const show = visible(), fresh = S.fresh;
  box.style.display = show ? 'flex' : 'none';
  document.body.classList.toggle('tp-on', show);
  if (show && !petDialog?.open) pollPad(); else S.pad = {};
  const forward = ORDER[S.sel];
  if (show && cast.length) {
    if (!petDialog?.open) portraits();
    showCreature(forward, dt);
  }
  if (show && (S.lineT -= dt) <= 0) { S.lineT = 0.5; checkFigure(); }
  const c = WORLD.overlook;
  for (const m of cast) {
    if (!m.h || m.mine) continue;
    const r = m.h.root;
    m.h.titleSelected = m.id === forward;
    r.visible = m.h.titleSelected && !!m.h.skin;
    if (!r.visible) continue;
    if (m.smile > 0 && (m.smile -= dt) <= 0) m.h.setFace('neutral');
    const x = c.x + 0.42, z = c.z + 0.2;
    r.position.set(x, heightAt(x, z), z);
    r.rotation.y = c.yaw - .24;
  }
  const ready = KIND[forward] ? preview?.kind.id === forward && preview.ready : castOf(forward)?.h?.skin;
  const pending = show && !ready && !petDialog?.open;
  if (pending && reveal.dataset.hero !== forward) {
    reveal.dataset.hero = forward;
    reveal.lastChild.textContent = entry(forward).name;
    const face = row.children[S.sel].firstChild;
    reveal.firstChild.replaceChildren(face.cloneNode(true));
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
  if (primeTimer) { clearTimeout(primeTimer); primeTimer = null; }
  if (reveal) reveal.hidden = true;
  if (petDialog?.open) petDialog.close();
  if (preview) { preview.dispose(); preview = null; }
  if (photo) { photo.dispose(); photo = null; }
  if (!box || box.style.display === 'none') return;
  box.style.display = 'none'; document.body.classList.remove('tp-on'); S.pad = {};
}

/** The opening asks: who walks first and under what name. `fresh` is false on a title with a saved journey. */
export function chosen() {
  if (!S.checked) readSave();
  const id = ORDER[S.sel];
  const name = cleanName(input?.value) || guestName() || S.last?.name || (S.suggestion ??= randomName());
  return { id: id === 'npc_felele' ? 'niv' : KIND[id] ? 'sorrel' : id, name, tag: tagInput?.value || account.name.split('#')[1], shape: form(id), companion: S.companion, weapon: weaponChoice?.value || '', fresh: S.fresh, last: S.last?.id };
}

G.sys.titlepick = { update, hide, chosen };
