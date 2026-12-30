// City Eleusinion, Athens. © OpenStreetMap contributors, way 145662934.
// Exposed precinct from the northern gate to the stoa, excluding the
// unexcavated hillside. Plan after W.B. Dinsmoor Jr., fig. 1.
// https://www.ascsa.edu.gr/uploads/media/hesperia/148450.pdf#page=3
import {excavate} from './athenianExcavation.js'
export const rooms=[[-11.9,-21.7,9.4,12.3,"North enclosure"],[-11.9,-6.3,4,5.5,"Propylon"],[-7.9,-6.3,10.9,11.9,"Temple"],[-7.9,5.6,10.9,6.5,"Temple porch"],[3,-6.3,9.3,18.4,"Votive terrace"],[-11.9,12.1,23.7,17.8,"Sacred court"],[-9.1,29.9,20.9,7.4,"South stoa"]]
const site={id:'q1349784',name:'City Eleusinion',seed:145662934,rooms,
 origin:[37.973557,23.724868,.2315],gate:[-11.87,-3.25,2.9,-Math.PI/2],
 source:'https://www.ascsa.edu.gr/uploads/media/hesperia/148450.pdf#page=3',
 ring:[[-12.04,-29.7],[20.87,-8.11],[12.55,26.7],[17.8,36.8],[17.2,39.3],[-11.9,39.3]]}
export function apply(data,frame,key,i,j){
 if(i===9271&&j===6321)excavate(data,frame,site,layout)
}
function layout({block,course,drum,floor,slabs,random,pick,limestone,marble}){
 const schist=['#746352','#99826d','#835e4c','#ad9a84','#6b6157']
 // Weathered enclosure and the northern rooms against the road.
 floor(-7.15,-15.48,9.28,12.25,'#b69e7f')
 for(const [x,z,w,d,h] of [[-11.23,-16.2,1.22,17,.96],[-8.08,-21.3,6.2,.67,.43],[-6.88,-17.76,8.7,.48,.61],[-6.88,-12.3,8.7,.49,.39],[-6.88,-9.72,8.7,.54,.27],[-2.83,-15.8,.42,8.7,.39]])
   course(x,z,w,d,h,schist)
 for(let i=0;i<18;i++)block(-11.68+i*.81,-24.7+i*.531,.79,.37,-.17,.35,'#ab7755')
 // Poros retaining wall north of the temple and a break for the propylon.
 course(.32,-7.99,17.8,1.74,1.24)
 course(-11.22,-6.2,.93,2.12,.62)
 course(-11.22,1.04,.93,4.43,.57)
 slabs(-9.76,-3.18,4.25,2.77,1.17,limestone)
 floor(-2.45,-.35,10.9,11.88,'#beaa8b')
 floor(-2.45,8.85,10.9,6.5,'#b4a588')
 // Surviving north and west temple bedding, south porch cuttings.
 course(-2.45,-5.54,10.88,1.42,1.13)
 for(const side of [-1,1]){
   const x=-2.45+side*4.75
   course(x,-3.83,1.36,1.86,.84)
   course(x,1.16,1.36,3.81,side===1?.33:.84)
   course(x,4.53,1.36,2.78,side===1?.16:.63)
   course(x,9.09,.72,5.2,.125)
   course(-2.45+side*3.21,-1.98,3.81,1.02,.42)
   course(-2.45+side*3.3,5.32,3.47,.73,.19)
   drum(-2.45+side*1.63,11.55,.54,.16)
 }
 course(-2.45,11.62,10.21,.49,.129)
 for(const [x,z,w,d] of [[6.4,-3.9,2.3,1.74],[10.7,.6,1.3,1.3],[8.9,5,2,1.09],[5.6,10.7,2.18,1.2],[-8.55,20.2,2.14,1.86]]){
   course(x,z,w,d,.48,marble)
   block(x,z,w*.74,d*.76,.45,.234,pick(marble),true)
   block(x,z,.41,.29,.684,.01,'#6a5f51')
 }
 course(-10.89,17.3,.99,14.2,1.42,schist)
 course(-9.45,24.85,4.1,1.05,.64)
 floor(-.53,17.94,2.28,11.6,'#b6a17d')
 // Fragmentary returns and stylobate of the southern stoa.
 floor(1.35,33.6,20.9,7.4,'#c7ad8b')
 course(1.35,30.26,20.89,.68,.84,schist)
 course(-8.62,33.88,.89,6.49,.62)
 course(1.35,36.86,20.88,.67,.23)
 for(let i=0;i<7;i++){
   const x=-7.34+i*2.98
   block(x,36.81,.91,.91,-.12,.43,pick(limestone))
   if(i===0||i===4||i===6)drum(x,36.81,.35,.54)
 }
 for(let i=0;i<52;i++){
   const x=4+random()*7.2,z=13+random()*14
   block(x,z,.09+random()*.4,.08+random()*.24,-.09,.13+random()*.16,pick(limestone))
 }
}
