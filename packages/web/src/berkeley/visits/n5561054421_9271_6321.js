// Monopteros, eastern Agora. OSM contributors n5561054421 and w584204435.
// Foundation of the Hellenic World, Agora project pid 34. The surviving
// half-course is presented at grade. Arc orientation and wear are inferred.
import {excavate} from './agoraExcavation.js'
const {sin,cos,PI}=Math
const outline=Array.from({length:48},(_,i)=>[4.05*cos(i*PI/24),4.05*sin(i*PI/24)])
const site={
  id:'n5561054421',name:'Monopteros',center:[37.9754954,23.7238906],
  height:.67,bearing:0,outline,
  rooms:[['Limestone foundation',-4.05,-4.05,2,8.1],['Circular court',-2.05,-4.05,6.1,8.1]],
  entries:[[0,4.01,2.4,0],[0,-4.01,2.4,PI]],
  palette:['#b9a58a','#ab987e','#c8b598','#baaa92','#d0bf9f','#a39382']
}
function build({block,rubble,pick,rand}){
  const chalk=['#d5c6ac','#d2c1a5','#c9ba9d','#c2ab8a']
  const earth=['#b79d79','#b49b77','#bda681','#ad926f']
  // Fine gravel runs past the missing eastern half of the foundation.
  for(let i=0;i<115;i++){
    const t=rand()*2*PI,r=Math.sqrt(rand())*3.14
    block(r*cos(t),r*sin(t),.34+rand()*.75,.23+rand()*.41,.059+rand()*.016,-.047,t,pick(earth),1,.1,false)
  }
  // Tangential limestone beds. The ends descend into the soil.
  for(let i=0;i<15;i++){
    const a=PI/2+(i+.5)*PI/15,r=3.54+.065*rand(),x=r*cos(a),z=r*sin(a)
    const top=.145+.28*sin((i+.5)*PI/15)+.085*rand()
    const w=.706+rand()*.029,d=.79+.11*rand(),turn=a+PI/2
    block(x,z,w+.025,d+.08,.226,-.114,turn,pick(),0,.13)
    block(x,z,w,d,top-.061,.061,turn,pick(chalk),0,.092)
    for(let j=0;j<5;j++){
      const u=(rand()-.5)*.56,v=(rand()-.5)*.65
      block(x-u*sin(a)+v*cos(a),z+u*cos(a)+v*sin(a),.055+rand()*.109,.044+rand()*.065,.026,top-.021,turn+rand()*.65,pick(),1,.12,false)
    }
    if(i%3===1)block(x+.32*cos(a),z+.32*sin(a),.33,.102,.047,top-.016,turn,pick(chalk),0,.12,false)
  }
  for(let j=0;j<4;j++)rubble(-2.42,-2.4+1.6*j,1.37,1.36,19)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
