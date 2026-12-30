// Southwest Temple, OSM contributors w145662901. FHW pid 32.
// W. B. Dinsmoor Jr., Anchoring Two Floating Temples, p.420 fig.9
// (actual-state plan, north to left), p.425. Surviving fragments only.
import {excavate} from './agoraExcavation.js'
const site={
  id:'w145662901',name:'Southwest Temple',center:[37.97484595,23.72265165],
  height:.82,bearing:-.042,outline:[[-10.25,-5.64],[-6.05,-5.64],[-6.05,-5.24],[10.25,-5.24],[10.25,5.24],[-6.05,5.24],[-6.05,5.64],[-10.25,5.64]],
  rooms:[['Pronaos',-10.25,-5.64,4.2,11.28],['Cella',-6.05,-5.24,16.3,8.64],['South foundation',-6.05,3.4,16.3,1.84]],
  entries:[[-10.25,0,2.96,-Math.PI/2],[10.25,0,2.55,Math.PI/2]],
  palette:['#a48c71','#968469','#b19b7c','#a19884','#827763','#c0a888']
}
function build({block,rand,pick,rubble}){
  const mortar=['#b69e78','#c4af8b','#bdab90','#bfa984']
  // Cuttings in bedrock and packing. Do not complete missing walls.
  for(let i=0;i<98;i++){
    const t=rand()*6.283,r=Math.sqrt(rand())
    const x=-7.03+3.01*r*Math.cos(t),z=3.84+1.18*r*Math.sin(t)
    block(x,z,.24+rand()*.61,.21+rand()*.33,.093,-.046+rand()*.015,rand()*.4,pick(mortar),1,.17,false)
  }
  function remnant(x,z,w,d,h,r=0){
    block(x,z,w,d,h+.129,-.129,r,pick(),0,.129)
    for(let j=0;j<14;j++){
      const u=(rand()-.5)*w*.75,v=(rand()-.5)*d*.72
      const l=.032+rand()*.095
      block(x+u*Math.cos(r)-v*Math.sin(r),z+u*Math.sin(r)+v*Math.cos(r),l,.72*l,.034,h-.024,rand()*3,pick(mortar),1,.14,false)
    }
  }
  for(let i=0;i<8;i++){
    const x=-9.82+i*.784
    remnant(x,4.34+rand()*.08,.767,1.312,.49+rand()*.189,rand()*.04-.02)
  }
  // Short west return, cella cross-wall remnant and displaced chips.
  remnant(-9.69,3.15,.94,.97,.391,-.07)
  remnant(-9.89,2.13,.47,.81,.264,.17)
  remnant(-6.05,3.43,1.164,.68,.348,.019)
  remnant(-6.17,2.83,.94,.49,.174,-.1)
  remnant(-3.31,4.181,.61,.94,.227,.54)
  for(let i=0;i<3;i++)remnant(-2.11+i*.701,4.341,.684,1.416,.498-i*.048)
  remnant(8.02,4.042,1.18,.54,.21,.18)
  for(let i=0;i<13;i++){
    const x=1.01+i*.514
    block(x,4.69,.511,.326,.108,-.05,0,pick(mortar),0,.17,false)
    rubble(x,4.53,.49,.47,5)
  }
  for(let i=0;i<37;i++){
    const x=-6.01+(rand()-.5)*.87,z=-4.45+rand()*.75
    block(x,z,.081+rand()*.14,.084+rand()*.13,.135,-.061,rand()*3,pick(),0,.17,false)
  }
  rubble(-8.97,2.34,2,1.17,47)
  rubble(-5.76,3.06,1.36,1.53,34)
  rubble(-1.47,5.03,2.27,.29,19)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
