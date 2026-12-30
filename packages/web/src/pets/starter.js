// The title has a model only. It never registers another follower, offers
// interactions, or changes a save while somebody is still trying out colours.
import { landing } from './landing.js';
import { Vector3 } from 'three';
import { CHOICES, PRESETS, SIZE, NAME_MAX, cleanLook, randomLook, sameLook } from './look.js';
import { buildSlime } from './model.js';
import { brandHeader, worldBack } from '../ui/worldMenu.js';
import { t } from '../i18n.js';

let chosen,origin,dirty=false;
export function starterForGame(saved){
  const next=chosen&&(!saved||dirty)?cleanLook(chosen):null;
  chosen=origin=null;dirty=false;
  return next;
}
const icons={
  roll:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3',
  edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4M13 20h8',
  undo:'M8 4 3 9l5 5M3 9h12a5.5 5.5 0 0 1 0 11h-4',
  redo:'M16 4l5 5-5 5M21 9H9a5.5 5.5 0 0 0 0 11h4',
};
function el(parent,tag,cls='',text=''){
  const node=document.createElement(tag);node.className=cls;
  node.textContent=text;parent.append(node);return node;
}
function button(parent,id,label,click){
  const b=el(parent,'button');b.type='button';b.title=label;b.setAttribute('aria-label',label);
  b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[id]+'"/></svg>';
  b.onclick=click;return b;
}
export function createStarter(title){
  const root=el(title,'div','make-look slime-preview'),card=title.querySelector('.title-card');
  const nav=el(root,'div','look-launch slime-launch');
  const shuffle=()=>change(randomLook(chosen));
  const dice=button(nav,'roll',t('slime.roll','Randomize slime'),shuffle);
  const edit=button(nav,'edit',t('slime.edit','Customize slime'),()=>open(true));
  const deck=el(root,'section','look-studio slime-deck');
  deck.setAttribute('aria-label',edit.title);
  const header=el(deck,'header','studio-head');brandHeader(header);
  el(header,'strong','',t('slime.label','Your slime'));
  const undo=button(header,'undo',t('designer.label.Undo','Undo'),()=>travel(past,future));
  const redo=button(header,'redo',t('designer.label.Redo','Redo'),()=>travel(future,past));
  button(header,'roll',dice.title,shuffle);
  const back=el(root,'button','look-back');
  back.innerHTML=worldBack;back.type='button';back.append(t('designer.message.login','Back to login'));
  back.onclick=()=>open(false);
  const fields=el(deck,'div','look-fields slime-fields'),controls={};
  const rows={name:'Name',body:'Colour',mark:'Pattern colour',size:'Size',finish:'Finish',pattern:'Pattern',eyes:'Eyes',mouth:'Mouth',cheeks:'Cheeks',hat:'Hat',neck:'Neckwear',trail:'Trail'};
  const swatches=[];
  for(const [key,label] of Object.entries(rows)){
    const row=el(fields,'label');
    el(row,'span','',t('slime.'+key,label));
    const input=el(row,CHOICES[key]?'select':'input');controls[key]=input;
    if(CHOICES[key])for(const choice of CHOICES[key])input.add(new Option(t('slime.'+key+'.'+choice.id,choice.name),choice.id));
    else if(key==='name'){input.maxLength=NAME_MAX;input.autocomplete='off';}
    else if(key==='size')Object.assign(input,{type:'range',min:SIZE.min,max:SIZE.max,step:SIZE.step});
    else input.type='color';
    input.onchange=()=>change({[key]:key==='size'?+input.value:input.value});
    if(key==='size'||input.type==='color')input.oninput=()=>{
      const next=cleanLook({[key]:key==='size'?+input.value:input.value},chosen);
      fig?.setLook(next);
    };
    if(key==='body'){
      const tray=el(fields,'div','slime-paints');
      for(const [body,mark,name] of PRESETS){
        const b=el(tray,'button');b.type='button';b.title=t('slime.paint.'+body.slice(1),name);b.setAttribute('aria-label',b.title);
        b.style.background='linear-gradient(145deg,'+body+' 62%,'+mark+' 63%)';
        b.onclick=()=>change({body,mark});swatches.push([body,b]);
      }
    }
  }
  const done=el(deck,'button','slime-done',t('common.done','Done'));
  done.onclick=back.onclick;done.type='button';
  const past=[],future=[],projected=new Vector3();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let impact,nextHop=2.4;
  let fig=null,editing=false,clock=0,bounce=0,focus=0;
  root.hidden=back.hidden=deck.hidden=true;
  function sync(){
    for(const [key,input] of Object.entries(controls))input.value=chosen[key];
    for(const [body,b] of swatches)b.setAttribute('aria-pressed',String(chosen.body===body));
    undo.disabled=!past.length;redo.disabled=!future.length;
    fig?.setLook(chosen);dirty=!sameLook(chosen,origin);
  }
  function change(part){
    if(!chosen)return;
    const next=cleanLook(part,chosen);
    if(!sameLook(next,chosen)){
      past.push(chosen);if(past.length>40)past.shift();future.length=0;
      chosen=next;bounce=.4;
    }
    sync();
  }
  function travel(from,to){
    if(!from.length)return;
    to.push(chosen);chosen=from.pop();sync();bounce=.29;
  }
  function open(on){
    if(on===editing)return;
    editing=on;card.inert=on;
    title.classList.toggle('slime-focus',on);root.classList.toggle('editing',on);
    nav.hidden=on;deck.hidden=back.hidden=!on;
    (on?back:edit).focus({preventScroll:true});
  }
  root.addEventListener('keydown',e=>{
    if(!editing)return;
    if(e.key==='Escape'){e.preventDefault();open(false);}
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&e.target!==controls.name){
      e.preventDefault();e.shiftKey?redo.click():undo.click();
    }
  });
  function start(saved){
    const initial=saved?cleanLook(saved):null;
    if(chosen&&(!initial||dirty||sameLook(initial,origin)))return;
    chosen=origin=initial||randomLook();past.length=future.length=0;sync();
  }
  function hide(){
    if(editing)open(false);
    root.hidden=true;focus=0;
    if(fig){impact.dispose();fig.dispose();fig=null;bounce=0;}
  }
  function draw(dt,scene,camera,c,hero,show){
    if(!show||!chosen||!scene){if(fig){fig.root.visible=false;impact.clear();}root.hidden=true;return;}
    if(!fig){fig=buildSlime(chosen);scene.add(fig.root);impact=landing(scene);}
    root.hidden=false;fig.root.visible=true;
    const split=camera.aspect>1.1&&(innerWidth>=850||innerHeight<=600);
    const dx=Math.sin(c.yaw),dz=Math.cos(c.yaw);
    // Bound the companion by the visible width at the character's feet.
    const width=2*Math.tan(camera.fov*Math.PI/360)*camera.aspect*
      Math.hypot(camera.position.x-hero.x,camera.position.z-hero.z);
    const size=Math.min(chosen.size*(split?.77:.59),width*(split?.163:.228));
    const separation=Math.min(.74+.14*Math.max(0,chosen.size-1),width*(split?.183:.278));
    const side=separation*(1-focus);
    const x=hero.x-side*dz+.08*dx,z=hero.z+side*dx+.08*dz;
    const r=fig.root;
    clock+=reduced.matches?0:dt;
    if(!editing && clock>=nextHop && !bounce){bounce=.4;nextHop=clock+5.6;}
    const airborne=bounce>0;
    bounce=Math.max(0,bounce-dt);
    const hop=reduced.matches?0:.113*Math.sin(Math.PI*bounce/.4);
    r.position.set(x,hero.y+.021,z);r.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z)+.1*Math.sin(clock*1.3);
    r.scale.setScalar(size*(1-focus)+chosen.size*.93*focus);
    if(airborne && !bounce && !reduced.matches){impact.hit(r,.88);nextHop=clock+5.6;}
    const settle=impact.step(dt);
    fig.shadow.scale.setScalar(1-1.8*hop+.15*settle);
    fig.body.position.y=hop;fig.squash(1+.024*Math.sin(clock*3.4)+.38*hop-.21*settle);fig.setMood(clock%4.7>4.54?'blink':'calm');
    if(!editing){
      camera.updateMatrixWorld();
      projected.copy(r.position).project(camera);
      const px=Math.max(59,Math.min(innerWidth-59,(projected.x+1)*innerWidth/2));
      const base=(1-projected.y)*innerHeight/2;
      const py=split?Math.min(innerHeight-58,base+16):Math.max(35,base-.209*innerHeight-26);
      const place='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0) translateX(-50%)';
      if(nav.style.transform!==place)nav.style.transform=place;
    }
  }
  return {start,draw,hide,get editing(){return editing;},
    get scale(){return chosen?.size||1;},
    set focus(value){focus=value;}};
}
