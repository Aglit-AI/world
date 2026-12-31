import { validPlayerTag, bindTagInput, suggestTag, upperTag } from '../net/playerHandle.js';
// Design the player's own appearance before entering the world.
import { t, htmlText } from '../i18n.js';
import { OrthographicCamera, Color } from 'three';
import { tryOn } from '../wardrobe/state.js';
import { designer, startingHero } from '../wardrobe/designer.js';
import { randomName } from '../wardrobe/random.js';
import { G, on, getBootSave, heightAt } from '../core.js';
import { account } from '../account.js';
import { HEROES, HERO_IDS, WORLD } from '../worlds/dwamptopia/content/data.js';
import { preload } from './vrmhero.js';
import { cleanName, nameProblem, NAME_MAX } from '../wardrobe/name.js';

const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
import { createStarter, starterForGame } from '../pet/starter.js';
let studio,starter;
export const slimeEditing=()=>!!starter?.editing;
export const slimeSize=()=>starter?.scale||1;
export function slimeFocus(amount){if(starter)starter.focus=amount;}
export const editing = () => studio?.editing || slimeEditing();
export const inspection = () => studio?.inspection;
export const closeUp = () => studio?.closeUp;
export const previewScale = () => (studio?.look?.stature || 100) / 100;
const S = { id: null, fresh: true, last: null, checked: false, shown: false, pad: {}, cast: null };
let box, identity, input, tagInput, msg;
export const previewHeight = () => HEROES[S.id]?.model.height;

function build() {
  if (box || typeof document === 'undefined') return;
  const actions = document.querySelector('.title-actions'); if (!actions || !G.sys.ui) return;
  box = document.createElement('div'); box.className = 'tp';
  box.innerHTML = '<div class="tp-name"><label for="tp-in">' + htmlText('title.name','Name') + '</label><input id="tp-in" maxlength="' + NAME_MAX + '" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="' + htmlText('title.yourName','Your name') + '"><span class="tp-suffix">#</span><input id="tp-tag-input" aria-label="' + htmlText('title.playerTag','Player tag') + '" value="TRAV" readonly autocomplete="off" spellcheck="false"></div><div class="tp-msg" role="status"></div>';
  actions.prepend(box);
  input = box.querySelector('#tp-in');
  tagInput = box.querySelector('#tp-tag-input');
  bindTagInput(tagInput);
  msg = box.querySelector('.tp-msg');
  identity = document.createElement('div');
  const nameField = box.querySelector('.tp-name');
  identity.className = 'tp-identity';
  nameField.before(identity); identity.append(nameField);
  const visibility = actions.querySelector('.title-btns > .title-mode');
  if (visibility) identity.append(visibility);
  studio = designer(identity, id => {
    // Existing characters keep their class, gear, and progress. Their
    // preference still guides styling, and no individual item is locked.
    if (!S.fresh) return false;
    S.id=id;
    prepareHero();
    return true;
  },tryOn);
  starter=createStarter(identity.closest('.L-title'));
  for (const field of [input, tagInput]) field.addEventListener('input', () => { msg.textContent = ''; });
  for (const field of [input, tagInput]) field.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); e.stopPropagation(); go(); }
    else if (e.code === 'Escape') { field.blur(); }
  });
  window.addEventListener('keydown', onKey, true);
  // Guests and first-time players choose their name here.
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.title-btns [data-act]');
    if (!b || !visible() || !['enter','local'].includes(b.dataset.act)) return;
    const p = publicProblem();
    if (p) {
      e.preventDefault(); e.stopPropagation(); msg.textContent = p;
      const invalid = box.querySelector('.channel-pick input[aria-invalid="true"]');
      (invalid || (account.registration && !validPlayerTag(tagInput.value) ? tagInput : input)).focus({ preventScroll: true });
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
  if (box?.querySelector('.channel-pick input[aria-invalid="true"]')) return t('title.channel','Enter a valid secret code or choose a numbered channel.');
  if (account.state === 'in') return '';
  if (!/^[a-zA-Z0-9]{3,16}$/.test(input.value)) return t('title.validName','Use 3–16 letters (A–Z) or numbers.');
  if (account.registration && !validPlayerTag(tagInput.value))
    return t('title.validTag','Choose an allowed tag with 3–5 letters (A–Z) or numbers. TRAV is for guests.');
  return nameProblem(input.value);
}

function profileFields() {
  if (!input || !tagInput || tagInput.readOnly) return null;
  msg.textContent = publicProblem();
  return msg.textContent ? null : { main: input.value, tag: upperTag(tagInput.value) };
}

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
  const btns = document.querySelector('.title-btns');
  const b = btns && (S.fresh ? btns.querySelector('[data-act="local"]') || btns.querySelector('[data-act="enter"]') : btns.querySelector('[data-act="enter"]') || btns.querySelector('[data-act="local"]')) || btns && btns.querySelector('[data-act="signin"]');
  if (b) b.click();
}

