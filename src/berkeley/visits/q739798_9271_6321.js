// © OpenStreetMap contributors. https://www.openstreetmap.org/way/145662909
// American School of Classical Studies at Athens, The Athenian Agora.
// https://www.agathe.gr/file?field=PDF&id=Agora%3APublication%3AAgora+Picture+Book+16&path=%2FAgora%2FPDFs%2FPicture+Books%2FAgora+Picture+Book+16.pdf#page=16
// https://upload.wikimedia.org/wikipedia/commons/4/49/Metroon_del_Agora_de_Atenas.JPG
// Exposed foundations only. Joint courses and individual fragments interpreted.
import {excavate} from './agoraExcavation.js'

const site={
  id:'q739798',name:'Metroon',center:[37.9752136,23.7220756],bearing:.1694,height:1.48,
  outline:[[-16.66,-20.02],[13.77,-20.01],[13.75,20.42],[-8.95,20.41],[-8.94,5.91],
    [-10.6,5.91],[-10.6,-3.22],[-13.31,-3.22],[-13.31,-5.34],[-16.66,-5.34]],
  palette:['#a87350','#c08b65','#a67a5a','#d5b28f','#ac8865','#996a53','#ba8c6e'],
  rooms:[['North hall',-16.66,-20,25.7,14.65],['Sanctuary',-10.6,-5.35,19.64,11.25],
    ['Archive',-8.94,5.9,17.98,7.1],['South room',-8.94,13,17.98,7.4],['Colonnade',9.04,-20,4.72,40.4]],
  entries:[[13.47,17.8975,2.06,Math.PI/2],[13.47,-11.9,2.44,Math.PI/2],[13.47,.22,2.1,Math.PI/2]]
}
function build({block,course,drum,path,rubble,rand,pick}){
  const marble=['#d8c5a3','#cdbfa8','#ddd0b7','#e0d6c4']
  // Four rectangular foundation compartments step out to the north. The
  // southern stair is the surviving marble contrast to reddish conglomerate.
  for(const [i,[label,x,z,w,d]] of site.rooms.slice(0,4).entries()){
    path(x+w/2,z+d/2,w-.95,d-1.04,0,i%2?'#bda47c':'#c5ac86')
    course(x+.4,z+.32,x+.4,z+d-.32,.74,3,.336,site.palette,.26)
    course(x+.68,z+.39,8.91,z+.39,.77,3,.316,site.palette,.23)
    const m=z+d/2
    course(8.63,z+.83,8.63,m-1.19,.68,3,.32,site.palette,.31)
    course(8.63,m+1.19,8.63,z+d-.19,.68,3,.32,site.palette,.27)
    for(let k=-1;k<=1;k++)block(8.59+k*.53,m,.524,2.34,.108,0,0,pick(marble))
    for(const a of [-1,1]){
      block(8.61,m+a*1.45,.89,.62,1.03,-.02,0,pick())
      block(8.62,m+a*1.45,.92,.68,.145,.995,0,pick(marble))
    }
    rubble(x+w/2,z+d/2,w-1.1,d-.63,72)
  }
  course(-8.52,20,9.03,20,.77,3,.36,site.palette,.17)
  course(-12.93,-4.97,-12.93,-3.6,.66,3,.29)
  course(-12.56,-3.6,-10.25,-3.6,.66,3,.29)
  path(11.12,.16,3.71,39.6,0,'#ceb689')
  for(let j=0;j<14;j++){
    const z=-19.17+j*2.965
    block(13.09,z,1.19,1.33,.188,0,0,pick())
    if(j===0||j===7||j>10)drum(13.09,z,.45,.203,.157,pick(marble))
  }
  for(let j=0;j<3;j++)for(let k=0;k<6;k++){
    const z=12.35+k*1.34
    block(13.41-j*.55,z,.545,1.33,.103+.108*j,0,0,pick(marble),0,.027)
  }
  for(let k=0;k<18;k++)block(-4+rand()*8,-13.12+rand()*2,.66,.54,.19,.025,rand(),pick())
  rubble(10.75,0,2.4,38,117)
}

export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
