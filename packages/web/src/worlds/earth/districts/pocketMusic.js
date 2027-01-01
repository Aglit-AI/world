// A player-operated keyboard. All voices go through the game's effects mixer.
// No backing track, microphone, recorded input or network messages.
import {G,on} from '../../../core.js';
import {locale,t} from '../../../i18n.js';

const id='pocketMusic';
const say=(key,en,es)=>t('pocketMusic.'+key,locale.startsWith('es')?es:en);
// The existing World menu owns WASD and arrows for focus navigation.
const letters='R5T6YU8I9O0P[';
const pitches=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B','C'];
const instruments=[
  {name:say('felt','Felt piano','Piano suave'),attack:.008,decay:2.1,partials:[[1,1],[2,.32],[3,.1],[4.02,.04]]},
  {name:say('carillon','Carillon','Carillón'),attack:.005,decay:4,tail:1.3,partials:[[.501,.23],[1,.78],[1.19,.26],[1.51,.12],[2.006,.33],[2.74,.08]]},
  {name:say('pipes','Pipe organ','Órgano'),attack:.046,decay:12,sustain:true,partials:[[.5,.25],[1,.71],[2,.32],[3,.18],[4,.09],[6,.04]]}
];

// A finite envelope also bounds a voice if a device loses its release event.
function voice({ac,out},pitch,patch){
  const start=ac.currentTime,level=ac.createGain(),tones=[];
  level.gain.setValueAtTime(0,start);
  level.gain.linearRampToValueAtTime(.075,start+patch.attack);
  level.gain.exponentialRampToValueAtTime(patch.sustain ? .06:.0001,start+patch.decay);
  level.connect(out);
  for(const [ratio,amp] of patch.partials){
    const hz=pitch*ratio;if(hz>=ac.sampleRate*.47)continue;
    const osc=ac.createOscillator(),gain=ac.createGain();
    osc.frequency.value=hz;gain.gain.value=amp;
    osc.connect(gain);gain.connect(level);
    osc.onended=()=>{osc.disconnect();gain.disconnect()};
    osc.start(start);osc.stop(start+patch.decay+.01);tones.push(osc);
  }
  return immediate=>{
    const now=ac.currentTime;
    if(immediate){level.disconnect();for(const osc of tones)osc.stop();return}
    // A very quick tap must still have a distinct attack.
    const end=Math.max(now,start+.07);
    for(const osc of tones)osc.stop(Math.min(start+patch.decay+.01,end+(patch.tail||.21)));
    if(end<start+patch.decay)level.gain.setTargetAtTime(0,end,(patch.tail||.21)/6);
  };
}

