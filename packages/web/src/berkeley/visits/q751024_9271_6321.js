// © OpenStreetMap contributors. https://www.openstreetmap.org/way/145662894
// American School of Classical Studies at Athens, The Athenian Agora.
// https://www.agathe.gr/file?field=PDF&id=Agora%3APublication%3AAgora+Picture+Book+16&path=%2FAgora%2FPDFs%2FPicture+Books%2FAgora+Picture+Book+16.pdf#page=15
// https://travelthegreekway.com/wp-content/uploads/2022/08/Vouleuterion-in-ancient-agora-of-athens.jpg
// Exposed foundations only. Joint courses and individual fragments interpreted.
import {excavate} from './agoraExcavation.js'

const site={
  id:'q751024',name:'New Bouleuterion',center:[37.9751399,23.7218225],bearing:.1694,height:.72,
  outline:[[-8.48,-13.67],[8.49,-13.67],[8.49,13.67],[-8.48,13.67]],
  palette:['#aa956e','#b0a483','#bda886','#d5c5a7','#ad9a7c'],
  rooms:[['Council chamber',-8.48,-13.67,14.1,27.34],['Porch',5.62,-13.67,2.87,27.34]],
  entries:[[8.48,9.35,2.58,Math.PI/2],[8.48,-9.35,2.58,Math.PI/2]]
}
function build({block,course,path,rubble,rand,pick}){
  // The surviving cuts in bedrock are not a standing amphitheatre. Indicate
  // the council arc as slight differences in aggregate on the ground.
  path(-1.35,0,12.9,25.9,0,'#a59c73')
  path(7.08,0,2.14,26.4,0,'#c3ad8c')
  course(-8.05,-13.24,-8.05,13.24,.74,2,.254,site.palette,.51)
  course(8.13,-8.02,8.13,8.02,.52,1,.215)
  course(5.49,-7.85,5.49,7.85,.57,1,.258)
  for(const a of [-1,1]){
    course(-7.76,a*13.24,8.42,a*13.24,.72,2,.246,site.palette,.53)
    for(const x of [5.49,8.13])course(x,10.67*a,x,13.13*a,.62,2,.25)
    for(let k=0;k<3;k++)block(6.05+.86*k,a*9.35,.83,2.48,.125,-.011,0,'#d6c8b0')
    for(let k=0;k<4;k++)block(6.01+k*.62,a*10.77,.611,.57,.23,.19,0,pick())
    for(let k=0;k<6;k++)block(-6.36+rand()*2.2,(8.34+rand()*3.2)*a,.79,.46,.24,.036,rand()*.7,pick())
  }
  for(let n=0;n<4;n++){
    const r=3.96+n*1.29
    for(let m=0;m<26;m++){
      const a=(m+.5)*Math.PI/26
      if(rand()<.32)continue
      block(1.21-r*Math.sin(a),r*Math.cos(a),r*.116,.285,.061,.018,a,rand()<.5?'#b7a481':'#ac946a',0,.074,false)
    }
  }
  for(let k=-1;k<=1;k++)block(2.54,k*1.08,1.69,1.066,.18,.029,0,'#cdbb99')
  rubble(-7.22,0,1.7,25,136);rubble(6.88,0,2.8,25,93)
}

export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
