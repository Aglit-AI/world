// Aiakeion, traditionally Heliaia · OSM contributors w145662891.
// Foundation of the Hellenic World, Agora pid 6. Surviving enclosure at
// grade with interpreted fragments marking the two successive west ranges.
import {excavate} from './agoraExcavation.js'
const site={
  id:'w145662891',name:'Aiakeion',center:[37.97425266,23.7224546],
  height:1.17,bearing:-.061,outline:[[-16.3,-16.1],[16.3,-16.1],[16.3,16.1],[-16.3,16.1]],
  rooms:[["North steps", -6.05, -16.1, 12.1, 2.4], ["West landing", -16.3, -16.1, 10.25, 2.4], ["East landing", 6.05, -16.1, 10.25, 2.4], ["West store", -16.3, 5.45, 5.9, 3.25], ["South store", -16.3, 8.7, 5.9, 4.2], ["West service passage", -16.3, -13.7, 5.9, 19.15], ["Central court", -6.5, -6.5, 13, 13], ["North wing", -10.4, -13.7, 26.7, 7.2], ["West wing", -10.4, -6.5, 3.9, 13], ["East wing", 6.5, -6.5, 9.8, 13], ["South wing", -10.4, 6.5, 26.7, 9.6], ["Rear walk", -16.3, 12.9, 5.9, 3.2]],
  entries:[[4.42,-16.1,2.35,Math.PI],[-4.42,-16.1,2.35,Math.PI]],
  palette:['#aea285','#c1ab8d','#ba9d80','#988874','#bcad98','#a19379']
}
function build({block,course,pick,rand,rubble,drum}){
  const pale=['#cec0a2','#d9c9a9','#c8b69c','#dacbb2']
  // Three surviving treads, recessed at the north edge beside the clock.
  // Exposed rises follow game grade. Long joints stagger between lifts.
  for(let j=0;j<3;j++){
    const z=-15.7+j*.8,y=.095+j*.089
    let a=-6.05
    while(a<6.045){
      let b=Math.min(6.05,a+.82+rand()*.94)
      if(6.05-b<.45)b=6.05
      block((a+b)/2,z-.15,b-a+.002,.501,y+.137,-.137,0,pick(pale),0,.073)
      block((a+b)/2,z+.25,b-a+.002,.302,y+.127,-.134,0,pick(),0,.096)
      block((a+b)/2,z-.378,b-a-.043,.042,.032,y-.056,0,pick(),0,.083,false)
      a=b
    }
  }
  block(0,-13.45,12.1,.509,.239,-.091,0,pick(),0,.07)
  // Dressed perimeter foundations and the single standing ashlar.
  for(const s of [-1,1]){
    course(6.06*s,-15.74,16*s,-15.74,.59,2,.248,site.palette,.39)
    course(15.97*s,-15.41,15.97*s,15.39,.56,2,.271,site.palette,.64)
    course(15.5*s,13.12,12.12*s,13.12,.58,1,.232)
  }
  course(-15.99,15.69,15.99,15.69,.64,2,.282,site.palette,.45)
  block(-13.7,-15.74,1.2,.59,.49,.451,0,pick(pale),0,.061)
  // Breaks in the earlier storage range keep each space accessible.
  for(const [a,b] of [[-12.5,-6.3],[-4.6,2.8],[4.6,6.18],[7.94,9.78],[11.81,12.96]])
    course(-10.39,a,-10.39,b,.66,2,.29,site.palette,.18)
  for(const z of [5.45,8.7,12.9])course(-15.66,z,-10.51,z,.55,2,.25,site.palette,.32)
  for(let j=0;j<4;j++){
    const z=3.73+j*2.91
    block(-8.26,z,.77,.76,.319,-.012,0,pick(pale),0,.089)
    if(j!==2)drum(-8.26,z,.25,.183+rand()*.31,.303,pick(pale))
  }
  // Broken four-sided pier line. Leave broad gaps to the central court.
  for(const s of [-1,1]){
    for(const a of [-1,1]){
      course(s*7.18,a*7.18,s*5.01,a*7.18,.55,1,.286)
      course(s*7.18,a*6.88,s*7.18,a*5.01,.55,1,.303)
    }
    for(const p of [-5.85,-1.95,1.95,5.85]){
      for(const [x,z] of [[p,s*6.5],[s*6.5,p]]){
        block(x,z,1.418,1.419,.324,-.13,0,pick(),0,.12)
        if(rand()>.36)block(x,z,1.27,1.26,.237,.186,0,pick(pale),0,.13)
      }
    }
  }
  // Small surviving paving islands rather than a rebuilt tiled courtyard.
  for(const [x,z,r] of [[-11.7,-10.3,2.1],[9.6,-4.7,2.33],[3.7,10.8,2.54],[-2.6,-3.03,1.56]]){
    for(let i=0;i<22;i++){
      const t=rand()*6.283,l=Math.sqrt(rand())*r
      block(x+l*Math.cos(t),z+l*Math.sin(t),.42+rand()*.6,.34+rand()*.44,.081,-.043,rand()*.17,pick(),0,.174,false)
    }
  }
  for(const x of [-14.5,14.5])for(const z of [-11,-2,4,11])rubble(x,z,1.18,3.28,17)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
