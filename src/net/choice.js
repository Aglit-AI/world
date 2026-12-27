// Start locally unless a player follows a channel or room invitation.
// Codes stay in the URL fragment so they aren't sent in the initial HTTP request.
import { t } from '../i18n.js';
const invite = new URLSearchParams(globalThis.location?.hash?.slice(1));
export const isPartyCode = value => typeof value==='string' && /^Party[a-f0-9]{32}$/.test(value);
export const validCode = v => typeof v === 'string' && /^(?:[a-zA-Z0-9]{1,64}|[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12})$/i.test(v);
const secret = invite.get('secret'), number = Number(invite.get('channel'));
let target = validCode(secret) ? secret : Number.isInteger(number) && number >= 1 && number <= 50 ? number : 1;
let selected = validCode(secret) || (Number.isInteger(number) && number >= 1 && number <= 50);
let held = selected || new URLSearchParams(globalThis.location?.search).get('room') ? 'world' : 'alone';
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
export const channelHash = () => typeof target === 'string' ? '#secret=' + target : '#channel=' + target;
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
