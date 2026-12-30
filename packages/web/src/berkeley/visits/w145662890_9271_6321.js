// Southeast Fountain House, Ancient Agora, Athens. Extant archaeological footprint.
// © OpenStreetMap contributors https://www.openstreetmap.org/way/145662890
// https://www.athens-agora.gr/project/index.php?lang_id=en&pid=5&view=ktirio
// Worn courses, missing thresholds and individual stone positions interpreted.
import {excavate} from './athenianExcavation.js'
export const rooms=[[-9,-3,4.35,6,"West basin"],[-4.65,-3,9.3,6,"Drawing hall"],[4.65,-3,4.35,6,"East chamber"]]
const site={id:'w145662890',name:'Southeast Fountain House',seed:145662890,rooms,
  source:'https://www.athens-agora.gr/project/index.php?lang_id=en&pid=5&view=ktirio',
  origin:[37.97397979,23.7237886,-0.239],gate:[0,-3,3.1,3.14159],ring:[[-9.02,-3.03],[9.02,-3.03],[9.02,3.03],[-9.02,3.03]]}
export function apply(data,frame,key,i,j){
  if(i===9271&&j===6321)excavate(data,frame,site,layout)
}

function layout({block,course,floor,slabs,drum,marble}){
  floor(0,0,18,6,'#b69374')
  slabs(0,-.18,8.75,5.52,1.04)
  course(0,2.76,17.99,.51,.58,marble)
  for(const side of [-1,1]){
    course(side*8.77,0,.48,5.56,side<0?.81:.46,marble)
    course(side*6.7,-2.75,4.5,.48,.47)
    for(const z of [-1.84,1.74])course(side*4.62,z,.47,1.65,.64,marble)
    drum(side*2.02,-2.59,.335,side<0?.59:.34)
    block(side*2.02,-2.59,.9,.85,.025,.135,'#c8b79f')
    // Sill outlets for the two dry overflow ducts.
    floor(side*6.22,-1.42,.27,2.48,'#645547',.074)
    for(const v of [-1,1])course(side*6.22+v*.19,-1.42,.115,2.44,.165)
  }
  slabs(-6.58,.05,3.34,4.48,.72,['#c4b8a1','#ae9b81','#99856a'])
  for(let j=0;j<6;j++)block(8.25-j*.48,1.92,.46,.36,.035,.176,'#b36440')
  for(let i=0;i<3;i++)course(.12,2.19-i*.24,8.3,.222,.23-.045*i,marble)
}
