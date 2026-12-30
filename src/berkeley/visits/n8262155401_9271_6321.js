// Painted Stoa. OSM contributors n8262155401 / excavation w86494184.
// FHW pid 10 (shorter span hypothesis). BK trench from ASCSA 2024 figs 1b–4.
// Surviving western courses and later workshop fragments, no restored roof.
import {excavate} from './agoraExcavation.js'
const site={
  id:'n8262155401',name:'Painted Stoa',center:[37.9764233,23.7226625],
  bearing:.49,height:.85,outline:[[-21.2,-5.79],[21.2,-5.79],[21.2,5.79],[-21.2,5.79]],
  rooms:[['West steps',-21.2,-5.79,4.2,11.58],['Ionic colonnade',-17,-5.79,13,11.58],
    ['Byzantine workshop',-4,-5.79,13,11.58],['East trench',9,-5.79,12.2,11.58]],
  entries:[[-21.2,2,2.65,-Math.PI/2],[12,5.79,3.2,0]],
  palette:['#d6c299','#bdae87','#c8bc9c','#bfb193','#ead6ad','#b6a997']
}
function build({block,rand,pick,course,drum,rubble}){
  // Pale excavation surface, soft edges against the turf and compacted routes.
  for(let i=0;i<260;i++){
    const x=rand()*38-19,z=(rand()+rand()-1)*5.1
    block(x,z,1+rand()*2.79,.68+rand()*1.2,.11,-.078+rand()*.021,rand()*3,
      pick(['#c5ae89','#bda47a','#c4ae84','#cdb891','#bba57e']),1,.09,false)
  }
  for(let j=0;j<4;j++)for(let k=0;k<11;k++){
    const h=.084+j*.063
    block(-20.94+j*.469,(k-5)*.99,.467,.979,h+.09,-.09,0,pick(),0,.046)
  }
  for(const sign of [-1,1])for(let j=0;j<3;j++)for(let k=0;k<13;k++){
    if(k>7&&rand()<.4)continue
    block(-18.81+.99*k,sign*(5.52-j*.43),.98,.428,.184+j*.089,-.09,0,pick(),0,.064)
  }
  for(const x of [-17.46,-16.91])block(x,0,.541,1.3,.333,-.061,.016,pick())
  // Three reused sill slabs, multiple pivot sockets in the NW stone.
  for(let j=0;j<3;j++){
    const x=-1.4+j*1.02
    block(x,-1.57,1.009,.816,.24,-.044,0,'#d9cfb5')
    for(let k=0;k<(j?1:4);k++)drum(x-.29+(k%2)*.21,-1.76+Math.floor(k/2)*.23,.067,.014,.194,'#675d4c')
  }
  const fill=['#aa9279','#bb7757','#e2dac6','#988877','#caad88']
  course(.99,-1.58,4.29,-1.58,.51,3,.23,fill,.37)
  course(4.22,-1.58,4.22,.74,.49,2,.244,fill,.34)
  for(let k=0;k<42;k++){
    const x=1.18+rand()*2.8,z=-1.16+rand()*1.8
    block(x,z,.17+rand()*.19,.139,.094,-.018,rand()*3,pick(fill),0,.144,false)
  }
  // Small lined storage pit. Leave the larger unexcavated depth out of the walk.
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    block(-2.5+.413*Math.cos(a),-3.5+.413*Math.sin(a),.202,.218,.32,-.055,a,pick())
  }
  drum(-2.5,-3.5,.318,.046,0,'#655445')
  course(13.46,-3.94,20,-3.94,.662,2,.31,site.palette,.59)
  course(17.76,-3.86,17.76,-.38,.53,1,.284)
  rubble(-15.8,-3.73,6.41,1.69,74)
  rubble(16.4,-2.61,7.9,3.53,89)
  rubble(2.25,-2.81,9.45,2.7,64)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