function onKey(e) {
  if (editing() || !visible() || e.target?.closest?.('.channel-pick,.make-look')) return;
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
  S.savedSlime = d?.world?.pet;
  const id = p?.members?.[p.active | 0] || p?.members?.[0];
  if (HERO_IDS.includes(id)) S.last = { id, name: cleanName(p.heroes?.[id]?.name || '') };
  // Rechecking the account or loading the renderer must not reroll a preview.
  S.id ??= S.last?.id || startingHero();
  // Default the title shuffle independently of the saved character's appearance.
  studio?.start(S.id, p?.heroes?.[S.id]?.look, 'male');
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
    S.shown = true;
    starter.start(S.savedSlime);
    input.value = guestName() || S.last?.name || (S.suggestion ??= randomName()); box.classList.toggle('saved', !S.fresh);
    prepareHero();
  } else if (gainedCast) prepareHero();
  const show = visible();
  studio.setVisible(show);
  box.style.display = show ? 'flex' : 'none';
  document.body.classList.toggle('tp-on', show);
  if (show && !editing()) pollPad(); else S.pad = {};
  const forward = S.id;
  const c = G.sys.loginView || WORLD.overlook;
  for (const m of cast) {
    if (!m.h || m.mine) continue;
    const r = m.h.root;
    m.h.titleSelected = m.id === forward;
    if (m.h.titleSelected) m.h.lookPitch = 0;
    m.h.inspectPose=show&&m.h.titleSelected&&studio.inspection;
    m.wait = (m.wait || 0) + dt;
    r.visible = !slimeEditing() && m.h.titleSelected && (!!m.h.skin || !!m.h.stand);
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
  const camera=G.three?.camera;
  if(camera&&starter){
    const x=c.x+.42,z=c.z+.2;
    const hero={x,y:c.y??heightAt(x,z),z};
    const yaw=Math.atan2(G.cam.fx,G.cam.fz)+Math.PI;
    const meter=G.sys.guestFrameCosts;
    const started=meter?.timingArrivals?performance.now():0;
    starter.draw(dt,G.three.scene,camera,{yaw},hero,show&&!studio.editing&&cast.length>0);
    if(meter?.timingArrivals)meter.castPet=performance.now()-started;
  }
  const choosing = account.state === 'ready' && !!account.registration;
  if (choosing === tagInput.readOnly) {
    tagInput.readOnly = !choosing;
    tagInput.value = choosing ? suggestTag() : 'TRAV';
    if (choosing) {
      try {
        const pending = sessionStorage.getItem('world.pendingName');
        if (pending && !nameProblem(pending)) input.value = pending;
        sessionStorage.removeItem('world.pendingName');
      } catch { /* Keep the local suggestion. */ }
      tagInput.onfocus = () => tagInput.select();
    }
  }
  const hideName = account.state === 'in' || account.state === 'checking' || account.waiting;
  if (identity.hidden !== hideName) {
    identity.hidden = hideName;
    msg.textContent = '';
  }
}

export function hide() {
  if (!box || box.style.display === 'none') return;
  starter?.hide();
  studio?.setVisible(false);
  box.style.display = 'none'; document.body.classList.remove('tp-on'); S.pad = {};
}

/** The opening asks: who walks first and under what name. `fresh` is false on a title with a saved journey. */
export function chosen() {
  studio?.flush();
  if (!S.checked) readSave();
  const id = S.id;
  const signedIn = account.state === 'in';
  const [main, tag] = account.name.split('#');
  const name = signedIn ? main || 'Player'
    : cleanName(input?.value) || guestName() || S.last?.name || (S.suggestion ??= randomName());
  return { id, name, tag: signedIn ? tag : 'TRAV', shape: null,
    look: studio?.look, edited: studio?.dirty, fresh: S.fresh, last: S.last?.id };
}

// Orthographic fitting mirror. Keep the selected world finish without drawing scenery.
const sheet=new OrthographicCamera(-1,1,1,-1,.01,20), clear=new Color();
function fittingView(renderer, renderPortrait){
  const boots=studio?.bootDetail;
  if(!(boots||studio?.inspection) || !S.shown || box?.style.display==='none')return false;
  const h=S.cast?.find(m=>m.id===S.id)?.h;
  if(!h?.skin?.humanMesh||(!boots&&!h.inspectPose)||!h.root.visible)return false;
  const aspect=G.three.camera.aspect,wide=aspect>1.1&&(innerWidth>=850||innerHeight<=600);
  const hand=h.inspectPose==='hand',head=h.inspectPose==='head';
  const tall=h.height*previewScale(),half=boots?Math.max((wide?.23:.48)*tall,.36/aspect):hand?Math.max(.218,.181/aspect):head?Math.max(wide?.307:.58,.265/aspect):Math.max(tall/(wide?Math.min(1.66,aspect*1.25):.63),tall*(studio.look?.build||100)/100*.59/aspect);
  const side=wide?Math.min(.48,Math.max(.33,440/innerWidth))*aspect*half:0,lift=wide?0:half*.54;
  sheet.left=side-aspect*half;sheet.right=side+aspect*half;
  sheet.bottom=-half-lift;sheet.top=half-lift;
  sheet.updateProjectionMatrix();
  sheet.position.copy(h.root.position);
  const yaw=h.root.rotation.y-studio.angle;
  if(boots)sheet.position.y+=tall*.15;
  else if(hand){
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
    renderer.setClearColor(boots?0x93b3c1:0x818181,1);
    renderer.autoClear=true;
    h.root.updateWorldMatrix(true,true);
    if (!renderPortrait?.(h.root, sheet)) renderer.render(h.root, sheet);
  }finally{renderer.setClearColor(clear,alpha);renderer.autoClear=auto;}
  return true;
}
function portraitGroup(){
  if(!S.shown||!S.cast||box?.style.display==='none'||studio?.inspection)return null;
  const h=S.cast.find(m=>m.id===S.id)?.h;
  return h?.titleSelected&&h.root.visible&&h.skin?.nativeHuman?h.skin.group:null;
}
G.sys.titlepick = { profileFields, update, hide, chosen, fittingView, editing, portraitGroup, starterForGame };
