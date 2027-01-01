// Coordinates are quest visibility bounds, never completion triggers.
import {stations as gladeStations} from './worlds/earth/districts/gladeSportsData.js';
export const areaQuests=[
  ...gladeStations.map(({id,loc,name,es,hint,hintEs})=>({id,area:[...loc,180],name,es,hint,hintEs})),
  {id:'northstar_run',area:[39.24118,-120.140476,3600],name:'The last chair',es:'La última silla',
    hint:'Mira lost radio contact with Sol. Race through eight gates at Northstar · Backside Express to unlock Nightfall skis. Friends can join the same countdown in your room.',
    hintEs:'Mira perdió el contacto con Sol. Cruza ocho puertas en Northstar · Backside Express para ganar los esquís del ocaso. Tus amigos pueden salir contigo en la misma sala.'},
  {id:'northstar_light',area:[39.24118,-120.140476,3600],name:'A light for Mira',es:'Una luz para Mira',
    hint:'Boost through the amber stars at gates 2, 4 and 6. Collect them across runs to carry Mira’s lantern anywhere.',
    hintEs:'Acelera con las estrellas en las puertas 2, 4 y 6 en una o varias carreras. Lleva el farol de Mira por el mundo.'},
  {id:'northstar_gold',area:[39.24118,-120.140476,3600],name:'Sol’s challenge',es:'El reto de Sol',
    hint:'Hold downhill to gain speed. Finish in under 23 seconds to gild the lantern. Check your records in Passport.',
    hintEs:'Pulsa cuesta abajo para acelerar. Termina en menos de 23 segundos para dorar el farol. Consulta tus marcas en el pasaporte.'},
  {id:'big_c',area:[37.8721,-122.2578,1600],name:'Hike to the Big C',es:'Sube a la Gran C',
    hint:'Follow the trail up Charter Hill to the gold C.',hintEs:'Sigue el sendero de Charter Hill hasta la C dorada.'},
  {id:'tower_watch',area:[37.8721,-122.2578,1600],name:'See Berkeley from the Campanile',es:'Mira Berkeley desde el Campanile',
    hint:'Take the lift to the observation deck.',hintEs:'Toma el ascensor hasta el mirador.'},
  {id:'puma_pages',area:[-.62550645,-76.16010163,500],name:'The rain-washed book',es:'El libro bajo la lluvia',
    hint:'Finish the three trail stories and help Inés restore the field guide.',hintEs:'Completa las tres historias de los senderos y ayuda a Inés a restaurar la guía.',flag:'puma_bound'},
  {id:'puma_bird',area:[-.62550645,-76.16010163,500],name:'Identify the mystery bird',es:'Identifica el ave misteriosa',
    hint:'Meet Inés and compare three clues on the forest trails.',hintEs:'Busca a Inés y compara tres pistas de los senderos.',flag:'puma_identified'},
  {id:'puma_rhythm',area:[-.62550645,-76.16010163,500],name:'Pass the rhythm',es:'Pasa el ritmo',
    hint:'Echo Luz’s rhythm, then tap her reply for Nico.',hintEs:'Repite el ritmo de Luz y dale su respuesta a Nico.',flag:'puma_relay'},
  {id:'puma_seeker',area:[-.62550645,-76.16010163,500],name:'Hide and seek on the north trail',es:'El escondite en el sendero norte',
    hint:'Find Eva on the north trail.',hintEs:'Busca a Eva en el sendero norte.',flag:'puma_seeker'},
  {id:'ruby_run',area:[39.68837,-105.00383,340],name:'Race Ruby Hill',es:'Compite en Ruby Hill',
    hint:'Start skiing above the first flags. Ski all six gates in order.',hintEs:'Empieza antes de las primeras banderas. Pasa por las seis puertas en orden.'},
  {id:'ruby_duel',area:[39.68837,-105.00383,340],name:'Beat a skier’s time',es:'Supera el tiempo de otro esquiador',
    hint:'Enter a friend’s challenge before starting. Share your own best time after a run.',hintEs:'Introduce el reto de un amigo antes de salir. Comparte tu mejor tiempo después de esquiar.'}
];
export function nearby(real){
  if(!real?.visitorPosition||real.arrivalPending)return [];
  const {lat,lon}=real.visitorPosition();
  return areaQuests.filter(({id,area:[a,b,m]})=>
    (!id.startsWith('puma_')||Math.abs(lat+.625)*110574<500&&Math.abs(lon+76.161)*111313<500)&&
    111320*Math.hypot(lat-a,(lon-b)*Math.cos(a*Math.PI/180))<=m);
}

