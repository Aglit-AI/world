// One humanoid per visit. The full roster is available after entering the world.
import { OrthographicCamera, Color } from 'three';
import { tryOn } from '../wardrobe/state.js';
import { designer } from '../wardrobe/designer.js';
import { randomName } from '../wardrobe/random.js';
import { G, on, getBootSave, heightAt } from '../core.js';
import { account } from '../account.js';
import { KINDS, KIND } from '../shapes/kinds.js';
import { cleanShape } from '../shapes/ids.js';
import { makeAvatar } from '../shapes/avatar.js';
import { HEROES, WORLD } from '../data.js';
import { preload } from './vrmhero.js';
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

let studio;
export const editing = () => studio?.editing;
export const inspection = () => studio?.inspection;
export const closeUp = () => studio?.closeUp;
export const previewScale = () => (studio?.look?.stature || 100) / 100;
const S = { id: null, edited: false, fresh: true, last: null, checked: false, shown: false, pad: {}, cast: null };
let box, tagInput, input, msg;
export const previewHeight = () => HEROES[S.id]?.model.height;

function build() {
  if (box || typeof document === 'undefined') return;
  const actions = document.querySelector('.title-actions'); if (!actions || !G.sys.ui) return;
  box = document.createElement('div'); box.className = 'tp';
  box.innerHTML = '<div class="tp-name"><label for="tp-in">Name</label><input id="tp-in" maxlength="' + NAME_MAX + '" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Your name"><span class="tp-suffix">#</span><input id="tp-tag-input" aria-label="Player tag" aria-describedby="tp-reservation" value="TRAV" readonly maxlength="12" autocomplete="off" spellcheck="false"></div><small id="tp-reservation"></small><div class="tp-msg"></div>';
  actions.prepend(box);
  input = box.querySelector('#tp-in');
  msg = box.querySelector('.tp-msg');
  const identity = document.createElement('div'), nameField = box.querySelector('.tp-name');
  identity.className = 'tp-identity';
  nameField.before(identity); identity.append(nameField);
  studio = designer(identity, id => {
    // Existing characters keep their class, gear, and progress. Their
    // preference still guides styling, and no individual item is locked.
    if (!S.fresh) return false;
    S.id=id;
    prepareHero();
    return true;
  },tryOn);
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
    if (!navigator.connection?.saveData) preload(id);
    return;
  }
  m.h ||= G.sys.player.loadHero(id);
  m.offset = 0;
  m.wait = 0; m.smile = 0;
  m.greeted = false;
  G.sys.player.stowWeapon(m.h, true);
  m.h.setWeaponVisible(false);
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
  if (studio?.editing || !visible() || e.target?.closest?.('.channel-pick,.make-look')) return;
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
  S.fresh = !d;
  const id = p?.members?.[p.active | 0] || p?.members?.[0];
  if (STARTERS.includes(id)) S.last = { id, name: cleanName(p.heroes?.[id]?.name || '') };
  // Rechecking the account or loading the renderer must not reroll a preview.
  S.id ??= S.last?.id || STARTERS[Math.floor(Math.random() * STARTERS.length)];
  studio?.start(S.id, p?.heroes?.[S.id]?.look);
}
on('mode:changed', (e) => { if (e && e.mode === 'title') S.checked = false; });
on('boot:ready', () => { S.checked = false; });
on('game:start', () => { S.stale = true; }); // opening.js still needs the current choice

