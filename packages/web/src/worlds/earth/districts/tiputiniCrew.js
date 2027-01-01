// Fictional visitors on the surveyed Puma axes. Coordinates in plot metres.
// Field activity reference https://www.tiputini.com/education/birdwatching
import {locale} from '../../../i18n.js';
const say=(en,es)=>locale.startsWith('es')?es:en;
const quest='sq_tiputini';
const crew=[
  ["Inés",99,53,"F",1.69,"#af704d","bun","251b20","c94c30","ffc661","field","knot","backpack","Guide"],
  ["Leo",99,26,"M",1.81,"#81482e","curly","241722","225b89","f5d46e","studio","curls","glasses","Bird sketcher"],
  ["Paz",124,49,"G",1.59,"#b87c57","ponytail","39222a","994676","ffd1a3","bay","pony","backpack","Sound recordist"],
  ["Teo",76,51,"M",1.74,"#a56846","short","342122","df972c","204356","field","sweep","satchel","Seed researcher"],
  ["Rita",99.45,65,"F",1.72,"#935435","braid","1b1825","467968","ffd586","coast","long","satchel","Trail runner"],
  ["Nico",101,98,"S",1.62,"#c78b61","messy","582e1d","814439","f2dcbb","studio","tuft","glasses","Survey assistant"],
  ["Luz",99,149,"F",1.79,"#8c5036","short","302329","285880","ff9551","dawn","bob","backpack","Transect lead"],
  ["Dani",99.5,199,"M",1.68,"#bc7d58","spiky","211c21","88529a","fcca5a","bay","spikes","backpack","Botany student"],
  ["Sol",49,49,"F",1.57,"#ac6848","curly","25191a","aa3843","fae5ac","studio","curls","satchel","Leaf illustrator"],
  ["Iván",0,51,"M",1.87,"#785039","short","2e2832","287779","d0ea86","coast","short","backpack","Trail mapper"],
  ["Mara",-100.5,42,"G",1.64,"#b67350","bun","512923","c55b22","ffe4b4","bay","knot","glasses","Insect observer"],
  ["Omar",151,49,"M",1.76,"#8e543b","messy","191c2a","5b5395","efc583","dawn","sweep","glasses","Acoustics student"],
  ["Eva",99.5,-12,"F",1.66,"#b7794c","ponytail","221719","b53f62","f6be7d","field","pony","satchel","Trail scout"],
  ["Raúl",99,-49,"M",1.83,"#9c6042","curly","49332a","45634d","f4d554","bay","curls","backpack","Canopy observer"]
];
const lanes={rita:[10,.48,1.16,2],dani:[15,.5,.86,5],mara:[5,.48,.7,3],eva:[4,.5,.85,2]};
const hints=[
  say('North 24 m from the crossing. Leo draws birds in blue.','Al norte, a 24 m del cruce. Leo dibuja aves y viste de azul.'),
  say('East 24 m from the crossing. Look for Paz in plum.','Al este, a 24 m del cruce. Busca a Paz, de morado.'),
  say('West 24 m from the crossing. Teo wears yellow.','Al oeste, a 24 m del cruce. Teo viste de amarillo.')
];
const cases=[
  [say('Rain got my sketch. The back was blue, the belly gold. Which half faced the ground in flight?',
       'Se mojó mi dibujo. Lomo azul, vientre dorado. ¿Qué color se veía desde abajo al volar?'),
   say('Gold','Dorado'),say('Blue','Azul'),
   say('Gold underneath, blue on top. I can finish the drawing now.','Dorado abajo, azul arriba. Ya puedo terminar el dibujo.'),
   say('That’s the back. Picture yourself under the bird.','Ese es el lomo. Imagínate debajo del ave.')],
  [say('I heard two calls. KRAA, then a soft splash. Which one came from above the trees?',
       'Oí dos sonidos. ¡CRAAA! Y luego un chapoteo suave. ¿Cuál vino de las copas?'),
   say('The harsh squawk','El graznido'),say('The splash','El chapoteo'),
   say('A squawk! I looked up and saw a long, pointed tail. The splash was my hat.','¡Un graznido! Miré hacia arriba y vi una cola larga y puntiaguda. El chapoteo fue mi sombrero.'),
   say('That was me losing my hat in a puddle. Try the other sound.','Se me cayó el sombrero en un charco. Prueba con el otro sonido.')],
  [say('Our visitor split a nut in two. I saw a dark hook at its face. What did it use?',
       'Nuestro visitante partió una nuez. Vi un gancho oscuro en su cara. ¿Qué usó?'),
   say('A curved beak','Un pico curvo'),say('A long tongue','Una lengua larga'),
   say('A hooked black beak. Crack! Half a shell landed in my boot.','Un pico negro y curvo. ¡Crac! Me cayó media cáscara en la bota.'),
   say('A tongue might get the kernel out. What breaks the shell?','La lengua podría sacar la semilla. ¿Qué rompe la cáscara?')]
];
const stories=[
  ['Want to race? My record is two boots full of mud in ten steps.','¿Corremos? Mi récord son dos botas llenas de barro en diez pasos.','Take the shortcut','Tomar el atajo','You win. I stopped for a butterfly. Again.','Ganaste. Me detuve a ver una mariposa. Otra vez.'],
  ['Pass my signal to Luz at the next crossing south. Two taps, a pause, then one.','Llévale mi señal a Luz en el próximo cruce al sur. Dos golpes, pausa y uno.','Tap it back','Repetir la señal','Tap tap … tap. She’ll know who sent you.','Toc toc… toc. Sabrá quién te envió.'],
  ['Nico always sends me a rhythm. Do you know it?','Nico siempre me manda un ritmo. ¿Lo sabes?','Where is Nico?','¿Dónde está Nico?','Head north about 50 m. He’s by the white post.','Ve unos 50 m al norte. Está junto al poste blanco.'],
  ['That opening by the fallen trunk is my favorite window.','Ese claro junto al tronco caído es mi ventana favorita.','What’s the view?','¿Qué se ve?','Look down. Tiny palms got the best seats.','Mira al suelo. Las palmeras pequeñas se quedaron con los mejores asientos.'],
  ['Pick a leaf for my drawing. Point, don’t pluck!','Elige una hoja para mi dibujo. ¡Señala, sin arrancarla!','The chewed one','La que tiene mordiscos','Good eye. Now it’s a portrait of a very hungry stranger.','Buen ojo. Ahora es el retrato de alguien con mucha hambre.'],
  ['I draw trails from memory. Test me.','Dibujo senderos de memoria. Ponme a prueba.','Where is Inés?','¿Dónde está Inés?','Two marker gaps east. Tell her I got it right this time.','Dos tramos entre postes al este. Dile que esta vez acerté.'],
  ['My ants are holding up traffic.','Mis hormigas han parado el tráfico.','Who has right of way?','¿Quién tiene prioridad?','The one carrying a leaf twice her size. We can wait.','La que carga una hoja del doble de su tamaño. Podemos esperar.'],
  ['Paz recorded a mysterious growl.','Paz grabó un gruñido misterioso.','A jaguar?','¿Un jaguar?','My stomach. She named the file Lunch.','Mi estómago. Le puso Almuerzo al archivo.'],
  ['I bet you can find Raúl without a compass.','Seguro que encuentras a Raúl sin brújula.','Give me a hint','Dame una pista','Follow the trail north to the crossing. Ask Raúl for our secret phrase.','Sigue al norte hasta el cruce. Pídele a Raúl nuestra frase secreta.'],
  ['I keep score with Eva. One point for every person who finds me.','Llevo la cuenta con Eva. Un punto por cada persona que me encuentra.','Claim my point','Reclamar mi punto','A point for you, a point for Eva. I really should change the rules.','Un punto para ti, otro para Eva. Tengo que cambiar las reglas.']
];
const greeting=say('Something flew over the crossing. Three witnesses, three scraps of a story. Help me name the bird?',
  'Algo pasó volando sobre el cruce. Tres testigos, tres pistas. ¿Me ayudas a identificar el ave?');
