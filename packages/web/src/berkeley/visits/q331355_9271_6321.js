// © OpenStreetMap contributors. https://www.openstreetmap.org/way/145662912
// American School of Classical Studies at Athens, The Athenian Agora.
// https://www.agathe.gr/file?field=PDF&id=Agora%3APublication%3AAgora+Picture+Book+16&path=%2FAgora%2FPDFs%2FPicture+Books%2FAgora+Picture+Book+16.pdf#page=10
// https://upload.wikimedia.org/wikipedia/commons/1/1c/Stoa_of_Zeus.jpg
// Exposed foundations only. Joint courses and individual fragments interpreted.
import {excavate} from './agoraExcavation.js'

const site={
  id:'q331355',name:'Stoa of Zeus Eleutherios',center:[37.9758376,23.7220955],bearing:.199,height:1.65,
  outline:[[-.19,21.08],[17.07,21.08],[17.07,9.74],[11.48,9.74],
    [11.49,-12.52],[15.93,-12.53],[15.93,-24.13],[-.18,-24.14],
    [-.19,-10.86],[-16.66,-10.85],[-16.66,6.02],[-.19,6.02]],
  palette:['#b7a78c','#c6ac86','#a5977e','#bfab8f','#987d5e','#ddc7a4'],
  rooms:[['North wing',-.19,-24.13,16.12,11.6],['Portico',-.19,-12.53,11.67,22.27],
    ['South wing',-.19,9.74,17.26,11.34],['West annex',-16.66,-10.85,16.47,16.87]],
  entries:[[11.44,-1.325,2.17,Math.PI/2],[15.9,-18.31,2.79,Math.PI/2],[17.01,15.41,2.75,Math.PI/2]]
}
function build({block,course,drum,path,rubble,pick,rand}){
  const limestone=['#e1d2b0','#d9c9ac','#d6c3a4','#c6b395']
  const bed=['#8c765e','#967c59','#a78b69']
  path(5.78,-1.37,10.74,22.19,0,'#c6af88')
  path(-8.31,-2.41,15.2,15.89,0,'#ae9877')
  // West annex: two compartments linked by worn thresholds.
  course(-16.26,-10.5,-16.26,5.69,.75,3,.34,bed,.3)
  for(const z of [-10.48,5.63])course(-15.94,z,-.15,z,.75,2,.345)
  course(-15.9,-2.37,-9.42,-2.37,.64,2,.29)
  course(-7.14,-2.37,-.16,-2.37,.64,2,.29)
  for(const [z,v] of [[-23.7,-7.34],[-5.14,.55],[2.85,20.6]])course(.26,z,.26,v,.82,3,.339,site.palette,.29)
  for(const z of [-6.24,1.7])for(let j=0;j<2;j++)block(.02+j*.52,z,.512,2.13,.134,0,0,pick(limestone))
  // Projecting north and south returns differ in width and surviving mass.
  for(const [a,z,x] of [[-1,-18.325,15.93],[1,15.41,17.07]]){
    path(x/2,z,x-.86,10.82,0,'#b9a07a')
    course(.66,z+a*5.22,x-.43,z+a*5.22,.78,3,.291,site.palette,.27)
    course(11.16,z-a*5.18,x-.07,z-a*5.18,.69,2,.294)
    for(let k=-2;k<=2;k++){
      if(k===0)continue
      const v=z+k*2.36
      block(x-.68,v,1.16,1.18,.226,.016,0,pick())
      if(k===2||k===-2){
        drum(x-.68,v,.432,.178,.198,pick(limestone))
        drum(x-.68,v,.385,a>0&&k===2?1.24:.36,.364,pick(limestone),20)
      }
    }
    for(let k=-3;k<=3;k++)block(x-.23,z+k*1.315,.438,1.297,.139,-.01,0,pick(limestone))
    rubble(x*.49,z,x-1.24,10.2,122)
  }
  for(let k=0;k<10;k++){
    const v=-12.08+k*2.39
    block(10.9,v,.98,.98,.164,.019,0,pick())
    if(k%3===0)drum(10.9,v,.322,.224,.142,pick(limestone))
    if(k%2===0){
      block(5.57,v,1.12,1.12,.173,.028,0,pick())
      drum(5.57,v,.381,k===2?.66:.154,.174,pick(limestone))
    }
  }
  for(let j=0;j<17;j++){
    const z=-11.63+j*1.28
    if(j!==5&&j!==12)block(11.23,z,.43,1.27,.116,.001,0,pick(limestone))
  }
  rubble(-8.4,-2.1,15.4,15,113)
  rubble(4.8,1,8.7,15,69)
}

export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
