// Plain descriptions shared with the NPC conversation service.
import {classmates} from './classmates.js';
export const DISC_COURT=[[-155,-109],[-146,-117],[-137,-109]];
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
  classmates(add,circuit,routes);
}
