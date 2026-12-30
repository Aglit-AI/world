import {cityHeaders} from '../session.js';
import { brandHeader, menuIcon, worldClose } from '../ui/worldMenu.js';
import { t } from '../i18n.js';
import { channel, choose, clearInvitation, isPartyCode, playMode, rememberMode } from './choice.js';
import { partyFrom, partyLink, worldLink } from '../ui/worldLinks.js';

// Share the title's identity row and use the same native modal as Play.
export function titleMode() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'title-mode';
  const heading = t('mode.help','Who can see you?');
  const modes = [
    ['world', t('mode.public','Public'), t('mode.publicHelp','Nearby players can see your avatar and in-game location.')],
    ['private', t('mode.private','Private'), t('mode.privateHelp','Only people with the invite link can join. Share it after you enter.')],
    ['alone', t('mode.solo','Solo'), t('mode.soloHelp','Explore by yourself. Other players can’t see you.')]
  ];
  const globe = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/></svg>';
  function draw() {
    const [mode, name] = modes.find(([value]) => value === playMode());
    button.innerHTML = mode === 'world' ? globe : menuIcon(mode === 'private' ? 'Friends' : 'Character');
    button.append(name);
    button.title = heading + '\n' + modes.map(([,label,hint]) => label + ' · ' + hint).join('\n');
    button.setAttribute('aria-label', heading + ' ' + name);
    button.setAttribute('aria-haspopup', 'dialog');
  }
  button.onclick = () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'play-confirm visibility-picker';
    dialog.setAttribute('aria-label', heading);
    dialog.innerHTML = '<header><h2></h2><button type="button">' + worldClose + '</button></header><div class="play-copy"></div>';
    brandHeader(dialog.querySelector('header'));
    dialog.querySelector('h2').textContent = heading;
    const close = dialog.querySelector('button');
    close.setAttribute('aria-label', t('common.close','Close'));
    close.onclick = () => dialog.close();
    for (const [mode, name, hint] of modes) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'btn';
      item.setAttribute('aria-pressed', String(mode === playMode()));
      const label = document.createElement('strong');
      label.textContent = name;
      item.append(label, hint);
      item.onclick = () => {
        if (mode !== playMode()) {
          clearInvitation();
          choose(mode, mode === 'world' ? 0 : 1);
          rememberMode(mode, 0);
          draw();
        }
        dialog.close();
      };
      dialog.lastElementChild.append(item);
    }
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  };
  draw();
  return button;
}

const multiplayerActions = '<div class="pause-actions"><button type="button" class="btn gold"></button><button type="button" class="btn"></button></div>';

// This runs only while Settings is open. No player names, positions or invitation codes.
export function channelSettings(net,earth){
  const section=document.createElement('section');
  section.className='world-channels';
  section.innerHTML='<label for="public-channel"></label><select id="public-channel"></select><small role="status"></small>' + multiplayerActions;
  const select=section.querySelector('select'), note=section.querySelector('small');
  const [join,solo]=section.querySelectorAll('button');
  const current=()=>net.live&&net.world&&Number.isInteger(channel())?channel():0;
  const label=section.querySelector('label');
  label.textContent=t('channels.title','Multiplayer channel');
  select.add(new Option(t('channels.auto','Automatic · first available'),'0'));
  const name=n=>t('channels.name','Channel {n}',{n});
  for(let n=1;n<=50;n++)select.add(new Option(name(n),String(n)));
  select.value=String(current());
  join.textContent=t('channels.join','Join channel');
  solo.textContent=t('channels.solo','Play alone');
  let load,loading=false,switched=false,lastChannel=current();
  function draw(){
    const here=current();
    const busy=net.status==='connecting'||net.status==='lost';
    const picked=Number(select.value);
    let available=false;
    for(let i=1;i<=50;i++){
      const seats=load?.seats[i-1];
      const option=select.options[i];
      option.disabled=!!load&&(seats<0||seats>=load.capacity);
      if(!option.disabled)available=true;
      const value=!load?name(i):seats<0?t('channels.closed','Channel {n} · closed',{n:i}):
        t('channels.seats','Channel {n} · {used}/{total}',{n:i,used:seats,total:load.capacity});
      if(option.text!==value)option.text=value;
    }
    const full=!!load&&(!available||(!net.live&&load.full));
    const state=busy?t('channels.connecting','Connecting…'):here?t('channels.here','You’re in channel {n}.',{n:here}):
      net.live?t('channels.private','You’re in a private room.'):t('channels.alone','You’re playing alone.');
    const info=!load?t('channels.offline','Live counts unavailable.'):full?t('channels.busy','No public seats available.'):
      t('channels.note','Counts include reserved seats. Automatic finds another channel if one fills up.');
    if(note.textContent!==state+' '+info)note.textContent=state+' '+info;
    join.disabled=busy||full||select.selectedOptions[0]?.disabled||!!here&&here===picked;
    solo.disabled=!net.live&&net.choice==='alone';
  }
  async function update(){
    if(loading||!section.isConnected||document.hidden)return;
    loading=true;
    try{
      const response=await fetch('/channels/'+(earth?'earth':'dream'),{cache:'no-store',headers:cityHeaders(),credentials:'omit',mode:'same-origin',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4000)});
      if(!response.ok)throw Error();
      const state=await response.json();
      if(!Array.isArray(state.seats)||state.seats.length!==50||!state.seats.every(Number.isInteger)||!Number.isInteger(state.capacity))throw Error();
      load=state;
    }catch{load=null}
    finally{loading=false}
    if(!section.isConnected)return;
    if(current()&&(switched||lastChannel!==current())){select.value=String(current());switched=false}
    lastChannel=current();
    draw();
  }
  select.onchange=()=>{switched=false;draw()};
  join.onclick=()=>{
    if(join.disabled)return;
    switched=true;
    net.choose('world',Number(select.value));
    draw();
  };
  solo.onclick=()=>{switched=false;net.choose('alone');select.value='0';draw()};
  draw();
  queueMicrotask(update);
  const timer=setInterval(()=>{
    if(!section.isConnected){clearInterval(timer);return}
    update();
  },5000);
  return section;
}

