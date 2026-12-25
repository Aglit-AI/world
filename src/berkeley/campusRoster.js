// Plain descriptions shared with the NPC conversation service.
import {classmates} from './classmates.js';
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
    ['One more lap around Doe!','My study partner promised to save my seat. That was four laps ago.']);
  add('Pax','Doe running club','run',-158,-57,0,'#eb9632','short',['earmuffs'],
    ['Library voices on the north steps.','We sprint the straightaway and whisper on the way back.'],12);
  for(const [name,delay] of [['Kavi',95],['Fern',202],['Pia',287],['Remy',-16],['Asha',-86],['Sven',-148],['Lou',410],['Noel',461]])
    add(name,'Running club','run',-144,-92,0,['#387590','#da7836','#6c5090'][count%3],delay%2?'ponytail':'short',[],['See you at the next turn!'],delay);
  ['Joss','Dara','Cleo'].forEach((name,i)=>add(name,'Flying disc club','disc',...DISC_COURT[i],0,
    ['#148e74','#ed7546','#4a56ae'][i],['bun','short','ponytail'][i],[],['Go long!'],i));
  add('Poppy','Strawberry Creek angler','fishing',-141.8,191.5,Math.PI,'#a53e60','braid',['satchel'],
    ['I got a bite! Wait. That was me.','Glazed in the morning, sprinkles by noon. The really big ones lurk under Sather Gate.']);
  add('Jules','CS study group','study',-74,-366,-.36,'#355296','messy',['glasses','backpack'],
    ['My shower reminder hit a stack overflow.','I wrote a scheduler for finals. Somehow a shower is still waiting for a free thread.']);
  add('Rumi','CS study group','study',-76,-365.7,.52,'#4b8874','bun',['glasses'],
    ['I can smell the deadline.','My code finally passed. Now I just have to pass the exam. And find some soap.']);
  const roles=['clarinet','snare','trumpet','trumpet','tuba'];
  ['Brian','Tess','Omar','Miko','Dax'].forEach((name,i)=>add(name,i===0?'Marching band · Clarinet':'Campus marching band',roles[i],6,8,0,'#153465','short',i===0?['glasses']:[],
    [['Glasses up, clarinet out!','If I lose my place, I follow the snare. If Tess loses hers, we both follow the squirrels.'],
     ['Left foot first!','If I miss a turn, the entire brass section ends up in the bushes.'],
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
}
