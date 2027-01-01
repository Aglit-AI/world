// Free personal vehicles. Save only a catalog style and paint index.
import {roadSpeed,shortDistance,launchLabel} from '../../../distance.js';
import {account} from '../../../account.js';
import {t,locale} from '../../../i18n.js';
import {tuning} from './driving.js';
const say=(en,es)=>locale.startsWith('es')?es:en;
const models=[
 [0,'City hatch','Compacto','M8 24L12 12Q13 9 19 9H32Q36 9 44 20L54 23V32H7Z'],
 [3,'Trail wagon','Todoterreno','M3 32V19L6 8H37L46 18L57 21V32Z'],
 [4,'Camper','Furgoneta','M4 32V9Q4 5 10 5H44Q51 5 55 23V32Z'],
 [10,'Pickup','Camioneta','M2 32V17H22V9H39L46 18L58 21V32Z'],
 [18,'Kestrel GT','Kestrel GT','M3 32V21L16 17Q24 9 34 12L45 20L57 23L59 32Z']
];
const paints=['#ed6957','#67cbb3','#f7ece0','#6199e2','#276e80','#dab3ea','#43516f','#eeac6c','#cfd8e2'];
const names=say(['Coral','Mint','Ivory','Sky','Lagoon','Lilac','Midnight','Peach','Silver'],['Coral','Menta','Marfil','Cielo','Laguna','Lila','Medianoche','Durazno','Plata']);
const key=()=> 'world.location.v1.'+(account.state==='in'&&account.who?'account.'+account.who:'guest')+'.garage.v1';
function read(){
  try{
    const [m,p]=JSON.parse(localStorage.getItem(key()));
    if(Number.isInteger(m)&&Number.isInteger(p)&&models[m]&&paints[p])return [m,p];
  }catch{}
  return [0,0];
}
function cameraChoice(){
  try{return [0,1,2][Number(localStorage.getItem(key()+'.view'))]||0}catch{return 0}
}
export function equippedCar(){
  const [m,p]=read();
  return [models[m][0],p,cameraChoice()];
}
export function garage(host,buttons,riding,showStart){
  const owner=key();
  let [m,p]=read(),view=riding?.view??cameraChoice();
  const style=document.createElement('style');
  style.textContent=`
  #ui-root .wl-journal .bag-rides .wl-scene>svg{width:94%;height:92%;filter:drop-shadow(0 5px 3px #152a4224)}
  #ui-root .bag-rides .wl-name{margin-top:8px}
  #ui-root .bag-rides .wl-actions button{min-height:44px}
  #ui-root .bag-rides .wl-actions button:only-child{min-width:108px}
  #ui-root .bag-rides .wl-scene.rocket{background:radial-gradient(ellipse at 55% 90%,#ffe2a8,transparent 58%),linear-gradient(155deg,#454a83,#aeaad6 65%,#efd4b8)}
  #ui-root .bag-rides .wl-scene.submarine{background:linear-gradient(155deg,#c6f6ef,#77cddc 50%,#4788a7)}
  #ui-root .bag-garage{margin:0 0 10px;color:#294357;font:600 16px var(--f-body);background:#fdf8e9;border-radius:12px}
  #ui-root .bag-garage summary{cursor:pointer;padding:13px 10px;min-height:44px;box-sizing:border-box}
  #ui-root .bag-garage div{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;padding:4px}
  #ui-root .bag-garage button{border:2px solid transparent;border-radius:12px;min-height:44px;min-width:44px;flex:1 1 68px;color:#183e48;background:#fff;font:600 14px var(--f-body);padding:3px}
  #ui-root .bag-garage svg{width:62px;height:41px;display:block;margin:auto}
  #ui-root .bag-garage button[aria-pressed=true]{border-color:#196967;box-shadow:inset 0 0 0 2px white,0 0 0 1px #196967}
  #ui-root .bag-garage .car-models{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(88px,100%),1fr))}
  #ui-root .bag-garage .car-models button{overflow-wrap:anywhere;min-width:0}
  `;
  const rides=document.createElement('div');
  rides.className='bag-rides wl-grid';rides.tabIndex=0;
  rides.setAttribute('aria-label',say('Vehicles','Vehículos'));
  for(const {id,name,action,description,active} of buttons){
    const card=document.createElement('article');
    card.className='wl-pet'+(active?' on':'');
    card.innerHTML='<div class="wl-scene '+id+'">'+vehicleArt(id)+'</div>'+
      '<div class="wl-name"><h3></h3></div><small></small><div class="wl-actions"><button type="button" class="wl-main"></button></div>';
    card.querySelector('h3').textContent=name;
    card.querySelector('small').textContent=description;
    if(active){
      const badge=document.createElement('span');badge.className='wl-status';
      badge.textContent=say('In use','En uso');card.firstChild.append(badge);
    }
    const button=card.querySelector('button');
    button.dataset.act=id;button.textContent=action;
    button.setAttribute('aria-label',action+' · '+name);
    rides.append(card);
  }
  host.append(style,rides);
  const car=rides.querySelector('[data-act=car]');
  if(!car)return;
  const panel=document.createElement('details');panel.className='bag-garage';
  panel.style.marginTop='10px';
  const customize=document.createElement('button');
  customize.type='button';customize.textContent=say('Style','Estilo');
  customize.setAttribute('aria-expanded','false');
  customize.onclick=()=>{
    panel.open=!panel.open;
    if(panel.open)panel.scrollIntoView({block:'nearest'});
  };
  panel.ontoggle=()=>customize.setAttribute('aria-expanded',String(panel.open));
  car.after(customize);
  const title=document.createElement('summary'),body=document.createElement('div'),colors=document.createElement('div');
  body.className='car-models';
  const stats=document.createElement('div'),hint=document.createElement('div');
  stats.style.cssText='padding:10px;background:#234656;color:#fff;border-radius:10px;font-variant-numeric:tabular-nums';
  hint.style.cssText='padding:8px 12px;font-size:14px;line-height:1.35';
  hint.textContent=t('drive.help','Select a car to equip it. Steer left or right. Hold Gas to accelerate or Brake to slow down and reverse. You can also steer the stick forward or back. Hold Drift or Space in a turn to slide, then release and countersteer. Start from rest to time {test}. Stop facing along a World road and press Race or Shift. Pass each gate in order. Press End or Shift to quit.',{test:launchLabel()});
  const cameras=document.createElement('div');
  for(const [i,name] of [t('drive.chase','Chase'),t('drive.seat','Cockpit'),t('drive.hood','Hood')].entries()){
    const b=document.createElement('button');b.type='button';b.textContent=name;
    b.onclick=()=>{
      view=i;
      if(riding)riding.view=i;
      try{if(key()===owner)localStorage.setItem(owner+'.view',i)}catch{}
      draw();
    };
    cameras.append(b);
  }
  panel.append(title,stats,body,cameras,colors,hint);host.append(panel);
  if(showStart){
    const places=document.createElement('div');
    for(const [name,lat,lon] of [['Monza',45.618971,9.281176],['Spielberg',47.220003,14.765127]]){
      const b=document.createElement('button');b.type='button';
      b.textContent=t('drive.start','{name} · Maps',{name});
      b.onclick=()=>showStart(name,lat,lon);
      places.append(b);
    }
    panel.append(places);
  }
  const preview=car.closest('article');
  function draw(){
    const paint=preview.querySelector('.vehicle-paint');
    paint.setAttribute('fill',paints[p]);
    paint.setAttribute('d',models[m][3]);
    preview.querySelector('small').textContent=say(models[m][1],models[m][2])+' · '+names[p];
    title.textContent=t('drive.slot','Equipped car')+' · '+say(models[m][1],models[m][2])+' · '+names[p];
    const spec=tuning[models[m][0]];
    stats.textContent=t('drive.spec','{speed} · {power}/s² · {grip} g grip',{speed:roadSpeed(spec.limit),power:shortDistance(spec.power,1),grip:spec.grip});
    car.dataset.view=view;
    for(const [i,b] of [...cameras.children].entries())b.setAttribute('aria-pressed',String(view===i));
    car.dataset.model=models[m][0];car.dataset.paint=p;
    for(const [i,b] of [...body.children].entries()){
      b.setAttribute('aria-pressed',String(m===i));
      b.querySelector('path').setAttribute('fill',paints[p]);
    }
    for(const [i,b] of [...colors.children].entries())b.setAttribute('aria-pressed',String(i===p));
  }
  function save(){
    draw();
    if(key()===owner)try{localStorage.setItem(owner,JSON.stringify([m,p]))}catch{}
  }
  for(const [i,[,en,es,d]] of models.entries()){
    const b=document.createElement('button');b.type='button';
    b.innerHTML='<svg viewBox="0 0 60 40" aria-hidden="true" stroke="#263e54" stroke-width="2"><path d="'+d+'"/><path fill="#d5f4ff" d="M25 12H36L41 18H25Z"/><g fill="#344459"><circle cx="15" cy="31" r="6"/><circle cx="45" cy="31" r="6"/></g><path stroke="white" stroke-width="5" stroke-linecap="round" d="M15 31h.1M45 31h.1"/></svg>'+say(en,es);
    const spec=tuning[models[i][0]],line=document.createElement('small');
    line.style.cssText='display:block;margin-top:4px;font-size:11px;line-height:1.4';
    line.textContent=roadSpeed(spec.limit)+' · '+spec.grip+' g';
    b.append(line);
    b.onclick=()=>{m=i;save()};body.append(b);
  }
  paints.forEach((color,i)=>{
    const b=document.createElement('button');b.type='button';b.style.background=color;
    b.title=names[i];b.setAttribute('aria-label',names[i]);b.onclick=()=>{p=i;save()};colors.append(b);
  });
  if(riding){
    const hint=document.createElement('div');hint.textContent=say('Paint and model changes apply on your next drive.','El color y el modelo se aplican en tu próximo viaje.');panel.append(hint);
  }
  draw();
}

