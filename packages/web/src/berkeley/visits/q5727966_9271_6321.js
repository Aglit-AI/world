// Library of Pantainos, Ancient Agora, Athens. Extant archaeological footprint.
// © OpenStreetMap contributors https://www.openstreetmap.org/way/145662888
// https://www.athens-agora.gr/project/index.php?lang_id=en&pid=36&view=ktirio
// Worn courses, missing thresholds and individual stone positions interpreted.
import {excavate} from './athenianExcavation.js'
export const rooms=[[-6.75,-9.3,13.5,20,"Marble courtyard"],[6.75,-8.9,13.45,11.45,"Reading room"],[-12,-9.3,5.25,10.3,"West entrance"],[-15.4,-13.72,8.65,4.42,"West workshop"],[-6.75,-15.65,12.7,6.35,"North stoa"],[6,-14.46,12.4,5.25,"North shops"],[18.4,-12.4,9.05,3.18,"East shops"],[27.46,-9.49,45.48,3.88,"Street colonnade"],[-4,10.7,8,4.55,"South gallery"]]
const site={id:'q5727966',name:'Library of Pantainos',seed:145662888,rooms,
  source:'https://www.athens-agora.gr/project/index.php?lang_id=en&pid=36&view=ktirio',
  origin:[37.97440424,23.72438117,0],gate:[-14.82,1.08,2.34,-1.073],ring:[[-22.24,-12.81],[-0.23,-18.33],[73.65,-10.27],[73.1,-5.38],[27.46,-4.56],[27.46,-8.61],[20.83,-9.08],[26.06,-0.35],[16.75,4.75],[18.44,7.35],[-4.39,20.23]]}
export function apply(data,frame,key,i,j){
  if(i===9271&&j===6321)excavate(data,frame,site,layout)
}

// Inner court, reading room, west and north street returns. Surviving
// late walls reuse many different sizes of stone at irregular intervals.
function layout({floor,course,block,slabs,drum,marble,random,pick}){
  floor(0,.7,13.5,20,'#ac9477')
  slabs(0,.7,8.68,14.55,1.25)
  for(let j=0;j<525;j++){
    const x=random()*13.3-6.65,z=random()*19.76-9.18
    if(Math.abs(x)<4.37&&Math.abs(z-.7)<7.3)continue
    floor(x,z,.088+random()*.182,.078+random()*.21,pick(marble),.066)
  }
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){
      const z=-7.16+2.62*i
      block(side*4.88,z,.88,.89,-.13,.27,pick(marble))
      if(i%4!==1)drum(side*4.88,z,.304,.37+random()*.77,'#9da1a3')
    }
    for(let i=-1;i<=1;i++)drum(2.42*i,.7+side*7.86,.278,.44)
    course(side*6.51,-5.64,.48,6.84,1.28)
    course(side*6.51,5.41,.48,9.92,side<0?1.11:.83)
  }
  slabs(13.18,-3.26,12.67,10.95,1.29)
  course(19.73,-4.34,.57,8.86,1.94,marble)
  course(13.28,-8.76,12.76,.37,.76)
  course(12.1,2.29,10.43,.52,1.67)
  course(.15,10.49,13.2,.42,.83)
  slabs(-9.16,-2.62,4.52,8.62,1.31)
  // Fragmentary west defensive wall, running obliquely down the Way.
  for(let j=0;j<23;j++){
    const x=-20.95+j*.7,z=-11.77+j*1.305
    if(j===9||j===10)continue
    const layers=2+Math.floor(4*random())
    for(let i=0;i<layers;i++){
      const col=i===2?pick(marble):pick(['#b19877','#907864','#a08977','#c0af94'])
      block(x+.79,z,1.26,1.29,-.1+i*.4,.393,col,i===layers-1)
    }
  }
  for(let i=0;i<31;i++){
    const x=-2.14+i*2.44,z=-16.12+.109*x
    floor(x,z+1.73,2.44,4.14,'#c8b295')
    drum(x,z,.315,i<7?1.68-i*.15:.24+random()*.28,'#93999a')
    course(x,z+3.5,2.38,.44,.64)
    if(i%3===0)course(x-.91,z+1.84,.49,2.73,.53)
  }
  for(let i=0;i<4;i++)course(-14.7+i*3.23,-11.49,.49,4.26,.78)
}
