// Late Roman Water Mill · OSM contributors n5561092521.
// Mark Landon, Athens Agora LR water mill from NW (1991, Commons).
// Interpreted surviving open chambers, rubble fabric, dry wheel race and spolia.
import {excavate} from './agoraExcavation.js'
const site={
  id:'n5561092521',name:'Late Roman Water Mill',center:[37.9744358,23.7241202],
  height:1.56,bearing:-.45,outline:[[-4.2,-4.8],[2.35,-4.8],[2.35,4.8],[-4.2,4.8]],
  rooms:[['North threshold',-4.2,-4.8,6.55,1.45],['Wheel race',-4.2,-3.35,2.45,8.15],['Mill chamber',-1.75,-3.35,4.1,5.35001],['South work bay',-1.75,2,4.1,2.8]],
  entries:[[0,-4.8,1.96,Math.PI],[-2.94,-4.8,1.45,Math.PI]],
  palette:['#a48d70','#8f7a68','#b3a089','#b69c7c','#857764','#9f876d','#bb8c71']
}
function build({block,pick,rand,rubble,drum}){
  const lime=['#d8cbb3','#c6b79c','#baae9b','#d6c9b5']
  // Irregular courses of aggregate with thin red brick lifts.
  function wall(x,z,n,across,rows){
    const r=across?0:Math.PI/2
    for(let j=0;j<rows;j++){
      let u=-n/2
      while(u<n/2-.01){
        let v=Math.min(n/2,u+.23+rand()*.54)
        if(n/2-v<.24)v=n/2
        const a=(u+v)/2,t=(rand()-.5)*.055
        const px=x+(across?a:t),pz=z+(across?t:a)
        const h=j===rows-1?.095+rand()*.156:.215
        block(px,pz,v-u-.007,.47+rand()*.085,h+.055,j*.22-.065,r,pick(),0,.16)
        if(j===1||j===3)block(px,pz,v-u,.55,.039,j*.22+.147,r,pick(['#ae674d','#b67e62','#a7816a']),0,.065,false)
        u=v
      }
    }
  }
  wall(-1.83,.68,7.58,false,5)
  wall(-3.92,.81,7.85,false,3)
  wall(-.93,4.48,6.44,true,6)
  wall(2.055,.56,7.56,false,4)
  for(let j=0;j<4;j++){
    for(let i=0;i<5;i++){
      const z=-2.54+i*1.44
      block(2.02,z,.59,1.419,.249,.81+.237*j,0,j%2?pick(lime):pick(),0,.084)
    }
  }
  // Reused dressed blocks framing the approach and light mineral deposits.
  for(const x of [-1.49,1.55])for(let i=0;i<2;i++)
    block(x,-3.65+i*.63,.78,.612,.48+.21*rand(),-.1,0,pick(lime),0,.113)
  for(let i=0;i<22;i++){
    const z=-3.24+i*.34
    block(-2.88,z,1.55,.356,.072,-.016,0,pick(['#695c4d','#605343','#776b5b']),-1,0,false)
    for(const x of [-3.65,-2.1])block(x,z,.09,.32,.163+.187*rand(),.034,0,pick(lime),0,.134,false)
  }
  for(let i=0;i<138;i++){
    const x=-1.34+rand()*2.79,z=-3.31+rand()*7.26
    block(x,z,.25+rand()*.54,.19+rand()*.41,.069+rand()*.016,-.032,rand()*3,pick(['#b09574','#aa9276','#beaa8a']),1,.12,false)
  }
  // Fractured wheel-side slabs, a short drum and squared sockets.
  block(-1.26,.46,.28,1.09,.75,-.06,.08,pick(lime),0,.144)
  block(-1.21,.58,.196,.71,.22,.665,.08,pick(lime),0,.153)
  block(1.29,-.62,.43,.57,.59,-.08,.4,pick(),0,.17)
  drum(1.19,2.83,.43,.37,-.09,pick(lime),12)
  for(let i=0;i<2;i++)for(const s of [-1,1]){
    block(-.98+i*1.37,3.45+s*.236,.59,.106,.224,-.04,0,pick(),0,.086)
    block(-.98+i*1.37+s*.241,3.45,.106,.388,.217,-.04,0,pick(),0,.08)
  }
  rubble(-1.2,2.05,.5,2,31)
  rubble(1.45,1.43,.49,1.75,22)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
