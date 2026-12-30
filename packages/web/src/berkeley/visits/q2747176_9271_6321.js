// South Stoa I, Ancient Agora, Athens. Extant archaeological footprint.
// © OpenStreetMap contributors https://www.openstreetmap.org/way/383426709
// https://www.athens-agora.gr/project/index.php?lang_id=en&pid=16&view=ktirio
// Worn courses, missing thresholds and individual stone positions interpreted.
import {excavate} from './athenianExcavation.js'
export const rooms=[[-5.06,-5.22,5.06,5.22,"Dining room 1"],[-10.12,-5.22,5.06,5.22,"Dining room 2"],[-15.18,-5.22,5.06,5.22,"Dining room 3"],[-20.24,-5.22,5.06,5.22,"Dining room 4"],[-25.3,-5.22,5.06,5.22,"Dining room 5"],[-30.36,-5.22,5.06,5.22,"Dining room 6"],[-35.42,-5.22,5.06,5.22,"Dining room 7"],[-40.48,-5.22,5.06,5.22,"Dining room 8"],[-45.54,-5.22,5.06,5.22,"Dining room 9"],[-50.6,-5.22,5.06,5.22,"Dining room 10"],[-55.66,-5.22,5.06,5.22,"Dining room 11"],[-60.72,-5.22,5.06,5.22,"Dining room 12"],[-65.78,-4.36,5.06,4.36,"Dining room 13"],[-70.84,-3.25,5.06,3.25,"Dining room 14"],[-75.9,-2.13,5.06,2.13,"Dining room 15"],[-24.4,-13.48,24.4,8.25,"East colonnade"],[-38,-10.52,13.6,5.3,"Central colonnade"],[-55,-6.78,17,1.56,"West colonnade"]]
const site={id:'q2747176',name:'South Stoa I',seed:383426709,rooms,
  source:'https://www.athens-agora.gr/project/index.php?lang_id=en&pid=16&view=ktirio',
  origin:[37.97397691,23.72364593,-0.183],gate:[-7.35,-15.9,2.28,3.14159],ring:[[-14.5,-15.8],[0.16,-16.2],[0,0],[-32.2,0],[-41.4,0],[-85.6,0]]}
export function apply(data,frame,key,i,j){
  if(i===9271&&j===6321)excavate(data,frame,site,layout)
}

// The later stoa cuts diagonally across the western dining rooms.
// Lay each remaining bay only as far as the cut, retaining off-centre sills.
function layout({floor,course,block,slabs,drum,limestone,random}){
  const depth=x=>Math.min(15.7,(85.54+x)*.221)
  for(let i=0;i<100;i++){
    const x=-.42-i*.84,d=depth(x-.42)
    if(d>.16)floor(x,-d/2,.84,d,'#b29976')
  }
  for(let i=0;i<15;i++){
    const edge=-5.06*i,end=edge-5.06,d=Math.min(5.22,depth(end))
    const height=i<6?.62+random()*.45:i<10?.39:.19
    course(edge-2.53,-.19,5.01,.36,height)
    course(edge-.2,-d/2,.37,d,height*.82)
    floor(edge-2.53,-d/2,4.57,d-.46,['#bb9368','#bc986f','#c7a575'][i%3],.069)
    if(d<5)continue
    course(edge-.71,-5.05,1.38,.35,height)
    course(edge-3.91,-5.05,2.26,.35,height*.9)
    block(edge-2.08,-5.05,1.34,.36,.02,.095,'#d6cbb9')
    if(i===1||i===4||i===6){
      for(let j=0;j<2;j++)course(edge-2.56,-.64-j*.32,4.11,.305,.18,limestone)
      for(const offset of [.67,4.43])course(edge-offset,-2.8,.52,2.9,.155)
    }
  }
  for(let j=0;j<2;j++){
    const z=j?-14.94:-9.35
    for(let i=0;i<13;i++){
      const x=-.71-i*(j?2.62:5.24)
      if(depth(x-.55)<.55-z)break
      course(x,z,.98,.93,.24)
      if(i%3!==1)drum(x,z,.37,.27+.76*random())
    }
  }
  // Stone-lined channel along the front of the surviving eastern aisle.
  for(let i=0;i<12;i++)block(-.58-i*1.16,-15.58,1.13,.17,.01,.135,'#9a7651')
}
