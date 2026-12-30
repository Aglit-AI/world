// OSM contributors way 145662907. Pounder, Hesperia 52 (1983), fig.1,
// pls.49–50. Surviving cuttings, not a restoration of the superstructure.
// Ancient entrance presumed west. East is an open crossing of the ruins.
import {excavate} from './agoraExcavation.js'
const site={
  id:'w145662907',name:'Hellenistic Arsenal',center:[37.9757877,23.7217077],
  bearing:.547,height:.76,outline:[[-22.2,-8.81],[22.2,-8.81],[22.2,8.81],[-22.2,8.81]],
  rooms:[['West threshold',-22.2,-8.81,3.3,17.62],['North aisle',-18.9,-8.81,41.1,6.28],
    ['Central aisle',-18.9,-2.53,41.1,5.06],['South aisle',-18.9,2.53,41.1,4.04],
    ['South foundation trench',-18.9,6.57,41.1,2.24]],
  entries:[[-22.2,0,3.2,-Math.PI/2],[22.2,0,3,Math.PI/2]],
  palette:['#b6a895','#d1b991','#b39e88','#d4c6a9','#c1b29f','#9e927c']
}
function build({path,block,rubble,pick,rand}){
  const stone=['#cdbca4','#bfad93','#d6cbb1','#c4b59d']
  const shadow=['#8a7965','#826f57','#766857']
  // Exposed bedrock and fill. Offset the two fractured lips independently.
  function cut(x,z,w,d){
    block(x,z,w,d,.09,-.053,0,pick(shadow),0,.04,false)
    for(const s of [-1,1]){
      let a=-w/2
      while(a<w/2-.04){
        const l=Math.min(.28+rand()*.81,w/2-a)
        block(x+a+l/2,z+s*(d*.5+.04+rand()*.14),l+.013,.22+rand()*.48,
          .192+rand()*.108,-.102,(rand()-.5)*.17,pick(stone),0,.24)
        a+=l
      }
    }
  }
  for(let i=0;i<163;i++){
    const x=-21+rand()*41,z=6.43+rand()*1.63
    block(x,z,.27+rand()*1.43,.21+rand()*.79,.147,-.089+rand()*.033,rand()*2,pick(stone),1,.164,false)
  }
  cut(-5.48,7.89,30.79,1.01)
  cut(-7.74,-7.94,1.79,.93)
  // 4.82 m longitudinal rhythm. Only incised positions visible on the plan.
  for(let k=0;k<6;k++){
    const x=(k-3.5)*4.82
    cut(x,6.94,1.04,.78)
  }
  for(const [index,side] of [[0,-1],[1,-1],[0,1],[1,1],[3,1],[4,1],[5,-1]]){
    const x=(index-3.5)*4.82,z=side*2.5325
    cut(x,z,1.387,1.29)
    for(const s of [-1,1])block(x+.68*s,z,.19,1.17,.246,-.087,.02,pick(),0,.2)
    rubble(x,z,1.12,.94,8)
  }
  // Two northwest blocks, eastern return and broken southern course.
  function ashlar(x,z,w,d,h,r){
    block(x,z,w,d,h+.17,-.17,r,pick(stone),0,.107)
    for(let j=0;j<10;j++){
      const u=(rand()-.5)*w*.76,v=(rand()-.5)*d*.69
      block(x+u,z+v,.046+rand()*.137,.046+rand()*.069,.046,h-.04,rand()*3,pick(),0,.22,false)
    }
  }
  ashlar(-20.82,-7.98,1.49,1.23,.67,.022)
  ashlar(-19.39,-7.95,1.326,1.26,.52,-.028)
  for(let k=0;k<4;k++)ashlar(13.46+k*1.19,7.98,1.166,1.19,.453+rand()*.23,(rand()-.5)*.035)
  ashlar(12.29,7.81,1.1,.83,.34,.15)
  ashlar(21.39,5.94,1.19,1.72,.506,-.027)
  ashlar(21.36,4.55,1.21,.97,.312,.068)
  for(let i=0;i<34;i++){
    const x=10.51+rand()*2.21
    block(x,7.85+rand()*.42,.16+rand()*.38,.34+rand()*.22,.25+rand()*.13,-.092,rand()*3,pick(),0,.19)
  }
  rubble(14.8,7.32,9.07,2.16,87)
  rubble(-19.39,-7.19,5.09,2.84,41)
  // Exposed bedrock follows terrain at the existing walk surface.
  path(0,0,44.4,17.62,0,"#b6a895")
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
