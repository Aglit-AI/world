// Free personal vehicles. Save only a catalog style and paint index.
import {roadSpeed,shortDistance,launchLabel} from '../distance.js';
import {account} from '../account.js';
import {t,locale} from '../i18n.js';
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
  #ui-root .bag-rides{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:8px}
  #ui-root .bag-rides:has(>button:nth-child(4)){grid-template-columns:repeat(4,minmax(0,1fr))}
  #ui-root .bag-rides [data-act=rocket]{background:#e8e4ff;border-color:#b8ade7}
  @media(max-width:650px){#ui-root .bag-rides:has(>button:nth-child(4)){grid-template-columns:repeat(2,minmax(0,1fr))}}
  #ui-root .bag-rides button{width:auto;min-width:0;display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;background:#e1efea;border:1px solid #9fbdbb;color:#183e48;padding:8px 3px;border-radius:14px;font:bold 17px var(--f-body)}
  #ui-root .bag-rides [data-act=car]{order:1;background:#ffe4b2;border-color:#e7b676}
  #ui-root .bag-rides [data-act=submarine]{order:2;background:#d9eafa}
  #ui-root .bag-rides span{font-size:14px;padding:5px 9px;margin:0}
  #ui-root .bag-garage{margin:0 0 10px;color:#294357;font:600 16px var(--f-body);background:#fdf8e9;border-radius:12px}
  #ui-root .bag-garage summary{cursor:pointer;padding:13px 10px;min-height:44px;box-sizing:border-box}
  #ui-root .bag-garage div{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;padding:4px}
  #ui-root .bag-garage button{border:2px solid transparent;border-radius:12px;min-height:44px;min-width:44px;flex:1 1 68px;color:#183e48;background:#fff;font:600 14px var(--f-body);padding:3px}
  #ui-root .bag-garage svg{width:62px;height:41px;display:block;margin:auto}
  #ui-root .bag-garage button[aria-pressed=true]{border-color:#196967;box-shadow:inset 0 0 0 2px white,0 0 0 1px #196967}
  #ui-root .bag-garage .car-models{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(88px,100%),1fr))}
  #ui-root .bag-garage .car-models button{overflow-wrap:anywhere;min-width:0}
  @media(max-width:540px){#ui-root .bag-rides button{flex-direction:column;font-size:14px;overflow-wrap:anywhere}#ui-root .bag-rides span{font-size:13px;padding:3px 7px}#ui-root .bag-rides svg{width:27px;height:27px}#ui-root .bag-garage button{font-size:13px}}
  `;
  const rides=document.createElement('div');rides.className='bag-rides';rides.innerHTML=buttons;
  host.append(style,rides);
  const car=rides.querySelector('[data-act=car]');
  if(!car)return;
  const panel=document.createElement('details');panel.className='bag-garage';
  const title=document.createElement('summary'),body=document.createElement('div'),colors=document.createElement('div');
  body.className='car-models';
  const stats=document.createElement('div'),hint=document.createElement('div');
  stats.style.cssText='padding:10px;background:#234656;color:#fff;border-radius:10px;font-variant-numeric:tabular-nums';
  hint.style.cssText='padding:8px 12px;font-size:14px;line-height:1.35';
  hint.textContent=t('drive.help','Select a car to equip it. Steer left or right. Push forward to accelerate, back to brake or reverse. Hold Drift or Space in a turn to slide, then release and countersteer. Start from rest to time {test}. Stop facing along a World road and press Race or Shift. Pass each gate in order. Press End or Shift to quit.',{test:launchLabel()});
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
  function draw(){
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
