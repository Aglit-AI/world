// East Building, Ancient Agora, Athens. Extant archaeological footprint.
// © OpenStreetMap contributors https://www.openstreetmap.org/way/145662886
// https://www.athens-agora.gr/project/index.php?lang_id=en&pid=25&view=ktirio
// Worn courses, missing thresholds and individual stone positions interpreted.
import {excavate} from './athenianExcavation.js'
export const rooms=[[0,-20.5,6.26,41,"East hall"],[-6.26,-20.5,6.26,8.1,"North room"],[-6.26,-12.4,6.26,8.15,"Second room"],[-6.26,-4.25,6.26,8.5,"Central stair"],[-6.26,4.25,6.26,8.15,"Exedra"],[-6.26,12.4,6.26,8.1,"Water room"]]
const site={id:'q24204680',name:'East Building',seed:145662886,rooms,
  source:'https://www.athens-agora.gr/project/index.php?lang_id=en&pid=25&view=ktirio',
  origin:[37.97433238,23.72376695,0.0355],gate:[-6.24,0,7.8,-1.5708],ring:[[-6.27,-20.53],[6.27,-20.53],[6.27,20.53],[-6.27,20.53]]}
export function apply(data,frame,key,i,j){
  if(i===9271&&j===6321)excavate(data,frame,site,layout)
}

function layout({floor,course,marble,slabs,block,drum,random}){
  floor(0,0,12.5,41,'#c7ac82')
  floor(3.12,0,6.2,40.86,'#d4c4aa',.064)
  for(let i=0;i<325;i++){
    const x=.28+random()*5.67,z=random()*39-19.5
    floor(x,z,.08+random()*.21,.077+random()*.12,marble[i%5],.073)
  }
  for(const side of [-1,1]){
    course(0,side*20.23,12.36,.48,.38)
    course(-.05,side*12.35,.44,15.93,side<0?.21:.68)
    for(const z of [4.25,12.4])course(-3.12,z*side,5.97,.42,side<0?.17:.56)
    for(let j=0;j<6;j++){
      const z=side*(5.85+j*2.43)
      drum(5.78,z,.33,side>0&&j%3?.56:.2)
    }
  }
  // The four south bases preserve four fastening sockets each.
  for(let j=0;j<4;j++){
    const z=10.48+1.89*j
    block(3.06,z,.9,.9,.018,.21,marble[j])
    for(const a of [-1,1])for(const b of [-1,1])
      block(3.06+.28*a,z+.28*b,.11,.11,.228,.009,'#776654')
  }
  for(let i=0;i<10;i++)course(-5.83+i*.58,0,.55,8.08,.132,marble)
  for(const z of [5.93,10.55])drum(-5.81,z,.46,.83)
  for(const z of [4.86,11.75])course(-3.09,z,4.86,.58,.48,marble)
  course(-.72,8.31,.62,6.4,.49,marble)
  for(const z of [15.31,17.96]){
    course(-.91,z,1.29,.44,.31,marble)
    floor(-1.74,z,.81,.2,'#827057',.079)
  }
}
