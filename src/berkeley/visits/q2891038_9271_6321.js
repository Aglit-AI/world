// Altar of Zeus Agoraios, exposed remains. © OpenStreetMap contributors, node 5561180621.
// https://classicalgreece.omeka.net/items/show/20 (approx. 15 × 30 feet)
// https://commons.wikimedia.org/wiki/File:Remains_of_the_Altar_of_Zeus_Agoraios_in_the_Ancient_Agora_of_Athens_on_March_23,_2021.jpg
// Local orientation, block joints, walkable central grade and wear interpreted.
import {excavate} from './agoraExcavation.js'
const site={
  id:'q2891038',name:'Altar of Zeus Agoraios',center:[37.9751425,23.7225123],
  height:1.48,bearing:.164,outline:[[-5.1,-2.69],[5.28,-2.69],[5.28,2.69],[-5.1,2.69]],
  rooms:[['Altar platform',-4.57,-2.28,8.25,4.56],['Marble steps',3.68,-1.85,.94,3.7]],
  entries:[[4.62,0,3.7,Math.PI/2]],
  palette:['#928571','#afa184','#a39a86','#b6ac93','#897c68','#b4a38e']
}
function build({block,course,rubble,pick,rand}){
  const pale=['#d6ccb4','#c5ba9e','#afa48c']
  // Three recessed risers and narrow projecting mouldings on the east face.
  for(let j=0;j<3;j++){
    const x=4.455-j*.31,top=.109*(j+1)
    for(let i=0;i<3;i++){
      const z=(i-1)*1.215
      block(x,z,.306,1.203,top+.086,-.086,0,pick(pale),0,.018)
      block(x+.15,z,.048,1.197,.032,top-.042,0,'#e0d6c0',0,.007,false)
    }
  }
  // Sunken center with grass and narrow exposed slabs.
  for(let i=0;i<10;i++)for(let j=0;j<5;j++){
    const x=3.2575-i*.815,z=(j-2)*.69
    const turf=i>1&&rand()<.71
    block(x,z,.811,.685,.466,-.14,0,turf?pick(['#858547','#929054','#797c3e']):pick(pale),0,.012)
  }
  for(const side of [-1,1]){
    course(-4.48,side*1.99,3.69,side*1.99,.56,2,.353,site.palette,.19)
    for(let j=0;j<24;j++){
      const x=-4+rand()*7.41
      block(x,side*1.704,.15+rand()*.17,.034,.042+rand()*.13,.473,rand()*.25,'#827a48',0,.06,false)
    }
  }
  course(-4.21,-1.69,-4.21,1.69,.65,2,.33)
  // The upright at the far end survives higher than the two rough courses.
  for(let i=0;i<6;i++){
    const h=[.81,.92,.88,.82,.76,.69][i]
    block(-4.18,-.91+.35*i,.46,.354,h,.595,.018,pick(pale),0,.041)
  }
  for(let i=0;i<3;i++)block(-2.9+i*1.22,-.74,.93,.57,.16,.303,.03,pick(),0,.072)
  rubble(-.24,0,9.6,5.29,52)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}

