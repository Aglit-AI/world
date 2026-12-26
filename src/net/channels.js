import { t } from '../i18n.js';
import { channel } from './choice.js';

// This runs only while Settings is open. No player names, positions or invitation codes.
export function channelSettings(net,earth){
  const section=document.createElement('section');
  section.className='world-channels';
  section.innerHTML='<label for="public-channel"></label><select id="public-channel"></select><small role="status"></small><div><button type="button" class="btn gold"></button><button type="button" class="btn"></button></div>';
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
    const busy=net.status==='connecting';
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
