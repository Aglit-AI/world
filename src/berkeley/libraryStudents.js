// Fictional students, with different conversations on return visits.
// https://cs61a.org/fa26/projects/cats/
// https://sp21.datastructur.es/materials/proj/proj2/proj2
// https://www.lib.berkeley.edu/visit/morrison
// https://www.lib.berkeley.edu/visit/bancroft/mark-twain-papers
// https://ieas.berkeley.edu/node/421
// Historical exhibit in the modeled gallery, March–August 2026.
// https://update.lib.berkeley.edu/2026/02/18/brown-gallery-exhibit-the-etruscans-uncovered-the-phoebe-a-hearst-collection-at-uc-berkeley/
import {G} from '../core.js';
import {NPCS,DIALOGUES} from '../data.js';
import {dressStudent} from './studentLooks.js';
import {gardnerWalker} from './gardnerWalker.js';

// Locations use the same metric frame as the playable floor, never street grade.
// The third line is an alternate opening, followed by the same reply.
const groups={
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
   ['Iggy','Philosophy · Main Stacks B',48,-4.1,2.8,'M','#584182',
    'If I leave a book on my desk, is it still my desk?',
    'We spent an hour on property rights in section. We got nowhere on saving seats.',
    'I came down here to read Locke. I’m still thinking about that desk.']
  ],
  'C':[
   ['Rosa','History · Main Stacks C',49,-4,3,'F','#8e444c',
    'Have you seen a tiny yellow notebook?',
    'I wrote down where I found every primary source. Guess where I wrote it.',
    'I’m retracing my steps through an entire century.']
  ],
  'D':[
   ['Dion','Political science · Main Stacks D',50,-4,2.8,'M','#326788',
    'We held a vote on where to meet.',
    'Main Stacks won. We forgot to put a floor on the ballot.',
    'Any chance you’re here for my comparative politics group?']
  ],
  '2':[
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
   ['Ellis','American literature · Bancroft',.94,-6.48,-1.1,'M','#3d4589',
    'I’m here for the Mark Twain Papers.',
    'I thought my essay was due next Friday. I’d love to see how Samuel Clemens asked for an extension.',
    'How funny do you have to be to get an extension on a humor essay?']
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
export function libraryStudents(retire){
 const walker=gardnerWalker(retire);
 const live=new Map(),visits=new Map(),looks=new Map();
 let active,host;
 function reset(){
  for(const [id,def] of live)retire(id,def);
  live.clear();active=host=null;
 }
 function follow(site){
  walker.follow(site);
  const floor=site?.plans?.find(f=>f.id===site.id);
  const group=groups[floor?.building]?.[site?.id];
  if(!group){if(active)reset();return}
  const doe=floor.building==='cal-doe-main';
  const bio=floor.building==='wallace-atrium';
  const matches=o=>o.visible&&(bio?o.userData?.gallery===floor.building&&!!o.koshland:
   o.userData?.entrance===floor.building&&(!doe||o.readerFloor?.obstacles===site.obstacles));
  if(active===group&&host?.parent===G.three.scene&&matches(host))return;
  reset();
  host=G.three.scene.children.find(matches);
  if(!host||!site.obstacles)return;
  active=group;
  for(const [i,[name,title,x,z,yaw,base,top,first,reply,again]] of group.entries()){
   const id='cal_reader_'+name.normalize('NFD').replace(/[^a-zA-Z]/g,'').toLowerCase();
   if(NPCS[id])continue;
   const y=floor.y;
   if(doe&&!host.readerFloor.supports(x,y,z))continue;
   if(!floor.rooms.some(r=>r.kind!=='stairs'&&x>r.x+.42&&x<r.x+r.w-.42&&z>r.z+.42&&z<r.z+r.d-.42))continue;
   if(site.obstacles.some(([a,b,c,w,h,d])=>b<y+1.85&&b+h>y+.06&&Math.abs(x-a)<w/2+.45&&Math.abs(z-c)<d/2+.45))continue;
   const spot=(bio?host.koshland:host).localToWorld(host.position.clone().set(x,y,z+(floor.frame?.zInset||0)));
   const facing=host.rotation.y+yaw+(bio?Math.PI:0);
   if(!looks.has(id)){
    const k=name.charCodeAt(0)+i;
    const model={height:[1.62,1.73,1.68,1.78][k%4],skin:['#aa6646','#efb780','#865032','#fed1ae','#d79265'][k%5],
     hair:{style:base==='M'?'short':i%2?'ponytail':'bun',color:'#342a23'},extras:k%2?['glasses']:['backpack'],outfit:{style:'jacket',top}};
    dressStudent(id,name,'study',model,k,{base});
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
    move(n){
     if(n.down)return;
     n.x=n._it.x=spot.x;n.y=n._it.y=spot.y;n.z=n._it.z=spot.z;
     const face=talking()?Math.atan2(G.player.pos.x-spot.x,G.player.pos.z-spot.z):facing;
     const delta=face-n.yaw;
     n.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,G.time.dt*8);
     if(n.humanoid){n.humanoid.root.position.copy(spot);n.humanoid.root.rotation.y=n.yaw}
    },
    animate(h,dt){
     const speaking=talking();
     if(wasTalking&&!speaking)finish();
     wasTalking=speaking;
     const anim=speaking?'talk':'idle';
     if(h.anim!==anim)h.setAnim(anim);
     h.update(dt,0);
    }
   };
   const def={id,name,title,model:looks.get(id),x:spot.x,y:spot.y,z:spot.z,yaw:facing,services:[],routine,
    talk:[{when:null,dialogue:id}],barks:[line[0]],line};
   NPCS[id]=def;DIALOGUES[id]={lines:line.map(text=>[id,text])};live.set(id,def);
  }
 }
 return {follow,reset(){walker.reset();reset()}};
}
