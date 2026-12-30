// Bema in front of the Stoa of Attalos. OSM contributors n5561054422.
// Thompson & Wycherley, Agora XIV pp. 51–52 via Monumental Public Space.
// Present-day remnants. End steps and podium envelope from the description,
// weathering, coursing and low working height interpreted. East edge clears Stoa.
import {excavate} from './agoraExcavation.js'
const site={
  id:'n5561054422',name:'Bema of the Agora',center:[37.9750459,23.7239713],
  height:.71,bearing:-.02415,
  outline:[[-2.8,-4.2],[2.8,-4.2],[2.8,4.2],[-2.8,4.2]],
  rooms:[['North stair',-2.8,-4.2,5.6,1.14],['Speaker’s platform',-2.8,-3.06,5.6,6.12],['South stair',-2.8,3.06,5.6,1.14]],
  entries:[[0,4.2,3,0],[0,-4.2,3,Math.PI]],
  palette:['#aea28e','#bcaf99','#b19f89','#bbae94','#9d907d']
}
function build({block,pick,rand,rubble}){
  const marble=['#d4cab5','#c9bdac','#d8cdbb','#c7bda8','#d1c8bb']
  // Broad worn treads. Retain a clear through-route along the gravel walk.
  for(const end of [-1,1]){
    for(let j=0;j<3;j++){
      const z=end*(4.01-.38*j),h=.111+j*.098
      const edges=[-2.8,-1.56+rand()*.44,-.53+rand()*.27,.72+rand()*.29,1.79+rand()*.28,2.8]
      for(let i=1;i<edges.length;i++){
        const x=(edges[i-1]+edges[i])/2,w=edges[i]-edges[i-1]
        const broken=(end===1&&i===1||end===-1&&i===5)&&j===0
        if(broken){rubble(x,z,w*.9,.33,10);continue}
        block(x,z,w+.001,.382,h+.13,-.13,0,pick(marble),0,.09)
        block(x,z+end*.17,w-.038,.038,.027,h-.036,0,pick(),0,.13,false)
      }
    }
  }
  // Bedrock and staggered facing stones. Individual chips never catch feet.
  block(0,0,5.6,6.12,.43,-.16,0,"#998975",0,.008)
  for(let j=0;j<7;j++){
    const z=-3.06+(j+.5)*6.12/7
    let start=-2.79
    while(start<2.78){
      let stop=Math.min(2.79,start+.92+rand()*.86)
      if(2.79-stop<.61)stop=2.79
      const x=(start+stop)/2,w=stop-start,h=.303+rand()*.019
      block(x,z,w-.009,.871,h+.145,-.145,0,pick(marble),0,.061)
      for(let k=0;k<3;k++)block(x+(rand()-.5)*w*.61,z+(rand()-.5)*.61,.12+rand()*.17,.04+.06*rand(),.021,h-.018,rand()*.94,pick(),1,.08,false)
      start=stop
    }
  }
  for(const a of [-1,1]){
    for(let i=0;i<6;i++){
      if(i===2||i===3||a===-1&&i===4)continue
      const z=-2.55+i*1.02,y=.4+rand()*.21
      block(a*2.57,z,.453,.985,y-.19,.19,0,pick(),0,.125)
      if(i===0||i===5)block(a*2.57,z,.487,.966,.071,y-.008,0,pick(marble),0,.09)
    }
  }
  for(const a of [-1,1])rubble(2.72,a*3.63,.15,.83,7)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
