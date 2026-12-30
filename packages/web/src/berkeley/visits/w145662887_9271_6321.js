// Royal Stoa, Athens. FHW pid 1, OSM w145662887 and Stoa_Basileios.jpg.
// East facade, present remains. Keep the parallel railway and its wall clear.
import {excavate} from './agoraExcavation.js'
const site={
  id:'w145662887',name:'Royal Stoa',center:[37.976119,23.722337],
  height:1.2,bearing:.383,outline:[[-3.785,-8.86],[4.71,-8.86],[4.71,8.86],[-3.785,8.86]],
  rooms:[['Poros bench',-3.785,-8.86,1.76,17.72],['Stoa Basileios',-2.025,-8.86,4.935,17.72],
    ['East steps',2.91,-8.86,1.8,17.72]],
  entries:[[4.71,0,1.65,Math.PI/2],[4.71,-3.841,1.65,Math.PI/2]],
  palette:['#ccb898','#dac6a5','#e2d1aa','#b2a28e','#b7ab97','#d6c7af']
}
function build({block,course,drum,rubble,rand,pick}){
  // Worn earth between the bases, irregular islands through the grass.
  for(let i=0;i<102;i++){
    const z=rand()*15.4-7.7,x=.36+Math.sin(z*.73)*.59+(rand()-.5)*3.7
    block(x,z,.61+rand()*1.69,.38+rand()*.94,.101,-.064+rand()*.019,rand()*3,
      pick(['#aa956d','#b39c72','#bda77d','#ab936a']),1,.14,false)
  }
  course(-3.27,-8.37,3.63,-8.37,.94,3,.386,['#d5ba88','#cdb586','#e1c892'])
  course(-3.32,-7.91,-3.32,8.39,.81,2,.317,site.palette,.59)
  course(-3.66,8.49,3.27,8.49,.65,1,.31)
  // Bench footing against rear and return walls.
  course(-2.47,-7.57,-2.47,7.81,.79,1,.271)
  course(-2.09,-7.48,3.04,-7.48,.77,1,.283)
  course(-2.09,7.78,2.97,7.78,.73,1,.24)
  const dark=['#898271','#a59c88','#a6a18d','#9e988a']
  for(let j=0;j<2;j++){
    const count=14+j
    for(let k=0;k<count;k++){
      const z=(k+.5)*17.72/count-8.86
      block(3.34+j*.82,z,.864-j*.108,17.72/count-.009,.25-j*.09,-.05,0,pick(dark),0,.058)
    }
  }
  block(3.32,8.21,.8,.96,.63,.19,0,pick())
  for(const k of [0,6])drum(3.34,(3.5-k)*1.9205,.29,.091,.186,pick(),20)
  for(const z of [-4.8,-1.6,1.6,4.8]){
    block(.18,z,.784,.747,.304,-.059,rand()*.083,pick())
    drum(.18,z,.223,.072,.222,pick(),16)
  }
  // The older two supports survive as cuttings, not a standing colonnade.
  for(const z of [-2.88,2.88])block(.18,z,.61,.66,.119,-.041,.026,pick(dark))
  rubble(-2.71,.24,1.22,14.92,85)
  rubble(.29,7.52,5.8,1.47,42)
  rubble(-.28,-7.64,6.1,1.26,28)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
