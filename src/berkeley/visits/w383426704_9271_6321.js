// Southwest Fountain House · OpenStreetMap contributors w383426704.
// FHW pid 41. Ruins in Jacob Freeland's 18 May 2023 photograph,
// Wikimedia Commons, Southwest fountain house, Athenian agora.JPG.
// The original water depth and column heights are not reconstructed.
import {excavate} from './agoraExcavation.js'
const site={
  id:'w383426704',name:'Southwest Fountain House',center:[37.97423,23.722169],
  height:1.14,bearing:-.063,outline:[[-7.7,-7.14],[2.74,-7.14],[2.74,-10.25],[7.63,-10.25],[7.63,10.65],[-7.7,10.65]],
  rooms:[['North return',2.74,-10.25,4.89,3.11],['Porch',-7.7,-7.14,10.44,11.94],['East basin',2.74,-7.14,4.89,11.94],['South basin',-7.7,4.8,15.33,5.85]],
  entries:[[-2.1,-7.14,3.8,Math.PI],[-7.7,.3,2.5,-Math.PI/2]],
  palette:['#b7aa93','#b29e81','#918474','#c1b59d','#a4967f']
}
function build({block,course,rubble,drum,pick,rand}){
  const limestone=['#d4c5ad','#c8bda9','#cdc5b7','#c6b597']
  // Broken L plan, set clear of the separately modeled sanctuary wall.
  course(-7.35,10.21,7.32,10.21,.66,3,.298,site.palette,.22)
  course(7.21,9.76,7.21,-9.78,.55,2,.266,site.palette,.29)
  course(7.47,-9.91,2.96,-9.91,.58,2,.31)
  course(-7.36,9.81,-7.36,4.82,.59,2,.28)
  for(const [x,z,w,d] of [[2.74,-1.03,.88,12.62],[-2.34,4.8,9.35,.85]]){
    block(x,z,w,d,.21,-.107,0,pick(),0,.054)
  }
  // Worn parapet fragments with open gaps into both sides.
  for(let j=0;j<2;j++){
    for(let i=0;i<5;i++){
      const u=-6.32+i*2.25
      const x=j?2.74:u,z=j?u:4.8
      if(i===2)continue
      block(x,z,.824,.827,.273,-.087,0,pick(limestone),0,.096)
      if(i!==3)drum(x,z,.31,.124+rand()*.29,.177,pick(limestone))
      if(i===1||i===4)continue
      const a=x+(j?0:1.13),b=z+(j?1.13:0),r=j?Math.PI/2:0
      block(a,b,1.407,.384,.583,-.1,r,pick(),0,.146)
      for(let k=0;k<9;k++){
        const y=.476-.043*Math.sin(k*Math.PI/8)
        block(a+(j?0:(k-4)*.154),b+(j?(k-4)*.154:0),.157,.423,.091,y,r,pick(limestone),0,.091,false)
      }
    }
  }
  for(let i=0;i<11;i++){
    const x=-6.78+i*1.32
    block(x,8.51,1.293,1.07,.16,-.097,0,pick(),0,.105,false)
  }
  for(let i=0;i<7;i++){
    const z=-7.47+i*2.51
    rubble(6.28,z,.87,2,14)
  }
  rubble(-6.54,7.38,.92,3.51,22)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