// Report straight-line bearings only. Never move the player or mark a visit.
export function nextStep(q,real,quests,es,npcs=[]){
  const f=quests.flags||{},here=real.visitorPosition();
  const say=(en,spanish)=>es?spanish:en;
  function target(lat,lon,label,text,progress=''){
    const north=(lat-here.lat)*110574,east=(lon-here.lon)*111313*Math.cos(lat*Math.PI/180);
    const d=Math.round(Math.hypot(north,east));
    const points=es?['N','NE','E','SE','S','SO','O','NO']:['N','NE','E','SE','S','SW','W','NW'];
    const bearing=points[(Math.round(Math.atan2(east,north)*4/Math.PI)+8)%8];
    return {text,lead:[progress,label,d<=2?say('Here','Aquí'):d+' m '+bearing].filter(Boolean).join(' · ')};
  }
  function person(name,x,z,text,progress){
    const id='puma_'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const npc=npcs.find(n=>n.id===id);
    const [lat,lon]=npc?real.visitorCoords(npc.x,npc.z):[-.625-z/110574,-76.161+x/111313];
    return target(lat,lon,name,text,progress);
  }
  if(q.id==='big_c')return target(37.87458,-122.24962,'Big C',
    say('Follow the path up Charter Hill. Stand on the ground beside the gold C.','Sube por el sendero de Charter Hill. Pisa el suelo junto a la C dorada.'));
  if(q.id==='tower_watch')return target(37.872144,-122.257855,say('North door','Puerta norte'),
    say('Enter on the north side. Take the lift, then climb the last 38 steps to the bells.','Entra por el norte. Toma el ascensor y sube los últimos 38 escalones hasta las campanas.'));
  if(q.id==='puma_pages'){
    const trails=[f.puma_identified,f.puma_relay,f.puma_seeker].filter(Boolean).length;
    if(trails<3)return {text:es?q.hintEs:q.hint,lead:trails+say('/3 trail stories','/3 historias')};
    if(!f.puma_pages_start)return person('Inés',99,53,say('Ask about the missing pages.','Pregunta por las páginas perdidas.'),'0/2');
    if(!f.puma_leaf_page)return person('Sol',49,49,say('Restore the drawing on the west trail.','Recupera el dibujo al oeste.'),f.puma_sound_page?'1/2':'0/2');
    if(!f.puma_sound_page)return person('Omar',151,49,say('Compare the sounds on the east trail.','Compara los sonidos al este.'),'1/2');
    return person('Inés',99,53,say('Choose the cover at the crossing.','Elige la portada en el cruce.'),'2/2');
  }
  if(q.id==='puma_bird'){
    const clues=[['puma_gold','Leo',99,26],['puma_tail','Paz',124,49],['puma_beak','Teo',76,51]];
    const left=clues.filter(([flag])=>!f[flag]);
    const count=(3-left.length)+say('/3 clues','/3 pistas');
    if(!quests.active?.sq_tiputini)return person('Inés',99,53,say('Find the red jacket at the crossing and take the case.','Busca la chaqueta roja en el cruce y acepta el caso.'),count);
    if(!left.length)return person('Inés',99,53,say('Return to the crossing and identify the bird.','Vuelve al cruce e identifica el ave.'),count);
    const [,name,x,z]=left[0];
    return person(name,x,z,say('Compare the remaining accounts in any order.','Compara las pistas que faltan en cualquier orden.')+' '+left.map(c=>c[1]).join(' · '),count);
  }
  if(q.id==='puma_rhythm'){
    if(f.puma_echo)return person('Nico',101,98,say('Tap back the reply Luz gave you.','Repite la respuesta de Luz.'),'2/3');
    if(f.puma_signal)return person('Luz',99,149,say('Repeat Nico’s rhythm at the next crossing.','Repite el ritmo de Nico en el siguiente cruce.'),'1/3');
    return person('Nico',101,98,say('Listen for a signal by the white post and tap it back.','Escucha la señal junto al poste blanco y repítela.'),'0/3');
  }
  if(q.id==='puma_seeker'){
    if(f.puma_found)return person('Eva',99,-12,say('Repeat Raúl’s secret phrase to Eva.','Repite la frase secreta de Raúl a Eva.'),'2/3');
    if(f.puma_seek)return {text:say('Follow the trail north from Eva to the next crossing. Tell Raúl who sent you.','Desde Eva, sigue el sendero al norte hasta el cruce. Dile a Raúl quién te envió.'),lead:'1/3 · Raúl'};
    return person('Eva',99,-12,say('Ask Eva for a hint near the north trail.','Pídele una pista a Eva cerca del sendero norte.'),'0/3');
  }
  if(q.id.startsWith('glade_'))return target(...q.area.slice(0,2),es?q.es:q.name,es?q.hintEs:q.hint);
  if(q.id.startsWith('northstar_')||q.id==='ruby_run')return target(...q.area.slice(0,2),say('Start','Salida'),es?q.hintEs:q.hint);
  return {text:es?q.hintEs:q.hint};
}
