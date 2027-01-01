// Fictional visitors near public approaches. Offsets are metres east/south
// from each anchor, checked against the same OpenFreeMap tiles as the game.
// The conversation service imports this plain data without loading Three.
import {t,locale} from '../../../i18n.js';
const campusHosts={
  white_rina:['farmWalk','Encuadernadora','¿Me sujetas esta punta? Si se moja, la tinta se corre.'],
  broad_tomas:['royceWalk','Estudiante de escultura','Mira por aquí. ¿Cuánto cielo cabe en el hueco?'],
  quad_luz:['farmWalk','Guía de bienvenida','¿Primera vez en Stanford? Con una vuelta te lo enseño.'],
  quad_otto:['farmWalk','Dibujante','Otra vez me he quedado sin lápiz dorado.'],
  quad_imani:['farmWalk','Cronista de la promoción','¿Qué guardarías en una cápsula del tiempo?'],
  quad_tao:['farmWalk','Club de escultura','¡No te muevas! Estoy practicando las manos.'],
  green_nela:['farmWalk','Coleccionista de mapas','Perdí el marcapáginas en un atlas. He acotado la búsqueda a dos continentes.'],
  royce_anouk:['royceWalk','Estudiante de arquitectura','¿Ves la diferencia entre las torres?'],
  royce_basil:['royceWalk','Organizador de grupos de estudio','Mi grupo se ha dividido en dos otra vez.'],
  powell_ivo:['royceWalk','Grabador','¿Tengo tinta en la nariz? Es del búho.']
};
function guide(id,name,title,east,south,base,height,skin,style,color,top,extras,...line){
  const person={id,name,title,east,south,base,height,skin,style,color,top,extras,line};
  const host=campusHosts[id];
  if(host){
    person.circle=host[0];
    person.reference=host[0]==='farmWalk'?'https://www.stanford.edu/life/visit':'https://www.library.ucla.edu/visit/locations/powell-library/';
    person.sketch=id==='quad_otto'||id==='royce_anouk';
    if(locale.startsWith('es')){person.title=host[1];line[0]=host[2];}
  }
  return person;
}
// Fictional hosts use local coordinates relative to the street doors.
function neighbor(id,name,x,z,floorId,base,height,skin,style,color,top,extra,trim,title,hello,ask,answer){
  const floorBuilding=id.split('_')[0];
  const yaw={scaleai:.780107,brannan888:.777586,brannan999:-2.36155}[floorBuilding];
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return {...guide(id,name,title,x*c+z*s,z*c-x*s,base,height,skin,style,color,top,[extra],hello,answer),
    trim,floorBuilding,floorId,facing:yaw-Math.sign(x)*1.15,
    replies:[{key:'local',text:ask,answer:1},{text:t('soma.bye','Thanks!')}]};
}
// Original fictional colleagues, never a directory of real staff.
// Alex is an Asian team member. Wardrobe choices are personal to each character.
// Door-local metres in the public F1 lobby, all on the street side of the gates.
// Keep the entire cast in people for the conversation service. Only the
// selected three reach campusHosts.add and the animated wardrobe.
const townsendTeam=[
  {...neighbor('scaleai_crew_alex','Alex',-3.8,-6.4,'F1','M',1.75,'#d6a17c','short','#28202a','#23526a','glasses','#ffd269',
    'Project lead','I’m here to deliver results. Today that means getting the captions right before the demo.',
    'Which caption?','The bus said ‘Townsend.’ Our first draft said ‘town’s end.’ That’s a pretty dramatic commute.'),facing:2.3509},
  neighbor('scaleai_crew_andy','Andy',-7.1,-3.25,'F1','M',1.86,'#815237','curly','#433233','#864f3b','backpack','#96deca',
    'Audio editor','I brought half a sound studio to record this lobby.',
    'What did you catch?','Nine perfect seconds of room tone and Claire opening a very ambitious bag of chips.'),
  neighbor('scaleai_crew_claire','Claire',7.65,-7.05,'F1','F',1.68,'#c98968','bun','#612e20','#453e86','satchel','#ffb588',
    'Producer','Andy needs silence for ten seconds. I’m timing my lunch.',
    'Did it work?','We got a clean take. Now he wants the crunch for a sound effect.'),
  neighbor('scaleai_crew_indu','Indu',-7.1,-3.25,'F1','F',1.79,'#a6684d','braid','#251e28','#146858','glasses','#ffe19d',
    'Language specialist','I’ve been collecting verbs for how these doors open.',
    'Slide?','Exactly. Somebody suggested ‘part majestically.’ Lovely, but it wouldn’t fit the button.'),
  neighbor('scaleai_crew_daniel','Daniel',7.65,-7.05,'F1','M',1.61,'#eed0b1','short','#844f38','#984353','satchel','#a9ddf3',
    'Designer','I’m checking how our badges look through the front glass.',
    'Why from outside?','From the desk they’re perfect. From Townsend my name looked like a tiny barcode.'),
  neighbor('scaleai_crew_john','John',-7.1,-3.25,'F1','M',1.72,'#b57452','messy','#4a3021','#315786','glasses','#e6c19a',
    'Test engineer','My demo runs perfectly until I say ‘watch this.’',
    'What do you say now?','‘Please enjoy the next few seconds of uncertainty.’'),
  neighbor('scaleai_crew_colby','Colby',7.65,-7.05,'F1','F',1.83,'#734831','ponytail','#231c23','#b25528','backpack','#ffe8bb',
    'Illustrator','I sketched the lobby from memory and forgot the planters.',
    'How did you notice?','I came back to check the light and walked straight into a leaf.'),
  neighbor('scaleai_crew_william','William',-7.1,-3.25,'F1','M',1.65,'#dbab83','bun','#28202a','#34464f','satchel','#acd385',
    'Analyst','I timed the walk from the door to the desk.',
    'How long?','Depends whether Tommy has a new story. I’ve got two very different averages.'),
  neighbor('scaleai_crew_lucy','Lucy',7.65,-7.05,'F1','F',1.76,'#a97557','short','#433233','#744d7a','glasses','#ffcea5',
    'Editor','We’re cutting the welcome message down to one line.',
    'What survived?','‘Hi.’ The committee is still considering the exclamation mark.'),
  neighbor('scaleai_crew_nell','Nell',-7.1,-3.25,'F1','F',1.58,'#d6a17c','curly','#612e20','#346379','satchel','#ffc36b',
    'Operations planner','I scheduled a walking meeting. Everyone met at a different planter.',
    'What’s the fix?','Next time I’ll say ‘the one on your right as you come in.’'),
  neighbor('scaleai_crew_george','George',7.65,-7.05,'F1','M',1.69,'#815237','short','#251e28','#733d36','glasses','#e7be84',
    'Data specialist','I’ve got a whole folder of photos of empty chairs.',
    'Why empty chairs?','We’re teaching a counter to tell occupied from available. My backpack keeps winning a seat.'),
  neighbor('scaleai_crew_mara','Mara',-7.1,-3.25,'F1','F',1.80,'#c98968','long','#844f38','#804765','backpack','#95dacc',
    'Researcher','I’m trying to tell sunlight from glare in a set of photos.',
    'Any luck?','I picked a very shiny lobby to think about it.'),
  neighbor('scaleai_crew_kit','Kit',7.65,-7.05,'F1','M',1.62,'#a6684d','spiky','#4a3021','#28605b','satchel','#edb899',
    'Equipment coordinator','Somebody returned a cable labeled ‘important.’',
    'Did it help?','It narrowed things down to every cable in the bag.'),
  neighbor('scaleai_crew_rae','Rae',-7.1,-3.25,'F1','F',1.73,'#eed0b1','bun','#231c23','#365589','glasses','#f3d65c',
    'Accessibility tester','I’m listening to the welcome screen with my eyes closed.',
    'What did you hear?','‘Button, button, button.’ Now each one says what it does.'),
  neighbor('scaleai_crew_dario','Dario',7.65,-7.05,'F1','M',1.84,'#b57452','curly','#28202a','#aa563b','satchel','#bfe4f4',
    'Localization editor','I’m translating ‘right’ and I’ve already run out of context.',
    'Which right?','Correct. Or the other way from left. That’s the problem.'),
  neighbor('scaleai_crew_vera','Vera',-7.1,-3.25,'F1','F',1.66,'#734831','ponytail','#433233','#534777','glasses','#f2c99a',
    'Print designer','I’m matching that planter green on paper.',
    'Close enough?','Under these lights, yes. On the sidewalk it turns into split pea soup.'),
  neighbor('scaleai_crew_otis','Otis',7.65,-7.05,'F1','M',1.77,'#dbab83','short','#612e20','#355a43','backpack','#f9da9a',
    'Support specialist','I picked the desk as our meeting point. Easy to describe.',
    'Everyone here?','Somebody joined a video call called ‘The Desk.’ I’m going to bring them along on my phone.'),
  neighbor('scaleai_crew_pia','Pia',-7.1,-3.25,'F1','F',1.59,'#a97557','braid','#251e28','#903949','satchel','#f0cf77',
    'Copywriter','We needed a friendlier error message.',
    'What did you write?','‘Your work is safe. Try again.’ I took out the part where the computer blamed the weather.'),
  neighbor('scaleai_crew_remy','Remy',7.65,-7.05,'F1','M',1.70,'#d6a17c','messy','#844f38','#35435e','glasses','#98cae2',
    'Demo builder','I packed two backup adapters for the demo.',
    'Feeling ready?','Absolutely. As soon as I go back for the laptop.'),
  neighbor('scaleai_crew_bess','Bess',-7.1,-3.25,'F1','F',1.81,'#815237','short','#4a3021','#225c70','satchel','#efaa8e',
    'Photo editor','I’m checking reflections in a street photo.',
    'Find anything?','My own elbow in three different windows. Quite a debut.'),
  neighbor('scaleai_crew_hugo','Hugo',7.65,-7.05,'F1','M',1.63,'#c98968','long','#231c23','#6b4837','glasses','#9ee0b7',
    'Sound designer','Listen for the gap between the door sliding and the bus going by.',
    'What’s in the gap?','Usually my phone ringing.'),
  neighbor('scaleai_crew_iris','Iris',-7.1,-3.25,'F1','F',1.74,'#a6684d','curly','#28202a','#a94833','backpack','#faf0af',
    'Workshop host','My icebreaker is to draw your commute without lifting your pen.',
    'How did yours go?','I changed buses twice. It looks like a pretzel.'),
  neighbor('scaleai_crew_solene','Solene',7.65,-7.05,'F1','F',1.85,'#eed0b1','bun','#433233','#565386','satchel','#fad28a',
    'Interface designer','I’m comparing two shades of blue on my screen.',
    'Which one won?','We went outside and they both turned gray. Back to the desk.'),
  neighbor('scaleai_crew_amos','Amos',-7.1,-3.25,'F1','M',1.67,'#b57452','short','#612e20','#436357','glasses','#e2bda0',
    'Documentation writer','I’m trying out the directions I wrote for a first visit.',
    'How far did you get?','Line one says ‘come in through the glass doors.’ So far, flawless.'),
  neighbor('scaleai_crew_zola','Zola',7.65,-7.05,'F1','F',1.78,'#734831','ponytail','#251e28','#864d71','satchel','#a7dcff',
    'Quality reviewer','I found the same typo in three versions of a demo.',
    'How did it spread?','Someone named the original ‘perfect copy.’ We all believed them.')
];
function townsendArrival(people){
  // A fresh visit samples Pacific time once. No timer can swap a person
  // during a conversation, a floor change or a support remount.
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',
    year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'}).formatToParts(new Date());
  const date=Object.fromEntries(parts.map(p=>[p.type,Number(p.value)]));
  const day=Date.UTC(date.year,date.month-1,date.day)/86400000;
  const shift=date.hour<12?0:date.hour<16?1:2;
  const first=1+2*((day*5+shift)%((townsendTeam.length-1)/2));
  const regulars=people.filter(p=>!p.id.startsWith('scaleai_crew_'));
  return regulars.concat(townsendTeam[0],townsendTeam[first],townsendTeam[first+1]);
}
// Fictional street conversations. Routes use the public east sidewalk,
// with the existing short-arc obstruction checks and shared rig limit.
function thirdWalk(id,name,offset,color,message,phase=1){
  return {...guide('third_'+id,name,t('third.walker','Neighbor'),-.45,offset,'S',1.65+phase*.022,
    ['#bd7657','#855039','#edb58d'][phase%3],['bun','messy','short'][phase%3],
    '#39302e',color,[phase%2?'satchel':'backpack'],message),walk:[8,.53,1.06,phase]};
}
// Fictional visitors. Keep the stair axes clear. The host system checks
// each post against current roads, walk support and solid contacts.
// royal.khs.go.kr/ROYAL/contents/R701000000.do • dpm.org.cn/explore/building/236439.html
function courtyard(prefix,place,lat,lon,notes){
  const positions=[[-5,-4],[6,-7],[-8,-5],[9,-9],[-12,-13],[14,-15],[-16,-14],[17,-16],[-11,4],[9,3],[-15,6],[14,5],[-20,-7],[21,-6]];
  // Keep the rank stones and ascent lanes free while distributing
  // the court group along the full northward approach.
  if(prefix==='geunjeongcourt')positions.splice(0,8,
    [-4,-4],[2,-7],[-5,-23],[3,-26],[-14,-33],[11,-36],[-17,-14],[17,-16]);
  return {place,lat,lon,localOnly:true,palaceCourt:true,people:notes.map(([name,title,hello,detail],i)=>{
    const [x,z]=positions[i];
    const p=guide(prefix+'_'+i,name,title,x,z,i%3?'F':'M',1.59+i%6*.045,
      ['#c18c67','#ad7657','#e1ac84','#986344'][i%4],['short','bun','long','short','long'][i%5],
      i%3?'#251d20':'#46352a',['#264f65','#894447','#235e51','#825c37','#504a76'][i%5],
      i%2?['backpack']:['glasses'],hello,detail);
    // Keep the central view and the two lines of stone rank markers clear.
    // The palace surfaces already include the height of the paving.
    if((i>=4&&i<=7)||i>=12){
      p.walk=[i>=12?11:7,.54,.82+(i%4)*.095,(i*3.81)%16];
      p.walkLift=0;
    }else p.fixedPost=true;
    return {...p,replies:[{key:'more',text:'Tell me more.',answer:1},{text:'Enjoy your visit.'}]};
  })};
}
// Fictional docents on the public sides of the exhibit rails.
// https://www.sfzoo.org/daily-animal-experiences/
// https://www.sfzoo.org/animals-exhibits/a-to-z/magellanic-penguin/
// https://www.sfzoo.org/animals-exhibits/a-to-z/chilean-flamingo/
function zooDocent(person,lines,questions){
  const es=locale.startsWith('es'),pick=pair=>pair[es?1:0];
  const [id,name,x,z,base,height,skin,hair,extras]=person;
  return {...guide(id,name,es?'Guía del zoológico':'Zoo docent',x,z,base,height,skin,hair,
    '#392d29','#34684e',extras,...lines.map(pick)),facing:.2,trim:'#e6bd69',fixedPost:true,
    replies:[...questions.map((q,i)=>({key:'ask'+i,text:pick(q),answer:i+1})),
      {text:es?'¡Gracias!':'Thanks!'}]};
}
// Fictional passenger, set back from the door approach at stop 16434.
// https://www.sfmta.com/stops/skyline-blvd-sloat-blvd-16434
// https://www.sfmta.com/routes/18-46th-avenue
// https://www.sfmta.com/routes/58-lake-merced
function skylinePassenger(){
  const es=locale.startsWith('es');
  const rider=guide('skyline_ren','Ren',es?'Pasajero de Muni':'Muni rider',0,0,'M',1.72,
    '#a97454','short','#28222b','#b34f2e',['backpack'],
    es?'Yo espero el 18. ¿Vas a Stonestown o a Daly City?':'I’m waiting for the 18. Are you headed to Stonestown or Daly City?',
    es?'Aquí el 18 va a Stonestown. La siguiente parada es Lake Merced y Lakeshore.':'The 18 here goes to Stonestown. Lake Merced and Lakeshore is the next stop.',
    es?'Busca el 58 hacia Daly City. Pasa por la estación de BART de Daly City.':'Look for the 58 toward Daly City. It stops at Daly City BART.',
    es?'Esta es la parada 16434. Fíjate en el destino porque el 58 del otro lado va a Stonestown.':'This is stop 16434. Check the destination. The 58 on the other side goes to Stonestown.');
  return {...rider,fixedPost:true,facing:1.12,trim:'#f3ca86',replies:[
    {key:'mall',text:'Stonestown',answer:1},
    {key:'bart',text:'Daly City BART',answer:2},
    {key:'stop',text:es?'¿Qué parada es?':'Which stop is this?',answer:3},
    {text:es?'¡Gracias!':'Thanks!'}
  ]};
}
// Fictional birder. Species references in flamingoLake.js.
function mercedBirder(){
  const es=locale.startsWith('es');
  const person=guide('merced_sol','Sol',es?'Observadora de aves':'Birdwatcher',0,0,'F',1.68,
    '#965c3f','short','#28222b','#407165',['backpack','glasses'],
    es?'En invierno busco achichiliques occidentales. ¿Quieres saber cómo reconocerlos?':'I look for western grebes here in winter. Want to know how to spot one?',
    es?'Busca la coronilla oscura y el pico largo y amarillo.':'Look for a dark cap and a long, pointed yellow bill.',
    es?'En invierno vienen al lago Merced. Muchos crían en lagos más grandes del interior.':'They spend winters here on Lake Merced. Many breed on larger lakes inland.',
    es?'Busca las gallaretas americanas al este, junto a la orilla arenosa. Tienen el pico blanco y crían en este lago.':'Look east along the sandy bank for American coots. They have white bills and breed here on the lake.');
  return {...person,fixedPost:true,facing:2.9,replies:[
    {key:'id',text:es?'¿Cómo los identifico?':'How can I tell?',answer:1},
    {key:'when',text:es?'¿Cuándo vienen?':'When do they visit?',answer:2},
    {key:'coot',text:es?'¿Qué otras aves hay?':'What else lives here?',answer:3},
    {text:es?'¡Gracias!':'Thanks!'}]};
}
// Fictional guides at the Guardian's House. Historical references:
// Peru Ministry of Culture solar alignment study in waypoint.js and
// https://whc.unesco.org/en/list/274/ (terraces and mountain forests).
function ridgeGuides(es){
  const lina=guide('llaqta_lina','Lina',es?'Guía de la llaqta':'Citadel guide',-3.8,1.22,'F',1.63,
    '#a66443','short','#291e23','#af493d',['backpack'],
    es?'¿Ves ese muro curvo entre los techos? Imagina el primer rayo de junio.':'See that curved wall among the roofs? Imagine the first light of June.',
    es?'En el solsticio de junio, el sol sale frente a la ventana noreste del Templo del Sol. Aquí es invierno.':'At the June solstice the sun rises in line with the northeast window of the Temple of the Sun. That’s winter here.',
    es?'Sigue con la vista un andén. Los incas convirtieron una ladera empinada en franjas de tierra para cultivar.':'Trace one terrace with your finger. Inca builders turned a steep slope into narrow strips of soil people could farm.');
  const ivo=guide('llaqta_ivo','Ivo',es?'Observador de aves':'Birdwatcher',4.3,-1.37,'S',1.73,
    '#985937','short','#27212a','#326659',['glasses','backpack'],
    es?'Cierra los ojos. ¿Oyes un silbido que termina en un trino?':'Close your eyes. Hear a whistle that breaks into a trill?',
    es?'Busca el gorrión de collar rufo. La franja canela en la nuca lo delata cuando gira la cabeza.':'Look for a rufous-collared sparrow. When it turns its head, watch for a rusty band across its neck.',
    es?'El bosque de nubes también forma parte del santuario. La orquídea wakanki tiene flores de color naranja intenso.':'The cloud forest is part of the sanctuary too. Look for the brilliant orange flowers of the wakanki orchid.');
  return [lina,ivo].map((person,i)=>({...person,replies:[
    {key:'watch',text:i?(es?'¿Qué ave es?':'Which bird?'):(es?'¿Por qué junio?':'Why June?'),answer:1},
    {key:'land',text:i?(es?'¿Y el bosque?':'What about the forest?'):(es?'¿Y los andenes?':'What about the terraces?'),answer:2},
    {text:es?'¡Gracias!':'Thanks!'}]}));
}
export const visitorGroups=[
  {place:'Machu Picchu',lat:-13.165647,lon:-72.544969,people:ridgeGuides(locale.startsWith('es'))},
  {place:'North Lake Merced',lat:37.726858,lon:-122.500159,people:[mercedBirder()]},
  {place:'Skyline & Sloat',lat:37.733583,lon:-122.497057,people:[skylinePassenger()]},
  // Fictional guide. https://www.sfzoo.org/animals-exhibits/a-to-z/chacoan-peccary/
  {place:'Chacoan peccary',lat:37.732538,lon:-122.49977,people:[
    zooDocent(['sfzoo_rosa','Rosa',0,0,'F',1.7,'#a46b49','short',['glasses']],[
      ['Watch the snout. That Chacoan peccary is rolling a cactus pad!',
       '¡Mira el hocico! Ese pecarí del Chaco está haciendo rodar una penca de cactus.'],
      ['Rolling the pad knocks off the spines. A clever way to get a snack!',
       'Al rodar, la penca pierde las espinas. ¡Qué manera de preparar la merienda!'],
      ['They live in the Gran Chaco of South America. Their stiff hair protects them in thorny scrub.',
       'Viven en el Gran Chaco de Sudamérica. Su pelo duro los protege de los arbustos espinosos.']
    ],[['Why roll it?','¿Por qué la hace rodar?'],['Where do they live?','¿Dónde viven?']])
  ]},
  // Fictional guide. https://www.sfzoo.org/animals-exhibits/a-to-z/grizzly-bear/
  {place:'Hearst Grizzly Gulch',lat:37.732772,lon:-122.498704,people:[
    zooDocent(['sfzoo_nell','Nell',0,0,'F',1.68,'#985f45','short',['glasses']],[
      ['Meet Kachina and Kiona. The sisters came here from Montana in 2004.',
       'Te presento a Kachina y Kiona. Las hermanas llegaron de Montana en 2004.'],
      ['Look just behind their heads. That hump is muscle. It helps them dig for roots.',
       'Mira detrás de la cabeza. Esa joroba es músculo. Les ayuda a desenterrar raíces.'],
      ['They were orphaned as cubs and kept finding food near people. The zoo gave them a home.',
       'Quedaron huérfanas de pequeñas y buscaban comida cerca de la gente. El zoológico las acogió.']
    ],[['What’s that hump?','¿Qué es esa joroba?'],['Why did they come here?','¿Por qué vinieron?']])
  ]},
  // Fictional guide. https://www.sfzoo.org/animals-exhibits/a-to-z/pink-backed-pelican/
  {place:'Eagle Island',lat:37.732704,lon:-122.499353,people:[
    zooDocent(['sfzoo_jules','Jules',0,0,'M',1.74,'#a76b48','short',['glasses']],[
      ['Watch the pink-backed pelicans near the island. See one dip its bill?',
       'Mira los pelícanos rosados junto a la isla. ¿Ves cómo meten el pico en el agua?'],
      ['The pouch scoops up fish and water. Out goes the water, then down goes the whole fish!',
       'La bolsa recoge peces y agua. ¡Primero sale el agua y luego se tragan el pez entero!'],
      ['Look up! These pelicans build their nests in trees.',
       '¡Mira arriba! Estos pelícanos hacen sus nidos en los árboles.']
    ],[['How do they eat?','¿Cómo comen?'],['Where do they nest?','¿Dónde anidan?']])
  ]},
  // Fictional docent. See zooBongo.js for the zoo species account.
  {place:'Eastern mountain bongo',lat:37.731421,lon:-122.502467,people:[
    zooDocent(['sfzoo_ines','Inés',0,0,'F',1.71,'#955f44','short',['glasses']],[
      ['See the white stripes? These are eastern mountain bongos. Watch those big ears!',
       '¿Ves las rayas blancas? Son bongos de montaña. ¡Mira esas orejas!'],
      ['Both males and females have horns. Look how they spiral back over the ears.',
       'Tanto los machos como las hembras tienen cuernos. Fíjate cómo se curvan hacia atrás en espiral.'],
      ['They live in mountain forests in Kenya. They’re critically endangered.',
       'Viven en bosques de montaña en Kenia. Están en peligro crítico de extinción.']
    ],[['Which ones have horns?','¿Cuáles tienen cuernos?'],['Where do they live?','¿Dónde viven?']])
  ]},
  // Fictional guide to the former hippo exhibit.
  // https://cincinnatizoo.org/wp-content/uploads/2023/01/CZBG_AnnualReport_2021-22.pdf#page=11
  {place:'Hippo pool',lat:37.731526,lon:-122.501374,people:[
    zooDocent(['sfzoo_cam','Cam',.55,.31,'M',1.76,'#9a6645','short',['glasses']],[
      ['Ever heard of Bruce the hippo? In Cincinnati they call him Tucker.',
       '¿Has oído hablar de Bruce el hipopótamo? En Cincinnati lo llaman Tucker.'],
      ['He flew from San Francisco to Cincinnati in 2021. Imagine unloading a two-ton passenger!',
       'Voló de San Francisco a Cincinnati en 2021. ¡Imagínate bajar a un pasajero de dos toneladas!'],
      ['His keepers wanted him to join a group of hippos. In Cincinnati he met Bibi and Fiona.',
       'Sus cuidadores querían que viviera con otros hipopótamos. En Cincinnati conoció a Bibi y a Fiona.']
    ],[['How did he get there?','¿Cómo llegó allí?'],['Why did he move?','¿Por qué se mudó?']])
  ]},
  // Fictional docent. https://www.sfzoo.org/animals-exhibits/a-to-z/snow-leopard/
  {place:'Snow Leopard Expedition',lat:37.732075,lon:-122.501201,people:[
    zooDocent(['sfzoo_emi','Emi',-3.2,6.1,'F',1.65,'#986549','ponytail',['glasses']],[
      ['Watch the tail as the snow leopard turns on the ledge.',
       'Mira la cola cuando el leopardo de las nieves gira en la cornisa.'],
      ['It can be as long as the cat’s body. It helps the leopard balance on steep rocks.',
       'Puede ser tan larga como el cuerpo del felino. Le ayuda a mantener el equilibrio en las rocas escarpadas.'],
      ['Look away for a moment and try to find the cat again. Those spots blend in with the rocks.',
       'Mira hacia otro lado un momento y trata de encontrarlo de nuevo. Las manchas se confunden con las rocas.']
    ],[['Why such a long tail?','¿Por qué tiene la cola tan larga?'],['Why the spots?','¿Por qué tiene manchas?']])
  ]},
  // Fictional docent. https://www.sfzoo.org/greenies-conservation-corner/
  {place:'Greenie’s Conservation Corner',lat:37.732257,lon:-122.502666,people:[
    {...zooDocent(['sfzoo_sol','Sol',-2.75,2.85,'F',1.72,'#9e6444','ponytail',['glasses']],[
      ['That little green cottage has a story. And some of our animals eat what we grow here.',
       'Esa casita verde tiene su historia. Y algunos de nuestros animales comen lo que cultivamos aquí.'],
      ['It’s a shelter from the 1906 earthquake. Look for the barrel that collects rain from the roof.',
       'Es un refugio del terremoto de 1906. Busca el barril que recoge la lluvia del techo.'],
      ['Chard, squash and fava beans are a few of our crops. The black tubes drip water right by the roots.',
       'Cultivamos acelgas, calabazas y habas. Los tubos negros riegan por goteo junto a las raíces.'],
      ['Look inside the worm farm. Worms break down fruit and vegetable scraps into compost.',
       'Mira dentro del lombricario. Las lombrices transforman restos de frutas y verduras en abono.']
    ],[['How old is the cottage?','¿De cuándo es la casita?'],['What grows here?','¿Qué cultivan aquí?'],['What do the worms eat?','¿Qué comen las lombrices?']]),fixedPost:false}
  ]},
  // Fictional docent. https://www.sfzoo.org/animals-exhibits/a-to-z/mandrill/
  {place:'Mandrill',lat:37.73249,lon:-122.503728,people:[
    zooDocent(['sfzoo_mara','Mara',3.7,5.25,'F',1.68,'#955d43','bun',['glasses']],[
      ['Watch the mandrills eat. Some of that food might be saved for later.',
       'Mira cómo comen los mandriles. Puede que guarden algo para después.'],
      ['They have pouches inside their cheeks. They can carry food away and eat it somewhere else.',
       'Tienen bolsas dentro de las mejillas. Pueden llevarse la comida y comérsela en otro lugar.'],
      ['The bright colors help males signal their rank. Look for the blue ridges beside the nose.',
       'Los colores vivos ayudan a los machos a mostrar su rango. Fíjate en las crestas azules junto a la nariz.']
    ],[['Where do they store it?','¿Dónde la guardan?'],['Why the bright colors?','¿Por qué esos colores?']])
  ]},
  // Fictional docent. https://www.sfzoo.org/sf-zoos-last-african-lions-to-move-to-colorado-sanctuary/
  {place:'Lion House',lat:37.731921,lon:-122.501704,people:[
    zooDocent(['sfzoo_omar','Omar',-3.7,6.15,'M',1.74,'#895738','short',['glasses']],[
      ['Meet Jasiri and Marvella. You might hear the keepers call her Lulu.',
       'Te presento a Jasiri y Marvella. A veces los cuidadores la llaman Lulu.'],
      ['Jasiri was born here in 2015. Marvella came from Kansas in 2023.',
       'Jasiri nació aquí en 2015. Marvella llegó de Kansas en 2023.'],
      ['The Lion House dates to the 1940s. It was a Works Progress Administration project.',
       'La Casa de los Leones data de los años cuarenta. Fue un proyecto de la Works Progress Administration.']
    ],[['Were they born here?','¿Nacieron aquí?'],['How old is the building?','¿Cuántos años tiene el edificio?']])
  ]},
  // Fictional docent. https://www.sfzoo.org/animals-exhibits/a-to-z/eastern-black-rhinoceros/
  {place:'Black Rhino',lat:37.731396,lon:-122.501678,people:[
    {...zooDocent(['sfzoo_zuri','Zuri',-4,-7,'F',1.73,'#75442e','bun',['satchel']],[
      ['Watch the upper lip when the rhino reaches for a twig.',
       'Fíjate en el labio superior cuando el rinoceronte alcanza una ramita.'],
      ['That pointed lip strips leaves off branches. Acacia is on the menu here.',
       'Con ese labio puntiagudo arranca hojas de las ramas. Aquí come acacia.'],
      ['Look just behind the long horn. This rhino has a smaller second horn, unlike the one by Penguin Island.',
       'Mira detrás del cuerno largo. Este rinoceronte tiene un segundo cuerno más pequeño, a diferencia del que está cerca de la Isla de los Pingüinos.']
    ],[['What does it eat?','¿Qué come?'],['How many horns?','¿Cuántos cuernos tiene?']]),facing:3.14}
  ]},
  // Fictional docent. https://www.sfzoo.org/animals-exhibits/a-to-z/greater-one-horned-rhinoceros/
  {place:'Asian Rhino',lat:37.732704,lon:-122.502097,people:[
    {...zooDocent(['sfzoo_jai','Jai',-3.6,5.95,'M',1.76,'#995d42','short',['glasses']],[
      ['See those folds over Gauhati’s shoulders? They look like armor.',
       '¿Ves los pliegues sobre los hombros de Gauhati? Parecen una armadura.'],
      ['He rubs his horn on rocks. That wears it down as it grows.',
       'Frota el cuerno contra las rocas. Así lo desgasta a medida que crece.'],
      ['That flexible upper lip can grab a bunch of grass. Watch it move as he chews.',
       'Con ese labio superior flexible puede agarrar un manojo de hierba. Mira cómo se mueve al masticar.']
    ],[['Why the rocks?','¿Para qué sirven las rocas?'],['How does he eat?','¿Cómo come?']]),facing:0}
  ]},
  // Fictional docent. https://www.sfzoo.org/animals-exhibits/a-to-z/ring-tailed-lemur/
  {place:'Lipman Family Lemur Forest',lat:37.73299,lon:-122.504203,people:[
    {...zooDocent(['sfzoo_ada','Ada',-5,5.45,'F',1.7,'#995d42','ponytail',['satchel']],[
      ['Can you count the rings on a moving tail? Try following just the black ones.',
       '¿Puedes contar los anillos de una cola en movimiento? Intenta contar solo los negros.'],
      ['Most ring-tailed lemurs have thirteen black rings and thirteen white ones.',
       'La mayoría de los lémures de cola anillada tienen trece anillos negros y trece blancos.'],
      ['Those gray platforms are heated. On cool days the lemurs gather there to stay warm.',
       'Las plataformas grises tienen calefacción. Los días frescos, los lémures se juntan allí para entrar en calor.']
    ],[['How many rings?','¿Cuántos anillos?'],['Why sit up there?','¿Por qué se sientan ahí?']]),facing:-1.6}
  ]},
  // Fictional docent. https://www.sfzoo.org/wp-content/uploads/2026/03/Sensory-Guide.pdf#page=20
  {place:'Family Farm',lat:37.734656,lon:-122.504776,people:[
    {...zooDocent(['sfzoo_bea','Bea',4.4,-2,'F',1.63,'#976548','bun',['glasses']],[
      ['See the brushes by the gate? The sheep and goats get a little help with their coats.',
       '¿Ves los cepillos junto a la puerta? Nos ayudan a cuidar el pelaje de las ovejas y las cabras.'],
      ['Look for the fluffy wool. Those two are sheep. The goats have much shorter coats.',
       'Fíjate en la lana esponjosa. Esas dos son ovejas. Las cabras tienen el pelo más corto.']
    ],[['Which are the sheep?','¿Cuáles son las ovejas?']]),facing:1.57}
  ]},
  // Fictional guide at the depot plaza. https://www.sfzoo.org/about-the-zoo/history/
  {place:'Little Puffer Depot',lat:37.733295,lon:-122.500272,people:[
    // https://www.sfzoo.org/dining-shopping/ — use existing game foods and Glint.
    {...guide('sfzoo_nia','Nia',locale.startsWith('es')?'Encargada de la cafetería':'Café attendant',
      23,20,'F',1.69,'#975738','bun','#392d29','#a94432',[],
      locale.startsWith('es')?'¿Te apetece un pan plano? Hay mesas junto al tren.':'Hungry? We have flatbread at the counter and picnic tables by the train.'),
      fixedPost:true,facing:-.7,counter:{
        order:locale.startsWith('es')?'Ver el menú':'Order from The Station Café',
        leave:locale.startsWith('es')?'Ahora no, gracias.':'No thanks.',
        shop:{id:'sfzoo_station',name:'The Station Café',stock:[
          {item:'wardens_flatbread',price:40,stock:6},
          {item:'fen_lotus_tea',price:120,stock:4}
        ]}
      }},
    {...zooDocent(['sfzoo_luis','Luis',0,0,'M',1.74,'#ab6e4b','short',['satchel']],[
      ['Little Puffer is a nickname. Want to guess how long the original name was?',
       'Little Puffer es un apodo. ¿Te imaginas lo largo que era el nombre original?'],
      ['The Fleishhacker Playfield Limited! The little steam train came back in 1998 after almost twenty years in storage.',
       '¡Fleishhacker Playfield Limited! El tren de vapor volvió en 1998 tras casi veinte años guardado.'],
      ['Cobby was a chimpanzee here at the zoo. The railway named a locomotive after him.',
       'Cobby era un chimpancé que vivía en el zoológico. Una de las locomotoras lleva su nombre.']
    ],[['What was the original name?','¿Cómo se llamaba?'],['Who was Cobby?','¿Quién era Cobby?']]),facing:2.8}
  ]},
  // Fictional docent. https://www.sfzoo.org/animals-exhibits/a-to-z/waldrapp-ibis/
  {place:'African Aviary',lat:37.731822,lon:-122.504635,people:[
    zooDocent(['sfzoo_rosa','Rosa',0,0,'F',1.65,'#975738','ponytail',['glasses']],[
      ['Those are Waldrapp ibises. Look at the red bill on the bird nearest you. See how the tip bends down?',
       'Son ibis eremitas. Mira el pico rojo del ave más cercana. ¿Ves cómo se curva hacia abajo?'],
      ['The tip is sensitive enough to find tiny insects in soil or water. Then the ibis plucks them out.',
       'La punta es muy sensible. Con ella el ibis detecta insectos diminutos en la tierra o el agua y los atrapa.'],
      ['The feathers look black at first. Watch for flashes of green, violet and blue as the light changes.',
       'A primera vista las plumas parecen negras. Al cambiar la luz se ven reflejos verdes, violetas y azules.']
    ],[['What does that bill do?','¿Para qué sirve ese pico?'],['What color are their feathers?','¿De qué color son sus plumas?']])
  ]},
  {place:'San Francisco Zoo & Gardens',lat:37.732891,lon:-122.502488,people:[
    zooDocent(['sfzoo_ines','Inés',61,56,'F',1.68,'#bd7955','bun',['glasses']],[
      ['Pick a penguin on the island. Can you follow the white stripe around its face?',
       'Elige un pingüino de la isla. ¿Puedes seguir la franja blanca que le rodea la cara?'],
      ['On a Magellanic penguin, the stripe runs from the eyes under the chin. Look lower for the dark band across the chest.',
       'En el pingüino de Magallanes, la franja va desde los ojos hasta debajo del pico. Más abajo verás una banda negra en el pecho.'],
      ['Watch a swimmer turn. Those short wings work like paddles underwater.',
       'Fíjate en uno que esté nadando cuando gire. Sus alas cortas funcionan como remos bajo el agua.']
    ],[['Which penguins are these?','¿Qué pingüinos son?'],['How do they swim?','¿Cómo nadan?']]),
    zooDocent(['sfzoo_teo','Teo',-70,-60,'M',1.76,'#94593f','curly',['satchel']],[
      ['Watch the flamingo with its head down. See how its bill sweeps from side to side?',
       'Mira al flamenco que tiene la cabeza agachada. ¿Ves cómo mueve el pico de lado a lado?'],
      ['It turns its bill upside down. Its tongue pumps water through tiny filters that catch food.',
       'Pone el pico al revés. Con la lengua bombea agua a través de unos filtros diminutos que atrapan el alimento.'],
      ['Look for gray legs with rosy joints. Chilean flamingos have paler feathers than many of their relatives.',
       'Busca las patas grises con articulaciones rosadas. Las plumas del flamenco chileno son más pálidas que las de muchos de sus parientes.']
    ],[['What is it doing?','¿Qué hace?'],['How do I recognize this species?','¿Cómo reconozco esta especie?']])
  ]},
  courtyard('taiheterrace','Supreme Harmony terrace',39.9154232515,116.3908301990,[
    ['Hui','Museum visitor','See the bronze vessels on each side?','They held water for fighting fires around the timber halls.'],
    ['Liang','Visitor','The court looks different from up here.','Turn around. The gate across the paving marks the other end of this court.'],
    ['Wen','Architecture student','I count eleven bays across the front.','Count the spaces between columns, starting at either corner.'],
    ['Ping','Visitor','I followed the gilded edges up the roof.','Look at the tiny figures on the corners where the tiles turn up.'],
    ['Tao','Visitor','The central steps look different from the others.','The carving down the middle is why I used the stair beside it.'],
    ['An','Visitor','The next two halls are on the same raised base.','Central Harmony is the small square one with a single roof peak.'],
    ['Fei','Photographer','I am waiting for the light to reach the gold details.','A little sunlight makes the painted beams under the eaves stand out.'],
    ['Jing','Visitor','See the tall red doors?','I am looking through the central opening for the throne.']
  ]),
  // Fictional visitors at axial z=-88, on the shared stone deck.
  // Palace Museum 236464 and 236434. Keep the through path open.
  courtyard('baoheterrace','Central Harmony north terrace',39.9166861,116.3907866,[
    ['Mei','Visitor','I followed the marble rail north.','The three great halls share this raised terrace.'],
    ['Han','Student','How many roof peaks did you count?','Look back at Central Harmony. Its four slopes meet at one gilded finial.'],
    ['Shan','Visitor','The last hall had a second use.','The final palace examinations took place in Preserving Harmony.'],
    ['Yue','Visitor','I was looking for the smaller hall.','The emperor rested in Central Harmony before the great ceremonies.'],
    ['Qiao','Visitor','Look up at the far roof.','The gables at either end distinguish Preserving Harmony from the hall to the south.'],
    ['Bo','Architecture student','I count nine bays across.','The Hall of Supreme Harmony has eleven.'],
    ['Xue','Visitor','I am looking for the throne.','The open space in front is clearer because the builders left out a row of columns.'],
    ['Yan','Visitor','I came to see the dragon carvings.','The largest carved stone lies behind the Hall of Preserving Harmony.']
  ]),
  courtyard('taihecourt','Hall of Supreme Harmony',39.91425453,116.39096754,[
    ['Wei','Architecture student','Can you count the roofs from here?','Two lines of eaves belong to one great hall. Follow the corners up.'],
    ['Lin','Photographer','I’m waiting for the shadows to reach the steps.','They bring the relief on the central stone out better than sunlight does.'],
    ['Rui','Visitor','Those little shapes along the roof are animals.','Look along the sloping ridge. This hall has ten beasts in a row.'],
    ['Jun','History reader','I used to think this was where the emperor slept.','This hall was for state ceremonies. The living quarters are farther north.'],
    ['Mei','Sketcher','I started my drawing at the bottom.','Three tiers of pale stone give me the scale for the timber above.'],
    ['Yun','Visitor','Have you seen the carp?','The city released ornamental red carp into the Inner Golden Water River.'],
    ['Bo','Woodworker','I came to look under the eaves.','Watch how the brackets spread out from the tops of the columns.'],
    ['Yan','Visitor','The little square hall is hard to see from here.','It sits between Supreme Harmony and Preserving Harmony on the same terrace.'],
    ['Shu','Student','The gate behind us shares the name of the hall.','Men means gate. Dian means hall. That helped me read the map.'],
    ['Han','Visitor','The central stone looks like a ramp.','Look for carved dragons there. I take the stairs beside it.'],
    ['Ning','Illustrator','My page is mostly empty.','I’m trying to show how big this court is by drawing just one person in it.'],
    ['Qiao','Visitor','Did you cross the river on your way in?','Five stone bridges lead across it between Meridian Gate and the next court.'],
    ['Chen','Visitor','I’m following the center line north.','The last of the three halls is Preserving Harmony. Palace examinations were held there.'],
    ['Lan','Ceramics student','Can you see where the roof catches the light?','The yellow glaze looks almost gold from this angle.']
  ]),
  courtyard('geunjeongcourt','Geunjeongjeon Hall',37.578015,126.976990,[
    ['Minho','Visitor','See those short stone markers?','Officials stood according to rank for ceremonies in the court.'],
    ['Sora','Painter','Look in the shade under the roof.','The colored painting on the timbers is called dancheong.'],
    ['Yuna','Visitor','I’m heading west to the pond.','Gyeonghoeru was a banquet pavilion. Its upper floor rests on 48 stone pillars.'],
    ['Jiho','Student','The name of this hall is advice.','Geunjeong means diligence in governing.'],
    ['Jin','Visitor','There are animals on the stone terrace.','Look along the balustrade for the carved guardians.'],
    ['Ara','Photographer','I’m trying to frame the peak above the roof.','Back up toward the gate to get more of the mountain into view.'],
    ['Joon','History reader','This courtyard was a formal audience space.','Coronations took place at Geunjeongjeon.'],
    ['Hana','Visitor','I went looking for the king’s office.','Sajeongjeon is behind the throne hall. It was used for daily government business.'],
    ['Sua','Sketcher','The flat stones make a wonderful pattern.','I draw the joints first to get the perspective of the courtyard.'],
    ['Dae','Visitor','I’m looking for a painted sun and moon.','They appear on the screen behind the throne with five peaks.'],
    ['Nari','Visitor','I nearly missed the bridge on my way in.','Yeongjegyo crosses the palace stream south of this court.'],
    ['Bora','Visitor','Have you looked up inside the hall?','Golden dragons decorate the ceiling above the throne.'],
    ['Junseo','Woodworker','I keep losing count of the brackets.','Follow one column upward and watch how it carries the eaves.'],
    ['Mina','Visitor','The queen’s quarters are farther north.','Look for Gyotaejeon beyond Gangnyeongjeon.']
  ]),
  // Fictional shopkeeper discussing an original ceramic display.
  {place:'Dimitra',lat:37.97617684,lon:23.72504532,building:'w784803674',people:[
    {...guide('gift_elli','Elli',t('gift.role','Shopkeeper'),1.147,1.96,'F',1.67,
      '#ab7353','bun','#342a26','#39566a',['glasses'],
      t('gift.intro','Find the little pots with two handles. I borrowed that shape from an amphora.'),
      t('gift.more','The handles gave people a grip when they moved heavy jars of olive oil and wine. Look how narrow the neck is beside the belly.')),
      floorBuilding:'w784803674',floorId:'PT',facing:2.84,trim:'#dfb678',
      replies:[{key:'pots',text:t('gift.ask','Why two handles?'),answer:1},{text:t('gift.bye','Thanks, Elli.')}]}
  ]},
  // A fictional guide. The museum credits the Christodoulopoulos family.
  {place:'Olivium Museum',lat:37.97626353,lon:23.72543963,building:'w854166488',people:[
    {...guide('olivium_niki','Niki',t('olivium.role','Museum guide'),-1.46,-3.42,'F',1.64,
      '#a97352','bun','#392a26','#44533b',['glasses'],
      t('olivium.intro','See the stone wheels on the left? They crush olives into paste. On the right, a screw press squeezes the paste between stacked mats.'),
      t('olivium.family','The Christodoulopoulos family has grown olives in Arcadia for three generations. Upstairs, look for the blue tasting cups beside the olive grove.')),
      floorBuilding:'w854166488',floorId:'PT',facing:-.67,trim:'#dfb678',
      replies:[{key:'family',text:t('olivium.ask','Who brought this collection together?'),answer:1},{text:t('olivium.bye','Thanks, Niki.')}]}
  ]},
  // Fictional shopkeeper. Hanging strands and work materials after photographs.
  {place:'To Chantradiko',lat:37.97622548,lon:23.72503994,building:'w854166479',people:[
    {...guide('if_maro','Maro',t('if_maro.role','Bead maker'),.794,-3.34,'F',1.65,
      '#ab7955','bun','#392a26','#27605c',['glasses'],
      t('if_maro.intro','Look up at the loops of beads and the tassels. A set of Greek worry beads is called a komboloi.'),
      t('if_maro.more','Leave a little space on the cord. That gap lets you slide the beads through your fingers one by one.')),
      floorBuilding:'w854166479',floorId:'PT',facing:.53,trim:'#dfb678',
      replies:[{key:'gap',text:t('if_maro.ask','Why leave that gap?'),answer:1},{text:t('if_maro.bye','Thanks, Maro.')}]}
  ]},
  // Fictional record clerk. History from the shop's official About page.
  {place:'Zaharias Records',lat:37.97621282,lon:23.72489507,building:'w854166510',people:[
    {...guide('if_kleio','Kleio',t('if_kleio.role','Record clerk'),-1.93,-3.76,'F',1.65,
      '#ab7155','bun','#392a26','#233450',['glasses'],
      t('if_kleio.arcade','Start with the white bins by the window. Zaharias Vrelianakis opened his first shop a few doors away at number 24 in 1989.'),
      t('if_kleio.more','He moved here to the arcade at number 20. The collection grew into three sections. Head past the singles to find the CDs.')),
      floorBuilding:'w854166510',floorId:'PT',facing:-.62,trim:'#dfb678',
      replies:[{key:'move',text:t('if_kleio.ask','How did the shop end up here?'),answer:1},{text:t('if_kleio.bye','Thanks, Kleio.')}]}
  ]},
  // Fictional jeweller on Ifestou.
  {place:'Aphrodite Jewellery',lat:37.97616417,lon:23.72450885,building:'w852515805',people:[
    {...guide('if_iris','Iris',t('if_iris.role','Jeweller'),-1.29,1.84,'F',1.69,
      '#a67355','bun','#392a26','#722c42',['glasses'],
      t('if_iris.chain','Look at the pendants in the window. Each little blue centre sits inside a gold frame.'),
      t('if_iris.bezel','That rim is a bezel. A jeweller presses its edge over the stone to keep it in place.')),
      floorBuilding:'w852515805',floorId:'PT',facing:3.05,trim:'#dfb678',
      replies:[{key:'rim',text:t('if_iris.ask','What holds it there?'),answer:1},{text:t('if_iris.bye','Thanks, Iris.')}]}
  ]},
  // Fictional Ifestou shopkeepers.
  {place:'Anastasiadis Optica Stores',lat:37.97618106,lon:23.72435872,building:'w852515802',people:[
    {...guide('if_optica','Rena',t('if_optica.role','Frame fitter'),-1.28,1.95,'F',1.68,
      '#b6805e','bun','#392a26','#224658',['glasses'],
      t('if_optica.intro','Look down the back room for my rows of little E shapes. They point in different directions.'),
      t('if_optica.more','You can point the same way as the open side. A tumbling E chart works even when the reader does not know the alphabet.')),
      floorBuilding:'w852515802',floorId:'PT',facing:3.02,trim:'#dfb678',
      replies:[{key:'learn',text:t('if_optica.ask','Why turn them?'),answer:1},{text:t('if_optica.bye','Thanks, Rena.')}]}
  ]},
  {place:'Ginger',lat:37.9761895,lon:23.72430237,building:'w852515800',people:[
    {...guide('if_ginger','Panos',t('if_ginger.role','Juice maker'),1.14,1.95,'M',1.68,
      '#b6805e','short','#392a26','#527844',['glasses'],
      t('if_ginger.intro','See the fruit trays across from the presses? The scent of a lemon starts in the rind.'),
      t('if_ginger.more','Roll a lemon on the counter and smell your hand. The scent comes from tiny oil glands in its peel.')),
      floorBuilding:'w852515800',floorId:'PT',facing:3.02,trim:'#dfb678',
      replies:[{key:'learn',text:t('if_ginger.ask','Where does that smell come from?'),answer:1},{text:t('if_ginger.bye','Thanks, Panos.')}]}
  ]},
  // Fictional server in the photograph-based Stone dining room.
  {place:'Stone',lat:37.97594566,lon:23.7242049,building:'w852515778',people:[
    {...guide('adrianou_dora','Dora',t('adrianou.role','Server'),1.75,-1.57,'F',1.64,
      '#b17a55','bun','#392a26','#497151',['glasses'],
      t('adrianou.water','Can you see the water falling into the long pool? Follow the steps on the left and you can look down into the court.'),
      t('adrianou.tile','Up there, look for four dark petals on the tiles. Stand back and the little flowers come together in long rows.')),
      floorBuilding:'w852515778',floorId:'PT',facing:-.31,trim:'#dfb678',
      replies:[{key:'tile',text:t('adrianou.ask','What else is upstairs?'),answer:1},{text:t('adrianou.bye','Thanks, Dora.')}]}
  ]},
  // Fictional café host. Dining photographs from E-restaurants.
  {place:'Dioskouroi',lat:37.97587237,lon:23.7246403,building:'w852515807',people:[
    {...guide('dios_mira','Mira',t('dios.role','Café host'),1.67,-2.83,'F',1.67,
      '#bb7d5c','bun','#392a26','#365a6c',['glasses'],
      t('dios.clock','Look past the flower vases for the tall clock. The brass disc below its face is the bob of a pendulum.'),
      t('dios.time','A longer pendulum takes more time to swing back and forth. Clockmakers can adjust the rate by raising or lowering the bob.')),
      floorBuilding:'w852515807',floorId:'PT',facing:-.31,trim:'#dfb678',
      replies:[{key:'time',text:t('dios.ask','Why does its height matter?'),answer:1},{text:t('dios.bye','Thanks, Mira.')}]}
  ]},
  // Fictional server. Dia Tauta restaurant history and gallery.
  {place:'Dia Tauta',lat:37.9759079,lon:23.7245186,building:'w852515803',people:[
    {...guide('dia_aliki','Aliki',t('dia.role','Server'),-.18,-1.56,'F',1.66,
      '#b68362','bun','#432820','#365e50',['glasses'],
      t('dia.music','Look between the stones and the wooden shelves. There is a little stringed instrument on the wall above the tables.'),
      t('dia.arch','The ironwork in the arch spreads out like a fan. Those thin bars let light reach the back tables.')),
      floorBuilding:'w852515803',floorId:'PT',facing:-.14,trim:'#d89b63',
      replies:[{key:'arch',text:t('dia.ask','What do you see over the door?'),answer:1},{text:t('dia.bye','Thank you, Aliki.')}]}
  ]},
  // Fictional shop staff. Adrianou storefronts, gelato and cone photographs.
  {place:'DaVinci Gelato & Oggi',lat:37.9757063,lon:23.7250676,building:'w223578279',people:[
    {...guide('gel_fani','Fani',t('gel.role','Gelato maker'),-0.46,0.61,'F',1.66,
      '#be815b','bun','#54312a','#604333',['glasses'],
      t('gel.rims','Look along the tops of the cones. Each rim has its own finish. Some are dipped in chocolate and some rolled in chopped nuts.'),
      t('gel.clock','That clock is shaped like a pocket watch. The old photographs show it hanging above the white tiles.')),
      floorBuilding:'w223578279',floorId:'PT',facing:2.44,trim:'#dfa764',
      replies:[{key:'clock',text:t('gel.ask','What is on the wall?'),answer:1},{text:t('gel.bye','Thanks, Fani.')}]},
    {...guide('oggi_demi','Demi',t('oggi.role','Shop assistant'),-4.71,-0.23,'F',1.62,
      '#bc855b','bun','#322724','#315766',[],
      t('oggi.stone','Step back into the street and look above the doors. Four carved brackets hold up the stone balcony.'),
      t('oggi.iron','The diagonal bars repeat across the railing to form a row of diamonds.')),
      floorBuilding:'w223578279',floorId:'PT',facing:-2.73,trim:'#c19c62',
      replies:[{key:'rail',text:t('oggi.ask','What pattern is on it?'),answer:1},{text:t('oggi.bye','Thanks, Demi.')}]}
  ]},
  // Fictional hosts. Adrianou restaurant histories, photos and menus.
  {place:'Maiandros',lat:37.97571592,lon:23.72539404,building:'w784609432',people:[
    {...guide('maia_lida','Lida',t('maia.role','Café host'),1.99,-2.61,'F',1.68,
      '#c99166','bun','#422718','#664452',['glasses'],
      t('maia.intro','See the line turning back on itself at the threshold? That pattern is the Greek key. Our café takes its name from those turns.'),
      t('maia.detail','Think of a river bending across a plain. The restaurant links the design to the bends of the Meander River.')),
      floorBuilding:'w784609432',floorId:'PT',facing:-0.62,trim:'#dfb377',
      replies:[{key:'detail',text:t('maia.ask','Why does it bend?'),answer:1},{text:t('maia.bye','Thank you, Lida.')}]}
  ]},
  {place:'Efcharis',lat:37.97569688,lon:23.72547449,building:'w784609431',people:[
    {...guide('efch_maro','Maro',t('efch.role','Pastry cook'),-0.10,-3.24,'F',1.59,
      '#bd835c','bun','#422718','#374f69',[],
      t('efch.intro','We have made sweets in this nineteenth-century building since 1995. Find the tray by the kitchen and look at the layers.'),
      t('efch.detail','Baklava stacks thin sheets of pastry and nuts. Galaktoboureko has a custard centre.')),
      floorBuilding:'w784609431',floorId:'PT',facing:0.4,trim:'#dfb377',
      replies:[{key:'detail',text:t('efch.ask','What is inside the pastry?'),answer:1},{text:t('efch.bye','Thank you, Maro.')}]}
  ]},
  {place:'Kotili',lat:37.97575396,lon:23.72520358,building:'w402885235',people:[
    {...guide('koti_nefeli','Nefeli',t('koti.role','Courtyard host'),1.75,-2.76,'F',1.72,
      '#cc936f','bun','#422718','#586540',[],
      t('koti.intro','Come under the branches. The tables here sit between the tree and the light wooden canopy.'),
      t('koti.detail','Our plates to share include feta and a platter of seafood. Look for the small red herb pots on the tables.')),
      floorBuilding:'w402885235',floorId:'PT',facing:-0.62,trim:'#dfb377',
      replies:[{key:'detail',text:t('koti.ask','What do you serve?'),answer:1},{text:t('koti.bye','Thank you, Nefeli.')}]}
  ]},
  // Fictional host. Athens venue plan and interior photography, 2019.
  {place:'Hard Rock Cafe Athens',lat:37.97568212,lon:23.72528672,building:'w223578260',people:[
    {...guide('adrianou_tina','Tina',t('adrianou.role','Dining room host'),-1.84,2.19,'F',1.68,
      '#bb8460','bun','#4a2d20','#524166',['glasses'],
      t('adrianou.tree','Look for the tree in the dining courtyard. The glass overhead lets daylight reach the tables even under the balcony.'),
      t('adrianou.records','Upstairs the framed records hang between the stone piers. Notice how long the dining room runs along Adrianou Street.')),
      floorBuilding:'w223578260',floorId:'PT',facing:2.78,trim:'#efa758',
      replies:[{key:'records',text:t('adrianou.ask','What is upstairs?'),answer:1},{text:t('adrianou.bye','Thanks, Tina.')}]}
  ]},
  // Fictional chorister. Religious Greece, Panagia Grigorousa, Plaka.
  {place:'Panagia Grigorousa',lat:37.97473671,lon:23.72588585,building:'w841670215',people:[
    {...guide('grigorousa_reni','Reni',t('grigorousa.role','Chorister'),3.28,1.92,'F',1.65,
      '#c98d64','bun','#44302b','#78414a',['glasses'],
      t('grigorousa.icon','The flowered shrine on your right holds an icon brought by refugees from Asia Minor. It was given to the church in 1945.'),
      t('grigorousa.paint','Look up the side walls. Demetrios Pelekasis, a painter from Zakynthos, combined Byzantine and Western traditions here.')),
      floorBuilding:'w841670215',floorId:'PT',facing:-1.92,trim:'#dfad62',
      replies:[{key:'paint',text:t('grigorousa.ask','Who painted the walls?'),answer:1},{text:t('grigorousa.bye','Thank you, Reni.')}]}
  ]},
  // Fictional guide. Encyclopaedia Romana, west propylon inscription.
  {place:'Gate of Athena Archegetis',lat:37.97453362,lon:23.72552391,building:'w815455437',people:[
    {...guide('archegetis_melia','Melia',t('archegetis.role','Site interpreter'),2.83,1.65,'F',1.63,
      '#b67f56','bun','#33251e','#2b686a',['satchel'],
      t('archegetis.names','Look above the four columns. The inscription says the people dedicated this gate to Athena. The name Archegetis means leader.'),
      t('archegetis.gifts','Julius Caesar and later Augustus gave money for this entrance to the marketplace.')),
      floorBuilding:'w815455437',floorId:'PT',facing:-1.92,trim:'#d8ae68',
      replies:[{key:'money',text:t('archegetis.ask','Who paid for it?'),answer:1},{text:t('archegetis.bye','Thank you, Melia.')}]}
  ]},
  // Fictional educator. Aberdeen collection ABDUA:9733, carved wood bread stamp.
  {place:'Museum of Modern Greek Culture · Faith and worship',lat:37.97506046,lon:23.72532151,building:'w1553268573',people:[
    {...guide('mnep_dora','Dora',t('mnep.dora.role','Gallery educator'),1.28,-2.94,'F',1.64,
      '#c6936c','bun','#39291f','#5d455d',['glasses'],
      t('mnep.dora.loaf','See the round carving beside the loaf? Press a wooden stamp into soft dough before baking and the raised parts leave a hollow.'),
      t('mnep.dora.athos','Monks on Mount Athos carved a stamp like this for church bread. It survives in a collection in Aberdeen.')),
      floorBuilding:'w1553268573',floorId:'PT',facing:-.37,trim:'#ca995f',
      replies:[{key:'athos',text:t('mnep.dora.ask','Who made the stamp?'),answer:1},{text:t('mnep.dora.bye','Thank you, Dora.')}]}
  ]},
  // Fictional drafter. SADAS-PEA headquarters photos, Vrysakiou 15.
  {place:'SADAS Architects’ House',lat:37.9749884,lon:23.7245936,building:'w223577105',people:[
    {...guide('sadas_panos','Panos',t('sadas.guide','Architectural drafter'),-2.37,4.06,'M',1.74,
      '#ba825b','short','#493323','#44646d',['glasses'],
      t('sadas.count','Try sketching the house from the corner. The long wall has three shutters in a row. Turn the corner and count two pairs on the short side.'),
      t('sadas.glass','The glass panels above the iron stair bring daylight to the landing. Try drawing the grid before you draw the reflections.')),
      floorBuilding:'w223577105',floorId:'PT',facing:.6,trim:'#dcad60',
      replies:[{key:'glass',text:t('sadas.ask','How do I draw the landing?'),answer:1},{text:t('sadas.bye','Thanks, Panos.')}]}
  ]},
  // Fictional printmaker. Artfix photographs of the charcoal studies and courtyard ensemble.
  {place:'Vryssaki Arts Centre',lat:37.9747267,lon:23.7245617,building:'w223577127',people:[
    {...guide('vry_niki','Niki',t('vry.guide','Printmaker'),.47,-1.30,'F',1.65,
      '#b67d58','bun','#3a211b','#9b4b37',['glasses'],
      t('vry.lines','Look at the charcoal heads on the right. Follow the line from ear to chin. Where could you lift your pencil and still see the face?'),
      t('vry.music','Past the café the chairs face each other for music. Upstairs they all face the same way for films.')),
      floorBuilding:'w223577127',floorId:'PT',facing:-1.8,trim:'#dcb766',
      replies:[{key:'music',text:t('vry.ask','What happens in the courtyard?'),answer:1},{text:t('vry.bye','Thanks, Niki.')}]}
  ]},
  // Fictional museum interpreter. MNEP, The Monument, Monastiraki.
  {place:'Tzistarakis Mosque',lat:37.97596,lon:23.726,building:'w729674900',people:[
    {...guide('tzami_iro','Iro',t('tzami.guide','Museum interpreter'),.62,-3.55,'F',1.66,
      '#c78a62','bun','#312521','#355e67',['satchel'],
      t('tzami.history','This mosque was built in 1759. The museum that opened here in 1918 collected Greek handicrafts.'),
      t('tzami.niche','Look at the prayer niche. The small stepped shapes above it form a honeycomb.')),
      floorBuilding:'w729674900',floorId:'1',facing:-1.82,trim:'#d2ad68',
      replies:[{key:'niche',text:t('tzami.ask','Where is the honeycomb?'),answer:1},{text:t('tzami.bye','Thank you, Iro.')}]}
  ]},
  // Fictional choir member. National Opera programme on Papadiamantis at Agios Elissaios.
  {place:'Church of Agios Elissaios',lat:37.97520635,lon:23.72522495,building:'w1553268572',people:[
    {...guide('elissaios_elli','Elli',t('elissaios.choir','Choir member'),3.06,-.61,'F',1.62,
      '#b57853','bun','#332b26','#743945',['glasses'],
      t('elissaios.vigils','Those wooden stands are for the singers. The writer Alexandros Papadiamantis used to chant here during all-night vigils.'),
      t('elissaios.threshold','The church was rebuilt. The marble threshold and altar survived.')),
      floorBuilding:'w1553268572',floorId:'PT',facing:-1.38,trim:'#bd994c',
      replies:[{key:'survival',text:t('elissaios.ask','What survived?'),answer:1},{text:t('elissaios.bye','Thank you, Elli.')}]}
  ]},
  // Fictional gallery staff. Museum visitor plan and English family brochure.
  {place:'Museum of Modern Greek Culture',lat:37.9753608,lon:23.7248683,building:'w1553268575',people:[
    {...guide('mnep_kyra','Kyra',t('mnep.educator','Museum educator'),-1.02,-2.66,'F',1.66,
      '#b67750','bun','#312420','#8d4532',['glasses'],
      t('mnep.birds','See the slender rods under those birds? A puppeteer moves them behind a bright screen. The audience sees the shadows.'),
      t('mnep.more','This gallery brings together shadow theatre, festivals and the old coffeehouses.')),
      floorBuilding:'w1553268575',floorId:'PT',facing:1.17,trim:'#d3b16b',
      replies:[{key:'more',text:t('mnep.ask','What else was popular?'),answer:1},{text:t('mnep.bye','Thanks, Kyra.')}]}
  ]},
  {place:'Museum of Modern Greek Culture · Working lives',lat:37.9752148,lon:23.7248844,building:'w711636958',people:[
    {...guide('mnep_aris','Aris',t('mnep.craft','Toolmaker'),1.19,4.16,'M',1.73,
      '#cc915f','short','#42302b','#2a635c',[],
      t('mnep.pitchfork','Look for the fork with five tines. The spaces between them let loose soil fall away as you lift the straw.')),
      floorBuilding:'w711636958',floorId:'PT',facing:3.14,trim:'#b8bfa9'}
  ]},
  // Fictional local guide. Archaeological Bulletin 26 (1971), pp.63–64, and EFA 21238.
  {place:'Ruined Church of Saint Thomas',lat:37.975323,lon:23.724734,building:'n10261377109',people:[
    {...guide('thomas_dafni','Dafni',t('thomas.guide','Local historian'),-2.84,1.07,'F',1.65,
      '#b07751','bun','#392f23','#405970',['satchel'],
      t('thomas.older','The mosaic under the nave belonged to an earlier building. The first basilica was built over it.'),
      t('thomas.arc','Look beyond the middle curve. The wider arc underneath belonged to an earlier sanctuary.')),
      floorBuilding:'n10261377109',floorId:'PT',facing:-2,trim:'#be995e',
      replies:[{key:'arc',text:t('thomas.ask','Why are there two curves?'),answer:1},{text:t('thomas.bye','Thanks, Dafni.')}]}
  ]},
  // Fictional docent by the nave, clear of the east oratory and west doors.
  // Municipal museum: https://sangimignanomusei.it/luogo/chiesa-di-san-lorenzo-in-ponte/
  {place:'San Lorenzo in Ponte',lat:43.467608689292135,lon:11.04513460021045,building:'w182516432',people:[
    {...guide('ponte_ines','Ines',t('ponte.docent','Museum docent'),-3.286,4.213,'F',1.63,
      '#cb9571','bun','#48332b','#396064',['glasses'],
      t('ponte.panels','Follow the three colors toward the altar. They recall Hell, Purgatory and Paradise in Cenni’s frescoes.'),
      t('ponte.portico','That little chapel on the left began as a shelter for a painting of the Madonna and Child.')),
      floorBuilding:'w182516432',floorId:'PT',facing:2.03,trim:'#d2b48e',
      replies:[{key:'portico',text:t('ponte.ask','Why is there a second chapel?'),answer:1},{text:t('ponte.leave','Thank you, Ines.')}]}
  ]},
  {place:'Dulcisinfundo',lat:43.46702893,lon:11.04442091,building:'w182516425',people:[
      // Fictional server. Restaurant describes its saffron and secluded table at https://dulcisinfundo.net/
      {...guide('dulcis_nera','Nera',t('dulcis.server','Restaurant server'),-2.069,-1.85,'F',1.67,
        '#ae734e','bun','#342922','#872d39',[],
        t('dulcis.harvest','That golden sauce gets its color from saffron we grow here in San Gimignano.'),
        t('dulcis.niche','Through the room on your left, look for the table tucked into the stone niche.')),
        floorBuilding:'w182516425',floorId:'PT',facing:1.15,trim:'#f5dfbb',
        replies:[{key:'niche',text:t('dulcis.ask','Where can we sit for two?'),answer:1},{text:t('dulcis.leave','Grazie, Nera!')}]},
  ]},
  // Fictional shift and sketch walk in Piazza della Cisterna. Offsets in the
  // same survey frame as w182503880. Gelato counter post at local (-1.04,-4.96).
  {place:'Piazza della Cisterna',lat:43.4678131,lon:11.04293975,
    building:'w182503880',people:[
      {...guide('cisterna_livia','Livia',t('cisterna.counter','Gelato server'),30.48,56.118,'F',1.64,
        '#c99472','bun','#382824','#785581',[],
        t('cisterna.saffron','See the golden flecks? We use saffron grown here in San Gimignano.')),
        floorBuilding:'w182503880',floorId:'PT',facing:1.387,trim:'#e2c7db'},
      {...guide('cisterna_elio','Elio',t('cisterna.sketcher','Sketchbook artist'),42.7,44.6,'M',1.74,
        '#cca583','curly','#53352b','#807343',['satchel'],
        t('cisterna.arcades','I count the little arches under the roof before I draw the windows.')),
        walk:[6,.54,.88,2.4]}
    ]},
  ...[
    [37.768182,-122.3890658,"Chase Center","Dara","Finn","Zia"],
    [37.7666639,-122.388884,"16th Street","Val","Ira","Rae"],
    [37.765496,-122.3888045,"Bayfront","Joe","Yael","Lila"],
    [37.7642384,-122.3886908,"Mariposa","Pia","Amir","Dee"],
    [37.7628011,-122.3885772,"18th Street","Paz","Ali","Cal"],
    [37.7615524,-122.3885204,"Dogpatch","Joan","Gem","Bo"],
    [37.7603846,-122.3884068,"20th Street","Gus","Rose","Mo"]
  ].map(([lat,lon,place,a,b,c],i)=>({place,lat,lon,thirdStreet:true,localOnly:true,people:[
    thirdWalk(i+'a',a,-12,'#347564',t('third.train','I take the T down Third Street. Get off at 20th for the bakery.'),2),
    thirdWalk(i+'b',b,3,'#ae5c35',t('third.bread','I always mean to save half my croissant for later. I never manage it.'),4),
    thirdWalk(i+'c',c,-6,'#465f8d',t('third.walk','I like walking north to see the blue sculpture by Pierpoint Lane.'),6)
  ]})),
  // Fictional artisans. Keep each post attached to a mounted shop floor.
  {place:'Letterform Archive',building:'sf-letterform-archive',lat:37.760094,lon:-122.3884054,thirdStreet:true,localOnly:true,people:[
    {...guide('dogpatch_jai','Jai',t('dog.cook','Café cook'),1.52,7.97,'M',1.73,'#935c40','messy','#2b2621','#386444',[],
      t('dog.jai','I like to try new juice blends here before they go on the catering menu. A little ginger goes a long way.')),
      officePost:true,floorId:'G',floorBuilding:'sf-plant-dogpatch'},
    {...guide('dogpatch_vale','Vale',t('dog.merchant','Shopkeeper'),-1.12,7.97,'F',1.65,'#e2b18b','ponytail','#60392b','#633842',['glasses'],
      t('dog.vale','When I build a board, I start with the cheese and work outward. Crisp fruit is my favorite part.')),
      officePost:true,floorId:'G',floorBuilding:'sf-domaine'},
    {...guide('dogpatch_una','Una',t('dog.guide','Gallery guide'),-4.85,5.99,'F',1.69,'#9c6551','bun','#23212b','#873b38',['glasses'],
      t('dog.una','Look for the Muni display in the Reading Room. I collect old transfers because the lettering tells me where I was living when I got them.')),
      officePost:true,floorId:'4R',floorBuilding:'sf-letterform-archive'},
    {...guide('dogpatch_dev','Dev',t('dog.host','Lobby attendant'),-4.75,5.48,'M',1.78,'#a27050','short','#28242c','#37585d',[],
      t('dog.dev','Take the elevator to 4R for Letterform Archive. The glass awning marks our visitor entrance at 2325.')),
      officePost:true,floorId:'G',floorBuilding:'sf-letterform-archive'},
    thirdWalk('remy','Remy',-8,'#a45731',t('dog.remy','I sketch a different letter on my walk every day. Today I’m looking for a good ampersand.'),2)
  ]},
  {place:'Neighbor Bakehouse',lat:37.7596,lon:-122.3882818,thirdStreet:true,localOnly:true,people:[
    {...guide('dogpatch_ade','Ade',t('dog.barber','Barber'),-.6,11.03,'M',1.84,'#744230','short','#201d21','#323a41',['glasses'],
      t('dog.ade','The light by the front window changes all day. I turn the chair to check the edges from both sides.')),
      officePost:true,floorId:'G',floorBuilding:'sf-blendsville'},
    {...guide('neighbor_luz','Luz',t('third.baker','Baker'),1.3,7.71,'F',1.67,'#b67955','bun','#302421','#f3e5cc',[],
      t('third.fold','Every fold puts another layer of butter between the dough. That’s how we get the flaky edges.')),
      officePost:true,floorId:'G',floorBuilding:'sf-neighbor-bakehouse'},
    thirdWalk('kori','Kori',-11,'#47705b',t('third.bread','I always mean to save half my croissant for later. I never manage it.'),3),
    guide('neighbor_arthur','Arthur',t('third.guest','Visitor'),2,2,'M',1.8,'#d59171','short','#422c26','#905638',['glasses'],
      t('third.line','I’m picking up pastries for the whole team. The savory ones always go first.'))
  ]},
  {place:'Delhi · Ahinsa Sthal',lat:28.52074930,lon:77.19022357,people:[
    {...guide('ahinsaJai_guide','Jai',t('ahinsaJai.role',"Sculpture student"),0,0,'M',1.73,'#975738','short','#33241a','#8e4030',[]),
      facing:1.74,trim:'#e7a952',line:[t('ahinsaJai.line',"See how the hands rest in the lap? Up close you can follow the line from one elbow to the other."),t('ahinsaJai.detail',"Mahavira, the twenty-fourth Tirthankara of Jainism. The figure was carved in Karkala from granite. The stillness of that pose reminds me of ahimsa, the practice of nonviolence.")],
      replies:[{key:'more',text:t('ahinsaJai.ask',"Who is seated here?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Mehrauli Rose Garden',lat:28.52203685,lon:77.18847157,people:[
    {...guide('roseIra_guide','Ira',t('roseIra.role',"Rose gardener"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-0.21,trim:'#e7a952',line:[t('roseIra.line',"Follow the clipped edges. Even when the roses rest, you can read the whole pattern in green."),t('roseIra.detail',"I can tend each row without stepping on the roots. Beyond the beds, the old boating lake once linked this garden with a dining room and a boathouse.")],
      replies:[{key:'more',text:t('roseIra.ask',"Why leave these paths?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Chaumukha Darwaza',lat:28.52338856,lon:77.18742166,people:[
    {...guide('gateRitu_guide','Ritu',t('gateRitu.role',"Stone carver"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:0.17,trim:'#e7a952',line:[t('gateRitu.line',"Stand on the grid cut into the paving. How many arches can you see if you turn all the way around?"),t('gateRitu.detail',"One opens on each side. That’s how the gateway got its name. Look at the broad foot of each wall. Much of the masonry here dates to the Tughlaq period.")],
      replies:[{key:'more',text:t('gateRitu.ask',"Why four arches?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Metcalfe Guest House',lat:28.52294571,lon:77.18633442,people:[
    {...guide('guestPia_guide','Pia',t('guestPia.role',"Exhibition designer"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:0.15,trim:'#e7a952',line:[t('guestPia.line',"Look for the fireplace inside. It tells you something about this building that the five galleries might hide."),t('guestPia.detail',"This was the north gateway of a garden. Thomas Metcalfe turned it into a guest house. The fireplace survived, even as the rooms became galleries.")],
      replies:[{key:'more',text:t('guestPia.ask',"What was here first?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Metcalfe Boat House',lat:28.52250826,lon:77.18744118,people:[
    {...guide('dilBoat_guide','Sana',t('dilBoat.role',"Park interpreter"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-1.41,trim:'#e7a952',line:[t('dilBoat.line',"Follow the middle arch with your eyes. You can see the lake straight through a building that began as a tomb."),t('dilBoat.detail',"Thomas Metcalfe turned this Lodi-era tomb into a boat house. The little arches at the waterline held up a carriageway. They were buried in silt before the lake was restored.")],
      replies:[{key:'more',text:t('dilBoat.ask',"Who changed it?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Mehrauli Garden Tombs',lat:28.52095170,lon:77.18331230,people:[
    {...guide('gardenTombs_guide','Farah',t('gardenTombs.role',"Conservation architect"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:0.26,trim:'#e7a952',line:[t('gardenTombs.line',"Look above the three arches. That blue line marks the edge of the old sandstone overhang. The grey brackets below carried its weight."),t('gardenTombs.detail',"The records leave the name blank. We know more about the builders’ work. They spanned a square chamber with a dome that rises twelve metres above the floor.")],
      replies:[{key:'more',text:t('gardenTombs.ask',"Whose tomb is it?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Rajon ki Baoli',lat:28.52037538,lon:77.18326120,people:[
    {...guide('rajonMira_guide','Mira',t('rajonMira.role',"Architecture student"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-2.73,trim:'#e7a952',line:[t('rajonMira.line',"Count the posts under that little dome. Twelve of them carry the canopy, but the drum above has sixteen sides."),t('rajonMira.detail',"The grave has no inscription. A stone on the south side dates the pavilion to 1506, but it doesn’t give us the person’s name.")],
      replies:[{key:'more',text:t('rajonMira.ask',"Who is buried here?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Mehrauli Terminal',lat:28.52151863,lon:77.18287124,people:[
    {...guide('mehraBus_guide','Nitin',t('mehraBus.role',"Bus conductor"),0,0,'M',1.73,'#975738','short','#33241a','#8e4030',[]),
      facing:-0.13,trim:'#e7a952',line:[t('mehraBus.line',"I used to wait under those metal roofs before my first shift. On a hot day, a few steps in the shade make all the difference."),t('mehraBus.detail',"Some passengers travel over fifteen kilometres to get here each day. Past this brick office you’ll find drinking water and the two long rows of shelters.")],
      replies:[{key:'more',text:t('mehraBus.ask',"How far do people travel?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Mehrauli Post Office',lat:28.52094611,lon:77.18224052,people:[
    {...guide('mehraPost_guide','Tara',t('mehraPost.role',"Postal clerk"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-3.37,trim:'#e7a952',line:[t('mehraPost.line',"See the little red box beside me? I used to stand here on tiptoe to post letters to my aunt."),t('mehraPost.detail',"She put 110030 under my address. That’s Mehrauli’s postal code. Look past the counters and you’ll see the little compartments we use to sort the letters.")],
      replies:[{key:'more',text:t('mehraPost.ask',"How did she write back?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Gandhak Ki Baoli',lat:28.52068073,lon:77.18168860,people:[
    {...guide('baolirenu_guide','Renu',t('baolirenu.role',"Water historian"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:0.14,trim:'#e7a952',line:[t('baolirenu.line',"Watch the side walls as you go down. Each flight leaves a narrow shelf of stone behind."),t('baolirenu.detail',"The builders stepped the walls inward with depth. Those ledges let people follow the water down through five levels. Look across the top gallery and count the five openings between the pillars.")],
      replies:[{key:'more',text:t('baolirenu.ask',"Why does it narrow?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Azim Khan’s Tomb',lat:28.52190538,lon:77.19051300,people:[
    {...guide('azimlime_guide','Leela',t('azimlime.role',"Conservation student"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-2.92,trim:'#e7a952',line:[t('azimlime.line',"The sign calls this Azim Khan’s tomb. The headstone is missing, so even the archaeological inventory leaves the identity open."),t('azimlime.detail',"Follow the little crown shapes along the roof. Those are kanguras. Look higher and you can see the finial rising above the dome.")],
      replies:[{key:'more',text:t('azimlime.ask',"What should I look for?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Tomb of Balban',lat:28.51957366,lon:77.18873387,people:[
    {...guide('balbanarch_guide','Noor',t('balbanarch.role',"History teacher"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:0.15,trim:'#e7a952',line:[t('balbanarch.line',"People know this as the tomb of Ghiyas ud din Balban, the Delhi sultan who died in 1287. No grave survives in the central chamber to confirm the attribution."),t('balbanarch.detail',"It collapsed. Look at the pointed arch that still stands. Each wedge pushes against its neighbors and carries the weight down into the walls.")],
      replies:[{key:'more',text:t('balbanarch.ask',"What happened to the dome?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Jamali Kamali Mosque',lat:28.51943911,lon:77.18712345,people:[
    {...guide('fivebays_guide','Aamir',t('fivebays.role',"Architecture student"),0,0,'M',1.73,'#975738','short','#33241a','#8e4030',[]),
      facing:1.73,trim:'#e7a952',line:[t('fivebays.line',"Count the openings from this side of the courtyard. The tall central arch frames a smaller one, so I counted six on my first visit."),t('fivebays.detail',"Step inside and turn to either side. The smaller arches line up across the five bays. Then look up to see how the square central bay carries a round dome.")],
      replies:[{key:'more',text:t('fivebays.ask',"Where should I look next?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Delhi · Jamali Kamali Tomb',lat:28.51980378,lon:77.18718197,people:[
    {...guide('jamaliverse_guide','Ira',t('jamaliverse.role',"Heritage guide"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-0.01,trim:'#e7a952',line:[t('jamaliverse.line',"Look up at the painted ceiling over the two stone memorials. Jamali was a Sufi poet who lived through the change from Lodi to Mughal rule."),t('jamaliverse.detail',"The second grave bears that name in local tradition. Far less is known about Kamali than about Jamali, whose verses survive.")],
      replies:[{key:'more',text:t('jamaliverse.ask',"Who was Kamali?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Chichén Viejo · Acceso 6',lat:20.67098092,lon:-88.57279196,people:[
    {...guide('accesopar_guide','Joel',t('accesopar.role',"Site guide"),0,0,'M',1.73,'#975738','short','#33241a','#8e4030',[]),
      facing:-3.10,trim:'#e7a952',line:[t('accesopar.line',"Stand between the stairs. The two flights look alike until you compare the width of the stones."),t('accesopar.detail',"The west stair, on your right as you face the terrace. Both flights appear in the plan of the courtyard beside the House of the Monkeys.")],
      replies:[{key:'more',text:t('accesopar.ask',"Which side is wider?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Hacienda Chichén · Casa de los Tintes',lat:20.67537815,lon:-88.56823784,people:[
    {...guide('tintesazul_guide','Leonor',t('tintesazul.role',"Textile dyer"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-2.97,trim:'#e7a952',line:[t('tintesazul.line',"Look at the blue stitches in the framed sample. The first time I lifted indigo cloth out of a vat, I thought I had picked the wrong color."),t('tintesazul.detail',"When air reaches the wet cloth. Oxygen changes the dye back into its blue form. I spread the folds so the air reaches both sides.")],
      replies:[{key:'more',text:t('tintesazul.ask',"When does the blue appear?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Chichén Itzá · Casa del Sendero',lat:20.67569040,lon:-88.57001816,people:[
    {...guide('senderoseed_guide','Mateo',t('senderoseed.role',"Trail keeper"),0,0,'M',1.73,'#975738','short','#33241a','#8e4030',[]),
      facing:-1.43,trim:'#e7a952',line:[t('senderoseed.line',"Look at the trays under the leaves. I sort the fallen seeds by shape before taking them back to the trail."),t('senderoseed.detail',"Lift a dry leaf and touch the soil below. The leaves shade it and slow the loss of water on hot afternoons.")],
      replies:[{key:'more',text:t('senderoseed.ask',"Why leave the leaf litter?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'El Gran Maya · Salón del Jardín',lat:20.67892389,lon:-88.56737561,people:[
    {...guide('jardinlinen_guide','Rosa',t('jardinlinen.role',"Banquet host"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-1.54,trim:'#e7a952',line:[t('jardinlinen.line',"See how the cloth falls over the corner of the table? We tuck the ends in before the guests sit down."),t('jardinlinen.detail',"A loose corner catches on a chair. Fold the tip underneath and you can pull the chair out without moving a plate.")],
      replies:[{key:'more',text:t('jardinlinen.ask',"Why the folded corners?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Chichén Viejo · Casa del Telar Oriental',lat:20.67134358,lon:-88.57144847,people:[
    {...guide('telarhilo_guide','Lucía',t('telarhilo.role',"Weaver"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-1.82,trim:'#e7a952',line:[t('telarhilo.line',"Look just above the blue steps. Those long, pale threads are the warp."),t('telarhilo.detail',"I turn the colored thread back one warp thread earlier each time. Count the little steps from the center to the edge.")],
      replies:[{key:'more',text:t('telarhilo.ask',"How do you make the steps?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Chichén Viejo · Casa del Engobe',lat:20.67148084,lon:-88.57143221,people:[
    {...guide('engobewash_guide','Inés',t('engobewash.role',"Potter"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-0.20,trim:'#e7a952',line:[t('engobewash.line',"See the red band under the pale rim? I brush on a layer of liquid clay before firing."),t('engobewash.detail',"It changes the surface color. I leave a narrow strip bare so you can compare it with the clay underneath.")],
      replies:[{key:'more',text:t('engobewash.ask',"What does slip do?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'El Gran Maya · Casa de los Manteles',lat:20.68005018,lon:-88.56678857,people:[
    {...guide('mantelwork_guide','Alma',t('mantelwork.role',"Seamstress"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8e4030',[]),
      facing:-1.36,trim:'#e7a952',line:[t('mantelwork.line',"Pick a spool. I use the red one to mend our dining linens."),t('mantelwork.detail',"Follow a thread along the cloth. Weave across the gap, over one thread and under the next. On the way back, reverse the pattern.")],
      replies:[{key:'more',text:t('mantelwork.ask',"How do you hide a mend?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'El Gran Maya · Casa del Agua',lat:20.67966681,lon:-88.56602414,people:[
    {...guide('aguahost_guide','Diego',t('aguahost.role',"Pool attendant"),0,0,'M',1.73,'#975738','short','#33241a','#296859',['glasses']),
      facing:2.29,trim:'#e7a952',line:[t('aguahost.line',"Follow the blue tiles through the changing room. My daughter calls that pattern a wave."),t('aguahost.detail',"At the highest tile. From there each square drops a step until the next wave starts.")],
      replies:[{key:'more',text:t('aguahost.ask',"Where does the wave turn?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'El Gran Maya · Sala de la Selva',lat:20.67998687,lon:-88.56593257,people:[
    {...guide('selva_art_guide','Mara',t('selva_art.role',"Garden guide"),0,0,'F',1.61,'#975738','ponytail','#33241a','#845027',[]),
      facing:0.58,trim:'#e7a952',line:[t('selva_art.line',"Stand under the veranda and look up at the dark beams. Then step back into the sun."),t('selva_art.detail',"It shades the white walls and gives us a dry place to watch rain run off the thatch.")],
      replies:[{key:'more',text:t('selva_art.ask',"Why such a deep veranda?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'El Gran Maya · Casa del Telar',lat:20.67995181,lon:-88.56713774,people:[
    {...guide('egm_tel_guide','Lucía',t('egm_tel.role',"Textile worker"),0,0,'F',1.61,'#975738','ponytail','#33241a','#296859',['glasses']),
      facing:-1.37,trim:'#e7a952',line:[t('egm_tel.line',"Look past the foot of the bed. Two pale cords hold the folded mosquito net above it."),t('egm_tel.detail',"They gather the fabric by day. At night you release the ties and tuck the edges of the net under the mattress.")],
      replies:[{key:'more',text:t('egm_tel.ask',"What do the colored ties do?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'El Gran Maya · Casa del Oriente',lat:20.68008505,lon:-88.56638504,people:[
    {...guide('egm_oriente_guide','Bruno',t('egm_oriente.role',"Tile setter"),0,0,'M',1.73,'#975738','short','#33241a','#8c3342',[]),
      facing:0.06,trim:'#e7a952',line:[t('egm_oriente.line',"Follow the steps into the room. Look for a band of small green and red tiles above the washbasin."),t('egm_oriente.detail',"I moved each green square one row up or down. The red tiles mark where the line turns.")],
      replies:[{key:'more',text:t('egm_oriente.ask',"How did you make the wave?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Pavarotti',lat:20.67982128,lon:-88.56674008,people:[
    {...guide('egm_buffet_guide','Mateo',t('egm_buffet.role',"Breakfast cook"),0,0,'M',1.73,'#975738','short','#33241a','#8e4030',[]),
      facing:0.23,trim:'#e7a952',line:[t('egm_buffet.line',"Turn toward the painted sunrise and look up at the dark beams. Under this high roof even a quiet breakfast sounds like a concert."),t('egm_buffet.detail',"The hotel remembers the tenor Luciano Pavarotti’s visit in 1997. He stayed in a villa here on the grounds.")],
      replies:[{key:'more',text:t('egm_buffet.ask',"Why the name Pavarotti?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Café y Artesanías',lat:20.67996859,lon:-88.56802116,people:[
    {...guide('mayacafe_guide','Inés del Río',t('mayacafe.role',"Barista"),0,0,'F',1.61,'#975738','ponytail','#33241a','#8c3342',[]),
      facing:-3.43,trim:'#e7a952',line:[t('mayacafe.line',"Look at the woven panels beside the entrance. Follow one turquoise thread across the front and you’ll see the pattern repeat."),t('mayacafe.detail',"Go around the left end of the counter to the weaving room. The upright threads on the loom are called the warp.")],
      replies:[{key:'more',text:t('mayacafe.ask',"Where can I see the threads?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Taller de relieves de Xtoloc',lat:20.68051028,lon:-88.56833442,people:[
    {...guide('xtbird_guide','Lidia',t('xtbird.role',"Carver"),0,0,'F',1.61,'#975738','ponytail','#33241a','#296859',['glasses']),
      facing:0.21,trim:'#e7a952',line:[t('xtbird.line',"Look at the bird on the wall. I left the wing higher than the background so that the feathers catch the light."),t('xtbird.detail',"The altar in the third chamber of the nearby Xtoloc temple once had carvings of birds and plants. This is my own design.")],
      replies:[{key:'more',text:t('xtbird.ask',"What inspired the bird?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Mayaland · Casa del Estanque',lat:20.67955553,lon:-88.56768035,people:[
    {...guide('pondpath_guide','Adrián',t('pondpath.role',"Garden host"),0,0,'M',1.73,'#975738','short','#33241a','#845027',[]),
      facing:-0.20,trim:'#e7a952',line:[t('pondpath.line',"Look out from the terrace. The footpath curves past the end of the pool below the palms."),t('pondpath.detail',"Follow the steps down to the path and turn toward the garden lamps. They mark the east bank.")],
      replies:[{key:'more',text:t('pondpath.ask',"How do I get there?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Mayaland · Casa del Cedro',lat:20.67991617,lon:-88.56759065,people:[
    {...guide('cedrohost_guide','Elena',t('cedrohost.role',"Housekeeper"),0,0,'F',1.61,'#975738','ponytail','#33241a','#315277',['glasses']),
      facing:-0.13,trim:'#e7a952',line:[t('cedrohost.line',"Look through the shutters. The room has two beds, each with a blue runner across the foot."),t('cedrohost.detail',"Try the right door behind the beds. The folded linens are on the back shelves.")],
      replies:[{key:'more',text:t('cedrohost.ask',"Where are the linens?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Choco-Story',lat:20.68016540,lon:-88.56806225,people:[
    {...guide('cacaocup_guide','Itzel',t('cacaocup.role',"Chocolate maker"),0,0,'F',1.65,'#905233','ponytail','#33251f','#176954',['glasses']),
      facing:-2.15,trim:'#ffac4f',line:[t('cacaocup.hello',"Look at the two cups. I put the smaller one up high. How would you make foam without a whisk?"),t('cacaocup.detail',"Exactly! Maya artists showed people pouring a cacao drink from a small vessel into a larger one on the ground. The falling stream made the chocolate froth.")],
      replies:[{key:'more',text:t('cacaocup.ask',"Would you pour from above?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Mayaland · Casa de las Palmas',lat:20.67911136,lon:-88.56760488,people:[
    {...guide('palmstay_guide','Nicolás',t('palmstay.role',"Groundskeeper"),0,0,'M',1.74,'#955939','short','#311f18','#87432b',[]),
      facing:1.21,trim:'#efcd71',line:[t('palmstay.hello',"See how the palm thatch overlaps? From the upper terrace you can pick out the individual layers along the eaves."),t('palmstay.detail',"Step onto the porch and turn right. At the top you can compare the two thatched roofs.")],
      replies:[{key:'more',text:t('palmstay.ask',"Where are the stairs?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Mayaland · Casa Principal',lat:20.67928676,lon:-88.56810399,people:[
    {...guide('maya_arch_guide','Marisol',t('maya_arch.role',"Hotel guide"),0,0,'F',1.62,'#975738','ponytail','#32241b','#345379',['glasses']),
      facing:-1.66,trim:'#eda145',line:[t('maya_arch.hello',"Use the checkerboard floor to get your bearings. Face the leafy arch and you’re looking west, toward El Caracol."),t('maya_arch.detail',"Caracol means snail. The staircase curls up inside the round tower like a shell. Compare it with our straight stairs when you visit the observatory.")],
      replies:[{key:'more',text:t('maya_arch.ask',"Why is it called El Caracol?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa del Naranjo',lat:20.67659776,lon:-88.56829661,people:[
    {...guide('naranjo_guide','Tomás',t('naranjo.role',"Gardener"),0,0,'M',1.71,'#995537','short','#281911','#477258',[]),
      facing:-1.66,trim:'#f0aa51',line:[t('naranjo.hello',"See those two doors opening onto one terrace? There’s another cottage near the pool where two rooms share a terrace like this."),t('naranjo.reply',"Karl Ruppert lived there while surveying Chichén Itzá for the Carnegie Institution. That terrace overlooks the fountain garden.")],
      replies:[{key:'more',text:t('naranjo.ask',"Who lived near the pool?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Hotel Villas Arqueológicas',lat:20.67657375,lon:-88.56704290,people:[
    {...guide('villas_chichen_guide','Beatriz',t('villas_chichen.role',"Host"),0,0,'F',1.64,'#95533c','ponytail','#2b1a16','#27645d',['glasses']),
      facing:0.18,trim:'#f3ad59',line:[t('villas_chichen.hello',"Look through the arches. At noon, when the courtyard fills with sunlight, you can still walk in the shade of the gallery."),t('villas_chichen.detail',"Go through the library and the billiards room. Step out into the garden and look for the L-shaped pool.")],
      replies:[{key:'more',text:t('villas_chichen.question',"How do I get to the pool?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa del Fogón · 5C41',lat:20.67077321,lon:-88.5717894,people:[
    {...guide('viejo5c41_guide','Celia',t('viejo5c41.role',"Field archaeologist"),0,0,'F',1.65,'#995537','ponytail','#2d1b17','#285c6c',['glasses']),
      facing:1.64,trim:'#eab272',line:[t('viejo5c41.hello',"The four stones beneath that table are pieces of columns. Was this a table or did people sit on the stones? Both ideas fit the finds."),t('viejo5c41.detail',"Rain ran through a channel beneath the paving. We could trace it for eight metres before it disappeared under the next house.")],
      replies:[{key:'more',text:t('viejo5c41.question',"What lies beneath this path?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de los Nichos · 5C42',lat:20.67079305,lon:-88.57165415,people:[
    {...guide('viejo5c42_guide','Emilio',t('viejo5c42.role',"Stoneworker"),0,0,'M',1.7,'#995537','short','#2d1b17','#8c5431',[]),
      facing:-1.4,trim:'#eab272',line:[t('viejo5c42.hello',"Look under the benches in the three little rooms. Leave a gap between two supports and you have a place for a jar."),t('viejo5c42.detail',"Some carved stones were used again in this house. Follow the curved ends of the long bench and look for the scrolls.")],
      replies:[{key:'more',text:t('viejo5c42.question',"Where are the older stones?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Galería de la Muralla Sur',lat:20.6707151,lon:-88.57260981,people:[
    {...guide('viejoborde_guide','Julián',t('viejoborde.role',"Carpenter"),0,0,'M',1.71,'#895439','short','#332619','#355c63',[]),
      facing:-1.4,trim:'#c79c59',line:[t('viejoborde.hello',"Follow the beam above the columns. Five supports stand in the long room. The last two mark the passage through the wall."),t('viejoborde.detail',"The beam takes the weight of those short crosspieces. With the posts carrying the roof, we can leave the front open to the breeze.")],
      replies:[{key:'more',text:t('viejoborde.question',"Why leave that side open?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa del Pórtico · 5C8',lat:20.67076981,lon:-88.57279528,people:[
    {...guide('viejo5c8_guide','Clara',t('viejo5c8.role',"Ceramics researcher"),0,0,'F',1.68,'#985437','ponytail','#2d1b17','#9e4334',['glasses']),
      facing:-1.27,trim:'#eab272',line:[t('viejo5c8.hello',"Can you see the broken pots on the bench? Excavators sorted 3,767 fragments from this building."),t('viejo5c8.detail',"Most belong to the same ceramic tradition, but 210 came from a later one. They suggest people came back to live here.")],
      replies:[{key:'more',text:t('viejo5c8.question',"What did the fragments tell you?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de la Terraza · 5C25',lat:20.67081635,lon:-88.57283257,people:[
    {...guide('viejo5c25_guide','Ana',t('viejo5c25.role',"Weaver"),0,0,'F',1.6,'#985437','ponytail','#2d1b17','#226961',[]),
      facing:1.68,trim:'#eab272',line:[t('viejo5c25.hello',"Look at the threads above the diamonds. Those are the warp. I pass the coloured threads over and under them."),t('viejo5c25.detail',"Each row shifts by one thread. I count out to the widest part, then count back in.")],
      replies:[{key:'more',text:t('viejo5c25.question',"How do you make the diamonds?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Altar de la Plaza Sur · 5C13',lat:20.67104861,lon:-88.57244088,people:[
    {...guide('viejoaltar_guide','Rosa',t('viejoaltar.role',"Potter"),0,0,'F',1.64,'#975339','ponytail','#342120','#456d67',['glasses']),
      facing:2.4,trim:'#d6a868',line:[t('viejoaltar.hello',"Turn a potsherd on its edge. You can see the grains in the clay beneath the smooth slip. Even a broken piece tells you how the potter worked."),t('viejoaltar.detail',"Look across the north steps at the flared bowls. Archaeologists found a fragment of an incense burner here. The wide lip leaves room for the smoke to rise.")],
      replies:[{key:'more',text:t('viejoaltar.question',"What did they find at this altar?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Templo de las Cabecitas · 5C3',lat:20.67124566,lon:-88.57236865,people:[
    {...guide('viejocabezas_guide','Tomás',t('viejocabezas.role',"Stone carver"),0,0,'M',1.69,'#9d5d38','short','#291c13','#8d4731',[]),
      facing:-1.2,trim:'#d9c492',line:[t('viejocabezas.hello',"See the figures holding up the doorway? Beyond them, look for a face with spirals in its eyes. Even now there are traces of red in the grooves."),t('viejocabezas.detail',"The limestone head found here is barely 35 centimetres tall. The big carving behind it shows how a chisel could turn stone into beads, teeth and curls.")],
      replies:[{key:'more',text:t('viejocabezas.question',"Which one did they find?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Santuario de la Tumba · 5C12',lat:20.67149782,lon:-88.5726402,people:[
    {...guide('viejotumba_guide','Inés',t('viejotumba.role',"Museum educator"),0,0,'F',1.61,'#93573b','ponytail','#31221a','#2a776e',['glasses']),
      facing:2.18,trim:'#c4dcd1',line:[t('viejotumba.hello',"Under six slabs, excavators counted 7,506 beads. Look at their blue finish. Someone made paste look like turquoise."),t('viejotumba.detail',"Some archaeologists think Ten Deer rested here. His portrait survives in the Gallery of the Monkeys, but nothing here names the people buried together.")],
      replies:[{key:'more',text:t('viejotumba.question',"Do we know whose tomb it was?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'El Arco · 5C35',lat:20.67186836,lon:-88.57267648,people:[
    {...guide('viejogranarco_guide','Marisol',t('viejogranarco.role',"Archaeologist"),0,0,'F',1.67,'#905137','ponytail','#2b1d16','#836135',['glasses']),
      facing:1.32,trim:'#efc785',line:[t('viejogranarco.hello',"See those teeth overhead? The stones fell long ago. When we put them together, the entire doorway becomes a mouth."),t('viejogranarco.detail',"Look beside the passage for a looping game board. Someone scratched it into smooth plaster before this arch covered the older buildings.")],
      replies:[{key:'more',text:t('viejogranarco.question',"What was here first?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa del Chultún · 5C32',lat:20.67192837,lon:-88.57246834,people:[
    {...guide('viejo5c32_guide','Elena',t('viejo5c32.role',"Conservator"),0,0,'F',1.65,'#965434','ponytail','#2b1d16','#3c6369',['glasses']),
      facing:1.21,trim:'#e9c48d',line:[t('viejo5c32.hello',"The two handles give it away. That tiny jar by the doorway held a jade ear ornament and a pendant made of shell."),t('viejo5c32.detail',"Follow the row of three columns. Pieces of mortar and stucco suggest a flat roof here.")],
      replies:[{key:'more',text:t('viejo5c32.question',"What held up the roof?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de las Banquetas · 5C33',lat:20.67183409,lon:-88.57248514,people:[
    {...guide('viejo5c33_guide','Mateo',t('viejo5c33.role',"Mason"),0,0,'M',1.71,'#805037','short','#2b1d16','#8b442e',['glasses']),
      facing:1.91,trim:'#e9c48d',line:[t('viejo5c33.hello',"See the carved blocks among the rough stones? People here built new walls with pieces of older buildings."),t('viejo5c33.detail',"In the main room people could sit facing each other. Next door a single bench wraps around three walls.")],
      replies:[{key:'more',text:t('viejo5c33.question',"Why are the benches different?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa del Vestíbulo · 5C34',lat:20.67183212,lon:-88.57246193,people:[
    {...guide('viejo5c34_guide','Luz',t('viejo5c34.role',"Field illustrator"),0,0,'F',1.59,'#a86643','ponytail','#2b1d16','#8d4160',['backpack']),
      facing:2.61,trim:'#e9c48d',line:[t('viejo5c34.hello',"That short wall changes the view. From the courtyard you can hardly tell how far the southern room extends."),t('viejo5c34.detail',"Three successive stucco floors in one room. A floor can tell you how many times a space changed.")],
      replies:[{key:'more',text:t('viejo5c34.question',"What did you draw inside?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de las Seis Columnas · 5C36',lat:20.67184073,lon:-88.57217506,people:[
    {...guide('viejo5c36_guide','Iván',t('viejo5c36.role',"Local guide"),0,0,'M',1.76,'#915639','short','#2b1d16','#367450',['backpack']),
      facing:-1.61,trim:'#e9c48d',line:[t('viejo5c36.hello',"Walk between the six columns and turn around. The space in front of the rooms is almost as deep as the rooms themselves."),t('viejo5c36.detail',"Look west for the little courtyard. Channels in the rock guided rainwater into a cistern called a chultún.")],
      replies:[{key:'more',text:t('viejo5c36.question',"Where did they get water?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Templo del Tambor',lat:20.67168675,lon:-88.57230971,people:[
    {...guide('viejo_tambor_ana','Ana',t('viejo_tambor.role',"Ceramicist"),0,0,'F',1.64,'#9d5a44','ponytail','#251b1b','#307477',['backpack']),
      facing:-1.83,trim:'#efc782',line:[
        t('viejo_tambor.hello',"I make clay instruments. The one that gave this building its name would fit in your hands. Look down by the back wall."),
        t('viejo_tambor.detail',"Two little chambers joined together. Archaeologists found the drum right on the floor. Imagine finding something that fragile still in place.")],
      replies:[{key:'more',text:t('viejo_tambor.question',"What was unusual about it?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Puerta 2 del Sacbé 26',lat:20.67152547,lon:-88.57184414,people:[
    {...guide('viejo_puerta_dario','Darío',t('viejo_puerta.role',"Walking guide"),0,0,'M',1.72,'#85502f','short','#201715','#89442b',['glasses']),
      facing:1.32,trim:'#ddcb88',line:[
        t('viejo_puerta.hello',"My favorite view is from under the vault. Follow the pale paving with your eyes and you can see where the road turns."),
        t('viejo_puerta.detail',"This is where Sacbé 26 met the enclosure. The bigger arch across the plaza served a different road.")],
      replies:[{key:'more',text:t('viejo_puerta.question',"Why two gates?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Columnata del Yugo',lat:20.67151316,lon:-88.57205894,people:[
    {...guide('viejo_yugo_celia','Celia',t('viejo_yugo.role',"Museum educator"),0,0,'F',1.59,'#a46745','ponytail','#332424','#913e24',['glasses']),
      facing:1.15,trim:'#f2d697',line:[
        t('viejo_yugo.hello',"People ask me which column gave the hall its name. It was a piece of carved limestone buried in the fill."),
        t('viejo_yugo.detail',"It was part of a U-shaped stone yoke. You see them in ballgame art. Whether anyone actually played wearing one is a harder question.")],
      replies:[{key:'more',text:t('viejo_yugo.question',"What was the carving?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Plataforma de la Tortuga',lat:20.6714871,lon:-88.57223119,people:[
    {...guide('viejo_tortuga_tomas','Tomás',t('viejo_tortuga.role',"Nature guide"),0,0,'M',1.69,'#925539','short','#291a13','#326758',['backpack']),
      facing:2.27,trim:'#e4c572',line:[
        t('viejo_tortuga.hello',"I walked straight past the turtle the first time. Try looking at the steps from the side. See the neck rising up?"),
        t('viejo_tortuga.detail',"With the four flippers and the round platform, you can see the whole animal. In Maya creation stories a turtle shell can stand for the earth.")],
      replies:[{key:'more',text:t('viejo_tortuga.question',"What does the shell mean?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Patio Sur de los Caracoles',lat:20.67065715,lon:-88.57242954,people:[
    {...guide('viejo_patio_mara','Mara',t('viejo_patio.role',"Potter"),0,0,'F',1.64,'#965836','ponytail','#31211c','#93412c',['glasses']),
      facing:-1.82,trim:'#f4c995',line:[
        t('viejo_patio.hello',"My first bowls always leaned to one side. My aunt told me to watch the rim against a straight beam. Try it in the gallery."),
        t('viejo_patio.detail',"Go through the middle, then turn left between the columns. The passage takes you straight into the House of the Snails.")],
      replies:[{key:'more',text:t('viejo_patio.question',"Where does the passage lead?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de los Caracoles',lat:20.67084,lon:-88.57235918,people:[
    {...guide('viejo_caracoles_ines','Inés',t('viejo_caracoles.role',"Illustrator"),0,0,'F',1.61,'#9a6545','ponytail','#211a18','#83558b',['backpack']),
      facing:1.94,trim:'#f4da96',line:[
        t('viejo_caracoles.hello',"I drew all the shells facing the same way. Then I looked again. The little creatures above the vine are going the other way!"),
        t('viejo_caracoles.detail',"Follow the vine from the middle figure to the two on the sides. Some archaeologists think it tells the story of a family.")],
      replies:[{key:'more',text:t('viejo_caracoles.question',"Who is in the vine?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Portal de las Columnas Atlantes',lat:20.67054268,lon:-88.57201815,people:[
    {...guide('viejo_atlantes_raul','Raúl',t('viejo_atlantes.role',"Local guide"),0,0,'M',1.71,'#905438','short','#231a16','#236567',['glasses']),
      facing:2.56,trim:'#f2ca88',line:[
        t('viejo_atlantes.hello',"Start at their feet. See how the joints between the drums become part of the costume? Now look at the weight above their heads."),
        t('viejo_atlantes.detail',"Go around to the south wall. The crossed shafts behind the shield run across several stones.")],
      replies:[{key:'more',text:t('viejo_atlantes.question',"What else should I see?"),answer:1},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Palacio de los Falos',lat:20.67082618,lon:-88.57217743,people:[
    {...guide('viejo_palacio_noemi','Noemí',t('viejo_palacio.role',"Stone carver"),
      0,0,'F',1.63,'#995e43','ponytail','#241917','#0c706c',['backpack']),
      facing:1.72,trim:'#f1c271',line:[
        t('viejo_palacio.hello',"My grandfather made me sketch the gaps between the figures first. From here you can see the pairs on the frieze above the stairs."),
        t('viejo_palacio.detail',"Look for the woven stone pattern on the north porch. A woven mat was a sign of authority. Imagine carving each crossing by hand.")],
      replies:[{key:'more',text:t('viejo_palacio.question',"What is on the other side?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de los Monos',lat:20.67098531,lon:-88.57251582,people:[
    {...guide('viejo_monos_lia','Lía',t('viejo_monos.role',"Archaeology student"),
      0,0,'F',1.67,'#a36742','ponytail','#2e1b18','#a3435a',['backpack']),
      facing:2.37,trim:'#ecd28c',line:[
        t('viejo_monos.hello',"Count the columns from here and you get nine. Step inside and count the second row. I missed one the first time."),
        t('viejo_monos.detail',"Wooden beams under two vaults. When the beams burned and fell, they left dark marks on the stucco floor.")],
      replies:[{key:'more',text:t('viejo_monos.question',"What did the second row hold?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de los Búhos',lat:20.67092477,lon:-88.57248165,people:[
    {...guide('viejo_buhos_irene','Irene',t('viejo_buhos.role',"Ceramic artist"),
      0,0,'F',1.59,'#a25e42','ponytail','#2e1b18','#257365',['glasses']),
      facing:2.12,trim:'#ecd28c',line:[
        t('viejo_buhos.hello',"When I sketch this temple I start with two circles for the eyes. Then the wings take up the rest of the page."),
        t('viejo_buhos.detail',"Follow the little turtles just below the owls. Now look at the row above them. Which way are they going?")],
      replies:[{key:'more',text:t('viejo_buhos.question',"Are there other animals?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Templo de la Serie Inicial',lat:20.67133074,lon:-88.57191644,people:[
    {...guide('viejo_inicial_elisa','Elisa',t('viejo_inicial.role',"Calendar researcher"),
      0,0,'F',1.56,'#a56142','ponytail','#34201b','#ab422a',['glasses'],
      t('viejo_inicial.hello',"The date on a stone lintel gave this whole group of buildings its name. Can you count the marks above the doorway?"),
      t('viejo_inicial.detail',"A dot counts as one and a bar counts as five. Look for two bars together. That part of the Long Count reads ten.")),
      facing:-0.74,trim:'#ecd28c',replies:[
        {key:'more',text:t('viejo_inicial.question',"How do I read them?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de la Luna',lat:20.67105169,lon:-88.57194712,people:[
    {...guide('viejo_luna_dalia','Dalia',t('viejo_luna.role',"Illustrator"),
      0,0,'F',1.63,'#975737','ponytail','#34201b','#6564a0',['backpack'],
      t('viejo_luna.hello',"My little brother saw a rabbit in the moon before I did. Now I look for its ears first."),
      t('viejo_luna.detail',"Walk between the four broad columns in the middle. The little sanctuary beyond them has a carving inspired by the rabbit found here.")),
      facing:-2.96,trim:'#ecd28c',replies:[
        {key:'more',text:t('viejo_luna.question',"Where can I see it?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Alberca de la Hacienda',lat:20.67671252,lon:-88.56943273,people:[
    {...guide('yuc_alberca_julia','Julia',t('yuc_alberca.role',"Garden guide"),
      0,0,'F',1.58,'#9c5837','ponytail','#2a1916','#315d85',['glasses'],
      t('yuc_alberca.hello',"Stand by the steps and look at the palms twice. Once above the water, once in the pool."),
      t('yuc_alberca.detail',"A single ripple breaks a whole tree into pieces. I try to sketch those shapes before the water settles.")),
      facing:-1.288,trim:'#f4c583',replies:[
        {key:'more',text:t('yuc_alberca.question',"What do you look for?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa del Coral',lat:20.67638170,lon:-88.56960007,people:[
    {...guide('yuc_coral_eva','Eva',t('yuc_coral.role',"Carpenter"),
      0,0,'F',1.67,'#b0674a','ponytail','#2a1916','#b24e39',[],
      t('yuc_coral.hello',"I listen to a rocking chair before I sit in it. If it knocks, one runner needs a little more sanding."),
      t('yuc_coral.detail',"On the veranda beside each door. Look down at the two runners under the seat.")),
      facing:-2.131,trim:'#f4c583',replies:[
        {key:'more',text:t('yuc_coral.question',"Which chair?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de la Lima',lat:20.67560821,lon:-88.56923110,people:[
    {...guide('yuc_lima_ada','Ada',t('yuc_lima.role',"Stone mason"),
      0,0,'F',1.62,'#ad6447','ponytail','#2a1916','#397653',[],
      t('yuc_lima.hello',"No two stones on this wall are quite the same color. I lay the blocks out in the grass before I start."),
      t('yuc_lima.detail',"Inside on the left, behind the bed. Follow the rows to the little arched niche.")),
      facing:-2.371,trim:'#f4c583',replies:[
        {key:'more',text:t('yuc_lima.question',"Where can I see the stone?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa del Copal',lat:20.67560009,lon:-88.56939412,people:[
    {...guide('yuc_copal_solana','Solana',t('yuc_copal.role',"Seamstress"),
      0,0,'F',1.7,'#814b32','ponytail','#2a1916','#993776',[],
      t('yuc_copal.hello',"My first job was hemming a curtain for a four-poster bed. I still fold the corners the way my aunt showed me."),
      t('yuc_copal.detail',"Go through the sitting room. Look for the short folds between the wooden posts.")),
      facing:-2.343,trim:'#f4c583',replies:[
        {key:'more',text:t('yuc_copal.question',"Is there one here?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa de la Ceiba',lat:20.67704856,lon:-88.56936410,people:[
    {...guide('garden_ceiba_nora','Nora',t('garden_ceiba.role',"Textile maker"),
      0,0,'F',1.58,'#ad6042','ponytail','#2a1916','#376569',[],
      t('garden_ceiba.hello',"I start with a single color in the middle. Every time I change the thread the diamond grows another ring."),
      t('garden_ceiba.detail',"Look between the two doors at the back of the bedroom. Then look at the foot of the bed. Can you spot the same colors?")),
      facing:0.914,trim:'#f4c583',replies:[
        {key:'more',text:t('garden_ceiba.question',"Where can I see one?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Portal de las Palmas',lat:20.67717783,lon:-88.56906097,people:[
    {...guide('garden_palmas_pilar','Pilar',t('garden_palmas.role',"Garden historian"),
      0,0,'F',1.66,'#9d654a','ponytail','#2a1916','#a35633',['glasses','backpack'],
      t('garden_palmas.hello',"Before they welcomed travelers, some cottages here were home to archaeologists working at Chichén Itzá."),
      t('garden_palmas.detail',"Harry Pollock was one of them. I like to imagine him brushing the dust off his shoes at the end of the day.")),
      facing:-0.554,trim:'#f4c583',replies:[
        {key:'more',text:t('garden_palmas.question',"Who stayed here?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa del Hibisco',lat:20.67690367,lon:-88.56899442,people:[
    {...guide('garden_hibisco_clara','Clara',t('garden_hibisco.role',"Hammock weaver"),
      0,0,'F',1.62,'#b27052','ponytail','#2a1916','#733259',[],
      t('garden_hibisco.hello',"You can see through a hammock when it hangs empty. Stretch it wide and you can see how the threads share the weight."),
      t('garden_hibisco.detail',"Take the steps and turn right on the porch. I chose a stripe for every color of thread left in my basket.")),
      facing:-0.442,trim:'#f4c583',replies:[
        {key:'more',text:t('garden_hibisco.question',"Can I see the weave?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa del Jardín',lat:20.67658153,lon:-88.56946473,people:[
    {...guide('garden_jardin_rosa','Rosa',t('garden_jardin.role',"Innkeeper"),
      0,0,'F',1.69,'#8a5037','ponytail','#2a1916','#426636',[],
      t('garden_jardin.hello',"I keep this seat by the garden for early mornings. The birds always get here before I do."),
      t('garden_jardin.detail',"Look for the arches of the main house. The dining room is to your right as you climb the steps.")),
      facing:2.521,trim:'#f4c583',replies:[
        {key:'more',text:t('garden_jardin.question',"Which way to breakfast?"),answer:1},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Casa D de las Monjas',lat:20.67809771,lon:-88.57083697,people:[
    {...guide('casad_alma','Alma',t('casad.role',"Photography student"),
      0,0,'F',1.61,'#ae6c45','ponytail','#291b21','#507293',['backpack'],
      t('casad.hello',"I brought an old photograph to find where the camera stood. I had to look up!"),
      t('casad.first',"Maudslay photographed the east wing of Las Monjas from this roof. Look for the doorway above the great terrace."),
      t('casad.second',"Go around the back. Follow the steps and turn onto the roof at the landing.")),
      facing:2.83,trim:'#f9bd6c',replies:[
        {key:'story',text:t('casad.q1',"Where was it taken?"),answer:1},
        {key:'more',text:t('casad.q2',"How do I get up?"),answer:2},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Hacienda Chichén',lat:20.676274,lon:-88.569261,people:[
    {...guide('hchichen_elena','Elena',t('hchichen.role',"Garden cook"),
      0,0,'F',1.61,'#ae6c45','ponytail','#291b21','#3c8867',[],
      t('hchichen.hello',"Smell my hands. I spent the morning picking mint for the lime drinks."),
      t('hchichen.first',"Up the steps under the arches. Turn left at the portal for the bar, or right for a table by the windows."),
      t('hchichen.second',"My grandmother used to toast squash seeds on the comal. When the first one pops I still hear her calling me to come stir.")),
      facing:-1.32,trim:'#f9bd6c',replies:[
        {key:'story',text:t('hchichen.q1',"Where do you serve them?"),answer:1},
        {key:'more',text:t('hchichen.q2',"What are you making later?"),answer:2},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'El Mercado',lat:20.68127134,lon:-88.5670352,people:[
    {...guide('mercado_marisol','Marisol',t('mercado.role',"Architecture student"),
      0,0,'F',1.59,'#ae7456','ponytail','#241922','#a74428',['backpack'],
      t('mercado.hello',"I came to draw a market. I ended up drawing shadows. Watch how the columns frame that square of light."),
      t('mercado.first',"The name suggests it, but nobody knows for sure. I leave the stalls out of my sketches."),
      t('mercado.second',"Go straight through the portico. Compare a corner column with its neighbor. See how much thicker it is?")),
      facing:2.65,trim:'#e8bb63',replies:[
        {key:'story',text:t('mercado.q1',"Did people trade here?"),answer:1},
        {key:'walk',text:t('mercado.q2',"What should I look for?"),answer:2},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Grupo de las Mil Columnas',lat:20.68192084,lon:-88.56793202,people:[
    {...guide('columnas_luz','Luz',t('columnas.role',"Local guide"),
      0,0,'F',1.67,'#a76042','ponytail','#241922','#1c7375',['glasses'],
      t('columnas.hello',"My nephew and I counted the columns in this wing. He turned the corner and kept counting. I stopped too soon!"),
      t('columnas.first',"In the western colonnade, four rows of forty-eight run north. Another thirty-two turn west. That makes 224 in the L."),
      t('columnas.second',"Follow the long aisle toward the temple. Look for the place where the round shafts give way to square piers.")),
      facing:0.53,trim:'#e8bb63',replies:[
        {key:'story',text:t('columnas.q1',"How many did you get?"),answer:1},
        {key:'walk',text:t('columnas.q2',"Where do I go next?"),answer:2},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Akab Dzib',lat:20.67831755,lon:-88.56982375,people:[
    {...guide('akab_ines','Inés',t('akab.role','History student'),
      1.92,-.94,'F',1.62,'#ad7051','ponytail','#291c24','#73374f',['backpack','glasses'],
      t('akab.hello','I counted seven doors on this side and guessed seven rooms. Then I saw the plan. Eighteen!'),
      t('akab.lintel','Akab Dzib means “dark writing.” Walk around to your right and enter at the south end. Look for carvings above the second doorway.'),
      t('akab.home','Some scholars link this house to Yahawal Cho’ K’ak’, a high-ranking Maya official. I wonder who slept in the smaller rooms.')),
      facing:-1.13,trim:'#e6b451',replies:[
        {key:'name',text:t('akab.name','Where does the name come from?'),answer:1},
        {key:'who',text:t('akab.who','Who lived here?'),answer:2},
        {text:t('soma.bye','Thanks!')}]}
  ]},
  // Iris is the fictional Asian robotics guide at the west approach.
  {place:'JPL · Jet Propulsion Laboratory',lat:34.19894511,lon:-118.17534506,people:[
    {...guide('jpl_iris','Iris',t('jpl_iris.role','Robotics guide'),
      3.8,-1.25,'F',1.61,'#e6b28e','curly','#231b24','#354480',['satchel'],
      t('jpl_iris.hello','Welcome to JPL! I’m Iris. Want to try driving a rover on Mars?'),
      t('jpl_iris.delay','I wish! A signal takes minutes to get there. Pick a path between the rocks first. Then send the commands and let the rover steer around obstacles.')),
      trim:'#ffba63',facing:-1.25,replies:[
        {key:'drive',text:t('jpl_iris.drive','Yes! Where’s the steering wheel?'),answer:1},
        {text:t('jpl_iris.visit','I’ll explore first. Thanks, Iris!')}
      ]},
  ]},
  {place:'Tomb of Iltutmish',lat:28.5251747,lon:77.1845557,people:[
    {...guide('delhi_meera','Meera',t('delhi_meera.role','Architectural sketcher'),
      20.9,-1.65,'F',1.65,'#ae704b','ponytail','#231d26','#146678',['backpack','glasses'],
      t('delhi_meera.hello','I’m drawing the white marble in the middle. It marks where Iltutmish lies, but his grave is a floor below us.'),
      t('delhi_meera.life','Iltutmish was enslaved as a boy. He became a military commander and then sultan of Delhi. His daughter Raziyya ruled here too, and led an army herself.'),
      t('delhi_meera.detail','Count the doorways. Three walls let you through. On the fourth, the tallest arch frames a prayer niche called a mihrab. It points toward Mecca.')),
      quiet:true,facing:2.1,trim:'#e6ab4e',
      replies:[{key:'history',text:t('delhi_meera.ask','Who was Iltutmish?'),answer:1},
        {key:'detail',text:t('delhi_meera.look','What should I look for?'),answer:2},{text:t('soma.bye','Thanks!')}]}
  ]},
  {place:'Monument of the Eponymous Heroes',lat:37.97507462,lon:23.72239153,people:[
    {...guide('agora_nikos','Nikos',t('agora_nikos.role','Typesetter'),
      6.24,12.7,'M',1.79,'#bc815e','short','#412928','#933e30',['glasses'],
      t('agora_nikos.hello','I set type for a living. When I see that long stone base, I wonder how big the letters had to be for the people at the back.'),
      t('agora_nikos.life','Picture ten bronze heroes in a row. Each gave his name to one of the ten tribes that organized civic life in Athens.'),
      t('agora_nikos.detail','Walk along the long side. Announcements hung on the face of the base below the statues. Imagine looking for news under your tribe’s hero.')),
      facing:-.32,trim:'#eed7ac',
      replies:[{key:'history',text:t('agora_nikos.ask','What stood here?'),answer:1},
        {key:'detail',text:t('agora_nikos.look','Where were the letters?'),answer:2},{text:t('soma.bye','Thanks!')}]}
  ]},
  // Fictional guard along the desk front. Door-local (-6.1,-5.35),
  // outside the turnstile lanes and the plaza entrance's moving panels.
  {building:'scaleai',place:'Scale AI, 650 Townsend Street, San Francisco',lat:37.770702,lon:-122.4033111,townsendArrival,people:[
    {...guide('scaleai_tommy','Tommy',t('townsend.tommy.role','Security guard'),
      -8.099065,.487484,'M',1.79,'#ba805c','short','#302933','#203753',['glasses'],
      t('townsend.tommy.hello','Hey, I’m Tommy. Welcome to 650 Townsend!'),
      t('townsend.tommy.stairs','Head through the glass gates and take a left at the atrium. Turn right at the foot of the stairs and follow all five flights up.'),
      t('townsend.tommy.view','The bench by the palm. When the sun comes out, I like watching those squares of light climb the stairs.')),
      floorBuilding:'scaleai',floorId:'F1',facing:1.56,trim:'#96b3c4',
      replies:[
        {key:'stairs',text:t('townsend.tommy.askStairs','How do I get to the sixth floor?'),answer:1},
        {key:'view',text:t('townsend.tommy.askView','What’s your favorite spot?'),answer:2},
        {text:t('townsend.tommy.bye','Thanks, Tommy!')}
      ]},
    neighbor('scaleai_nora','Nora',-47,-28,'F2','F',1.66,'#ba8362','bun','#3e2533','#983d38','glasses','#ffd282',
      t('soma.nora.role','Illustrator'),
      t('soma.nora.hello','I draw with the grain of the wood.'),
      t('soma.nora.ask','Where do you start?'),
      t('soma.nora.answer','With the darkest ridge. Everything else is a little lighter as it gets farther away.')),
    neighbor('scaleai_jules','Jules',31,-42,'F4','M',1.8,'#724635','curly','#251e28','#176579','satchel','#ffd282',
      t('soma.jules.role','Sound designer'),
      t('soma.jules.hello','Hear how quiet it gets here?'),
      t('soma.jules.ask','Where do you record?'),
      t('soma.jules.answer','Between the soft cushions. The atrium gives every footstep an echo.')),
    neighbor('scaleai_uma','Uma',47,-28,'F5','F',1.73,'#9b6043','braid','#523328','#655188','glasses','#ffd282',
      t('soma.uma.role','Printmaker'),
      t('soma.uma.hello','I’m mixing a new shade of fog.'),
      t('soma.uma.ask','What color is fog?'),
      t('soma.uma.answer','A little blue, a little peach. Look at the hills on that panel.')),
    neighbor('scaleai_lina','Lina',9.5,-38.5,'F1','F',1.65,'#b27556','ponytail','#392422','#ac4330','satchel','#ffd873',
      t('soma.lina.role','Coffee cart regular'),
      t('soma.lina.hello','You just missed my little coffee club. We’re up to three people and a fern.'),
      t('soma.lina.ask','Where do you meet?'),
      t('soma.lina.answer','Right here by the atrium. Tommy can spot us from a mile away by the yellow mugs.')),
    neighbor('scaleai_paz','Paz',-30,-42,'F3','F',1.73,'#8f533c','curly','#251c29','#384e90','glasses','#f4ae83',
      t('soma.paz.role','Textile designer'),
      t('soma.paz.hello','I’m trying to sketch these curtains before someone pulls them shut.'),
      t('soma.paz.ask','Which booth would you pick?'),
      t('soma.paz.answer','The blue one. Sit facing the glass and you can see the other colors reflected behind you.')),
    neighbor('scaleai_ellis','Ellis',4,-10,'F6','M',1.85,'#d2a07a','short','#6c392b','#315c59','backpack','#a7dbc6',
      t('soma.ellis.role','Engineer'),
      t('soma.ellis.hello','Six floors and I still count the steps every time.'),
      t('soma.ellis.ask','Why walk all the way up?'),
      t('soma.ellis.answer','I like seeing the skylight up close. On the way down I stop at the fourth-floor lounge to catch my breath.')),
    ...townsendTeam
  ]},
  {building:'brannan888',place:'888 Brannan Street, San Francisco',lat:37.7717260674,lon:-122.4051108956,people:[
    {...neighbor('brannan888_mika','Mika',-5,-16,'F1','F',1.61,'#d99e78','ponytail','#3e2533','#ae4d30','glasses','#ffd282',
      t('soma.mika.role','Sketcher'),
      t('soma.mika.hello','I keep losing count of the leaves.'),
      t('soma.mika.ask','On the green wall?'),
      t('soma.mika.answer','On the wooden panels by the entrance. The garden would take all year!')),audience:true},
    {...neighbor('brannan888_teo','Teo',5,-29,'F1','M',1.78,'#c49061','short','#251e28','#27655d','glasses','#ffd282',
      t('soma.teo.role','Editor'),
      t('soma.teo.hello','This is my favorite reading seat.'),
      t('soma.teo.ask','Why here?'),
      t('soma.teo.answer','The skylight hits the page and I can see my friends come in.')),audience:true},
    neighbor('brannan888_inez','Inez',2.9,-7.2,'F1','F',1.74,'#e0aa84','ponytail','#482d24','#7a415e','glasses','#fff2cc',
      t('soma.inez.role','Gallery host'),
      t('soma.inez.hello','Welcome to 888! Look up when you get past the low ceiling.'),
      t('soma.inez.ask','Where’s the garden?'),
      t('soma.inez.answer','Straight past the shared tables. It grows up the far wall, right around the windows.')),
    neighbor('brannan888_sol','Sol',-2.2,-38,'F1','M',1.71,'#744530','curly','#231b21','#507042','satchel','#efbd5b',
      t('soma.sol.role','Gardener'),
      t('soma.sol.hello','I started with one little pot of ivy on my desk.'),
      t('soma.sol.ask','And now a whole wall?'),
      t('soma.sol.answer','It got a bit out of hand. Step back to the timber steps and look for the different greens.'))
  ]},
  {building:'brannan999',place:'999 Brannan Street, San Francisco',lat:37.7703055386,lon:-122.4064922333,people:[
    {...neighbor('brannan999_etta','Etta',5,-13,'F1','F',1.71,'#83533b','curly','#523328','#85475f','glasses','#ffd282',
      t('soma.etta.role','Ceramicist'),
      t('soma.etta.hello','That blue reminds me of a glaze I made.'),
      t('soma.etta.ask','How did it turn out?'),
      t('soma.etta.answer','Green! My kiln likes surprises.')),audience:true},
    {...neighbor('brannan999_omar','Omar',-4.45,-40.41,'F1','M',1.82,'#ae784e','messy','#3e2533','#315688','glasses','#ffd282',
      t('soma.omar.role','Baker'),
      t('soma.omar.hello','I’m saving this end of the table for the bread.'),
      t('soma.omar.ask','What kind?'),
      t('soma.omar.answer','Sourdough with rosemary. Bea always saves me some soup.')),audience:true},
    neighbor('brannan999_ren','Ren',-1.8,-5.25,'F1','M',1.8,'#be8766','short','#26232c','#315374','glasses','#ffbd51',
      t('soma.ren.role','Receptionist'),
      t('soma.ren.hello','Welcome to 999. You’re just in time for lunch.'),
      t('soma.ren.ask','Which way to lunch?'),
      t('soma.ren.answer','Take the middle arch through the timber wall. Look for the long tables under the glass roof.')),
    neighbor('brannan999_bea','Bea',2,-36,'F1','F',1.59,'#9b5e40','curly','#512d29','#ae5524','satchel','#fff3ce',
      t('soma.bea.role','Lunch host'),
      t('soma.bea.hello','I keep an extra place at lunch. Someone always follows the smell of garlic.'),
      t('soma.bea.ask','What’s cooking?'),
      t('soma.bea.answer','Tomato soup and a grilled cheese cut into triangles. I’m very particular about the triangles.'))
  ]},
  // Fictional supporters off the public west entrance axis. No event schedule implied.
  // https://www.nba.com/warriors/news/gameday-recap-20250313
  // https://valkyries.wnba.com/news/history-in-real-time-valkyries-inaugural-season-milestones-20250722
  {place:'Thrive City, Chase Center',lat:37.7679855,lon:-122.388283,localOnly:true,people:[
    {...guide('thrive_jo','Jo','Valkyries supporter',-11,6,'F',1.69,'#a86746','bun','#342231','#a68ce4',['satchel'],
      'Welcome to Thrive City! Kayla Thornton scored the Valkyries’ first regular-season basket right here at Chase Center.',
      'A drifting fadeaway. I tried one in my driveway and scored two points for the recycling bin.'),trim:'#29233b'},
    {...guide('thrive_nico','Nico','Warriors supporter',-10,8,'M',1.77,'#d69368','messy','#322a24','#2048a0',['backpack'],
      'Welcome to Chase Center! Steph Curry hit his four-thousandth regular-season three here against Sacramento.',
      'I promised to practice one shot for every three he makes. I should have started earlier.'),trim:'#fed048'}
  ]},
  // https://bienvenue.chateauversailles.fr/fr/chateau/a-voir · Vestibule de Marbre
  // Fictional sketcher. Local (+2.85, -2.72) between the first two rows,
  // clear of both entry and side aisle centre. Only with the mounted RDC.
  {place:'Vestibule de Marbre, Versailles',lat:48.804727716,lon:2.120546401,
    building:'versailles-marbre',localOnly:true,people:[
      {...guide('versailles_solene','Solène','Architecture student',-1.410,-3.679,'F',1.67,
        '#ad7453','bun','#332229','#275451',['satchel'],
        'I counted thirty-two columns in my sketch. Then I tried to walk behind one.',
        'Sixteen are round. The other sixteen are pilasters against the walls. Both are Rance marble.',
        'The king’s bedroom is right over our heads. In 1679 they made this passage from the Marble Court to the gardens.'),
        trim:'#d2b283',floorBuilding:'versailles-marbre',floorId:'RDC',facing:-.39608,
        replies:[{key:'count',text:'What did you find?',answer:1},
          {key:'above',text:'What’s upstairs?',answer:2},{text:'Enjoy your sketch!'}]}
  ]},
  // https://presse.louvre.fr/jr-au-louvrenbspamp-le-secret-de-la-grandenbsppyramide/?lang=fr
  {place:'Cour Napoléon, Louvre',lat:48.8603282,lon:2.3365128,localOnly:true,people:[
    {...guide('cour_alix','Alix','Collage student',-10,-10,'F',1.64,'#c98765','ponytail','#533c36','#efe3c6',['satchel'],
      'Welcome to the Cour Napoléon! In 2019 JR used paper to make the pyramid look as if it rose from a deep pit.',
      'Try framing the glass between two fingers. Move one step sideways. That little shift is the whole trick.'),trim:'#76604d'}
  ]},
  // https://anishkapoor.com/110/cloud-gate-2
  {place:'Grainger Plaza, Millennium Park',lat:41.88268156,lon:-87.62331827,localOnly:true,people:[
    {...guide('grainger_remi','Remi','Street photographer',-14,5,'S',1.71,'#84513a','long','#251e2d','#1c5866',['glasses'],
      'Welcome to Millennium Park! Anish Kapoor put a whole skyline on a curve with Cloud Gate.',
      'I keep trying to take a picture without getting myself in it. So far the Bean is winning.'),trim:'#ef9f58'}
  ]},
  // Summer 2024 walking tour p3, west arc of the Beckman Mall footpath.
  // https://thisis.caltech.edu/documents/33801/Walking_Tour_Revision-Summer-2024-booklet.pdf
  {place:'Beckman Mall, Caltech',lat:34.138884,lon:-118.125687,people:[
    guide('caltech_ines','Inés','Architecture sketcher',0,1,'F',1.65,'#bc805e','ponytail','#332737','#ad512d',['satchel'],
      'I keep losing count whenever someone walks between the columns.',
      'There are 32 around Beckman Auditorium. Look up at the hanging lamps. They’re shaped like clusters of atoms.'),
    // Fictional rehearsal. Posts are offsets from the mall anchor to
    // the south lobby, back cross aisle and stage, measured in metres.
    {...guide('beckman_ruth','Ruth','House usher',15.4,-13.5,'F',1.69,'#864e37','long','#382d26','#902947',['glasses'],
      'Welcome to Beckman Auditorium! Follow the curve to either doorway for the orchestra seats.',
      'I always sit near the back for sound checks. If I can hear a whisper from there, we’re ready.'),floorBuilding:'caltech-drum',facing:0},
    {...guide('beckman_ari','Ari','Student sound engineer',11.7,-20.1,'S',1.74,'#bc835f','messy','#272126','#394a63',['satchel'],
      'Would you try a seat and tell me how the stage sounds?',
      'The room sounds different as soon as the audience fills it.'),floorBuilding:'caltech-drum',facing:Math.PI},
    {...guide('beckman_mae','Mae','Rehearsal lead',14.8,-46.6,'F',1.66,'#daab85','ponytail','#38241c','#1b6761',[],
      'We’re checking the stage before the doors open.',
      'I once spent half a rehearsal looking for my glasses. They were on the piano.'),floorBuilding:'caltech-drum',facing:0},
    // These offsets only locate the auditorium. Its mounted rows supply
    // the actual four seats for the fictional listening rehearsal.
    ...[
      guide('beckman_dev','Dev','Cellist',14,-34,'M',1.78,'#996145','messy','#26191a','#61455d',[],
        'Jo and I are listening for the lowest note on the cello.',
        'I felt it through the armrest before I heard it.'),
      guide('beckman_jo','Jo','Music student',14,-34,'F',1.62,'#e6b08b','bun','#513524','#376562',['glasses'],
        'Dev gave me a pencil to mark the rests.',
        'I dropped it during the quietest one.'),
      guide('beckman_ren','Ren','Student usher',14,-34,'S',1.71,'#9c6547','short','#301e21','#925033',[],
        'I switched sides for the second run.',
        'From here I can see the pianist’s hands.'),
      guide('beckman_ivy','Ivy','Acoustics student',14,-34,'F',1.69,'#684339','ponytail','#282329','#465e89',[],
        'Ari asked me to listen from the back rows.',
        'The stage whisper carried all the way here. So did the sneeze.')
    ].map(person=>({...person,floorBuilding:'caltech-drum',audience:true}))

  ]},
  // https://visit.stanford.edu/explore-campus
  // https://quake06.stanford.edu/4-repair-monuments
  // https://news.stanford.edu/stories/2016/06/stanford-class-2016-box
  // Walking route inspiration https://www.reddit.com/r/stanford/comments/1da65ku
  // White Plaza, clear of the curved seats and the bookstore approach.
  {place:'White Plaza, Stanford',lat:37.42496278,lon:-122.16937959,people:[
    {...guide('white_rina','Rina','Bookbinder',-2.68,10.3,'F',1.62,'#bb8059','bun','#302623','#af4d32',['glasses','satchel'],
      'Hold this corner for me? One splash and the ink runs.'),
      reference:'https://news.stanford.edu/stories/2022/01/sculptor-aristides-aris-demetrios-maker-memclaw-dies-89',facing:2.89}
  ]},
  {place:'Main Quad by Memorial Church, Stanford',lat:37.427487,lon:-122.170262,people:[
    guide('quad_luz','Luz','First-week guide',-5,-4,'F',1.66,'#b67551','ponytail','#462742','#a82c43',['backpack'],
      'First time on the Farm? I’ve got the short tour down to one spin.',
      'Face Memorial Church. That’s the south side of the Quad. Now turn around. Memorial Court leads you back toward the Oval and Palm Drive.'),
    guide('quad_otto','Otto','Campus sketcher',8,7,'M',1.84,'#efbf96','messy','#b85437','#2e606c',['glasses','satchel'],
      'I ran out of gold pencil again.',
      'That mosaic above the church doors is my final project. The Venetian artists came back in 1914 to replace mosaics after the quake. I’m on my fourth attempt at the sky.'),
    guide('quad_imani','Imani','Class historian',-34,-9,'F',1.73,'#74402e','curly','#302437','#d27633',['satchel'],
      'What would you put in a time capsule?',
      'The class of 2016 buried one by the west gate. Someone gave them running shoes. I’d put in the bike key I finally found after selling my bike.'),
    guide('quad_tao','Tao','Sculpture club',5,-25,'M',1.72,'#e4a579','short','#202c43','#486640',['glasses','backpack'],
      'Hold that pose! I’m practicing hands.',
      'The Rodin figures in Memorial Court have these wonderfully expressive hands. I tried copying one in clay. My roommate uses it to hold bananas.')
  ]},
  {place:'Bing Wing at Green Library, Stanford',lat:37.4268182,lon:-122.16714,people:[
    {...guide('green_nela','Nela','Map collector',-72.44,-19.43,'F',1.62,'#ad7654','bun','#31212f','#226b68',['satchel'],
      'I lost my bookmark in an atlas. I’ve narrowed it down to two continents.',
      'The map wallpaper is my favorite part of the way up to the Rumsey Map Center.'),
      floorBuilding:'q4405931',floorId:'1',facing:-1.86,quiet:true,trim:'#bf7647'}
  ]},
  // Stanford Shopping Center, on the west paving laid out in stanfordGarden.
  // Each lap starts on the west side at the north bend. [straight length,
  // turning radius, walking speed, initial distance] in metres and seconds.
  {place:'Garden Walk at Stanford Shopping Center, Palo Alto',lat:37.441913,lon:-122.172294,
    entrance:'stanford-shopping-apple',people:[
      {...guide('garden_noelle','Noelle','Window shopper',-3.5,1.7,'F',1.68,'#e5ac80','ponytail','#4b3034','#387769',['satchel'],
        'Does that roof look like it’s floating?',
        'The glass fins hold it up. I keep going into Apple for a closer look and coming out with another cable.'),
        walk:[20.3,.9,1.21,8]},
      {...guide('garden_ezra','Ezra','Design student',2.05,1.1,'M',1.8,'#935d43','curly','#292131','#af6540',['glasses','backpack'],
        'Tell me if you see a green notebook.',
        'I stopped to draw the flower beds by the reflecting pool. Then I went past the Apple store to those lime umbrellas. My notebook made half the trip.'),
        walk:[19.2,.86,1.36,28]},
      {...guide('garden_mari','Mari','Garden walker',-11.65,-21.7,'S',1.61,'#f3bf97','bun','#35243c','#b84f66',['glasses'],
        'One more lap before my coffee gets cold.',
        'I take the long way around the pool. Come back in a different season and the flower beds here can look completely different.'),
        walk:[14.5,1.03,.96,3]},
      {...guide('garden_devi','Devi','Lunch regular',-1.36,26.9,'F',1.72,'#ab6e47','long','#302633','#3d6494',['satchel'],
        'The table under the green umbrella, they said.',
        'Turns out there’s more than one. Next time I’m meeting everyone by the reflecting pool. It’s just past the glass storefront.'),
        walk:[10.1,1.3,1.07,6]}
    ]},
  // Local sketch stop on the Akihabara approach. The short walk is
  // optional and checked against the mounted street and contacts.
  {place:'Akihabara, Kanda Myojin-dori',lat:35.6995855,lon:139.7711704,localOnly:true,people:[
    {...guide('akiba_nao','Nao','Sketchbook artist',-2.3,2.4,'M',1.72,'#cf936d','short','#292533','#2a3f7a',['glasses','backpack'],
      'I’m drawing that cut corner in three colors.',
      'I start with the crossing stripes. The signs can wait.'),sketch:true}
  ]},
  // Tibo belongs to the OpenAI office approach on Third Street.
  {place:'1455 Third Street by Ichiren-Bozu',lat:37.769812,lon:-122.389185,localOnly:true,thirdStreet:true,people:[
    thirdWalk('eri','Eri',-6,'#975372',t('third.walk','I like walking north to see the blue sculpture by Pierpoint Lane.'),4),
    guide('plaza_tibo','Tibo',t('third.guide','Third Street guide'),3.85,-2.62,'M',1.74,'#ffe5d4','messy','#3c3142','#18746f',['satchel'],
      t('third.t0','Should I reset quota today? I was going to flip a coin, but I’ve hit my daily limit.'),
      t('third.t1','When I think about leadership, I think of three things OpenAI looks for in its people. Share a mission, aim high, and stay humble enough to change your mind.'),
      t('third.t2','Their mission is for artificial general intelligence to benefit all of humanity. For me, that starts with asking who we’ve left out.'),
      t('third.t3','I’d show my first try to the person who needs it most. If they tell me it doesn’t help, I want to hear why and try again.')),
  // Fictional perspectives on https://openai.com/index/our-principles/
  // and https://openai.com/careers/ . Neither guide represents the company.
    guide('pierpoint_june','June',t('third.tutor','Neighborhood tutor'),-1.28,-3.42,'F',1.67,'#ad704e','ponytail','#462d26','#d89b35',['backpack'],
      t('third.j0','See the two bridges? Across the lane at 1515, the pizza oven is on the second floor.'),
      t('third.j1','OpenAI published five principles. The first two are about giving everyone a say in how AI is shaped and helping people reach goals they choose for themselves.'),
      t('third.j2','The third is sharing prosperity. In my classroom, that means every student gets to use the tools and share in what we make.'),
      t('third.j3','The last two are resilience and adaptability. I make a plan for what could go wrong, then change it when I learn a better way.'),
      t('third.j4','My rule is simple. If we’re making something for the class, the whole class gets to help decide what’s worth making.')),
    ...[
      guide('pierpoint_noor','Noor',t('third.host','OpenAI · Workplace team'),-2.18,5.98,'F',1.7,'#bb7f5b','bun','#342535','#30625f',['glasses'],
        t('third.noor','Welcome! I like to walk people to their first meeting. A familiar face means more to me than a perfect map.')),
      guide('pierpoint_elio','Elio',t('third.host','OpenAI · Workplace team'),-7.45,5.98,'M',1.82,'#804b35','short','#28242c','#30415b',[],
        t('third.elio','The two lifts are behind us. I take the stairs when I can. A few quiet minutes help me think.')),
      guide('pierpoint_rin','Rin',t('third.host','OpenAI · Workplace team'),2.65,5.98,'F',1.61,'#f3c6a3','short','#372736','#705078',['glasses'],
        t('third.rin','I ask people how to say their name before I print a badge. I want to get it right when I welcome them back.')),
      guide('pierpoint_ada','Ada',t('third.guest','Visitor'),-7.48,3.84,'F',1.75,'#d49570','long','#783f31','#b85c37',['satchel'],
        t('third.ada','I always pick the seats by the glass upstairs. I love seeing the whole lobby from my breakfast table.')),
      guide('pierpoint_sol','Sol',t('third.engineer','OpenAI · Software engineer'),2.51,3.72,'M',1.76,'#c78c61','messy','#322b38','#4776a0',['backpack'],
        t('third.sol','I build tools for our engineers. I like pairing with a new teammate because they notice every confusing step I’ve learned to skip.')),
      guide('pierpoint_kit','Kit',t('third.design','OpenAI · Product designer'),-2.34,2.75,'S',1.64,'#eed0b7','spiky','#5a4144','#8d4635',['backpack'],
        t('third.kit','I draw a few versions on paper before we build anything. I want people to feel free to cross things out, even if it’s my favorite idea.'))
    ].map(p=>({...p,officePost:true,floorBuilding:'sf-third-1455',floorId:'G'}))
  ]},
  {place:'1515 Third Street',lat:37.769031916,lon:-122.389101241,localOnly:true,thirdStreet:true,people:[
    thirdWalk('samir','Samir',-13,'#967443',t('third.train','I take the T down Third Street. Get off at 20th for the bakery.'),3),
    thirdWalk('teo','Teo',2,'#345573',t('third.bread','I always mean to save half my croissant for later. I never manage it.'),5),
    thirdWalk('lara','Lara',-28,'#8a4e36',t('third.walk','I like walking north to see the blue sculpture by Pierpoint Lane.'),1),
    ...[
      guide('pierpoint_mae','Mae',t('third.host','OpenAI · Workplace team'),-2.4,5.98,'F',1.66,'#a56b4a','ponytail','#302524','#315865',['glasses'],
        t('third.mae','Use the screen on the white desk for your pass. I always point out the notes on the wall. They’re a little window into what people hoped for in 2019.')),
      guide('pierpoint_lev','Lev',t('third.research','OpenAI · Researcher'),2.78,5.98,'M',1.79,'#db9f77','messy','#543829','#8d523b',['satchel'],
        t('third.lev','I study how people learn with AI. My favorite test is to come back a week later and ask what they can teach me on their own.')),
      guide('pierpoint_inez','Inez',t('third.eval','OpenAI · Evaluations engineer'),5.65,1.68,'F',1.72,'#744534','bun','#26252c','#456b49',['backpack'],
        t('third.inez','I write problems that show where a model gets stuck. Over lunch we trade our favorite surprises. Grab a chair by the glass!'))
    ].map(p=>({...p,officePost:true,floorBuilding:'sf-third-1515',floorId:p.id==='pierpoint_inez'?'F2':'G'}))
  ]},
  // https://alc.ucla.edu/undergraduate/contract-courses/attachment/royce-hall-vertical/
  // https://www.asucla.ucla.edu/ucla/ucla-map
  // West margin of the open plaza between the Serra and the tower.
  {place:'Broad Art Center plaza, UCLA',lat:34.0755957,lon:-118.4407094,people:[
    {...guide('broad_tomas','Tomás','Sculpture student',-7.8,-18.2,'M',1.79,'#94593f','curly','#281f21','#337573',['backpack'],
      'Look through here. How much sky fits in the opening?'),
      reference:'https://www.art.ucla.edu/spaces/',sketch:true,facing:.4}
  ]},
  {place:'Dickson Court by Royce Hall, UCLA',lat:34.072160,lon:-118.442180,people:[
    guide('royce_anouk','Anouk','Architecture student',3,-16,'S',1.69,'#b77658','bun','#442642','#256aa6',['glasses'],
      'Can you spot the difference between the towers?',
      'Count the openings up high on Royce Hall. Three on the west tower, two on the east. My first drawing had six.'),
    guide('royce_basil','Basil','Study group organizer',-4,17,'M',1.79,'#875540','curly','#252135','#d99d25',['backpack'],
      'My study group split in half again.',
      'Powell Library and Royce Hall face each other. If you text “meet by the arches,” prepare for a lot of waving across the court.'),
    {...guide('powell_ivo','Ivo','Printmaker',2.2,34.85,'M',1.78,'#c6906c','curly','#7e3f30','#792c53',['backpack'],
      'Is there ink on my nose? Blame the owl.',
      'Look above Powell’s door for my model. I finally got both eyes on the same line.'),
      floorBuilding:'ucla-powell',floorId:'1',facing:-2.6,trim:'#e6b74c'}
  ]},
  // https://usc.edu/tommy-cam/
  // https://customsitesmedia.usc.edu/wp-content/uploads/sites/71/2012/04/17051950/USC_ArtArchitecture.pdf#page=6
  {place:'Hahn Plaza by Bovard, USC',lat:34.020735,lon:-118.285000,people:[
    guide('bovard_nico','Nico','Film club scout',-9,-9,'M',1.83,'#ce9168','spiky','#492b23','#8d2941',['satchel'],
      'I’m making a film with eight extras who never move.',
      'They’re the figures around the top of Bovard’s tower. Lincoln and Roosevelt take the north side. I can shoot all afternoon without a single blink.'),
    guide('bovard_simone','Simone','Campus photographer',-2,8,'F',1.59,'#f6c295','long','#273440','#167775',['glasses','satchel'],
      'Group photo? Everybody fits if you take two steps back.',
      'Tommy Trojan has been a meeting spot here since 1930. I meet people by Bovard instead. There’s usually another group waiting for the exact same photo.')
  ]},
  // https://library.ucdavis.edu/exhibit/water-tower-the-history-of-a-campus-icon/
  // https://agriculture.ucdavis.edu/news/articles/2017/01/living-laboratory
  {place:'Arboretum water tower, UC Davis',lat:38.534844,lon:-121.751103,people:[
    guide('davis_paz','Paz','Campus bike mechanic',9,-14,'F',1.77,'#ad6a48','ponytail','#522535','#194576',['backpack'],
      'Wrong water tower? Happens more than you’d think.',
      'Six legs means you’re by the Arboretum. The one by the stadium has four. My first bike delivery took the scenic route.'),
    guide('davis_wynn','Wynn','Wetland surveyor',-6,-6,'S',1.71,'#e3b57f','messy','#9b5827','#587538',['glasses','satchel'],
      'My field notebook smells a little like duckweed.',
      'The Arboretum Waterway follows an old channel of Putah Creek. I take the long loop to count water birds. One duck keeps following me.')
  ]},
  // Fictional visitors on opposite margins of the west approach below the Rōmon.
  // https://inari.jp/en/map/spot_02/ and https://inari.jp/en/map/spot_07/
  {place:'Fushimi Inari Taisha, Kyoto',lat:34.967131,lon:135.772653,localOnly:true,people:[
    {...guide('inari_emi','Emi','Kyoto lettering apprentice',-19.13,-1.20,'F',1.64,'#d49a73','ponytail','#30242a','#e8dfcd',['satchel'],
      'See the big red gate? My favorite detail is a bit of ink you can’t see.',
      'When the Rōmon was taken apart for repairs, they found an ink inscription dating it to 1589.',
      'I date the backs of my signs now. Maybe someone will find one years from now.'),trim:'#824936'},
    {...guide('inari_sota','Sota','Visiting hill walker',-24.26,4.28,'M',1.73,'#bd835d','messy','#231f27','#303949',['glasses','backpack'],
      'I promised my sister I’d count the torii on the mountain.',
      'People have donated gates here since the Edo period, some with a prayer and others in thanks.',
      'Last time I lost count because I kept turning around to read the names.'),trim:'#767e73'}
  ]},
  // Original fictional commuter at the public Page Mill Road stop 56424.
  // The stop is an outdoor anchor only. No office door or employer link.
  {place:'1501 Page Mill Road bus stop',lat:37.4142218,lon:-122.1492233,localOnly:true,people:[
    {...guide('pagemill_elon','Elon','Acoustics engineer',-.8,3.06,
      'M',1.65,'#864d38','curly','#3a2145','#116563',['satchel','glasses'],
      'I’m Elon. I’m trying to quiet a rattle in an office fan. On my desk it sounds like a tiny train.',
      'I put it on a folded towel. The train vanished. Turns out the metal desk was doing most of the singing.',
      'Three soft feet. Four looked better in my drawing, but one kept tapping the desk.',
      'My next sound project? A bus bell that sounds like two drops of rain landing in a cup. Want to hear my impression? Plink, plonk.'
      ),fixedPost:true,trim:'#ffbf65',
      replies:[
        {key:'rattle',text:'How did you find the rattle?',answer:1},
        {key:'feet',text:'What fixed it?',answer:2},
        {key:'bell',text:'What would you build for this bus?',answer:3},
        {text:'Quiet travels, Elon!'}
      ]}
  ]},
  // Fictional Amazon colleagues. Same Seattle Regrade datum as the three
  // mounted sites. Outdoor posts only, metres east/south of the datum.
  // https://www.amazon.jobs/content/en/our-workplace/leadership-principles
  {place:'Amazon Spheres, Day 1 and Doppler plazas, Seattle',lat:47.6157,lon:-122.3395,
    localOnly:true,plazaTeam:true,people:[
      {...guide('regrade_tamsin','Tamsin','Amazon · Customer research',-22.8,2.4,
        'F',1.62,'#89533d','bun','#321f35','#257466',['satchel'],
        'I’m Tamsin. At Amazon we start with the customer. The customer outside the Spheres was a very short dog. We lowered the water bowl.',
        'Customer Obsession. I got down on the pavement to see what he saw. Mostly the underside of the bowl.',
        'He drank half the water and sat in the rest. I’m counting that as two use cases.',
        'His name is Crouton. He declined a follow-up interview, then followed me for three blocks.'),
        fixedPost:true,plazaDoor:['amazon-spheres-plaza',-20.8,5.9],facing:-1.25,trim:'#f4c267',
        replies:[
          {key:'research',text:'How did you spot the problem?',answer:1},
          {key:'result',text:'Did he like the new bowl?',answer:2},
          {key:'name',text:'Who was your customer?',answer:3},
          {text:'Give him a scratch for me!'}
        ]},
      {...guide('regrade_jiro','Jiro','Amazon · Packaging designer',-32.5,-8.8,
        'M',1.83,'#d39872','messy','#22263a','#37509a',['backpack','glasses'],
        'Jiro, packaging. At Day 1 I keep a little trophy on my desk. It’s a strip of tape we managed to stop using.',
        'Invent and Simplify. I folded a tab into the box. Now the customer can open it with one hand and keep holding the pizza with the other.',
        'I tested it with a slice of pepperoni. Then a calzone. My manager says I’ve established enough of a baseline.',
        'The trophy fell off its stand. I had to tape it back on. Please keep this between us.'),
        fixedPost:true,plazaDoor:['day1-3-street',-35,-15.3],facing:-1.97,trim:'#f0986b',
        replies:[
          {key:'tab',text:'What replaced the tape?',answer:1},
          {key:'trial',text:'How do you test one-handed opening?',answer:2},
          {key:'trophy',text:'Can I see the trophy?',answer:3},
          {text:'Enjoy your next experiment!'}
        ]},
      {...guide('regrade_zoya','Zoya','Amazon · Returns analyst',62.9,68.3,
        'F',1.74,'#b37556','ponytail','#7f392e','#803565',['glasses'],
        'Zoya. Returns team, Doppler. I spent my lunch break finding out why a customer kept sending us a single left slipper.',
        'Dive Deep. I checked every return. Same size. Same address. Same tooth marks.',
        'A puppy. The customer needed one replacement slipper, and we only sold pairs. I put in a request for singles.',
        'Ownership means I get to see this through. I’ve volunteered my right slipper. So far the puppy has shown no interest.'),
        fixedPost:true,plazaDoor:['doppler-1-street',68.9,64.8],facing:-2.29,trim:'#9be1cf',
        replies:[
          {key:'clue',text:'Any clues?',answer:1},
          {key:'case',text:'Who took the right slipper?',answer:2},
          {key:'next',text:'Are you still on the case?',answer:3},
          {text:'Good luck, detective.'}
        ]}
    ]},
  // Brenda is a fictional Asian Wellesley student. Terrace Lawn only.
  // https://www.wellesley.edu/academics/program/engineering
  // https://catalog.wellesley.edu/index.php?code=ENGR160&pos=62&view=course&year=2026-2027
  // https://careereducation.wellesley.edu/resources/experiential-learning-preparing-apply-health-profession-schools
  {place:'Wang Campus Center, Wellesley College',lat:42.2941078,lon:-71.3088709,localOnly:true,people:[
    {...guide('wang_brenda','Brenda','Wellesley student',7.515,-12.84,
      'F',1.66,'#deb18c','ponytail','#251e26','#19625f',['backpack','glasses'],
      'Hi, I’m Brenda. I came out here to pick a class. Somehow I’m trying to decide between becoming a doctor and an engineer.',
      'I love the moment someone says, “Oh, now I get it.” I’d like to shadow a doctor and see how they explain hard things. Wellesley’s Health Professions Advising has a guide to getting that experience.',
      'I keep sketching a zipper pull you could use with one hand. In ENGR 160 here, you can build things with a 3D printer. I’d love to see if my sketch actually works.',
      'Maybe I could design tools with patients. Wellesley has the We-Lab, and I could take more engineering classes at Olin. First I’d ask someone to try my zipper pull. I bet I’ve missed something.'),
      fixedPost:true,facing:-1.18,trim:'#f0a65d',
      replies:[
        {key:'medicine',text:'What draws you to medicine?',answer:1},
        {key:'engineering',text:'What would you build?',answer:2},
        {key:'both',text:'Could you do a bit of both?',answer:3},
        {text:'Good luck, Brenda!'}
      ]}
  ]},
  // Fictional trail enthusiast at the public sign. Local (+2.4,+3), yaw −.40.
  {place:'Meta East Campus public forecourt',lat:37.482406,lon:-122.149897,localOnly:true,people:[
    {...guide('forecourt_mark','Mark','Weekend hiker',1.04229136,3.69778700,
      'M',1.81,'#89583f','long','#292237','#29725f',['backpack','glasses'],
      'Hey, I’m Mark. I’m trying to get my hiking group out of the group chat and onto a trail. We’ve made it as far as this sign.',
      'I posted a poll with two trails. Someone added “waffles.” So now we’re looking for a trail that ends at a diner.',
      'A little button that says “I’ll wait for you at the fork.” I’m usually the one three bends back taking pictures of moss.',
      'Look under a fern after it rains. Every drop has a tiny upside-down forest in it. That’s my whole photo feed right now.'),
      fixedPost:true,trim:'#f4b545',
      replies:[
        {key:'poll',text:'Did you pick a trail?',answer:1},
        {key:'button',text:'What would you add to the chat?',answer:2},
        {key:'moss',text:'What’s so great about moss?',answer:3},
        {text:'Happy trails, Mark!'}
      ]}
  ]},
  // Fictional visitor in the sales bay, never an employee or outdoor post.
  // https://visit.withgoogle.com/visitor-experience/art/
  // https://aidlindarlingdesign.com/projects/google-ce/
  {place:'Google Store Mountain View',lat:37.4217445,lon:-122.0807166,
    entrance:'google-gradient-west',building:'google-gradient-west',localOnly:true,people:[
      {...guide('gradient_fern','Fern','Design student',6.55,2.03,
        'F',1.68,'#ac7251','bun','#362920','#44746b',['satchel'],
        'I came in to compare cameras. Now I’ve got twelve photos of the same shelf. Want to see what caught my eye?',
        'Follow the oak boxes with your eyes. The lines bend like a creek, but each little box stays square. Aidlin Darling Design took inspiration from the curves of the Bay and the city grid.',
        'I wrote down the name of an artwork here. It’s Maka Oniye, or Breathing Earth, by Angelica Trimble-Yanu. I’d love to try drawing those ripples in one continuous line.',
        'See the opening under the lit boxes? You can sit on the dark bench beyond it. From there you can look back through the shelves toward the plaza.'),
        floorBuilding:'google-gradient-west',floorId:'1',facing:-2.8,trim:'#d89f55',
        replies:[
          {key:'shelves',text:'Why photograph the shelves?',answer:1},
          {key:'artwork',text:'Anything else worth looking for?',answer:2},
          {key:'seat',text:'Where can I sit?',answer:3},
          {text:'Enjoy your photo walk!'}
        ]}
    ]}
];
