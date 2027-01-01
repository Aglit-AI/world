// Plain descriptions shared with the NPC conversation service.
import {t} from '../../../../../i18n.js';
import {classmates} from '../../../../../berkeley/classmates.js';
export const DISC_COURT=[[-155,-109],[-146,-117],[-137,-109],[-142,-102],[-151,-102]];
export const DISC_PASS=2.65;
// Opposite lawns beside the diagonal footpath. Offsets are relative to the net.
export const COURTS={
  volleyball:{name:'Volleyball · Memorial Glade',x:-162.8,z:-100.4,spots:[[-3.25,-1.5],[-2.5,1.3],[3.2,1.55],[2.5,-1.35]]},
  spikeball:{name:'Spikeball · Memorial Glade',x:-181,z:-96.3,spots:[[-1.55,.32],[-.34,-1.44],[1.55,-.32],[.34,1.44]]}
};
export const studentId=(name,key)=>'cal_'+name.toLowerCase()+(key?'_'+key:'');
export function campusRoster(student,circuit,routes){
  let count=0;
  const add=(...args)=>{student(...args);count++};
  add('Nia','Slackline club','balance',-10,-21,0,'#147f85','ponytail',['backpack'],
    ['Look at the tree, not your toes.','My first time up here I made it halfway before I remembered to breathe.']);
  add('Ari','Slackline club','balance',2,-24,0,'#db622d','messy',[],
    ['Still counting that as a landing!','We wrap the trunks before we tighten the lines. The trees have enough knots already.'],1);
  add('Zuri','Doe running club','run',-128,-65,0,'#2e63a7','bun',[],
    [t('cal.doe.zuri.1','One more lap around Doe!'),
     t('cal.doe.zuri.2','My study partner promised to save my seat. That was four laps ago.'),
     t('cal.doe.zuri.3','At Morrison Library in 1958, 75 students lined up to borrow art. Librarian Marc Gittelsohn had quite a Saturday.')]);
  add('Pax','Doe running club','run',-158,-57,0,'#eb9632','short',['earmuffs'],
    [t('cal.doe.pax.1','Library voices on the north steps.'),
     t('cal.doe.pax.2','We sprint the straightaway and whisper on the way back.'),
     t('cal.doe.pax.3','Professor Herwin Schaefer started an art lending collection here in 1958. You could take home a print by Bay Area artist Midori Kono Thiel for a semester.')],12);
  for(const [name,delay] of [['Kavi',95],['Fern',202],['Pia',287],['Remy',-16],['Asha',-86],['Sven',-148],['Lou',410],['Noel',461]])
    add(name,'Running club','run',-144,-92,0,['#387590','#da7836','#6c5090'][count%3],delay%2?'ponytail':'short',[],['See you at the next turn!'],delay);
  ['Joss','Dara','Cleo'].forEach((name,i)=>add(name,'Flying disc club','disc',...DISC_COURT[i],0,
    ['#148e74','#ed7546','#4a56ae'][i],['bun','short','ponytail'][i],[],['Go long!'],i));
  // SE of Ludwig's Fountain (-145.5,276.7), 5.13 m from the centre.
  // The pole reaches over the coping without occupying the south plaque.
  add('Poppy',t('cal.poppy.title','Doughnut angler'),'fishing',-141.2,279.5,Math.atan2(-4.3,-2.8),
    '#8c38c1','spiky',[],[t('cal.poppy.bite','I almost caught one'),
      t('cal.poppy.glaze','Tommy says there are no fish in this fountain. Then who ate the sprinkles?')],0,
    {base:'M',height:1.81,color:'#252043',ownDialogue:true,place:'Ludwig’s Fountain, Sproul Plaza, UC Berkeley'});
  add('Jules','CS study group','study',-74,-366,-.36,'#355296','messy',['glasses','backpack'],
    ['I’m so screwed for Gitlet.','I merged two branches and got a file that’s half my code, half a cry for help.','Talia said she’d bring coffee from Moffitt. That was two merges ago.'],0,{course:true,place:'Soda Hall, UC Berkeley'});
  add('Rumi','CS study group','study',-76,-365.7,.52,'#4b8874','bun',['glasses'],
    ['Remember Josh Hug’s 61B lecture on hashing?','With separate chaining, two keys can land in the same bucket. You check which key matches.','Jules and I picked the same variable name. We’re still working on conflict resolution.'],0,{course:true,place:'Soda Hall, UC Berkeley'});
  const roles=['clarinet','snare','trumpet','trumpet','tuba'];
  ['Brian','Tess','Omar','Miko','Dax'].forEach((name,i)=>add(name,i===0?'Marching band · Clarinet':'Campus marching band',roles[i],6,8,0,'#153465','short',i===0?['glasses']:[],
    [[
      t('cal.band.brian.1','Glasses up, clarinet out!'),
      t('cal.band.brian.2','If I lose my place, I follow the snare. If Tess loses hers, we both follow the squirrels.'),
      t('cal.band.brian.3','Did you know Pat Flynn was in the Cal Band? He got his architecture degree here at Berkeley, too.')
    ],
     [t('cal.band.tess.1','Left foot first!'),
      t('cal.band.tess.2','If I miss a turn, the entire brass section ends up in the bushes.'),
      t('cal.band.tess.3','Charles Cushing went from student director of the Cal Band in 1927 to faculty director in 1930. Think they’d let me try one turn?')],
     ['Keep the line straight!','I use the tower clock to count down to rehearsal.'],
     ['Watch the plume!','I can march backward all the way to Doe. I just need somebody to steer.'],
     ['Make room for the big brass!','Found a squirrel in the bell this morning. Best seat on campus.']][i],i*1.83));
  add('Florian','Dance club','dance',-222,314,1.41,'#463777','messy',[],
    ['Save me eight counts!','I love dancing here. I can see my footwork reflected in the windows.']);
  for(const [name,style,delay,line] of [
    ['Selma','braid',3,'I’m racing the clock to my next class.'],
    ['Dev','short',42,'My sandwich is missing. Has anyone seen a squirrel with a baguette?'],
    ['Lani','long',81,'We’re meeting by the little trees. Look for the yellow slackline.'],
    ['Emil','curly',132,'I always take the long way back past the tower.'],
    ['Teo','spiky',-8,'Quiet, please. The library windows are open.'],
    ['Faye','ponytail',-57,'I found a four-leaf clover by the steps.']
  ])add(name,'Berkeley student','walk',-44,14,0,['#467d69','#b44757','#4657a1'][count%3],style,
    [delay%2?'backpack':'satchel'],[line],delay);
  classmates(add,circuit,routes,DISC_COURT);
  function team(role,players){
    const court=COURTS[role];
    players.forEach(([name,style,base,line,look,extras=[]],i)=>{
      const [dx,dz]=court.spots[i];
      add(name,court.name,role,court.x+dx,court.z+dz,Math.atan2(-dx,-dz),
        (role==='volleyball'?['#1c529a','#ed6944']:['#21796d','#9155af'])[i>>1],
        style,extras,[line],i,{base,height:[1.78,1.72,1.75,1.81][i],...look});
    });
  }
  team('volleyball',[
    ['Ashley','ponytail','F','Mine! Kevin, get ready at the net.',
      {height:1.67,skin:'#edb182',color:'#362237',eye:'#663b2b',search:'Ashley'}],
    ['Kevin','messy','M','Set it high, Ashley! I’ve got the next one.',
      {height:1.74,skin:'#eeb58c',color:'#2a2030',eye:'#533632',search:'Kevin'},['glasses']],
    ['Vera','bun','F','First to fifteen buys the other team smoothies.'],
    ['Kai','short','M','Aim for the grass. Last time I sent it straight into the slimes.']
  ]);
  team('spikeball',[
    ['Theo','short','M','If it clips the yellow rim, we lose the point.'],
    ['Inez','ponytail','G','Try a soft tap. They’re expecting a smash.'],
    ['Mira','bun','F','The trick is getting low before it hits the net.'],
    ['Benji','spiky','M','We got a twenty-hit rally going before a squirrel stole the ball.']
  ]);
  // https://visit.berkeley.edu/campus-attractions/campanile
  add('Mina','Falcon watcher','meet',-3.25,.7,-1.6,'#286277','braid',['satchel'],
    ['There! Follow the curve of that wing.', 'Peregrines nest on the Campanile. I watch from here and give them space.'],0,
    {base:'F',key:'deck',deck:true,place:'Campanile observation deck, UC Berkeley'});
  add('Rafi','Carillon enthusiast','meet',2.7,-2.35,.86,'#e0a142','curly',['glasses'],
    ['I took the elevator and still had 38 stairs to climb.', 'On a clear day the Bay fills the view. I like to be down on the lawn for the noon bells.'],3,
    {base:'M',key:'deck',deck:true,place:'Campanile observation deck, UC Berkeley'});
  add('Hannah','Ultimate Frisbee · Memorial Glade','disc',...DISC_COURT[4],0,'#b34a59','ponytail',[],
    ['Riley, hit me on the break side!', 'Catch, plant, pivot. Then I send it back up the lawn to Joss.'],4,
    {base:'F',height:1.69,color:'#362335',search:'Hannah · Ultimate Frisbee',place:'Memorial Glade, UC Berkeley'});
  // Fictional study group, not instructor quotations. Keep the entrance path clear.
  // https://sp21.datastructur.es/materials/lectures/lec20/lec20
  // https://sp21.datastructur.es/materials/proj/proj2/proj2
  // https://cs61a.org/fa26/projects/cats/
  add('Arden','CS 61A · Soda Hall','study',-78.1,-365.95,-1.2,'#803446','short',['backpack'],
    ['Did you make it to 61A today?', 'Suki drew the whole environment diagram on a napkin. Then somebody spilled boba on the global frame.'],0,
    {key:'cs61a',base:'M',course:true,place:'Soda Hall, UC Berkeley'});
  add('Suki','CS 61A · Soda Hall','study',-79.35,-364.35,2.52,'#20716a','ponytail',['glasses'],
    ['Arden, you can still read the parent pointers.', 'Follow the little brown arrows. The big circles are tapioca.'],0,
    {key:'cs61a',base:'F',course:true,place:'Soda Hall, UC Berkeley'});
  // Claire is a fictional Asian adult student on the Glade lawn.
  add('Claire','Berkeley student','meet',-182.6,-119.35,-2.438,'#d52232','ponytail',['backpack'],
    [t('cal.claire.league','I need to get to silver in League')],0,
    {base:'F',height:1.54,skin:'#f0bd97',color:'#191722',eye:'#432720',ownDialogue:true,place:'Memorial Glade, UC Berkeley'});
  // On the path shoulder, separate from the elevated kiosk and the FSM café.
  // https://news.berkeley.edu/2017/10/03/press-a-library-cafe-with-a-new-look/
  add('Anika','Berkeley student','meet',-225,-74.12,2.91,'#31716c','bun',['satchel'],
    [t('cal.press.anika.1','When Press opened on Moffitt’s fourth-floor patio in 2017, they used a door from an aircraft hangar.'),
     t('cal.press.anika.2','It kept the sun and rain off people waiting for coffee.')],0,
    {base:'F',ownDialogue:true,place:'Moffitt Library, UC Berkeley'});
  // https://dac.berkeley.edu/wayfinding/campus-buildings/birge-hall
  // https://digicoll.lib.berkeley.edu/record/265181/files/berkeley_space_plan_v2_2.pdf#page=26
  add('Linnea','Physics student','meet',35.7,-31.45,1.36,'#315778','ponytail',['glasses','backpack'],
    [t('cal.birge.linnea.1','I’m heading to 50. Come through the north doors and follow the hall past the stairs.'),
     t('cal.birge.linnea.2','Before the physics labs, the campus library stood here. Imagine trying to read with our lab group next door.')],0,
    {base:'F',ownDialogue:true,place:'Birge Hall, UC Berkeley'});
  // Fictional students on the path shoulders. Each account stays at its site.
  // https://digicoll.lib.berkeley.edu/record/243480/files/bene63.pdf#page=3
  add('Della','Berkeley student','meet',-43.5,89,1.571,'#805392','long',['backpack'],
    [t('cal.south.della.1','South Hall used to have a library on the first floor. Librarian Joseph Rowell spent ten weeks visiting other libraries.'),
     t('cal.south.della.2','He came back wanting to shelve books by subject. Imagine finding a whole shelf on the thing you came to look up.')],0,
    {base:'F',ownDialogue:true,place:'South Hall, UC Berkeley'});
  // https://www.berkeley.edu/map/pimentel-hall/
  add('Samir','Berkeley student','meet',152,-165.55,Math.PI,'#215481','short',['glasses'],
    [t('cal.pimentel.samir.1','Guess what turns inside Pimentel Hall? The stage.'),
     t('cal.pimentel.samir.2','While one professor teaches, someone else can set up the next chemistry demo.')],0,
    {base:'M',ownDialogue:true,place:'Pimentel Hall, UC Berkeley'});
  // https://digicoll.lib.berkeley.edu/record/54694/files/womensfaculty00reisrich.pdf#page=22
  add('Leona','Berkeley student','meet',246,-7.8,Math.PI,'#8d4b28','bun',['satchel'],
    [t('cal.club.leona.1','Lucy Ward Stebbins helped found the Women’s Faculty Club in 1919.'),
     t('cal.club.leona.2','It took four years to get here. The club moved into this house by Strawberry Creek in October 1923.')],0,
    {base:'F',ownDialogue:true,place:'Women’s Faculty Club, UC Berkeley'});
  // Lower Sproul Plaza (OSM 417682507), east of Zellerbach Hall
  // (24025430). Stay south of the entry walk and west of the MLK path.
  // Face the common viewing point, with 4.2 m between spin axes in z.
  // landscape.lowerSproulPaving adds .041 m above the survey surface.
  const trio=[
    ['Chris',-217,332,1.725,'#c27033','long',[],1.76,'S',
      [t('cal.bancroft.chris.1','Five, six, seven… Tommy, you’re early.'),
       t('cal.zellerbach.chris.2','We got the plaza. Now we just need someone to book us inside Zellerbach.')]],
    ['Tommy',-216.35,336.2,2.162,'#216c72','spiky',[],1.71,'M',
      [t('cal.bancroft.tommy.1','I swear Chris skipped a count.'),
       t('cal.bancroft.tommy.2','Try the side step with us. We turn when Robert nods.')]],
    ['Robert',-217.65,327.8,1.288,'#3d4c95','short',['glasses'],1.83,'M',
      [t('cal.bancroft.robert.1','I was just fixing my glasses. Now everybody’s spinning.'),
       t('cal.bancroft.robert.2','Let’s take that last eight again.')]]
  ];
  for(const [name,x,z,yaw,top,style,extras,height,base,lines] of trio)
    add(name,'Zellerbach dance practice','dance',x,z,yaw,top,style,extras,lines,0,
      {base,height,ownDialogue:true,place:'Lower Sproul Plaza, Zellerbach Hall, UC Berkeley',
       search:name+' · Zellerbach dance practice',approach:[-208,330.6],pavingLift:.041});
}
