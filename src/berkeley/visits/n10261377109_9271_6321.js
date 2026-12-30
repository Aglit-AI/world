// OSM contributors n10261377109. Archaiologikon Deltion 26 (1971), Chronika,
// pp.63–64, plan and section. Fitted plan, losses, art and functions inferred.
import {excavate} from './agoraExcavation.js'
const site={
  id:'n10261377109',name:'Ruined Church of Saint Thomas',center:[37.975323,23.724734],
  height:1.14,bearing:0,
  outline:[[-7,-3.92],[5.02,-3.92],[5.92,-3.2],[5.92,-1.86],[6.98,-.84],
    [6.98,.93],[5.92,1.86],[5.92,3.2],[5.02,3.92],[-7,3.92]],
  rooms:[["Narthex",-7,-3.92,2.3,7.84],["Mosaic nave",-4.7,-1.91,7.6,3.82],["North aisle",-4.7,-3.92,7.6,2.01],["South aisle",-4.7,1.91,7.6,2.01],["Prothesis",2.9,-3.92,2.98,2.01],["Sanctuary",2.9,-1.91,4.04,3.82],["Diaconicon",2.9,1.91,2.98,2.01]],
  entries:[[-7,0,2.2,-Math.PI/2],[-5.89,-3.92,1.73,Math.PI]],
  palette:['#ae9372','#ccb797','#9c7e67','#cbb598','#9c8a79','#af8866']
}
function build({block,rand,rubble,pick,course,drum,path}){
  const brick=['#a96a4e','#b76e4b','#a06249','#b2886b']
  // Worn southern margin above the edge of the modern pavement.
  for(let i=0;i<13;i++)for(let j=0;j<2;j++){
    block(-6.5+i,2.44+j*.94,1.003,.945,.112,0,0,'#bba180',-1,0,false)
    for(let k=0;k<8;k++)block(-6.77+i+rand()*.6,2.05+j*.94+rand()*.81,.14+rand()*.31,.04+rand()*.14,.118,0,rand()-.5,pick(['#b19672','#c8ad86','#bba889']),-1,0,false)
  }
  path(-1.12,0,11.72,7.74,0,'#b59e7f')
  path(5.3,0,1.61,3.61,0,'#b9a17e')
  path(-8.32,0,2.69,1.84,0,'#b7a083')
  for(let i=0;i<218;i++){
    const x=-6.9+rand()*11.34,z=(rand()-.5)*7.58
    block(x,z,.16+rand()*.61,.06+rand()*.19,.067,0,rand()*2,pick(['#9f886e','#c2aa86','#a59177']),-1,0,false)
  }
  // Earlier broad footing showing through beneath the three later niches.
  function arc(x,z,r,w,rows,n){
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const a=((i+.5)/n-.5)*Math.PI
      if(j===rows-1&&rows>1&&rand()<.21)continue
      block(x+r*Math.cos(a),z+r*Math.sin(a),w,(r+w*.32)*Math.PI/n,.182+rand()*.024,
        .015+j*.175,a,j===2?pick(brick):pick(),0,.073)
    }
  }
  arc(4.45,0,2.39,.31,1,19)
  arc(4.59,0,1.91,.5,5,14)
  arc(4.7,-2.89,.87,.4,3,8)
  arc(4.7,2.89,.87,.4,5,9)
  course(4.7,-3.77,-4.85,-3.77,.38,2,.22,site.palette,.42)
  course(-6.84,3.73,4.7,3.73,.39,3,.23,site.palette,.3)
  for(const q of [-1,1]){
    course(-6.78,q*1.19,-6.78,q*3.74,.38,3,.24,site.palette,.23)
    course(2.75,q*1.93,4.77,q*1.93,.47,3,.23)
    for(const x of [-4.46,-1.54,1.43]){
      const z=q*1.91
      block(x,z,.843,.84,.256,0,.025,'#ccbb9d')
      drum(x,z,.326,.145,.245,'#e6d5bd')
      drum(x,z,.246,.21+rand()*.45,.39,'#c3ae91',14)
    }
    course(-4.52,q*1.16,-4.52,q*1.85,.37,2,.29)
    rubble(-.29,q*3.44,8.69,.42,43)
  }
  // Fragmented diamond and wave mosaic in the exposed nave.
  for(let i=-23;i<=23;i++)for(let j=-10;j<=10;j++){
    const x=i*.136-.51,z=j*.128
    if((i+17)**2+(j-7)**2<52+rand()*22||i>16&&j< -1+rand()*4||rand()<.067)continue
    const d=Math.abs((i+24)%12-6)+Math.abs(j)
    const t=Math.abs(j)>=9?((i+j)%2?'#aa573d':'#eee0c3'):d===5||d===6?'#554a40':d<=2?'#a04b37':pick(['#d7c49e','#e3d6b7','#cab388'])
    block(x,z,.129,.123,.083,0,rand()*.065,t,-1,0,false)
  }
  // Two coats of surviving pigment along the southeast return.
  for(let i=0;i<24;i++){
    const x=3.3+i*.057
    block(x,3.51,.058,.063,.23+rand()*.19,.14,0,'#dab68d',0,.02,false)
    if(i%7)block(x,3.48,.057,.03,.102+rand()*.15,.19,0,i<9?'#884536':'#556c72',0,.04,false)
  }
  for(const [x,z] of [[-5.41,3.29],[-3.04,-3.28],[2.32,3.18],[4.28,-3.42]]){
    rubble(x,z,1.12,.49,25)
    for(let j=0;j<27;j++)block(x+rand()*.81-.4,z+rand()*.37-.18,.045,.04,.085+rand()*.19,0,rand()*3,pick(['#70743b','#85814c','#908447']),0,.22,false)
  }
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