// Side profiles drawn in the same palette as the vehicles in the world.
function vehicleArt(id){
  const art={
    bike:`<g fill="none" stroke-width="5">
      <g stroke="#24374a"><circle cx="39" cy="74" r="25"/><circle cx="139" cy="74" r="25"/></g>
      <g stroke="#fff5dd" stroke-width="2"><circle cx="39" cy="74" r="21"/><circle cx="139" cy="74" r="21"/></g>
      <path d="M39 74 66 42 83 74H39M83 74l33-34-50 2-5-11M139 74l-26-54h18" stroke="#156974"/>
      <path d="M52 30h18M129 20h6"/><circle cx="83" cy="74" r="7" fill="#ffc059" stroke-width="3"/>
      <path d="m83 74 6 10h7" stroke-width="3"/></g>`,
    car:`<g transform="translate(4 0) scale(2.85)" stroke-width="1.1">
      <path class="vehicle-paint" fill="#ed6957"/>
      <path fill="#c8eef4" d="M25 12H35L41 18H25Z"/><path stroke="#fff1c4" d="M49 25h4M27 22h3"/>
      <path stroke="#223b51" d="M23 30h14"/>
      ${[15,45].map(x=>'<circle cx="'+x+'" cy="31" r="6.6" fill="#324357"/><circle cx="'+x+'" cy="31" r="3.5" fill="#e6e9e6"/>').join('')}</g>`,
    rocket:`<g fill="#fff9dc" stroke="none"><path d="M36 19l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM144 65l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/><circle cx="60" cy="14" r="2"/><circle cx="122" cy="90" r="2"/></g>
      <g transform="rotate(38 90 55)"><path fill="#ffb44d" d="M83 91Q82 103 90 117Q98 103 97 91Z"/>
      <path fill="#287b85" d="M81 67 70 97 90 90 110 97 99 67Z"/>
      <path fill="#fff6e4" d="M80 86V28L85 9 90 0 95 9 100 28V86Z"/>
      <path fill="#298287" d="M82 21 90 0 98 21Z"/><path fill="#283b55" d="M80 86H100L97 93H83Z"/>
      <path stroke="#eeb04c" stroke-width="4" d="M81 44h18M81 79h18"/>
      <circle cx="90" cy="32" r="5" fill="#63c4e3"/><path fill="#f4b24f" d="M90 53l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z"/></g>`,
    submarine:`<g fill="none" stroke="#e9ffff"><circle cx="30" cy="42" r="5"/><circle cx="19" cy="26" r="3"/><circle cx="150" cy="22" r="6"/></g>
      <path fill="#247881" d="M48 60 15 41V87L48 70ZM68 46V30H99L109 46Z"/>
      <path fill="none" stroke-width="6" d="M84 30V16h12"/>
      <rect x="36" y="39" width="128" height="54" rx="27" fill="#ffc54f"/>
      <path fill="none" stroke="#fff1ad" stroke-width="4" d="M60 46h71"/>
      ${[68,98,128].map(x=>'<circle cx="'+x+'" cy="66" r="11" fill="#ffffe4"/><circle cx="'+x+'" cy="66" r="8" fill="#377da0"/>').join('')}`
  };
  return '<svg viewBox="0 0 180 114" aria-hidden="true" stroke="#213950" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+art[id]+'</svg>';
}
