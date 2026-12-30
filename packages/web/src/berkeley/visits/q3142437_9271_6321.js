// © OpenStreetMap contributors. https://www.openstreetmap.org/way/145662897
// American School of Classical Studies at Athens, The Athenian Agora.
// https://www.agathe.gr/file?field=PDF&id=Agora%3APublication%3AAgora+Picture+Book+16&path=%2FAgora%2FPDFs%2FPicture+Books%2FAgora+Picture+Book+16.pdf#page=11
// https://upload.wikimedia.org/wikipedia/commons/f/fe/Ruins_of_the_Temple_of_Apollo_Patroos_and_in_the_background_the_Temple_of_Hephaestus.jpg
// Exposed foundations only. Joint courses and individual fragments interpreted.
import {excavate} from './agoraExcavation.js'

const site={
  id:'q3142437',name:'Temple of Apollo Patroos',center:[37.975557,23.7221243],bearing:.1787,height:1.39,
  outline:[[-8.71,-7.71],[8.7,-7.71],[8.71,7.71],[-8.71,7.71]],
  palette:['#ada083','#a59377','#c5ac85','#d7c2a1','#bca696','#a88a6a'],
  rooms:[['Cella',-8.71,-2.4,12.41,10.11],['North chamber',-8.71,-7.7,12.41,5.3],
    ['Porch',3.7,-7.7,5.01,15.41]],
  entries:[[7.55,2.53,2.06,Math.PI/2],[8.42,-4.82,2.35,Math.PI/2]]
}
function build({block,course,drum,path,rubble,rand,pick}){
  const dark=['#968165','#8c7863','#a99270','#a98969']
  const white=['#d2c5b5','#d3bfa6','#d7c8b4']
  path(-2.31,2.61,11.27,9.1,0,'#b29a6d')
  path(-2.14,-5.11,11.2,4.39,0,'#ac987a')
  path(6.06,0,4.34,14.59,0,'#c6ac84')
  // Cella, side sanctuary and divided threshold. Keep both routes open.
  course(-8.22,-7.42,-8.22,7.4,.86,3,.316,dark,.16)
  course(-7.83,7.21,7.51,7.21,.84,3,.34,site.palette,.18)
  course(-7.87,-7.24,-3.67,-7.24,.72,3,.36,site.palette,.14)
  course(-3.66,-7.24,3.61,-7.24,.72,2,.292,dark,.34)
  course(-7.79,-2.49,-.42,-2.49,.78,3,.324,dark,.12)
  course(1.38,-2.49,7.53,-2.49,.76,2,.292)
  course(3.69,-2.16,3.69,1.33,.77,3,.309,site.palette,.12)
  course(3.69,3.73,3.69,6.9,.77,3,.352,site.palette,.18)
  course(-3.41,-7.1,-3.41,-5.87,.62,2,.312)
  course(-3.41,-3.96,-3.41,-2.86,.62,2,.312)
  // Stone bed at the western cult end. No reconstructed statue.
  for(let k=-1;k<=1;k++){
    block(-6.27,2.57+k*.935,2.09,.924,.31,.025,0,pick())
    block(-6.28,2.57+k*.906,1.81,.895,.258,.318,.016,pick(white))
  }
  for(const side of [-1,1]){
    block(3.66,2.53+1.61*side,.94,.82,.29,.923,.013,pick(white))
    block(3.68,2.53+.58*side,1.07,1.145,.142,-.01,0,pick(white))
  }
  for(let k=0;k<4;k++){
    const z=-1.53+2.73*k
    block(7.47,z,1.01,1.13,.286,.021,0,pick())
    if(k===3||k===0)drum(7.45,z,.384,k?.339:.173,.264,pick(white),20)
  }
  // Interrupted marble course across the front.
  for(let k=0;k<9;k++){
    block(8.26,-1.72+k*1.08,.72,1.06,.166,.005,.01,pick(white))
    if(k!==4&&k!==5)block(7.6,-1.72+k*1.08,.53,1.055,.261,.016,0,pick())
  }
  for(let j=0;j<13;j++){
    const r=rand()*2
    block(-6.91+rand()*3.18,-6.72+rand()*3.15,.42+.37*rand(),.37,.249,.016,r,pick())
  }
  rubble(-3,2.49,9.4,8.72,112);rubble(5.57,-4.92,5.48,4.21,59)
}

export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