export const fieldTeam=crew.map(([name,east,south,base,height,skin,style,hair,coatColor,edge,coat,cut,gear,en,es],i)=>{
  const key=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const story=stories[i-4];
  const line=i===0?greeting:i<4?cases[i-1][0]:say(story[0],story[1]);
  return {id:'puma_'+key,name,east,south,base,height,skin,style,color:'#'+hair,top:'#'+coatColor,
    trim:'#'+edge,extras:[gear],title:say(en,es||['Guía','Dibujante de aves','Técnica de sonido','Investigador de semillas','Corredora','Asistente de campo','Guía de transecto','Estudiante de botánica','Ilustradora de hojas','Cartógrafo','Observadora de insectos','Estudiante de acústica','Exploradora','Observador del dosel'][i]),line:[line],walk:lanes[key],walkLift:0,
    facing:Math.atan2(100-east,50-south),quiet:key==='paz'||key==='sol',
    field:{key,coat,cut,gear,index:i}};
});

// All branches live and retire with their speaker. Only native quest flags
// persist, including evidence gathered before meeting Inés.
export function fieldTalk(def,field,dialogs){
  const {id,routine}=def,{index:i,key}=field;
  routine.ownDialogue=true;
  def.replyIds=[];
  const node=(suffix,line,choices)=>{
    const dest=suffix?id+'_'+suffix:id;
    if(suffix)def.replyIds.push(dest);
    dialogs[dest]={lines:[[id,line]],choices};
    return dest;
  };
  const link=(text,goto,when,actions)=>({text,goto,when,actions});
  const bye={text:say('See you on the trail','Nos vemos en el sendero')};
  const retry=link(say('Try again','Intentar otra vez'),id);
  const solved=flag=>({flag});
  const pages=['puma_identified','puma_relay','puma_seeker'].map(solved);
  const bookOpen=[...pages,solved('puma_pages_start'),{notFlag:'puma_bound'}];
  const flags=['puma_gold','puma_tail','puma_beak'];
  if(!i){
    const brief=node('brief',say('Stay on the paths. Three short walks from here, in any order. Come back to my red jacket.',
      'Sigue los senderos. Son tres paseos cortos desde aquí, en cualquier orden. Vuelve a buscar mi chaqueta roja.'),
      hints.map((hint,j)=>link([say('Leo · north','Leo · norte'),say('Paz · east','Paz · este'),say('Teo · west','Teo · oeste')][j],
        node('hint'+j,hint,[link(say('Other trails','Otros senderos'),id+'_brief'),bye]),{notFlag:flags[j]})).concat(bye));
    const finish=node('finish',say('Blue back, golden belly, long tail, hooked beak. Which bird did we see?',
      'Lomo azul, vientre dorado, cola larga y pico curvo. ¿Qué ave vimos?'),[
      link(say('A hummingbird','Un colibrí'),node('small',say('Think of the bill that cracked Teo’s nut.','Piensa en el pico que partió la nuez de Teo.'),[link(retry.text,id+'_finish'),bye])),
      link(say('A blue-and-yellow macaw','Un guacamayo azul y amarillo'),node('win',say('Ara ararauna! Leo drew the colors upside down. You just saved our field guide.','¡Ara ararauna! Leo dibujó los colores al revés. Salvaste nuestra guía de campo.'),[bye]),null,[['flag','puma_identified']]),
      link(say('A heron','Una garza'),node('long',say('Long tail, short neck. Try the bird with a hooked bill.','Cola larga, cuello corto. Prueba con el ave de pico curvo.'),[link(retry.text,id+'_finish'),bye])),bye]);
    const done=node('done',say('Our macaw has its colors back. For the final chapter, carry the signal south with Nico and find Eva to the north.',
      'El guacamayo recuperó sus colores. Para el capítulo final, lleva la señal de Nico al sur y busca a Eva al norte.'),[
      link(say('What’s in the rain?','¿Qué hay en la lluvia?'),node('rain',say('Open your Bag and try the Rain lantern. It tells the story of the River of Stars.',
        'Abre la bolsa y prueba el farol de lluvia. Cuenta la historia del Río de Estrellas.'),[bye])),bye]);
    // Three parallel adventures unlock a fourth. Either page may be restored first.
    const route=node('route',say('Sol has the drawing, 50 m west of here. Omar has the recording, 50 m east. Bring back both pages.',
      'Sol tiene el dibujo a 50 m al oeste. Omar tiene la grabación a 50 m al este. Trae las dos páginas.'),[bye]);
    const invite=node('invite',say('The rain ran through the last two pages of our field guide! You know all three trails. Will you edit the final chapter?',
      '¡La lluvia borró las dos últimas páginas de la guía! Conoces los tres senderos. ¿Quieres editar el capítulo final?'),[
      link(say('I’ll restore the pages','Voy a recuperar las páginas'),route,null,[['flag','puma_pages_start']]),
      link(say('Tell me a rain story','Cuéntame algo de la lluvia'),id+'_rain'),bye]);
    const endChoices=[link(say('What about the rain?','¿Y la lluvia?'),id+'_rain'),bye];
    const leaf=node('leaf',say('Sol draws the missing bit of leaf as a tiny window. Through it, a gold belly flashes. Your chapter is called “A Sky the Size of a Bite.”',
      'Sol dibuja una ventana en la mordida de la hoja. Por ella asoma un vientre dorado. Tu capítulo se llama «Un cielo de un bocado».'),endChoices);
    const echo=node('echo',say('Omar draws three ripples on a puddle. A blue wing shines in the reflection. Your chapter is called “The Bird Beneath Our Boots.”',
      'Omar dibuja tres ondas en un charco. En el reflejo brilla un ala azul. Tu capítulo se llama «El ave bajo nuestras botas».'),endChoices);
    const bind=node('bind',say('Two pages, one cover. What should the next explorer notice first? Your choice stays on the book.',
      'Dos páginas, una portada. ¿Qué verá primero quien venga después? Tu elección quedará en el libro.'),[
      link(say('Frame the sky in Sol’s leaf','El cielo en la hoja de Sol'),leaf,null,[['flag','puma_leaf_cover'],['flag','puma_bound']]),
      link(say('Reflect the wing in Omar’s puddle','El ala en el charco de Omar'),echo,null,[['flag','puma_echo_cover'],['flag','puma_bound']]),bye]);
    const chapters=[{when:[solved('puma_bound'),solved('puma_leaf_cover')],dialogue:leaf},
      {when:solved('puma_bound'),dialogue:echo},
      {when:[...bookOpen,solved('puma_leaf_page'),solved('puma_sound_page')],dialogue:bind},
      {when:bookOpen,dialogue:route},{when:pages,dialogue:invite}];
    node('',greeting,[link(say('I’ll take the case','Acepto el caso'),brief,null,[['startQuest',quest]]),bye]);
    def.talk=[...chapters,{when:{questDone:quest},dialogue:done},{when:{questActive:quest,step:1},dialogue:finish},
      {when:{questActive:quest},dialogue:brief},...def.talk];
  }else if(i<4){
    const [question,yes,no,answer,hint]=cases[i-1];
    const review=node('review',answer,[bye]);
    const choices=[link(yes,review,null,[['flag',flags[i-1]]]),link(no,node('hint',hint,[retry,bye]))];
    if(i!==2)choices.reverse();
    node('',question,[...choices,bye]);
    def.talk.unshift({when:solved(flags[i-1]),dialogue:review});
  }else{
    const [,,ask,pregunta,reply,respuesta]=stories[i-4];
    const choices=[link(say(ask,pregunta),node('reply',say(reply,respuesta),[bye]))];
    if(key==='sol'||key==='omar'){
      const leaf=key==='sol',flag=leaf?'puma_leaf_page':'puma_sound_page';
      const note=node('page',leaf?
        say('I traced the missing bite. Hold the page up to the sky! Omar is east across the junction. Bring both pages to Inés.',
          'Dibujé el borde de la mordida. ¡Mira el cielo por el hueco! Omar está al este, al otro lado del cruce. Lleva las dos páginas a Inés.'):
        say('I circled the splash. That’s Paz’s hat hitting the water! Sol is west across the junction. Bring both pages to Inés.',
          'Marqué el chapoteo. ¡Es el sombrero de Paz al caer al agua! Sol está al oeste, al otro lado del cruce. Lleva las dos páginas a Inés.'),[bye]);
      const wrong=node('again',leaf?
        say('The bite is a gap. Try drawing what the rain couldn’t wash away.','La mordida dejó un hueco. Dibuja lo que la lluvia no pudo borrar.'):
        say('The squawk was up in the canopy. What happened at our feet?','El graznido venía de arriba. ¿Qué pasó a nuestros pies?'),
        [link(retry.text,id+'_recover'),bye]);
      const right=link(leaf?say('Trace the scalloped edge','Traza el borde ondulado'):say('Circle the splash','Marca el chapoteo'),note,null,[['flag',flag]]);
      const miss=link(leaf?say('Fill the gap with green','Pinta de verde el hueco'):say('Circle the squawk','Marca el graznido'),wrong);
      const puzzle=node('recover',leaf?
        say('The rain washed away every color. How do I show a hungry visitor took a bite without picking another leaf?',
          'La lluvia borró los colores. ¿Cómo muestro que alguien mordió la hoja sin arrancar otra?'):
        say('I heard a squawk and then a splash. A blue wing appeared below my boots. Which sound marks the moment the puddle rippled?',
          'Oí un graznido y luego un chapoteo. Vi un ala azul bajo mis botas. ¿Qué sonido marcó las ondas en el charco?'),
        leaf?[miss,right,bye]:[right,miss,bye]);
      def.talk.unshift({when:[...bookOpen,solved(flag)],dialogue:note},{when:bookOpen,dialogue:puzzle});
    }
    if(key==='eva'){
      const finish=node('score',say('You found him! What was Raúl’s secret phrase?','¡Lo encontraste! ¿Cuál era la frase secreta de Raúl?'),[
        link(say('A red cap','Una gorra roja'),node('miss',say('That was yesterday’s phrase. Today’s starts with the color of a ripe banana.','Esa era la frase de ayer. Hoy busca el color de un plátano maduro.'),[link(retry.text,id+'_score'),bye])),
        link(say('A yellow stripe','Una franja amarilla'),node('win',say('Two points for us. Next time he’s hiding in a banana tree.','Dos puntos para nosotros. La próxima vez se esconderá en un bananero.'),[bye]),null,[['flag','puma_seeker']]),
        link(say('Blue boots','Botas azules'),node('mud',say('Those are mine. His phrase has a stripe in it.','Esas son las mías. Su frase menciona una franja.'),[link(retry.text,id+'_score'),bye])),bye]);
      choices[0].actions=[['flag','puma_seek']];
      def.talk.unshift({when:solved('puma_seeker'),dialogue:node('done',say('We’re still ahead by two!','¡Seguimos ganando por dos puntos!'),[bye])},
        {when:solved('puma_found'),dialogue:finish});
    }
    if(key==='raul'){
      choices.unshift(link(say('Eva sent me. Found you!','¡Me envió Eva! ¡Te encontré!'),
        node('found',say('You got me! Tell Eva the secret phrase is “a yellow stripe.”','¡Me encontraste! Dile a Eva que la frase secreta es «una franja amarilla».'),[bye]),
        [solved('puma_seek'),{notFlag:'puma_found'}],[['flag','puma_found']]));
    }
    if(key==='luz'){
      choices.push(link(say('Tap … tap tap','Toc… toc toc'),node('miss',say('That’s the mirror image. Swap the two halves.','Está al revés. Invierte las dos partes.'),[retry,bye])),
        link(say('Tap tap … tap','Toc toc… toc'),node('echo',say('Exactly! Here’s my reply for Nico. One tap, then three.','¡Exacto! Mi respuesta para Nico es un golpe y luego tres.'),[bye]),null,[['flag','puma_echo']]));
    }
    if(key==='nico'){
      choices[0].actions=[['flag','puma_signal']];
      choices.unshift(link(say('Tap … tap tap tap','Toc… toc toc toc'),node('relay',say('That’s Luz! You made a whole conversation out of five seconds of noise.','¡Es Luz! Convertiste cinco segundos de ruido en toda una conversación.'),[bye]),[solved('puma_echo'),{notFlag:'puma_relay'}],[['flag','puma_relay']]));
      def.talk.unshift({when:solved('puma_relay'),dialogue:node('done',say('Our fastest messenger is back!','¡Volvió nuestro mensajero más veloz!'),[bye])});
    }
    node('',def.line[0],[...choices,bye]);
  }
}

export function fieldOutfit(model,{coat,cut,gear,index}){
  const pattern=model.pattern;
  delete pattern.hem;
  Object.assign(pattern,{coat,cut,lower:index%3===1?'wide':'tapered',sleeve:'cuff',
    boot:index%3===1?'laced':'tall',bits:'walnut'});
  if(gear==='glasses')pattern.face='rounds';
  if(gear==='satchel')pattern.hip='pouch';
  if(gear==='backpack')pattern.back='pack';
  model.eyes.color=['#573029','#392521','#72482d'][index%3];
  model.outfit.boots='#392f2b';
}
