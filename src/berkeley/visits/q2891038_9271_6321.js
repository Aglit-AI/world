// Altar of Zeus Agoraios, exposed remains. © OpenStreetMap contributors, node 5561180621.
// https://classicalgreece.omeka.net/items/show/20 (approx. 15 × 30 feet)
// https://commons.wikimedia.org/wiki/File:Remains_of_the_Altar_of_Zeus_Agoraios_in_the_Ancient_Agora_of_Athens_on_March_23,_2021.jpg
// Local orientation, block joints, walkable central grade and wear interpreted.
import {excavate} from './agoraExcavation.js'
const site={
  id:'q2891038',name:'Altar of Zeus Agoraios',center:[37.9751425,23.7225123],
  height:1.515,bearing:.164,outline:[[-5.1,-2.69],[5.28,-2.69],[5.28,2.69],[-5.1,2.69]],
  rooms:[['Altar platform',-4.57,-2.28,8.25,4.56],['Marble steps',3.68,-1.85,.94,3.7]],
  entries:[[4.62,0,3.7,Math.PI/2]],
  palette:['#928571','#afa184','#a39a86','#b6ac93','#897c68','#b4a38e']
}
function build({block,course,rubble,pick,rand}){
  const pale=['#d6ccb4','#c5ba9e','#afa48c']
  // Three recessed risers and narrow projecting mouldings on the east face.
  for(let j=0;j<3;j++){
    const x=4.455-j*.31,top=.112*(j+1)
    for(let i=0;i<3;i++){
      const z=(i-1)*1.215
      block(x,z,.318,1.221,top+.086,-.086,0,pick(pale),0,.018)
      block(x+.15,z,.048,1.197,.032,top-.042,0,'#e0d6c0',0,.007,false)
    }
  }
  // Continuous compacted earth, a worn approach and irregular grass at the
  // surviving margins. Keep the sole walk surface just below the top riser.
  block(-.194,0,7.79,3.54,.449,-.14,0,'#a69372',0,.006)
  const patch=(x,z,w,d,y,turn,tint)=>block(x,z,w,d,.032,y-.032,turn,tint,1,.14,false)
  const dry=['#b7a27f','#b19b76','#a99069','#c0a77f']
  const grass=['#82824a','#89884b','#777945','#939052']
  // A foot-worn pale strip widens into a broken marble apron on the east.
  patch(.37,-.03,5.86,1.46,.323,.018,dry[0])
  patch(-1.51,.15,3.76,1.29,.329,-.095,dry[1])
  for(const [x,z,w,d,r] of [[3.21,-.23,.94,1.52,.017],[3.15,1.05,1.02,.95,-.04],
      [3.24,-1.31,.84,.51,.031],[2.17,.68,.88,1.04,.07],[2.31,-.58,.69,.81,-.12],
      [1.66,-1.17,.55,.44,.18],[1.12,.47,.6,.33,-.24],[-.64,-.42,.78,.57,.07]]){
    block(x,z,w,d,.076,.261,r,pick(pale),0,.144,false)
  }
  for(const side of [-1,1]){
    for(const [x,z,w,d] of [[-3.11,1.09,1.76,1.18],[-1.91,1.32,2.17,.81],
        [-.42,1.25,2.42,.89],[.81,1.45,1.72,.61],[2.14,1.58,1.26,.29]]){
      const edge=z*side+rand()*.13-.065
      patch(x,edge,w,d,.33+rand()*.012,side*(rand()-.5)*.24,pick(grass))
      for(let i=0;i<9;i++){
        const a=x+(rand()-.5)*w*.9,b=edge+(rand()-.5)*d*.67
        patch(a,b,.22+rand()*.51,.11+rand()*.22,.351+rand()*.006,rand()*2,pick(grass))
        if(i%2===0)for(let k=0;k<3;k++)
          block(a+k*.031,b,.024,.049,.041+rand()*.086,.335,rand()*3,pick(grass),0,.15,false)
      }
    }
    for(let j=0;j<35;j++){
      const x=rand()*6.23-3.6,z=side*(.34+rand()*.76),w=.032+rand()**2*.13
      block(x,z,w,w*.68,.027+rand()*.034,.318,rand()*3,pick(j%3?pale:dry),0,.16,false)
    }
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
  // Keep loose fragments off the eastern stair and landing.
  for(const side of [-1,1])rubble(-.46,side*2.42,8.41,.47,24)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}

