// © OpenStreetMap contributors. https://www.openstreetmap.org/way/145662885
// American School of Classical Studies at Athens, The Athenian Agora.
// https://www.agathe.gr/file?field=PDF&id=Agora%3APublication%3AAgora+Picture+Book+16&path=%2FAgora%2FPDFs%2FPicture+Books%2FAgora+Picture+Book+16.pdf#page=17
// https://upload.wikimedia.org/wikipedia/commons/3/37/Monument_of_the_Eponymous_Heroes.jpg
// https://upload.wikimedia.org/wikipedia/commons/d/dd/Detalle_Plano_Monumento_Heroes_Eponimos.JPG
// Exposed foundations only. Joint courses and individual fragments interpreted.
import {excavate} from './agoraExcavation.js'

const site={
  id:'q2094507',name:'Monument of the Eponymous Heroes',
  center:[37.97507462,23.72239153],bearing:.0968,height:1.57,
  outline:[[-2.22,-11.34],[2.22,-11.34],[2.22,11.34],[-2.22,11.34]],
  palette:['#b6a892','#ad9c82','#938671','#a29279','#c8bba5','#c1ac8b'],
  rooms:[['North precinct',-2.22,-11.34,4.44,11.34],['South precinct',-2.22,0,4.44,11.34]],
  entries:[[1.21,11.28,1.34,0],[-1.23,-11.27,1.45,Math.PI],[2.13,4.38,2.27,Math.PI/2]]
}
function build({block,path,rubble,rand,pick}){
  const marble=['#e1d7c5','#d5ccbd','#cbbfa8','#e9dfc9']
  const stone=['#8b7b67','#aa9579','#b4a389','#9c906f']
  const patina='#5c5443'
  // Poros fence sill with rectangular mortises. The empty seats are as
  // important to the present footprint as the re-erected fence stretch.
  path(0,0,3.67,22.08,0,'#ada080')
  for(const side of [-1,1]){
    for(let i=0;i<15;i++){
      const z=(i-7)*1.469
      if(side<0&&(i===2||i===6||i===13))continue
      block(side*1.99,z,.421,1.453,.153,.002,.005*rand(),pick(),0,.037)
      if(i===14)continue
      const seat=z+.64
      block(side*1.988,seat,.199,.187,.028,.151,0,patina,0,.016,false)
      for(const dx of [-1,1])block(side*1.988+.16*dx,seat,.081,.29,.049,.139,0,pick(),0,.05,false)
    }
    for(let k=-2;k<=2;k++){
      if(k===side)continue
      block(.773*k,side*11.092,.753,.397,.148,0,0,pick())
    }
    for(let k=-7;k<=7;k++){
      const z=k*1.275
      if(side<0&&(k===-4||k===5))continue
      block(.602*side,z,.403,1.264,.137,.016,.006,pick(stone),0,.049)
    }
  }
  // Extant limestone base fragments at the end nearest the civic path.
  // Two much lighter crown blocks span the surviving stacks. The historic
  // bronzes and timber rails are absent from the present monument.
  for(let k=0;k<5;k++){
    const z=8.22-k*1.488
    block(0,z,1.54,1.473,.242,.062,-.009,pick(stone),0,.051)
    if(k>2)continue
    for(let j=0;j<2;j++){
      const n=j===1?2:3
      if(k===2&&j===1)continue
      for(let a=0;a<n;a++){
        block((a-(n-1)/2)*1.43/n,z,1.43/n-.014,1.45,.266,
          .286+j*.254,0,pick(stone),0,.063)
      }
    }
    if(k<2){
      block(0,z,1.62,1.479,.14,.785,0,pick(marble),0,.024)
      block(0,z,1.68,1.48,.072,.912,0,pick(marble),0,.018)
      for(const s of [-1,1]){
        block(.269*s,z+.09*s,.079,.18,.011,.981,s*.3,patina,0,.05,false)
      }
    }
  }
  // Notches in the fence posts face the missing longitudinal timbers.
  for(let j=0;j<10;j++){
    const z=-10.38+j*1.469
    const h=j===9?.682:1.305+rand()*.016
    block(1.99,z,.278,.302,h,.126,0,pick(marble),0,.032)
    for(let k=0;k<(j===9?2:4);k++){
      const y=.338+k*.264
      for(const a of [-1,1])block(1.99,z+.151*a,.092,.014,.112,y,0,patina,0,.01,false)
    }
    if(j>=7)continue
    block(1.99,z+.734,.305,1.456,.164,1.418,.001,pick(marble),0,.032,false)
  }
  for(const z of [-9.15,-2.47,1.1,6.88]){
    block(-1.99,z,.281,.264,.226,.123,.06,pick(marble))
  }
  for(let j=0;j<15;j++){
    block(.132*(rand()-.5),-8.96+j*.69,.66+rand()*.28,.62,.127,.01,
      (rand()-.5)*.107,pick(),0,.096,false)
  }
  rubble(0,-3.42,1.54,11.02,83)
  rubble(0,9.87,3.38,1.38,38)
}

export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