// Private parties use the same World menu frame and back stack as Settings.
export function partySettings(net, view) {
  const box=document.createElement('div');
  box.className='private-party scroll';
  box.innerHTML='<p class="fine"></p><textarea rows="1" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="4096"></textarea>' + multiplayerActions + '<small role="status"></small>';
  const [primary,secondary]=box.querySelectorAll('button');
  const input=box.querySelector('textarea'),info=box.querySelector('small');
  const help=box.querySelector('p');
  input.placeholder=t('party.code','Invite link or party code');
  input.setAttribute('aria-label',input.placeholder);
  let active=null,pending=false,joining=false;
  function read(){
    const value=input.value.trim();
    return worldLink(value)?.party || partyFrom(value);
  }
  function draw(){
    const code=net.live && net.world && isPartyCode(channel())?channel():'';
    const busy=net.status==='connecting'||net.status==='lost';
    if (active!==code && !busy) {
      active=code;
      joining=false;
      input.value=code ? partyLink(code,view?.()) || partyLink(code) : '';
      input.rows=code ? 3 : 1;
      input.readOnly=!!code;
      info.textContent='';
    }
    if(pending&&!busy){
      pending=false;
      if(!code)info.textContent=t('party.failed','Couldn’t join. Check the code or try again.');
    }
    const members=code && net.heroes ? 1+Array.from(net.heroes.all()).filter(f=>!f.idle).length : 0;
    const hint=members && input.value.includes('?') ?
      t('party.view','Party size: {n} · This link shares your in-game location and camera angle.',{n:members}):
      members?t('party.members','Party size: {n} · Share the link only with people you trust.',{n:members}):
      t('party.help','Only people with the invite can join.');
    if(help.textContent!==hint)help.textContent=hint;
    input.hidden=!joining&&!code;
    const a=code?t('party.copy','Copy invite'):joining?t('party.join','Join party'):t('party.create','Create party');
    const b=code?t('party.leave','Leave party'):joining?t('party.cancel','Cancel'):t('party.join','Join party');
    if(primary.textContent!==a)primary.textContent=a;
    if(secondary.textContent!==b)secondary.textContent=b;
    primary.disabled=busy||(joining&&!read());
    secondary.disabled=busy;
    if(pending&&busy&&!info.textContent)info.textContent=t('channels.connecting','Connecting…');
  }
  primary.onclick=async()=>{
    if(!active){
      if(joining){
        const link=worldLink(input.value.trim());
        if(link?.party && (link.loc || link.xyz || link.heading!==undefined || link.tilt!==undefined)){
          if(!window.__agliticaOpenLink(link.url.href))
            info.textContent=t('party.failed','Couldn’t join. Check the code or try again.');
          return;
        }
      }
      pending=true;
      if(joining)net.choose('world',read());
      else net.createParty();
      draw();
      return;
    }
    try{
      await navigator.clipboard.writeText(input.value);
      info.textContent=t('party.copied','Invite copied.');
    }catch{
      input.focus();input.select();
      info.textContent=t('party.manual','Copy the selected link.');
    }
  };
  secondary.onclick=()=>{
    if(active)net.choose('alone');
    else joining=!joining;
    info.textContent='';
    draw();
    if(joining)input.focus();
  };
  input.onclick=()=>{if(input.readOnly)input.select()};
  input.oninput=()=>{info.textContent='';draw()};
  input.onkeydown=e=>{
    if(e.key==='Escape')return;
    e.stopPropagation();
    if(e.key==='Enter'&&joining){e.preventDefault();primary.click()}
  };
  draw();
  const timer=setInterval(()=>{
    if(!box.isConnected){clearInterval(timer);return}
    draw();
  },500);
  return box;
}
