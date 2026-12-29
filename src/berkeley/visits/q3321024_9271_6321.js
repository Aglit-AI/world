// Athenian Mint, Ancient Agora, Athens. Extant archaeological footprint.
// © OpenStreetMap contributors https://www.openstreetmap.org/way/145662899
// https://www.ascsa.edu.gr/uploads/media/hesperia/147159.pdf#page=17
// Worn courses, missing thresholds and individual stone positions interpreted.
import {excavate} from './athenianExcavation.js'
export const rooms=[[-7.6,-6.4,5.5,5.85,"West workroom"],[-7.6,-0.55,5.5,6.95,"Bronze workshop"],[-2.1,-6.4,9.7,12.8,"Mint courtyard"]]
const site={id:'q3321024',name:'Athenian Mint',seed:145662899,rooms,
  source:'https://www.ascsa.edu.gr/uploads/media/hesperia/147159.pdf#page=17',
  origin:[37.97394242,23.723996,-0.065],gate:[7.53,-2.3,2.55,1.570796],ring:[[-7.6,-6.4],[7.6,-6.4],[7.6,6.4],[-7.6,6.4]]}
export function apply(data,frame,key,i,j){
  if(i===9271&&j===6321)excavate(data,frame,site,layout)
}

// Only the exposed southwest precinct remains beside the later Nymphaeum.
function layout({block,course,floor,slabs,drum,marble,random}){
  floor(0,0,15.18,12.78,'#b99c76')
  floor(-4.85,2.9,5.1,6.4,'#a67751',.064)
  course(-7.31,0,.53,12.7,.83)
  course(0,6.1,15.12,.57,.54)
  course(-5,-6.11,5.13,.52,.66)
  course(-4.79,-.56,5.1,.48,.49)
  for(const [z,d] of [[-5.41,1.46],[-.7,4.76],[4.8,2.53]])course(-2.09,z,.46,d,.62)
  course(7.21,3,.51,5.75,.28)
  course(7.21,-5.08,.5,2.19,.24)
  // North-south stone drain with intact covers and an exposed channel.
  floor(2.42,0,.88,12.7,'#534537',.071)
  for(const side of [-1,1])course(2.42+side*.5,0,.17,12.7,.145)
  for(let i=0;i<14;i++)if(i<5||i>8)
    block(2.42,-5.85+.9*i,1.06,.88,.02,.126,marble[i%5])
  for(let i=0;i<5;i++)block(-6.12,2.1+i*.46,.94,.45,.01,.17,'#754633')
  drum(-5.87,3.32,.57,.24,'#92432d')
  drum(-5.87,3.32,.39,.25,'#46322b')
  for(let i=0;i<8;i++)drum(-4.8+random()*1.9,1.8+random()*2.7,.041,.082,'#567768')
  slabs(-2,-3.48,1.3,1.75,.65)
}
