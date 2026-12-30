// OSM n5561171721, ASCSA Agora Picture Book 11 figs 33–34, site board.
// Playable exposed stretch. Cap positions and silt level interpreted.
// The metre-wide channel stays open at either end of the crossing.
import {excavate} from './agoraExcavation.js'
const site={
  id:'n5561171721',name:'Great Drain',center:[37.9751546,23.7223154],
  height:.58,bearing:.142,outline:[[-1.92,-9.6],[1.92,-9.6],[1.92,9.6],[-1.92,9.6]],
  rooms:[['North channel',-1.92,-9.6,3.84,7.26],['Stone crossing',-1.92,-2.34,3.84,4.68],
    ['South channel',-1.92,2.34,3.84,7.26]],
  entries:[[1.92,0,2.72,Math.PI/2],[-1.92,0,2.72,-Math.PI/2]],
  palette:['#a89c81','#948d7a','#bca887','#b9af9c','#c5bda9','#a49a8e']
}
function build({block,rand,pick,rubble}){
  const silt=['#51493b','#48433a','#514c43','#625643']
  const edge=['#8d855a','#867951','#93855c','#ac936e']
  for(let k=0;k<32;k++){
    const z=(k-15.5)*.6
    block(0,z,1.07,.6,.076,0,0,pick(silt),-1,0,false)
    for(const sign of [-1,1]){
      block(1.21*sign,z,1.42,.6,.072,0,0,'#a99470',-1,0,false)
      for(let q=0;q<6;q++){
        const x=(1.14+rand()*.61)*sign
        block(x,z+rand()*.47-.235,.12+rand()*.24,.06+rand()*.19,.08+rand()*.011,0,rand()*2,pick(edge),-1,0,false)
      }
    }
    for(let j=0;j<5;j++){
      const x=(rand()-.5)*.81,w=.024+rand()*.084
      block(x,z+rand()*.5-.25,w,w*.63,.056,.047,rand()*3,pick(),0,.18,false)
    }
  }
  for(const sign of [-1,1])for(const side of [-1,1]){
    // Staggered rubble backing and large dressed inner faces.
    for(let row=0;row<2;row++){
      let u=2.33
      while(u<9.55){
        let l=Math.min(9.6-u,.48+rand()*.81)
        if(9.6-u-l<.23)l=9.6-u
        const z=sign*(u+l/2),w=.39+rand()*.27
        block(side*(.50+w/2),z,w,l-.013,.34,row*.20-.097,(rand()-.5)*.081,pick(),0,.125)
        if(row===1){
          block(side*1.21,z,.42,l*.82,.242,-.04,rand()*.29,pick(),0,.19)
          rubble(side*1.38,z,.67,l,6)
        }
        u+=l
      }
    }
  }
  // Split cover stones, transverse bedding joints, worn approach from both sides.
  for(let k=0;k<5;k++){
    const z=(k-2)*.924
    block(0,z,2.38+rand()*.09,.912,.308,-.09,0,pick(),0,.048)
    for(const sign of [-1,1])
      block(sign*1.545,z,.676,.899,.289,-.121,rand()*.024,pick(),0,.067)
    for(let j=0;j<19;j++){
      const x=rand()*2.16-1.08
      block(x,z+rand()*.7-.35,.036+rand()*.114,.031,.023,.201,rand()*.23,pick(),0,.14,false)
    }
  }
  for(const z of [-7.63,5.82,6.66]){
    block(0,z,2.23,.81,.22,.392,.021,pick(),0,.066)
  }
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
