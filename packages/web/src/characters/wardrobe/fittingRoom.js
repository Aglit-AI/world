import { account, updateHandle, renameNotice, signIn, chooseProvider } from '../../account.js';
import { confirmEntry } from '../../ui/entry.js';
import { validPlayerName, validPlayerTag, bindTagInput } from '../../net/playerHandle.js';
import { playerName, setName } from './name.js';
// The login designer edits the current player's look. No character switch,
// multiplayer state change or second WebGL context is needed for the mirror.
import { G, activeHeroId, saveToStorage } from '../../core.js';
import {titleOptions,equipTitle} from '../../ui/titles.js';
import { t } from '../../i18n.js';
import { HEROES } from '../../worlds/dwamptopia/content/data.js';
import { getSkin } from '../vrmhero.js';
import { designer } from './designer.js';
import { mirrorView } from './mirrorView.js';
import { keepLook, lookOf } from './state.js';

function titlePicker(){
  const picker=document.createElement('select');
  picker.setAttribute('aria-label',t('agles.title','Title'));
  picker.add(new Option(t('agles.none','No title'),''));
  for(const option of titleOptions())if(option.unlocked)picker.add(new Option(option.name,option.id));
  picker.value=G.world.title||'';
  picker.onchange=()=>{if(!equipTitle(picker.value))picker.value=G.world.title||''};
  return picker;
}
function profileFields() {
  const form = document.createElement('form');
  form.className = 'profile-fields';
  const signed = account.state === 'in', owner = account.who;
  const [main, suffix] = signed ? account.name.split('#') : [playerName(), 'TRAV'];
  function add(type, text) {
    const node = document.createElement(type);
    node.textContent = text;
    form.append(node);
    return node;
  }
  function field(label, value, max) {
    const input = document.createElement('input');
    input.value = value;
    input.maxLength = max;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('autocapitalize','off');
    add('label',label).append(input);
    return input;
  }
  const name = field(t('profile.name','Name'), main, 16);
  const tag = field(t('profile.tag','# Tag'), suffix, 5);
  bindTagInput(tag);
  const legacy = signed && suffix.length > 5;
  if (legacy) tag.onfocus = () => tag.select();
  tag.readOnly = !signed;
  add('label',t('agles.title','Title')).append(titlePicker());
  const notice = add('p', signed ? renameNotice()
    : t('profile.guest','Guests use #TRAV. Sign in to reserve your name and choose a tag.'));
  const legacyHint = legacy && add('p',t('profile.legacy','Keep your current tag or choose a 3–5 character tag when editing your profile.'));
  const status = add('p','');
  status.setAttribute('role','status');
  const save = add('button',signed ? t('profile.save','Save name and tag') : t('profile.local','Save local name'));
  save.type = 'submit';
  save.className = 'primary';
  form.oninput = () => { status.textContent = ''; };
  form.onsubmit = async event => {
    event.preventDefault();
    if (save.disabled) return;
    if (!validPlayerName(name.value)) {
      status.textContent = /^[A-Za-z0-9]{3,16}$/.test(name.value) ? t('title.chooseName','Please choose a different name.') : t('title.validName','Use 3–16 letters (A–Z) or numbers.');
      name.focus(); return;
    }
    if (signed && !validPlayerTag(tag.value)) {
      status.textContent = t('title.validTag','Choose an allowed tag with 3–5 letters (A–Z) or numbers. TRAV is for guests.');
      tag.focus(); return;
    }
    name.disabled = tag.disabled = save.disabled = true;
    try {
      if (signed) {
        const error = await updateHandle(name.value, tag.value, owner);
        notice.textContent = renameNotice();
        if (error) { status.textContent = error === notice.textContent ? '' : error; return; }
        if (legacyHint) legacyHint.remove();
      } else {
        if (!setName(activeHeroId(),name.value)) { status.textContent = t('title.handleRetry','Could not save your name. Try again.'); return; }
        try { localStorage.setItem('world.guest-name',name.value); } catch {}
      }
      status.textContent = G.sys.net?.live ? t('profile.rejoin','Name saved. Rejoin to update your room name.') : t('profile.saved','Name saved.');
    } finally { name.disabled = tag.disabled = save.disabled = false; }
  };
  if (!signed && account.state === 'ready' && !account.registration) {
    const login = add('button', t('title.signIn','Sign in'));
    login.type = 'button';
    login.onclick = async () => {
      login.disabled = true;
      try {
        if (!await confirmEntry({review:true}) || !login.isConnected) return;
        const provider = await chooseProvider();
        if (!provider || !login.isConnected) return;
        G.sys.real?.remember();
        if (!saveToStorage()) { status.textContent = t('title.handleRetry','Could not save your name. Try again.'); return; }
        try { if (validPlayerName(name.value)) sessionStorage.setItem('world.pendingName',name.value); } catch {}
        if (await signIn(provider) !== 'leaving') status.textContent = t('title.off','Sign-in is currently unavailable.');
      } finally { login.disabled = false; }
    };
  }
  add('p',t('profile.titles','Complete challenges to unlock more titles.'));
  return form;
}
let room;
function create() {
  const host=document.createElement('section');
  host.className='L-title world-fitting';
  host.setAttribute('role','dialog');
  host.setAttribute('aria-modal','true');
  host.setAttribute('aria-label',t('menu.character', 'Character'));
  const card=document.createElement('div');
  card.className='title-card';
  host.append(card);
  const mirror=mirrorView(host,()=>{});
  let back;
  const studio=designer(card,()=>false,(id,look)=>{
    mirror.dress(getSkin(id)?.model || HEROES[id].model,look);
  },false,()=>back?.(),profileFields,()=>G.world?.earnedTitles);
  return {host,studio,mirror,setBack(fn){back=fn;}};
}

export function openFittingRoom(parent,close) {
  const id=activeHeroId(), player=G.party.heroes[id];
  room ||= create();
  const {host,studio,mirror}=room;
  parent.replaceChildren(host);
  room.setBack(close);
  mirror.reset();
  studio.reset();
  studio.start(id,lookOf(id));
  studio.setVisible(true);
  studio.open();
  G.sys.fittingRoom={
    draw(renderer) {
      mirror.draw(studio,renderer,performance.now());
      return true;
    },
    leave(save) {
      G.sys.fittingRoom=null;
      room.setBack(null);
      studio.flush();
      if(save && studio.dirty && player===G.party?.heroes?.[id]) keepLook(id,studio.look,{full:true});
      studio.setVisible(false);
      host.remove();
    }
  };
}