const css=`
#ui-root .mp-pocketMusic{width:min(780px,96vw);height:auto;max-height:94dvh}
#ui-root .mp-pocketMusic .menu-body{padding:clamp(8px,2vw,18px);overflow-y:auto;display:block}
#ui-root .pm-play{font:600 17px/1.15 var(--f-body);color:var(--world-ink);display:grid;gap:12px}
#ui-root .pm-play button{position:relative;min-width:0;min-height:44px;cursor:pointer;border-radius:11px;border:1px solid var(--world-line);padding:4px;background:#fffdf6;color:inherit;font:inherit}
#ui-root .pm-play button:disabled{opacity:.46}
#ui-root .pm-play button:focus-visible{outline:3px solid #248182;outline-offset:-4px}
#ui-root .pm-play .pm-tools{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#ui-root .pm-play .pm-bank,#ui-root .pm-play .pm-range{display:flex;align-items:center;gap:5px}
#ui-root .pm-play .pm-bank{flex:1}
#ui-root .pm-play .pm-bank button{flex:1;min-width:74px}
#ui-root .pm-play .pm-bank [aria-pressed=true]{background:var(--world-active);box-shadow:var(--world-focus)}
#ui-root .pm-play .pm-range button{width:44px;font-size:23px}
#ui-root .pm-play .pm-range output{min-width:66px;text-align:center}
#ui-root .pm-play .pm-case{padding:8px 8px 11px;border-radius:14px;background:linear-gradient(#9d653f,#603626);border:2px solid #663f29;box-shadow:inset 0 2px #ffd087aa}
#ui-root .pm-play .pm-keys{position:relative;background:#192b3f;height:clamp(132px,27dvh,230px);border-top:5px solid #963e38;user-select:none;-webkit-user-select:none;touch-action:none}
#ui-root .pm-play .pm-keys button{display:flex;flex-direction:column;align-items:center;justify-content:end;gap:5px;position:absolute;top:0;left:var(--x);width:12.5%;height:100%;border:1px solid #7e7162;border-radius:0 0 7px 7px;color:#364555;background:linear-gradient(#d4cfc2,#fffcf1 26%);box-shadow:inset 0 -5px #d2c3ab;touch-action:none;font-weight:700;padding:0 0 12px}
#ui-root .pm-play .pm-keys .pm-sharp{width:8%;height:59%;z-index:1;transform:translateX(-50%);background:linear-gradient(#122032,#34475c);color:#fff7df;border-color:#111c26;box-shadow:inset 0 -7px #142233,1px 3px 3px #15203055;font-size:14px}
#ui-root .pm-play .pm-keys [aria-pressed=true]{background:#ffd279;color:#142839;box-shadow:inset 0 -3px #b87b30}
#ui-root .pm-play .pm-keys kbd{display:none}
.world-keyboard #ui-root .pm-play .pm-keys kbd{display:block;font:500 13px/1 var(--f-body);color:inherit;background:transparent;box-shadow:none;border:0}
#ui-root .pm-play .pm-readout{display:flex;justify-content:space-between;align-items:center;gap:8px;color:#395364;font-size:16px}
#ui-root .pm-play .pm-notes{font:700 21px var(--f-display);color:#125d5a}
@media(max-width:520px){
 #ui-root .pm-play .pm-tools{display:grid;grid-template-columns:1fr}
 #ui-root .pm-play .pm-range{justify-content:center}
 #ui-root .pm-play .pm-bank button{font-size:15px}
 #ui-root .pm-play .pm-case{padding:5px}
 #ui-root .pm-play .pm-keys{height:clamp(170px,32dvh,280px);border-radius:5px;border-top:0;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:1fr 1.18fr;gap:2px}
 #ui-root .pm-play .pm-keys button,#ui-root .pm-play .pm-keys .pm-sharp{position:relative;left:auto;width:100%;height:100%;grid-row:2;transform:none;justify-content:center;padding:2px;border-radius:6px;font-size:16px}
 #ui-root .pm-play .pm-keys .pm-sharp{grid-row:1;grid-column:var(--column);transform:translateX(50%)}
 #ui-root .pm-play .pm-readout{flex-wrap:wrap;font-size:15px}
}
@media(max-height:440px){
 #ui-root .pm-play{gap:5px}
 #ui-root .pm-play .pm-keys{height:119px}
 #ui-root .pm-play .pm-case{padding:5px}
 #ui-root .pm-play .pm-readout{font-size:14px}
}`;

