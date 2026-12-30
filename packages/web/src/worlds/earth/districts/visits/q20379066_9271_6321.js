// ASCSA Agora Picture Book 17 figs.24–25. OSM w145662930 covers the
// surrounding excavation. Q20379066 is the Poros Building proper.
// Present-day low remains. State prison identification is debated.
// Fitted divisions, specific room functions, missing stones and grade inferred.
import {excavate} from './agoraExcavation.js'
const site={
  id:'q20379066',name:'Poros Building',center:[37.9737683,23.7211566],height:.92,bearing:1.087,
  outline:[[-21,-7.4],[-22.72,-9.26],[-12.09,-14.85],[-10,-7.3],[19.6,-11.8],
    [19.6,5.8],[6.7,7],[-20,7],[-20,-1.4],[-21,-1.4]],
  rooms:[["North gate",-20,-1.4,10,3.1],
    ["Passage",-10,-1.4,16.7,3.1],
    ["Rear court",6.7,-10,12.9,15.8],
    ["Bath",-20,1.7,5.4,5.3],
    ["Suite",-14.6,1.7,5.3,5.3],
    ["West room I",-9.3,1.7,5.3,5.3],
    ["West room II",-4,1.7,5.3,5.3],
    ["West room III",1.3,1.7,5.4,5.3],
    ["East room I",-10,-7.3,5.6,5.9],
    ["East room II",-4.4,-8.2,5.5,6.8],
    ["East room III",1.1,-9.1,5.6,7.7],
    ["Wing vestibule",-16,-7.4,6,6],
    ["Service room",-21,-7.4,5,6],
    ["Storage",-21,-12.5,5,5.1],
    ["Back room",-16,-12.5,6,5.1]],
  entries:[[-20,0,2.61,-Math.PI/2],[19.6,.15,2.76,Math.PI/2]],
  palette:['#ae9577','#baa583','#cab89a','#a79b85','#d2b998','#b4a593']
}
function build({block,rand,rubble,pick,course}){
  function soil(x,z,w,d,t){
    const a=Math.ceil(w),b=Math.ceil(d)
    for(let j=0;j<b;j++)for(let k=0;k<a;k++)
      block(x+(k+.5)*w/a,z+(j+.5)*d/b,w/a,d/b,.071,0,0,t,-1,0,false)
    for(let j=0;j<w*d*.69;j++)
      block(x+.37+rand()*(w-.74),z+.23+rand()*(d-.46),.15+rand()*.62,.1+rand()*.25,
        .078+rand()*.014,0,rand()-.5,pick(['#bba489','#c3ac88','#b19876','#c0a687']),-1,0,false)
  }
  soil(-20,-1.4,26.7,3.1,'#c6af8c')
  soil(-20,1.7,26.7,5.3,'#b59e7e')
  soil(6.7,-9.95,12.9,15.75,'#bda68a')
  soil(-10,-7.3,16.7,5.9,'#ae967b')
  soil(-20,-7.4,10,6,'#b69d80')
  // Bedding survives as short lengths separated by robbed-out stretches.
  function wall(x,z,u,v,w=.53){
    const l=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x)
    let t=0
    while(t<l-.08){
      const k=Math.min(l-t,.54+rand()*.89),s=t+k/2
      const X=x+s*Math.cos(a),Z=z+s*Math.sin(a)
      const h=rand()<.17?.135:.29+rand()*.215
      block(X,Z,k-.017,w*(.95+rand()*.14),h+.094,-.094,a+rand()*.038-.019,pick(),0,.156)
      if(h>.4&&rand()<.43)block(X,Z,k*.84,w*.91,.24,h-.06,a,pick(),0,.17)
      t+=k
    }
  }
  // Five western rooms. A communicating door leads to the bath.
  wall(-19.72,1.67,-19.72,6.67)
  wall(-19.72,6.67,6.69,6.67)
  wall(-14.6,1.67,-14.6,3.01)
  wall(-14.6,4.82,-14.6,6.67)
  for(const x of [-9.3,-4,1.3,6.7])wall(x,1.67,x,6.67)
  wall(-19.72,1.67,-12.89,1.67)
  for(const x of [-11.95,-6.65,-1.35,4]){
    wall(x+.93,1.67,x+2.65,1.67)
    if(x>-11)wall(x-2.65,1.67,x-.93,1.67)
    block(x,1.67,1.8,.6,.239,-.11,0,pick())
  }
  for(const [x,z,r] of [[-17.4,3.79,.568],[-18.15,5.23,.373]]){
    block(x,z,r*1.81,r*1.81,.102,-.01,0,'#6b5947',1,.04,false)
    for(let k=0;k<16;k++){
      const t=k*Math.PI/8
      block(x+r*Math.cos(t),z+r*Math.sin(t),.215,r*.396,.276,-.09,t,pick(),0,.113)
    }
  }
  // Opposite rooms follow the skew of the long outside wall.
  wall(-10,-7.12,19.23,-11.49)
  for(const x of [-10,-4.4,1.1,6.7])wall(x,-7.12-(x+10)*.1495,x,-1.42)
  for(const x of [-7.2,-1.65,3.9]){
    wall(x-2.76,-1.42,x-.94,-1.42)
    wall(x+.94,-1.42,x+2.76,-1.42)
  }
  // A gap in the rear foundations is a modern crossing.
  wall(6.7,6.67,19.27,5.45)
  wall(19.27,5.45,19.27,1.83)
  wall(19.27,-11.47,19.27,-1.53)
  // Semi-detached four-room wing. No surviving upper storey.
  wall(-20.68,-1.91,-22.36,-9.09)
  wall(-22.36,-9.09,-12.36,-14.47)
  wall(-12.36,-14.47,-10,-7.12)
  wall(-20.68,-1.91,-17.1,-1.91)
  wall(-17.1,-1.91,-14.12,-2.88)
  wall(-12.2,-3.47,-10,-3.98)
  wall(-16,-2.4,-16,-4.18)
  wall(-16,-6.23,-16,-12.3)
  for(const [x,u] of [[-21.85,-19.47],[-17.47,-14.33],[-12.49,-10.38]])wall(x,-7.4,u,-7.4)
  rubble(14.66,-9.09,7.8,2.2,86)
  rubble(-19,-2.42,3.17,.83,35)
  rubble(-5.12,6.07,16.6,.74,53)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
