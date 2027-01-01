// Middle Stoa, Ancient Agora. © OpenStreetMap contributors, way 145662893.
// Commons: Athens Agora Middle Stoa E end (1991), Athens Agora Middle Stoa from NE,
// Middle Stoa - Athens Roman Agora 1. Keep the garden and its paths independent.
import {excavate} from './agoraExcavation.js'

const site={
  id:'w145662893',name:'Middle Stoa',center:[37.97457965,23.7229951],
  bearing:-.0356,height:1.68,
  outline:[[-73,-9.35],[73,-9.35],[73,9.35],[-73,9.35]],
  rooms:[['West foundations',-73,-9.35,18,18.7],
    ['North aisle',-55,-9.35,121,9.35],['South aisle',-55,0,121,9.35],
    ['East steps',66,-9.35,7,18.7]],
  entries:[[73,4.3,1.9,Math.PI/2],[58,-9.35,3,Math.PI],
    [13,-9.35,3,Math.PI],[-40,-9.35,3,Math.PI],
    [-73,4.2,3,-Math.PI/2],[13,9.35,3,0],[58,9.35,3,0]],
  palette:['#9d7153','#b08a6a','#977056','#b27d57','#c09974','#93694e']
}

function build({block,drum,rand,pick,rubble,path}){
  const lime=['#aaa28f','#bab4a3','#cec5af','#aea897','#c1bba9']
  const ash=['#837b6c','#938e80','#a79d88','#b3a690']
  // Gravel aprons and compacted earth between exposed strips.
  path(68.8,0,8.2,17.8,0,'#baae98')
  path(4,4.3,121.6,2.8,0,'#c7b496')
  path(4,-4.1,121.6,3.1,0,'#bda98c')
  function breccia(x,z,w,d,h){
    const tilt=(rand()-.5)*.095
    block(x,z,w,d,h,0,tilt,pick(),0,.23)
    // Coarse pale and dark inclusions on the weathered faces.
    for(let k=0;k<6;k++){
      const u=(rand()-.5)*w*.72,v=(k%2?1:-1)*d*.46
      block(x+u-tilt*v,z+v+tilt*u,.06+rand()*.13,.09,.04+rand()*.075,
        h*(.13+.55*rand()),tilt,pick(k%3?ash:lime),0,.2,false)
    }
  }
  for(const z of [-8.05,0,8.05]){
    for(let i=0;i<88;i++){
      const x=-72+i*1.55
      if(Math.abs(x-13)<2.6||Math.abs(x+40)<2.6||Math.abs(x-58)<2.6)continue
      if((z===0&&x>8)||(z===-8.05&&x>44))continue
      if(x< -55||rand()<(z===0?.24:.45)){
        breccia(x,z+(rand()-.5)*.14,1.49,1.16,.15+rand()*(x< -55?.78:.36))
      }
    }
    rubble(0,z,142,2.4,95)
  }
  for(const z of [-6.6,-5.2,-3.8,-2.4,1.4,7.1])breccia(-72,z,1.55,1.3,.52+rand()*.64)
  // Offset joints between limestone courses. Three extant east drums.
  for(let row=0;row<3;row++){
    const x=[72.55,72.07,71.1][row]
    for(let i=0;i<6;i++){
      block(x,-5.95+i*1.54+row%2*.43,[.45,.48,1.42][row],1.526,
        [.12,.23,.335][row],0,0,pick(lime),0,.028)
    }
  }
  for(const [z,h] of [[-5.6,.74],[-2.3,1.14],[1,.91]]){
    drum(71.1,z,.58,h*.76,.335,pick(lime),20)
    drum(71.1,z,.55,h*.24,.335+h*.76,pick(ash),20)
  }
  // Broken central line and lower northern edge beside the gravel.
  for(let i=0;i<17;i++){
    const x=63-i*3.36
    if(Math.abs(x-13)<2.6||i===1||i===2||i===9||i===15)continue
    block(x,0,1.55,1.43,.22,0,0,pick(lime))
    drum(x,0,.53,.29+rand()*.76,.22,pick(ash),20)
  }
  for(let i=0;i<8;i++){
    const x=69-i*3.32
    if(Math.abs(x-58)>2.5)drum(x,-8.04,.51,.48+rand()*.31,0,pick(ash),20)
  }
  for(const [x,z] of [[67,7],[65.6,7.25],[66.2,5.98],[64.1,7.3],[62.8,6.86],[69.2,8]]){
    breccia(x,z,1.16,1.03,.55+rand()*.65)
    rubble(x,z,2,1.95,14)
  }
}

export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