/** Every title frame, from titlecast.update, while its line-up stands and the opening is not playing. */
export function update(dt, cast) {
  build(); if (!box) return;
  const gainedCast = S.cast?.length === 0 && cast.length > 0;
  S.cast = cast;
  if (S.stale) { S.id = null; studio.reset(); }
  if (!S.checked || S.stale) readSave();
  if (!S.shown) {                                                    // the save may have been read early by chosen(); the screen follows here
    S.shown = true; S.edited = false;
    input.value = account.name.split('#')[0] || guestName() || S.last?.name || (S.suggestion ??= randomName()); box.classList.toggle('saved', !S.fresh);
    prepareHero();
  } else if (gainedCast) prepareHero();
  const show = visible();
  studio.setVisible(show);
  box.style.display = show ? 'flex' : 'none';
  document.body.classList.toggle('tp-on', show);
  if (show && !studio.editing) pollPad(); else S.pad = {};
  const forward = S.id;
  const c = G.sys.loginView || WORLD.overlook;
  for (const m of cast) {
    if (!m.h || m.mine) continue;
    const r = m.h.root;
    m.h.titleSelected = m.id === forward;
    if (m.h.titleSelected) m.h.lookPitch = 0;
    m.h.inspectPose=show&&m.h.titleSelected&&studio.inspection;
    m.wait = (m.wait || 0) + dt;
    r.visible = m.h.titleSelected && (!!m.h.skin || !!m.h.stand || m.wait > 12);
    if (!r.visible) continue;
    if (show && m.h.skin && !m.greeted && !reducedMotion?.matches) {
      m.greeted = true;
      // A quiet smile keeps both shoulders relaxed for the portrait.
      m.h.setFace('happy');
      m.smile = 1.65;
    }
    if (m.smile > 0 && (m.smile -= dt) <= 0) m.h.setFace('neutral');
    const x = c.x + 0.42, z = c.z + 0.2;
    r.position.set(x, c.y ?? heightAt(x, z), z);
    // Aim at the real lens, including the off-centre framing on desktops.
    r.rotation.y = Math.atan2(G.cam.x-x,G.cam.z-z) + studio.angle - (studio.editing ? 0 : .13);
  }
  const owner = account.name.split('#')[0];
  if (owner && !S.edited && input.value !== owner) input.value = owner;
  if (S.identity !== account.name) {
    S.identity = account.name;
    tagInput.readOnly = account.state !== 'in';
    const savedTag = account.name.split('#')[1] || '';
    tagInput.value = tagInput.readOnly ? 'TRAV' : /^trav$/i.test(savedTag) ? '' : savedTag;
    tagInput.placeholder = tagInput.value;
    tagInput.title = tagInput.readOnly ? 'Guest tag' : 'Choose your tag';
    box.querySelector('#tp-reservation').textContent = tagInput.readOnly
      ? ''
      : 'Play reserves your name and tag. #TRAV is for guests only.';
  }
}

export function hide() {
  if (!box || box.style.display === 'none') return;
  studio?.setVisible(false);
  box.style.display = 'none'; document.body.classList.remove('tp-on'); S.pad = {};
}

/** The opening asks: who walks first and under what name. `fresh` is false on a title with a saved journey. */
export function chosen() {
  studio?.flush();
  if (!S.checked) readSave();
  const id = S.id;
  const name = cleanName(input?.value) || guestName() || S.last?.name || (S.suggestion ??= randomName());
  return { id, name, tag: tagInput?.value || account.name.split('#')[1], shape: null,
    look: studio?.look, edited: studio?.dirty, fresh: S.fresh, last: S.last?.id };
}

// Orthographic fitting mirror. Draw the real skinned player directly,
// with the same material as the world and no scenery or post processing.
const sheet=new OrthographicCamera(-1,1,1,-1,.01,20), clear=new Color();
function fittingView(renderer){
  if(!studio?.inspection || !S.shown || box?.style.display==='none')return false;
  const h=S.cast?.find(m=>m.id===S.id)?.h;
  if(!h?.skin?.humanMesh||!h.inspectPose||!h.root.visible)return false;
  const aspect=G.three.camera.aspect,wide=aspect>1.1&&(innerWidth>=850||innerHeight<=600);
  const hand=h.inspectPose==='hand',head=h.inspectPose==='head';
  const tall=h.height*previewScale(),half=hand?Math.max(.218,.181/aspect):head?Math.max(wide?.307:.58,.265/aspect):Math.max(tall/(wide?Math.min(1.66,aspect*1.25):.63),tall*(studio.look?.build||100)/100*.59/aspect);
  const side=wide?Math.min(.48,Math.max(.33,440/innerWidth))*aspect*half:0,lift=wide?0:half*.54;
  sheet.left=side-aspect*half;sheet.right=side+aspect*half;
  sheet.bottom=-half-lift;sheet.top=half-lift;
  sheet.updateProjectionMatrix();
  sheet.position.copy(h.root.position);
  const yaw=h.root.rotation.y-studio.angle;
  if(hand){
    h.root.updateWorldMatrix(true,true);
    const wrist=h.skin.bones.leftHand;
    wrist.localToWorld(sheet.position.set(.062,0,0));
  }else if(head){
    h.root.updateWorldMatrix(true,true);
    h.skin.bones.head.localToWorld(sheet.position.set(0,.097,0));
  }else sheet.position.y+=tall*.51;
  sheet.rotation.set(0,yaw,0);
  sheet.translateZ(5);
  const alpha=renderer.getClearAlpha(), auto=renderer.autoClear;
  renderer.getClearColor(clear);
  try{
    renderer.setClearColor(0x818181,1);
    renderer.autoClear=true;
    h.root.updateWorldMatrix(true,true);
    renderer.render(h.root,sheet);
  }finally{renderer.setClearColor(clear,alpha);renderer.autoClear=auto;}
  return true;
}
function portraitGroup(){
  if(!S.shown||!S.cast||box?.style.display==='none'||studio?.inspection)return null;
  const h=S.cast.find(m=>m.id===S.id)?.h;
  return h?.titleSelected&&h.root.visible&&h.skin?.nativeHuman?h.skin.group:null;
}
G.sys.titlepick = { update, hide, chosen, fittingView, editing, portraitGroup };
