// One foreground activity at a time. Music and bracelet-making can coexist
// with a campfire. Each extension owns its props and input lifetime.
import {G,emit} from '../../../core.js';
import {locale} from '../../../i18n.js';
const say=(en,es)=>locale.startsWith('es')?es:en;
const entries=[
  ['campfirePlay',()=>import('./campfirePlay.js'),'Fire kit','Fogata','Toast solo or start a cookout with your private party.','Tuesta nubes o cocina en tu grupo privado.','#f9ddbc','M24 3C26 15 13 14 17 24Q10 22 11 15C-2 39 22 44 32 37S46 18 32 12Q34 21 29 22Q32 11 24 3Z','M22 39Q12 32 25 21Q25 27 30 29Q33 35 22 39Z'],
  ['pocketMusic',()=>import('./pocketMusic.js'),'Keyboard','Teclado','Play piano, carillon or organ with touch or keys.','Toca el piano, carillón u órgano.','#e7def6','M2 10H46V38H2ZM5 16V35H11V16ZM13 16V35H19V16ZM21 16V35H27V16ZM29 16V35H35V16ZM37 16V35H43V16Z','M10 16h4v11h-4ZM18 16h4v11h-4ZM34 16h4v11h-4Z'],
  ['blockPlay',()=>import('./blockPlay.js'),'Blocks','Bloques','Build on a personal board. Undo and try again.','Construye en tu tablero y deshaz cambios.','#d7e9ed','M4 22L15 17L25 22L14 28ZM4 24L13 30V42L4 36ZM15 30L25 24V36L15 42ZM26 21L35 16L44 21L35 27ZM27 24L34 29V40L27 36ZM36 29L44 24V35L36 40Z','M14 9L24 4L34 9L24 15ZM14 11L23 17V25L14 20ZM25 17L34 11V20L25 25Z'],
  ['handcraft',()=>import('./handcraft.js'),'Bead box','Cuentas','Design and wear a string of beads.','Diseña y luce tu pulsera de cuentas.','#fae1dd','M24 6a18 18 0 1 0 .01 0M24 12a12 12 0 1 1-.01 0','M24 1l6 7-6 7-6-7ZM8 17l6 7-6 7-6-7ZM40 17l6 7-6 7-6-7ZM24 33l6 7-6 7-6-7Z'],
  ['kitePlay',()=>import('./kitePlay.js'),'Kite','Cometa','Drag to steer and lift. Tap for a loop.','Arrastra para volar. Toca para hacer un giro.','#cbe9ec','M7 19L24 3L42 15L29 34ZM28 33Q31 40 15 40L5 36Q22 53 31 35Z','M24 3L29 34L7 19Z'],
  ['foragePlay',()=>import('./foragePlay.js'),'Wisp lantern','Farol','Follow the glow and gather five wisps.','Sigue el resplandor y recoge cinco luces.','#e4edc8','M24 4Q28 20 43 24Q28 26 24 44Q21 27 5 24Q21 20 24 4Z','M10 3L12 9L18 11L12 13L10 19L8 13L2 11L8 9ZM38 29L41 35L47 37L41 39L38 45L36 39L30 37L36 35Z'],
  ['dancePlay',()=>import('./dancePlay.js'),'Dance shoes','Zapatos de baile','Switch moves with the action button. Walk to stop.','Cambia de paso con la acción. Camina para parar.','#f7dfc7','M24 4a5 5 0 1 1-.1 0M20 16L8 8L5 12L18 23L21 30L10 40L14 44L27 32L35 44L40 40L29 25L29 20L42 10L39 6L25 16Z','M8 24L10 28L14 30L10 32L8 36L6 32L2 30L6 28Z'],
  ['companionPlay',()=>import('./companionPlay.js'),'Pip’s star','Estrella de Pip','Throw a glowing star and build a bond with Pip.','Lanza una estrella y crea un vínculo con Pip.','#ffeed2','M6 10L18 17Q24 13 30 17L42 10L39 27Q36 42 24 42T9 27Z','M24 1L27 8L34 9L28 14L30 20L24 17L18 20L20 14L14 9L21 8Z'],
  ['bubblePlay',()=>import('./bubblePlay.js'),'Bubble wand','Varita de burbujas','Walk through bubbles. Blow on gold for a rainbow.','Cruza las burbujas. Sopla en dorado para un arcoíris.','#d7e4ff','M30 5a13 13 0 1 0 .1 0M30 10a8 8 0 1 1-.1 0M21 25L25 29L9 45L5 41Z','M10 7a5 5 0 1 0 .1 0M38 32a6 6 0 1 0 .1 0']
,['pocketGarden',()=>import('./pocketGarden.js'),'Pocket garden','Jardín de bolsillo','Plant, water and arrange wildflowers.','Planta, riega y ordena flores.','#e1efd7','M22 40V25H26V40Q39 39 43 25Q27 24 24 37Q19 24 4 25Q7 39 22 41Z','M24 5C28 -2 37 5 32 11C43 12 40 23 32 21C32 29 22 29 22 22C14 29 9 20 15 15C5 11 12 2 19 7Q21 0 24 5Z'],
  ['fieldNet',()=>import('./fieldNet.js'),'Field net','Red de campo','Aim at a nearby animal. Swing to identify it.','Apunta y atrapa para identificar.','#ccead7','M14 24L18 28L6 44L2 40ZM11 17Q12 2 29 3T45 18Q44 32 28 32T11 17ZM15 17Q15 7 29 7T41 18Q39 28 28 28T15 17Z','M18 12L34 27L36 24L20 10ZM23 26L38 11L35 9L20 23Z'],
  ['roundnetPlay',()=>import('./gladeSports.js'),'Roundnet','Red circular','Spike on green, chase the next ring.','Remata en verde y sigue el aro.','#fff0be','M2 30a22 10 0 1 0 44 0a22 10 0 1 0 -44 0M7 30a17 6 0 1 1 34 0a17 6 0 1 1 -34 0M8 36h4v8H8ZM36 36h4v8h-4Z','M17 10a8 8 0 1 0 16 0a8 8 0 1 0 -16 0'],
  ['trailRace',()=>import('./trailRace.js'),'Race flags','Banderas','Run eight gates. Beat your ghost.','Cruza ocho puertas y supera tu marca.','#fce1cc','M7 4H11V44H7ZM13 5H42L35 14L42 23H13Z','M13 5H22V14H13ZM22 14H31V23H22ZM31 5H40V14H31Z'],
  ['pocketHoops',()=>import('./pocketHoops.js'),'Basketball','Baloncesto','Free throws','Tiros libres','#ffe8c8','M24 3a21 21 0 1 0 0 42a21 21 0 1 0 0-42','M22 4h4v40h-4zM4 22h40v4H4zM10 9Q26 24 10 39L8 36Q21 24 8 12zM38 9Q22 24 38 39L40 36Q27 24 40 12z'],
];
const colors=['#ab4123','#674585','#206778','#963857','#175770','#416233','#913d22','#a35934','#354b86','#236848','#116750','#20445a','#8b3422','#333768','#82351e'];
const again=say('Could not open this item. Try again.','No se pudo abrir. Inténtalo de nuevo.');
const warn=text=>emit('toast',{kind:'info',text});
function theme(){
  if(document.getElementById('world-kit-style'))return;
  const style=document.createElement('style');style.id='world-kit-style';
  style.textContent=`
  #ui-root .mp-bag{width:min(780px,95vw);height:auto;max-height:90dvh}
  #ui-root .mp-bag .menu-body{display:block;overflow-y:auto;touch-action:pan-y;padding:clamp(10px,2.3vw,22px)}
  .gear-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  #ui-root .gear-grid button{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:94px;border:1px solid var(--world-line);background:#fffdf7;border-radius:15px;padding:12px;text-align:center;color:var(--world-ink);box-shadow:0 2px 0 #c6b99352}
  #ui-root .gear-grid button:is(:hover,:focus-visible,[aria-pressed=true]){background:var(--world-active);box-shadow:var(--world-focus)}
  #ui-root .gear-grid svg{flex:none;width:55px;height:55px;padding:8px;border-radius:50%;box-sizing:border-box}
  #ui-root .gear-grid b{font:700 20px/1.15 var(--f-display);display:block}
  #ui-root .gear-grid small{display:block;font:500 16px/1.2 var(--f-body);margin-top:4px}
  #ui-root .gear-grid button:disabled{opacity:.65}
  @media(max-width:510px),(max-height:520px){#ui-root .gear-grid button{min-height:72px;padding:6px 2px;overflow-wrap:anywhere}#ui-root .gear-grid b{font-size:15px}#ui-root .gear-grid small{font-size:13px}#ui-root .gear-grid{gap:5px}#ui-root .gear-grid svg{width:46px;height:46px}}
  `;
  document.head.append(style);
}
export function playKit(root,origin,ground,frame,options){
  const instances=new Map(),imports=new Map(),failures=new Map();
  let current=null,nearInside=false,loaded=false,px=0,pz=0;
  function load(id,fetch){
    // Only IDs from the static equipment catalog reach this loader.
    if(!imports.has(id)){
      const attempt=failures.get(id)||0;
      const request=attempt?import('./'+(id==='roundnetPlay'?'gladeSports':id)+'.js?retry='+attempt):fetch();
      imports.set(id,request.then(module=>{
      if(typeof module[id]!=='function')throw Error(id);
      return module[id];
    }).catch(err=>{imports.delete(id);failures.set(id,attempt+1);throw err}));
    }
    return imports.get(id);
  }
  function instance(id,factory){
    if(!instances.has(id))instances.set(id,factory(root,origin,ground,frame,options));
    return instances.get(id);
  }
  function stop(id){
    if(id===current)current=null;
    try{instances.get(id)?.clear()}catch(err){console.warn('Activity cleanup',id,err)}
  }
  function clear(){offer(0);for(const id of instances.keys())stop(id)}
  function active(id){return instances.get(id)?.active??(id==='dancePlay'&&current===id&&!!G.player.hum?.gest?.m&&!G.player.hum.gest.ending)}
  function launch(id,make,preset=0){
    if(active(id)){stop(id);return}
    if(current)stop(current);
    if(!['handcraft','pocketMusic','pocketGarden','pocketHoops'].includes(id))stop('campfirePlay');
    try{
      const activity=instance(id,make);
      activity.update(px,pz,nearInside);
      if((id==='pocketMusic'?activity.start(preset):activity.start())!==false&&id!=='campfirePlay')current=id;
    }catch(err){stop(id);console.warn('Activity start',id,err);warn(again)}
  }
  function build(host,resume){
    theme();
    const grid=document.createElement('div');grid.className='gear-grid';host.append(grid);
    let selection=0;
    // Keep the discovery tools first and preserve visual and keyboard order.
    const order=[10,11,12,13,4,0,1,2,9,3,5,6,7,8];
    for(const i of order){
      const [id,fetch,en,es,hint,ayuda,bg,shape,detail]=entries[i];
      const b=document.createElement('button');b.type='button';
      const enabled=!!active(id);b.setAttribute('aria-pressed',String(enabled));
      b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true" fill-rule="evenodd"><path d="'+shape+'" fill="'+colors[i]+'"/><path d="'+detail+'" fill="#ed9b35"/></svg><div><b></b><small></small></div>';
      b.firstChild.style.background=bg;
      b.querySelector('b').textContent=say(en,es);
      b.title=say(hint,ayuda);
      b.querySelector('small').textContent=enabled?say('Put away','Guardar'):say([G.sys.net?.live?'Cook':'Light','Play','Build','Make','Fly','Explore','Dance','Fetch','Blow','Plant','Identify','Spike','Race','Shoot'][i],['Encender','Tocar','Construir','Crear','Volar','Explorar','Bailar','Lanzar','Soplar','Plantar','Identificar','Rematar','Correr','Tirar'][i]);
      b.dataset.gear=id;
      grid.append(b);
      const caption=b.querySelector('small'),verb=caption.textContent;
      b.onclick=async()=>{
        const chosen=++selection;
        const available=()=>chosen===selection&&b.isConnected&&G.mode==='menu'&&G.menu==='bag'&&!G.sys.space&&G.sys.real?.activities===api;
        if(!available())return;
        if(!enabled&&nearInside&&!['handcraft','dancePlay','pocketMusic','pocketGarden','blockPlay','pocketHoops'].includes(id)){
          caption.textContent=say('Step outside','Sal al exterior');return;
        }
        b.disabled=true;caption.textContent=say('Loading…','Cargando…');
        let make;
        try{
          make=await load(id,fetch);
          caption.textContent=verb;
        }catch{
          caption.textContent=say('Tap to retry','Toca para reintentar');
          return;
        }finally{b.disabled=false}
        if(!available())return;
        resume(id);
        if(!enabled&&G.player.ride&&(G.player.ride.bike||G.player.ride.car)&&!['pocketHoops','pocketGarden','handcraft','pocketMusic','blockPlay'].includes(id))G.sys.mount?.dismount();
        launch(id,make);
      };
    }
  }
  let venue=0,keyboard=null;
  const post={id:'world_keyboard',kind:'sport',enabled:false,auto:false,radius:.35,label:'',use(){
    if(venue&&keyboard&&G.mode==='play'&&!G.sys.space&&G.sys.real?.activities===api)launch('pocketMusic',keyboard,venue);
  }};
  function offer(next){
    if(next!==venue){
      venue=next;
      if(!venue){
        post.enabled=false;
        if(G.focus===post)G.focus=null;
        const i=G.interactables.indexOf(post);
        if(i>=0)G.interactables.splice(i,1);
        return;
      }
      post.label=venue===1?say('Carillon','Carillón'):say('Pipe organ','Órgano');
      post.prompt=venue===1?say('Play bells','Tocar campanas'):say('Play organ','Tocar órgano');
      if(!keyboard)load(...entries[1].slice(0,2)).then(make=>keyboard=make).catch(()=>warn(again));
    }
    if(!venue||!keyboard)return;
    if(!post.enabled){G.interactables.push(post);post.enabled=true}
    const {x,y,z}=G.player.pos;
    Object.assign(post,{x:x+.65,y,z});
  }
  function update(x,z,inside,place=0){
    offer(current||active('campfirePlay')||G.uiHold?0:place);
    nearInside=inside;px=x;pz=z;
    if(!loaded){
      loaded=true;
      const [id,fetch]=entries.find(row=>row[0]==='handcraft');
      load(id,fetch).then(make=>instance(id,make)).catch(()=>{});
    }
    for(const [id,activity] of instances){
      if(id!=='handcraft'&&id!==current&&!(id==='campfirePlay'&&activity.active))continue;
      try{activity.update(x,z,inside);if(id===current&&(activity.active===false||id==='pocketMusic'&&G.mode==='play'||id==='dancePlay'&&!active(id)))current=null}
      catch(err){stop(id);instances.delete(id);console.warn('Activity update',id,err);warn(again)}
    }
  }
  const api={build,update,clear,get trailSpeed(){return current==='trailRace'?instances.get(current)?.speed||1:1},get busy(){return active('campfirePlay')||!!current}};
  return api;
}
