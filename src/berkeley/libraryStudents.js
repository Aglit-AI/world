// Fictional students, with different conversations on return visits.
// https://cs61a.org/fa26/projects/cats/
// https://sp21.datastructur.es/materials/proj/proj2/proj2
// https://www.lib.berkeley.edu/visit/morrison
// https://www.lib.berkeley.edu/visit/bancroft/mark-twain-papers
// https://ieas.berkeley.edu/node/421
// Historical exhibit in the modeled gallery, March–August 2026.
// https://update.lib.berkeley.edu/2026/02/18/brown-gallery-exhibit-the-etruscans-uncovered-the-phoebe-a-hearst-collection-at-uc-berkeley/
import {G,C} from '../core.js';
import {NPCS,DIALOGUES} from '../worlds/dwamptopia/content/data.js';
import {dressStudent} from './studentLooks.js';
import {engineeringReaders} from './engineeringReaders.js';
import {unionReaders} from './unionReaders.js';
import {campusReaders} from '../worlds/earth/regions/us/berkeley/campusReaders.js';
import {gardnerWalker} from './gardnerWalker.js';

// Locations use the same metric frame as the playable floor, never street grade.
// The third line is an alternate opening, followed by the same reply.
const libraryReaders={
 // Fictional dialogue. Berkeley's Bioscience-Tour documents the paired
 // specimens, computer stations and cookbook collection inside 2101.
 'wallace-atrium':{'2':[
   ['Anika','MCB · Koshland Library',-24.02,37.14,-1.9,'F','#487c65',
    'I told my lab partner to meet me by the dinosaur.',
    'He’s downstairs with the T. rex. I’m up here with the baby Triceratops. We’ve both been on time for twenty minutes.',
    'Next time I’m sending a species name with the room number.'],
   ['Ravi','Nutritional Sciences · Koshland',-29.55,47.55,.8,'M','#954c38',
    'Did you know they keep cookbooks behind the research computers?',
    'I came in to look up enzyme kinetics. Now I’m trying to figure out if my rice cooker can make flan.',
    'How much of a custard recipe can I cite in a lab report?']
 ]},
 'cal-doe-main':{
  '1':[
   // https://www.lib.berkeley.edu/sites/default/files/doe-floorplan-allfloors.pdf#page=1
   // https://www.berkeley.edu/map/morrison-library/
   ['Victor','Berkeley student · Doe',-2.28,5.32,1.95,'M','#8c4037',
    'I wish my name was Brian.',
    'My study group said to find Brian. I’ve whispered “Brian?” to six armchairs in Morrison. Five were asleep.',
    'I found Bryan. Wrong vowel. Still no study group.','observe'],
   ['Bryan','Berkeley student · Doe',2.28,5.32,-1.95,'M','#335673',
    'I want artisan pizza at Crossroads.',
    'I tried to outline my essay in the North Reading Room. Every section turned into a slice.',
    'Victor’s looking for Brian. I’m Bryan, and I’m still thinking about pizza.','observe'],
   ['Nadine','Welcome desk · Doe',2.88,13.88,-2.46,'F','#286252',
    'Welcome to Doe! Looking for an armchair or a book in the stacks?',
    'Morrison is across from Room 190. For Main Stacks, go through 190 and follow the signs to Circulation.',
    'Back already? Did the armchair win?','desk'],
   // https://digicoll.lib.berkeley.edu/record/265186/files/berkeley_space_plan_v3_1-4.pdf#page=126
   ['Basil','Architecture · Doe',-2.31,2.22,2.48,'M','#b05438',
    'I drew the whole library as one building. My sketch needs two dates.',
    'John Galen Howard designed Doe. The first part was finished in 1911, the second in 1917.',
    'I’ve run out of space in the margin for the second date.','observe'],
   // https://digicoll.lib.berkeley.edu/record/3525/files/b102789356_C030776423.pdf#page=197
   ['Odette','Printmaking · Morrison',-20.54,10.12,0,'F','#693754',
    'In 1958 you could reserve a Picasso print here. I’d have been first in line.',
    'By Wednesday afternoon, just three of the 158 prints were left. Morrison librarian Marc Gittelsohn kept count.',
    'I’d settle for fourth in line. I checked the numbers.',{seat:[-20.4,9.1,0,.59]}],
   ['Hugo','Leisure reading · Morrison',-7.22,5.48,-1.1,'M','#466396',
    'Morrison opened in 1928 so students could read for pleasure.',
    'I made myself a reading list for fun. Then I put deadlines on it.',
    'Good news. I crossed out the deadlines.','browse'],
   ['Saskia','Study group · Room 190',9.83,4.91,Math.PI,'F','#84542d',
    'I’m checking the citations in our group paper.',
    'Our last source is a file called “I think this is the right one.”',
    'Found the author! Still looking for the right one.',{seat:[8.35,4.91,Math.PI,.51]}],
   // https://newsarchive.berkeley.edu/news/media/releases/97legacy/gard.html
   ['Keon','Circulation · Main Stacks',64.86,8.9,1.57,'M','#21516b',
    'What call number are you looking for?',
    'The stacks opened with 52 miles of shelving. Let’s narrow it down to a floor before you start walking.',
    'Find the book? I hope you took the short route.','desk'],
   ['Verdell','Library orientation · Level A',55.1,5.42,2.16,'F','#2f6c66',
    'Ever wonder who Gardner was?',
    'David Gardner earned two degrees at Berkeley, taught higher education here and later became president of the UC system.',
    'I finally remembered why his name sounded familiar.','observe'],
   ['Leena','English · Morrison',-14.4,10.2,-1.4,'F','#206568',
    'How far did you get in the reading?',
    'I put my bookmark in at page twelve. Woke up with page twelve printed on my cheek.',
    'Is there a polite way to ask an armchair for my afternoon back?'],
   ['Dev','CS 61A · Room 190',10,6.5,1.55,'M','#32568b',
    'Did you make it to 61A today?',
    'I missed the bit about what a function returns. Apparently so did my function.',
    'Can I borrow your 61A notes? Mine just say “None” three times.'],
   ['Nell','CS 61A · Room 190',11.9,6.5,-1.6,'G','#963d52',
    'Dev, try typing “recursion” into my Cats project.',
    'It autocorrects to “recession.” My dad wants me to switch majors.',
    'I let my dad test the autocorrect project. Huge mistake.'],
   ['Pia','Classics · Brown Gallery',-11.34,21.78,0,'F','#873d39',
    'We’re supposed to figure out what people cared about from the things they left behind.',
    'If anyone excavates my backpack, they’ll think we worshipped the little fork from the pasta salad.',
    'The Hearst collection has Etruscan metalwork. My collection has three bent forks.'],
   ['Samir','Research assistant · Circulation',61.8,6.8,1.55,'M','#2a666f',
    'Did you come through 190 too?',
    'I told my group to meet at the library. One’s upstairs in Doe. One’s three floors down. One’s in Oakland.',
    'My group chat is currently doing a head count by floor.']
  ],
  'B':[
   ['Noelani','Study group · B4',39.44,8.46,0,'F','#644783',
    'This is B4. I told everyone to be here before four.',
    'Three of us came at four. One person is still looking for room Before.',
    'We’ve switched to drawing little maps.',{seat:[40.84,8.46,0,.5]}],
   ['Lev','History · Main Stacks B',55.3,-5.5,-1.56,'M','#b86137',
    'I need DK34. This is where the history shelves split.',
    'DK34 is on B. The next number, DK35, starts on C.',
    'One number apart and a whole floor between them.','browse'],
   ['Iggy','Philosophy · Main Stacks B',48,-4.1,2.8,'M','#584182',
    'If I leave a book on my desk, is it still my desk?',
    'We spent an hour on property rights in section. We got nowhere on saving seats.',
    'I came down here to read Locke. I’m still thinking about that desk.']
  ],
  'C':[
   ['Meryl','Study group · C4',39.44,8.46,0,'F','#b05353',
    'I’m making a timeline of the library for our group.',
    'Berkeley dedicated these stacks to David Gardner in June 1997. Now I need a photograph from that day.',
    'I’ve got the date down to June eleventh.',{seat:[40.84,8.46,0,.5]}],
   ['Oswin','History · Main Stacks C',53.95,-3.95,1.56,'M','#377962',
    'Looking for the start of the DK35 section?',
    'You’re on the right floor. I came down one flight too many and ended up reading about international law.',
    'This time I wrote down C before I left the desk.','browse'],
   ['Rosa','History · Main Stacks C',49,-4,3,'F','#8e444c',
    'Have you seen a tiny yellow notebook?',
    'I wrote down where I found every primary source. Guess where I wrote it.',
    'I’m retracing my steps through an entire century.']
  ],
  'D':[
   ['Sabine','Study group · D4',39.44,8.46,0,'F','#146678',
    'We’re comparing two editions of the same book.',
    'My page ninety is his page eighty. We’ve been disagreeing for twenty minutes.',
    'We agreed to go by chapter.',{seat:[40.84,8.46,0,.5]}],
   ['Efrain','Bibliography · Main Stacks D',63.7,-4,4.71,'M','#65477a',
    'I came all the way down here for a book about books.',
    'The Z call numbers are down on D. My bibliography now has a bibliography.',
    'How many layers of footnotes is too many?','browse'],
   ['Dion','Political science · Main Stacks D',50,-4,2.8,'M','#326788',
    'We held a vote on where to meet.',
    'Main Stacks won. We forgot to put a floor on the ballot.',
    'Any chance you’re here for my comparative politics group?']
  ],
  '2':[
   ['Greta','Reference Hall · Scanning',10.37,21.2,1.57,'F','#496e2c',
    'I’m scanning this newspaper clipping for my notes.',
    'I got the whole article and missed the date. That was the one thing I needed.',
    'The date is finally in frame.','desk'],
   ['Kiran','Architecture · North Reading Room',-2.96,9.03,-1.571,'M','#445487',
    'I came upstairs to sketch the ceiling.',
    'I keep looking down to draw, then up to check. My neck has opinions about this project.',
    'The ceiling won. I’m sketching the lamps.',{seat:[-2.96,7.2,-Math.PI/2,.51]}],
   ['Anaïs','Art history · Heyns',23.5,58.9,.1,'F','#7c4367',
    'You can tell who’s in my art history section.',
    'We’re the ones staring at Washington instead of the midterm review.',
    'My professor said to spend ten minutes looking at one painting.'],
   ['Owen','Data 8 · North Reading Room',-6,9,1.6,'M','#4e682f',
    'Shh. Does your laptop fan always do that?',
    'Mine got through ten thousand bootstrap samples. The entire North Reading Room heard it take off.',
    'Is it safe to open my laptop again?']
  ]
 },
 'campus-slot-29':{'3':[
   ['Talia','CS 61B · Free Speech Movement Café',-6.9,-7.9,-1.5,'G','#92542d',
    'Has Jules left Soda yet?',
    'I bought two coffees when he said he was almost done with Gitlet. I’ve had both.',
    'I should probably order Jules another coffee.']
 ]},
 'campus-slot-22':{'2':[
   // Staff side of the Koret counter, on the hall tile beyond the public plan.
   // https://discovercal.berkeley.edu/speakers/robert-hirst/
   ['Maribel','Koret desk · Bancroft',-5.06,-4.66,1.57,'F','#215451',
    'Here for the Mark Twain Papers? Robert Hirst started there as a graduate student in 1967.',
    'His first jobs were proofreading and checking facts. By 1980 he was curator of the papers and general editor of the project.',
    'Want to hear how a proofreading job turned into a career?','desk'],
   // https://news.berkeley.edu/2015/10/26/third-volume-mark-twain-autobiography/
   ['Alton','American literature · Koret',2.32,-2.46,-2.55,'M','#9d423e',
    'Mark Twain wanted his autobiography to wait a hundred years after his death.',
    'The last of the three volumes came out in 2015. And here I was worried about a two-week extension.',
    'I checked. My professor is unwilling to wait a century.','observe'],
   // https://digicoll.lib.berkeley.edu/record/254979/files/bancroftiana_107.pdf#page=3
   ['Zelda','Papyrology · Bancroft Gallery',8.17,-9.08,2.76,'F','#785794',
    'Some of Bancroft’s ancient writing survived thanks to crocodiles.',
    'At Tebtunis in Egypt, old papyrus was reused to make the casings of crocodile mummies.',
    'Want to hear about the most surprising kind of recycling?','browse'],
   ['Ellis','American literature · Bancroft',.94,-6.48,-1.1,'M','#3d4589',
    'I’m here for the Mark Twain Papers.',
    'I thought my essay was due next Friday. I’d love to see how Samuel Clemens asked for an extension.',
    'How funny do you have to be to get an extension on a humor essay?']
 ],'3':[
   ['Nora','Reference librarian',17,-11,0,'F','#335751',
    'The reading tables are just past this desk.','Please keep the folders in order.','Need a pencil?','desk'],
   ['Arun','Reader',20.35,-18,1.57,'M','#85452f',
    'I’m comparing two editions.','The margins are full of notes.','Someone drew a tiny bird here.','browse']
 ]},
 'campus-slot-11':{
  '2':[
   ['Hana','East Asian history · Level 2',12.55,-33.86,2.1,'F','#365959',
    'I said “meet me on the second floor.” Everyone went upstairs.',
    'You walk in on three. That’s twenty minutes of our group project I’m never getting back.',
    'Are you here for the history study group, or did you also just discover what floor this is?']
  ],
  '4':[
   ['Jun','Korean language · Level 4',-6.96,-18.1,1.33,'M','#683b2c',
    'I’m learning Korean vocabulary with a timer.',
    'Every time the sun moves the pattern on the desk, I’m supposed to know ten more words. It’s been cloudy. Huge day for me.',
    'See those bronze screens? Best study timer on campus.']
  ],
  '3':[
   ['Mei','Japanese reading group · Starr',11.38,-10.94,-1.52,'F','#76362f',
    'I got through a whole page without looking anything up.',
    'Then I turned it over. That was the list of everyone who worked on the book.',
    'I was feeling really good about my Japanese for one whole page.']
 ]}
};
// Coalesce repeated buildings and floors once, keeping the incumbent readers.
const groups={};
for(const roster of [libraryReaders,engineeringReaders,campusReaders,unionReaders]){
 for(const [key,levels] of Object.entries(roster)){
  const building=groups[key]??={};
  for(const [level,rows] of Object.entries(levels))
   building[level]=[...(building[level]||[]),...rows];
 }
}
export function libraryStudents(retire){
 const walker=gardnerWalker(retire);
 const live=new Map(),visits=new Map(),looks=new Map();
 let active,host,stacksOpen;
 function reset(){
  for(const [id,def] of live)retire(id,def);
  live.clear();active=host=null;
 }
 function follow(site){
  walker.follow(site);
  const floor=site?.plans?.find(f=>f.id===site.id);
  const lecture=floor?.building==='campus-slot-122'&&floor.id==='M'&&floor.wheelerReaders;
  const group=lecture||groups[floor?.building]?.[site?.id];
  if(!group){if(active)reset();return}
  const key=floor.building,scene=G.three.scene;
  const doe=key==='cal-doe-main',bio=key==='wallace-atrium',soda=key==='cal-soda',esh=key==='cal-eshleman';
  const store=key==='mlk-store',nested=esh||store;
  const union=store||key==='mlk-lobby'||key==='mlk-amazon',cory=key==='campus-slot-1',evans=key==='campus-slot-5';
  const quarter=union||cory||evans||key==='campus-slot-55'||key==='campus-slot-56-south';
  const matches=o=>o.visible&&(lecture?o.userData?.wheelerReaders===lecture:bio?o.userData?.gallery===key&&!!o.koshland:
   store?o.unionEntry?.id===key:
   esh?o.name==='Eshleman Hall'&&o.parent?.userData.eshleman:
   key==='campus-slot-56-south'?o.name==='McCone Hall · south':
   key==='campus-slot-55'?o.name==='McLaughlin Hall · east':
   evans?o.userData?.estimate?.id===key:
   o.userData?.entrance===key&&(!doe||o.readerFloor?.obstacles===site.obstacles));
  // Doe F1 and Gardner A share an ID. The circulation wing is hidden
  // until the player crosses Room 190. Mirror the live buried-floor gate.
  const stacks=doe&&floor.id==='1'&&site.x>26;
  if(active===group&&stacksOpen===stacks&&(soda||matches(host)&&(nested?host.parent?.parent:host.parent)===scene))return;
  reset();
  host=soda?scene:nested?scene.children.find(o=>o.userData.eshleman)?.children.find(matches):scene.children.find(matches);
  if(!host)return;
  const frame=bio?host.koshland:host;
  const yawBase=soda?site.planAngle:host.rotation.y+(bio?frame.rotation.y:quarter?-Math.PI/2:0);
  function point(x,z){
   if(soda){
    // The reviewed Soda entries expose a current map pose, not a room
    // group. Invert locate() and use the sloping plaza floor at the actor.
    const dx=x-site.x,dz=z-site.z,c=Math.cos(yawBase),s=Math.sin(yawBase);
    const p=G.player.pos,v=scene.position.clone().set(p.x+dx*c+dz*s,0,p.z-dx*s+dz*c);
    v.y=G.sys.real.footHeight(v.x,v.z);
    return v;
   }
   const v=frame.position.clone();
   return frame.localToWorld(quarter?v.set(-z,floor.y,x):v.set(x,floor.y,z+(floor.frame?.zInset||0)));
  }
  active=group;stacksOpen=stacks;
  for(const [i,[given,title,x,z,yaw,base,top,first,reply,again,job]] of group.entries()){
   // Two outdoor rosters already use Suki. Give the new desk worker a distinct identity.
   const name=bio&&given==='Suki'?'Sumiko':given;
   const id='cal_reader_'+(lecture?'wheeler_':'')+name.normalize('NFD').replace(/[^a-zA-Z]/g,'').toLowerCase();
   if(NPCS[id])continue;
   // A reserved lecture chair supplies its own rake height and contact.
   const fixed=lecture&&job?.reserved;
   // The Wheeler stage has its own deck height. Keep standing posts
   // subject to the room and furniture checks, unlike reserved chairs.
   const stage=lecture&&Number.isFinite(job?.stageY);
   const y=fixed?fixed.y:stage?job.stageY:floor.y;
   if(doe&&floor.id==='1'&&x>=30&&!stacks)continue;
   if(doe&&!host.readerFloor.supports(x,y,z))continue;
   // Only the public side of Koret is mapped. The staff tile behind the
   // counter spans x=-6..-4.41. Keep the wall and terminal checks below.
   const koretStaff=floor.building==='campus-slot-22'&&name==='Maribel'&&x< -4.86&&x> -5.45&&Math.abs(z+5.05)<.8;
   // A desk can straddle two contiguous hall rectangles (Moffitt F3).
   // Check the combined floor footprint. Keep obstacle checks independent.
   const covers=(u,v)=>floor.rooms.some(r=>!r.planOnly&&r.kind!=='stairs'&&
    u>=r.x&&u<=r.x+r.w&&v>=r.z&&v<=r.z+r.d);
   if(!koretStaff&&(!covers(x,z)||!covers(x-.42,z-.42)||!covers(x+.42,z-.42)||
     !covers(x-.42,z+.42)||!covers(x+.42,z+.42)))continue;
   // Union and Cory describe furniture by its minimum corner. Evans and
   // Soda use centres. Other rooms supply full height-aware collision boxes.
   if((union||cory||evans||soda)&&floor.furniture?.some(([a,b,w,d])=>{
    const u=union||cory?a+w/2:a,v=union||cory?b+d/2:b;
    return Math.abs(x-u)<w/2+.4&&Math.abs(z-v)<d/2+.4;
   }))continue;
   if(!fixed&&site.obstacles?.some(([a,b,c,w,h,d])=>b<y+1.85&&b+h>y+.06&&Math.abs(x-a)<w/2+.45&&Math.abs(z-c)<d/2+.45))continue;
   const anchor=(fixed||stage)?frame.localToWorld(frame.position.clone().set(x,y,z)):point(x,z);
   const spot=anchor.clone(),facing=yawBase+yaw;
   if(!Number.isFinite(anchor.y))continue;
   const activity=job?.activity||job;
   // The registered point is always a checked, clear standing location.
   // A chair is optional. Yield it before the 1.55 m Sit prompt activates.
   const chair=job?.seat,seat=chair?point(chair[0],chair[1]):null;
   const distance=seat?.distanceTo(anchor)||0;
   const staff=activity==='desk';
   let seated=!!fixed,walking=false,progress=0,atDesk=0;
   const nearSeat=()=>Math.hypot(G.player.pos.x-seat.x,G.player.pos.z-seat.z);
   if(seat&&nearSeat()>3.6){progress=1;spot.copy(seat);seated=true}
   if(!looks.has(id)){
    const k=name.charCodeAt(0)+i;
    const model={height:[1.62,1.73,1.68,1.78][k%4],skin:['#aa6646','#efb780','#865032','#fed1ae','#d79265'][k%5],
     hair:{style:base==='M'?'short':i%2?'ponytail':'bun',color:'#342a23'},extras:k%2?['glasses']:staff||chair||fixed?[]:['backpack'],outfit:{style:'jacket',top}};
    // A transferred student keeps the same appearance on the library shift.
    const look=job?.look;
    if(look){
     model.height=look.height;
     model.skin=look.skin;
     model.hair.style=look.style;
     model.extras=look.extras;
    }
    dressStudent(id,name,'study',model,k,{base,color:look?.color,eye:look?.eye});
    looks.set(id,model);
   }
   let repeat=visits.get(id)||false,wasTalking=false;
   const line=[repeat?again:first,reply];
   // Advance only after the player has actually spoken with this reader.
   // Don't mutate the dialogue array while the text box is using it.
   const finish=()=>{
    repeat=!repeat;visits.set(id,repeat);
    const next=repeat?[again,reply]:[first,reply];
    def.line=next;def.barks=[next[0]];
    DIALOGUES[id]={lines:next.map(text=>[id,text])};
   };
   const talking=()=>G.dialogue.active&&(G.dialogue.npcId===id||G.dialogue.npc?.id===id);
   const routine={
    ownDialogue:true,
    move(n){
     if(n.down)return;
     const speaking=talking(),p=G.player.pos;
     let face=facing;
     if(seat){
      const range=nearSeat();
      const goal=range<(progress===1?3.4:4)||speaking?0:1;
      const step=G.time.dt*2.6/distance;
      progress+=Math.max(-step,Math.min(step,goal-progress));
      spot.lerpVectors(anchor,seat,progress);
      seated=progress===1;walking=progress>0&&!seated;
      if(seated)face=yawBase+chair[2];
      else if(walking)face=Math.atan2(seat.x-anchor.x,seat.z-anchor.z)+(goal?0:Math.PI);
     }
     n.x=n._it.x=spot.x;n.y=n._it.y=spot.y;n.z=n._it.z=spot.z;
     if(!walking&&!seated&&(speaking||staff&&Math.hypot(p.x-spot.x,p.z-spot.z)<3.1))
      face=Math.atan2(p.x-spot.x,p.z-spot.z);
     const delta=face-n.yaw;
     n.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,G.time.dt*8);
     if(n.humanoid){n.humanoid.root.position.copy(spot);n.humanoid.root.rotation.y=n.yaw}
    },
    animate(h,dt){
     const speaking=talking();
     if(wasTalking&&!speaking)finish();
     wasTalking=speaking;
     const anim=seated?'sit':walking?'walk':speaking?'talk':'idle';
     if(seated)h.seatH=(fixed?fixed.height:chair[3])/h.root.scale.y;
     if(h.anim!==anim)h.setAnim(anim);
     h.update(dt,walking?2.6/C.SPRINT_SPEED:0);
     // Pose after the shared rig has restored the base animation.
     const t=G.time.playSec+i*2.37;
     const busy=!speaking&&!walking&&(staff||seated||activity==='browse');
     atDesk+=((busy?1:0)-atDesk)*Math.min(1,dt*6);
     if(h.head&&!speaking&&!walking){
      h.head.rotation.x+=atDesk*(.21+.06*Math.sin(t));
      h.head.rotation.y+=.24*Math.sin(t*.74);
     }
     if(h.armR&&h.foreR&&atDesk){
      h.armR.rotation.x-=atDesk*(.48+.1*Math.sin(t*2));
      h.foreR.rotation.x-=atDesk*(.86+.07*Math.sin(t*3));
     }
    }
   };
   const def={id,name,title,model:looks.get(id),x:spot.x,y:spot.y,z:spot.z,yaw:facing,services:[],routine,
    talk:[{when:null,dialogue:id}],barks:[line[0]],line};
   NPCS[id]=def;DIALOGUES[id]={lines:line.map(text=>[id,text])};live.set(id,def);
  }
 }
 return {follow,reset(){walker.reset();reset()}};
}
