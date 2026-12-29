// Fictional visitors near public approaches. Offsets are metres east/south
// from each anchor, checked against the same OpenFreeMap tiles as the game.
// The conversation service imports this plain data without loading Three.
import {t} from '../i18n.js';
function guide(id,name,title,east,south,base,height,skin,style,color,top,extras,...line){
  return {id,name,title,east,south,base,height,skin,style,color,top,extras,line};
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
export const visitorGroups=[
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
  {place:'1515 Third Street, Mission Bay',lat:37.769031916,lon:-122.389101241,localOnly:true,people:[
    guide('plaza_tibo','Tibo','Third Street guide',1.65,-1.93,'M',1.74,'#ffe5d4','messy','#3c3142','#18746f',['satchel'],
      'Should I reset quota today?',
      'I was going to flip a coin, but I’ve hit my daily limit.')
  ]},
  // https://alc.ucla.edu/undergraduate/contract-courses/attachment/royce-hall-vertical/
  // https://www.asucla.ucla.edu/ucla/ucla-map
  {place:'Dickson Court by Royce Hall, UCLA',lat:34.072160,lon:-118.442180,people:[
    guide('royce_anouk','Anouk','Architecture student',3,-16,'S',1.69,'#b77658','bun','#442642','#256aa6',['glasses'],
      'Can you spot the difference between the towers?',
      'Count the openings up high on Royce Hall. Three on the west tower, two on the east. My first drawing had six.'),
    guide('royce_basil','Basil','Study group organizer',-4,17,'M',1.79,'#875540','curly','#252135','#d99d25',['backpack'],
      'My study group split in half again.',
      'Powell Library and Royce Hall face each other. If you text “meet by the arches,” prepare for a lot of waving across the court.')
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