function mount(host,initial){
  const abort=new AbortController(),signal=abort.signal;
  const listen=(node,name,fn,options={})=>node.addEventListener(name,fn,{...options,signal});
  const add=(parent,tag,cls,text='')=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
  };
  const button=(parent,caption,label=caption)=>{
    const b=add(parent,'button','',caption);b.type='button';b.setAttribute('aria-label',label);return b;
  };
  add(host,'style','',css);
  const panel=add(host,'div','pm-play'),tools=add(panel,'div','pm-tools'),bank=add(tools,'div','pm-bank');
  const range=add(tools,'div','pm-range');
  const down=button(range,'−',say('down','Lower octave','Bajar octava'));
  const octave=add(range,'output','');
  const up=button(range,'+',say('up','Higher octave','Subir octava'));
  const keys=add(add(panel,'div','pm-case'),'div','pm-keys');
  keys.setAttribute('role','group');keys.setAttribute('aria-label',say('keyboard','Piano keys','Teclas de piano'));
  const row=add(panel,'div','pm-readout'),hint=add(row,'div',''),notes=add(row,'div','pm-notes');
  const guide=say('help','Hold several keys to play a chord.','Pulsa varias teclas para formar un acorde.');
  const held=new Map(),tails=new Set(),buttons=[],sounds=[];
  let patch=initial,oct=initial===2?3:4,disposed=false;
  function redraw(){
    up.disabled=oct>=5;down.disabled=oct<=3;octave.textContent='C'+oct+' – C'+(oct+1);
    sounds.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===patch)));
    const pressed=new Set([...held.values()].map(v=>v.index));
    const names=[];
    buttons.forEach((b,i)=>{
      const name=pitches[i]+(oct+(i===12?1:0));
      b.setAttribute('aria-label',name);
      b.setAttribute('aria-pressed',String(pressed.has(i)));
      if(pressed.has(i))names.push(name);
    });
    notes.textContent=names.join('  ');
  }
  function release(source,hard=false){
    const item=held.get(source);if(!item)return;
    held.delete(source);
    if(item.stop){
      item.stop(hard);
      if(!hard){
        tails.add(item.stop);
        setTimeout(()=>tails.delete(item.stop),1450);
      }
    }
    redraw();
  }
  function silent(){
    for(const source of held.keys())release(source,true);
    for(const stop of tails)stop(true);
    tails.clear();redraw();
  }
  function press(source,index){
    if(disposed||document.hidden||G.menu!==id||G.mode!=='menu'||held.get(source)?.index===index)return;
    release(source);
    if(held.size>=10)release(held.keys().next().value,true);
    const item={index};held.set(source,item);redraw();
    const audio=G.sys.audio;
    audio?.unlock?.();
    const begin=attempt=>{
      if(disposed||held.get(source)!==item||document.hidden||G.menu!==id)return;
      const bus=audio?.sfxOut?.();
      if(!bus&&attempt<5){setTimeout(()=>begin(attempt+1),20);return}
      if(!bus){hint.textContent=say('unavailable','Sound unavailable. Try another key.','Audio no disponible. Prueba otra tecla.');return}
      hint.textContent=G.settings?.master===0||G.settings?.sfx===0?say('muted','Sound is muted in Settings.','El sonido está silenciado en Ajustes.'):guide;
      item.stop=voice(bus,440*2**(((oct+1)*12+index-69)/12),instruments[patch]);
    };
    begin(0);
  }
  for(const [i,inst] of instruments.entries()){
    const b=button(bank,inst.name);sounds.push(b);b.onclick=()=>{silent();patch=i;redraw()};
  }
  down.onclick=()=>{silent();oct=Math.max(3,oct-1);redraw()};
  up.onclick=()=>{silent();oct=Math.min(5,oct+1);redraw()};
  let whites=0;
  for(const [i,note] of pitches.entries()){
    const sharp=note.includes('♯'),b=button(keys,note);buttons.push(b);
    b.dataset.note=String(i);b.style.setProperty('--x',whites*12.5+'%');
    if(sharp){b.className='pm-sharp';b.style.setProperty('--column',String(whites))}
    else whites++;
    b.setAttribute('aria-keyshortcuts',letters[i]);add(b,'kbd','',letters[i]);
    // Keyboard and accessibility activation, without replaying a pointer click.
    b.onclick=e=>{
      if(e.detail!==0||e.pointerType)return;
      const source=Symbol();press(source,i);setTimeout(()=>release(source),320);
    };
    listen(b,'pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,i);
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(b,name,e=>release(e.pointerId));
    listen(b,'pointermove',e=>{
      if(!b.hasPointerCapture(e.pointerId))return;
      const key=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-note]');
      if(key&&keys.contains(key))press(e.pointerId,Number(key.dataset.note));else release(e.pointerId);
    });
  }
  listen(window,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!host.isConnected||G.menu!==id||e.target?.closest?.('input,textarea,[contenteditable=true]'))return;
    const i=letters.indexOf(e.key.toUpperCase());
    if(i<0||e.key.length!==1||e.defaultPrevented)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)press(e.code||e.key,i);
  },{capture:true});
  // Let the game also clear any previously-held movement key.
  listen(window,'keyup',e=>release(e.code||e.key),{capture:true});
  listen(window,'blur',silent);listen(window,'pagehide',silent);
  listen(document,'visibilitychange',()=>{if(document.hidden)silent()});
  hint.textContent=guide;redraw();buttons[0].focus({preventScroll:true});
  return ()=>{disposed=true;abort.abort();silent()};
}

export function pocketMusic(root,origin,ground,frame){
  let dispose=null,registered=false,initial=0;
  const removers=[];
  function clear(){
    dispose?.();dispose=null;
    for(const remove of removers.splice(0))remove();
  }
  function update(){
    if(dispose&&(G.mode!=='menu'||G.menu!==id))clear();
  }
  function start(preset=0){
    initial=preset===1||preset===2?preset:0;
    const ui=G.sys.ui;
    if(G.mode!=='play'||!ui?.registerPanel||!ui.openMenu)return false;
    if(!registered){
      ui.registerPanel(id,say('title','Pocket music','Música de bolsillo'),{
        contextual:true,build(host){
          clear();dispose=mount(host,initial);
          removers.push(on('mode:changed',update),on('ui:open',update),on('ui:close',evt=>{if(evt.menu===id)clear()}));
        }
      });
      registered=true;
    }
    ui.openMenu(id);
    return G.menu===id&&!!dispose;
  }
  return {start,clear,update};
}
