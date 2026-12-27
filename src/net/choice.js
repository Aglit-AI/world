// Explicit links take priority for this visit. Save choices, never invitation codes.
// Codes stay in the URL fragment so they aren't sent in the initial HTTP request.
import { t } from '../i18n.js';
const invite = new URLSearchParams(globalThis.location?.hash?.slice(1));
export const isPartyCode = value => typeof value==='string' && /^Party[a-f0-9]{32}$/.test(value);
export const validCode = v => typeof v === 'string' && /^(?:[a-zA-Z0-9]{1,64}|[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12})$/i.test(v);
const preference = 'world.multiplayer';
function savedMode() {
  try { return localStorage.getItem(preference); } catch { return null; }
}
const saved = savedMode();
const publicNumber = n => Number.isInteger(n) && n >= 1 && n <= 50;
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export function partyCode(value) {
  return isPartyCode(value) ? value : uuid.test(value) ? 'Party' + value.replaceAll('-', '').toLowerCase() : '';
}
export function partyId(code) {
  return code.slice(5).replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}
const secret = invite.has('party') ? partyCode(invite.get('party')) : invite.get('secret');
const number = Number(invite.get('channel'));
const roomLink = () => new URLSearchParams(globalThis.location?.search).has('room');
const invited = secret !== null ? validCode(secret) : publicNumber(number) || roomLink();
const fixed = !invited && publicNumber(Number(saved));
let target = validCode(secret) ? secret : publicNumber(number) ? number : fixed ? Number(saved) : 1;
let selected = validCode(secret) || publicNumber(number) || fixed;
let held = invited ? 'world' : secret !== null || saved === 'alone' ? 'alone' : saved === 'private' ? 'private' : 'world';
export const playMode = () => held === 'alone' ? 'alone' :
  held === 'private' || typeof target === 'string' || (!selected && roomLink()) ? 'private' : 'world';
export function clearInvitation() {
  const url = new URL(location.href);
  const hash = new URLSearchParams(url.hash.slice(1));
  if (['party','secret','channel'].some(key => hash.has(key))) url.hash = '';
  url.searchParams.delete('room');
  url.searchParams.delete('with');
  if (url.href !== location.href) {
    try { history.replaceState(history.state, '', url); } catch { /* embedded browser */ }
  }
}
export function rememberMode(mode, to) {
  const value = mode === 'alone' ? 'alone' : mode === 'private' || validCode(to) ? 'private' :
    publicNumber(to) ? String(to) : 'public';
  try { localStorage.setItem(preference, value); } catch { /* session only */ }
}
export const arrival = () => selected ? target : undefined;
// An automatically allocated public seat is a display label, not an explicit
// choice. Keep automatic overflow available after a long mobile suspension.
export function assigned(to) {
  if (!selected && held === 'world' && Number.isInteger(to) && to >= 1 && to <= 50) target = to;
  else choose('world', to);
}
export const choice = () => held;
export const channel = () => target;
export function choose(mode, to = target) {
  if (!['alone','private','world'].includes(mode)) return false;
  if(mode==='world'&&to===0){
    selected=false;held='world';target=1;return true;
  }
  if (!validCode(to) && !(Number.isInteger(to) && to >= 1 && to <= 50)) return false;
  held = mode; target = to; selected = true;
  return true;
}
export const label = () => typeof target === 'string' ? 'Secret channel' : 'Channel ' + target;
export function channelHash() {
  const params = isPartyCode(target) ? { party: partyId(target) } :
    typeof target === 'string' ? { secret: target } : { channel: target };
  return '#' + new URLSearchParams(params);
}
export const FIRST_WAIT = 30000, LAST_WAIT = 300000;
export const nextWait = w => Math.min(LAST_WAIT, Math.max(FIRST_WAIT, w * 2));

// The title applies selection immediately. In-game, commit only after the user
// presses Join, so editing a code never disconnects the current room.
export function channelPicker(connect) {
  const box = document.createElement('div');
  box.className = 'channel-pick';
  box.innerHTML = '<div role="group" aria-label="Play mode"><button type="button">Play together</button><button type="button">Play alone</button></div>' +
    '<select aria-label="World channel"></select><input name="channelKey" placeholder="Secret code" aria-label="Secret channel code" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="64">' +
    '<button type="button" title="Generate a random secret code">New code</button><button type="button">Join</button><small role="status"></small>';
  const [together,solo,random,join] = box.querySelectorAll('button'), select = box.querySelector('select'), code = box.querySelector('input'), note = box.querySelector('small');
  select.add(new Option(t('channels.auto','Automatic · first available'),'0'));
  for (let i = 1; i <= 50; i++) select.add(new Option('Channel ' + i,String(i)));
  select.add(new Option('Secret channel','secret'));
  select.value = held==='alone'||!selected ? '0' : typeof target === 'string' ? 'secret' : String(target);
  code.value = typeof target === 'string' ? target : '';
  let alone = held === 'alone';
  function draw() {
    together.setAttribute('aria-pressed', String(!alone));
    solo.setAttribute('aria-pressed', String(alone));
    const custom = !alone && select.value === 'secret';
    select.hidden = alone;
    random.hidden = code.hidden = !custom;
    join.hidden = alone || !connect;
    const bad = custom && !validCode(code.value);
    note.textContent = !custom ? '' : bad ? 'Use 1–64 letters or digits, or generate a UUID.' : 'Anyone with this code can join. Uppercase matters.';
    code.setAttribute('aria-invalid', String(bad));
    join.disabled = bad;
    if (!connect && !bad) choose(alone ? 'alone' : 'world', alone ? target : custom ? code.value : Number(select.value));
    return !bad;
  }
  together.onclick = () => { alone = false; draw(); };
  solo.onclick = () => { alone = true; draw(); if (connect) connect('alone'); };
  select.onchange = () => { draw(); if (!code.hidden) code.focus(); };
  code.oninput = draw;
  random.onclick = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    code.value = crypto.randomUUID?.() || Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
    draw(); code.select();
  };
  join.onclick = () => { if (draw()) connect('world', select.value === 'secret' ? code.value : Number(select.value)); };
  code.onkeydown = e => { if (e.key === 'Enter') { e.stopPropagation(); if (connect) join.click(); } };
  const prior = selected; draw(); selected = prior;
  return box;
}
