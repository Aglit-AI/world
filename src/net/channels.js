import { t } from '../i18n.js';
import { channel, channelHash, choose, clearInvitation, isPartyCode, partyCode, partyId, playMode, rememberMode } from './choice.js';

// Keep the select native for keyboard and mobile pickers. The same help is
// available on hover and via a tap or keyboard activation of the disclosure.
export function titleMode() {
  const row = document.createElement('div');
  row.className = 'title-mode';
  row.innerHTML = '<label><span></span><select></select></label><details><summary></summary><div></div></details>';
  const select = row.querySelector('select'), help = row.querySelector('details');
  row.querySelector('span').textContent = t('mode.label','Mode');
  help.firstChild.setAttribute('aria-label', t('mode.help','About play modes'));
  const modes = [
    ['world', t('mode.public','Public'), t('mode.publicHelp','Nearby players can see your avatar and in-game location.')],
    ['private', t('mode.private','Private'), t('mode.privateHelp','Play with up to 8 people using an invite link. Share it after joining.')],
    ['alone', t('mode.solo','Solo'), t('mode.soloHelp','Explore by yourself. Other players can’t see you.')]
  ];
  for (const [value, name, hint] of modes) {
    const option = new Option(name, value);
    option.title = hint;
    select.add(option);
    const line = document.createElement('p'), label = document.createElement('strong');
    label.textContent = name + ' · ';
    line.append(label, hint);
    help.lastChild.append(line);
  }
  select.value = playMode();
  select.onchange = () => {
    const mode = select.value;
    clearInvitation();
    choose(mode, mode === 'world' ? 0 : 1);
    rememberMode(mode, 0);
    help.open = false;
  };
  help.onpointerenter = e => { if (e.pointerType === 'mouse') help.open = true; };
  help.onpointerleave = e => { if (e.pointerType === 'mouse') help.open = false; };
  help.onkeydown = e => {
    if (e.key === 'Escape') { help.open = false; e.stopPropagation(); }
  };
  help.onfocusout = e => { if (!help.contains(e.relatedTarget)) help.open = false; };
  return row;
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
      const response=await fetch('/channels/'+(earth?'earth':'dream'),{cache:'no-store',credentials:'omit',mode:'same-origin',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4000)});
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
export function partySettings(net) {
  const box=document.createElement('div');
  box.className='private-party scroll';
  box.innerHTML='<p class="fine"></p><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="256">' + multiplayerActions + '<small role="status"></small>';
  const [primary,secondary]=box.querySelectorAll('button');
  const input=box.querySelector('input'),info=box.querySelector('small');
  const help=box.querySelector('p');
  input.placeholder=t('party.code','Invite link or party code');
  input.setAttribute('aria-label',input.placeholder);
  let active=null,pending=false,joining=false;
  function read(){
    const value=input.value.trim();
    if(partyCode(value))return partyCode(value);
    try{
      const url=new URL(value);
      if(url.origin!==location.origin)return '';
      const hash=new URLSearchParams(url.hash.slice(1));
      return partyCode(hash.get('party') || hash.get('secret'));
    }catch{return ''}
  }
  function draw(){
    const code=net.live && net.world && isPartyCode(channel())?channel():'';
    const busy=net.status==='connecting'||net.status==='lost';
    if (active!==code && !busy) {
      active=code;
      joining=false;
      input.value=code ? partyId(code) : '';
      input.readOnly=!!code;
      info.textContent='';
    }
    if(pending&&!busy){
      pending=false;
      if(!code)info.textContent=t('party.failed','Couldn’t join. Check the code or try again.');
    }
    const members=code && net.heroes ? 1+Array.from(net.heroes.all()).filter(f=>!f.idle).length : 0;
    const hint=members?t('party.members','{n} of 8 players · Share only with people you trust.',{n:members}):
      t('party.help','Play with up to 8 people. Only people with the invite can join.');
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
      pending=true;
      if(joining)net.choose('world',read());
      else net.createParty();
      draw();
      return;
    }
    try{
      await navigator.clipboard.writeText(location.origin+location.pathname+channelHash());
      info.textContent=t('party.copied','Invite copied.');
    }catch{
      input.focus();input.select();
      info.textContent=t('party.manual','Copy the selected code.');
    }
  };
  secondary.onclick=()=>{
    if(active)net.choose('alone');
    else joining=!joining;
    info.textContent='';
    draw();
    if(joining)input.focus();
  };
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
