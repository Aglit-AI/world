// © OpenStreetMap contributors. https://www.openstreetmap.org/way/145662898
// American School of Classical Studies at Athens, The Athenian Agora.
// https://www.agathe.gr/file?field=PDF&id=Agora%3APublication%3AAgora+Picture+Book+16&path=%2FAgora%2FPDFs%2FPicture+Books%2FAgora+Picture+Book+16.pdf#page=37
// https://upload.wikimedia.org/wikipedia/commons/1/10/TempleofAresPlan.png
// https://upload.wikimedia.org/wikipedia/commons/f/fd/Greece-0258_%282215096821%29.jpg
// Exposed foundations only. Joint courses and individual fragments interpreted.
import {excavate} from './agoraExcavation.js'

const site={
  id:'q2405583',name:'Temple of Ares',
  center:[37.9755307,23.72274879],bearing:.0072,height:1.03,
  outline:[[-18.07,-8.295],[18.07,-8.295],[18.07,8.295],[-18.07,8.295]],
  palette:['#af9c83','#a8947b','#b9aa8f','#9b8972','#c1b196','#c7b99d'],
  rooms:[['Cella',-8.15,-3.77,13.73,7.54],['East porch',5.58,-3.77,6.22,7.54],
    ['West porch',-12.47,-3.77,4.32,7.54],['Peristyle',-18.07,-8.295,36.14,16.59]],
  entries:[[17.97,0,2.37,Math.PI/2],[9.48,8.18,2.3,0],[-16.85,-8.09,1.92,Math.PI]]
}
function build({block,drum,path,rubble,rand,pick}){
  // The relocated temple is now an open meadow. Keep its missing wall lines
  // and six-by-thirteen colonnade as shallow substrate differences rather
  // than replacing them with intact walls or a replica of the Hephaisteion.
  const earth=['#a79776','#b2a07e','#af9d7e','#b2a584']
  const loose=['#c7bba3','#b4ae9f','#cbc4ae','#d9d0b7','#a69989','#a49c8d']
  path(-1.27,0,13.14,6.93,0,'#ad9d7d')
  path(8.67,0,5.6,6.95,0,'#baa987')
  path(-10.28,0,3.56,6.92,0,'#a29975')
  for(let a of [-1,1]){
    for(let j=0;j<20;j++){
      if(j===1||j===12||rand()<.21)continue
      block(-11.91+j*1.206,a*3.76,1.19,.618,.072,.008,0,pick(earth),0,.061,false)
    }
    for(let k=-6;k<=6;k++){
      const x=k*2.746,z=6.775*a
      block(x,z,1.16,1.13,.068,.008,.022,pick(earth),0,.127,false)
      if((a===1&&k===3)||(a===-1&&k===-4))
        drum(x,z,.392,.153,.024,pick(loose),20)
    }
    for(let k=-1.5;k<=1.5;k++){
      block(a*16.476,k*2.71,1.16,1.14,.068,.008,0,pick(earth),0,.116,false)
    }
    for(const x of [-12.12,11.24]){
      block(x,1.37*a,.92,.9,.092,.004,0,pick(earth),0,.101,false)
    }
    for(let k=0;k<3;k++){
      block(5.58,a*(1.26+.88*k),.671,.87,.128,.009,.007,pick(),0,.086)
      block(-8.15,a*(.64+1.21*k),.672,1.198,.112,.004,.012,pick(earth))
    }
  }
  // An irregular line of surviving stonework lies along the shaded edge.
  // Short fluted fragments are distinct from terrace blocks and pads.
  for(let k=0;k<14;k++){
    const x=-13.96+k*1.73,z=-7.23+rand()*.33
    if(k===4||k===11)continue
    const h=.292+.371*rand(),a=.18*(rand()-.5)
    block(x,z,1.33+rand()*.09,.85,h,.006,a,pick(loose),0,.113)
    if(k===1||k===6||k===7||k===10){
      block(x,z,.94,.72,.152,h+.005,a,pick(loose),0,.066)
      for(const u of [-1,1])block(x+.24*u,z,.112,.062,.011,h+.154,a,'#77634a',0,.01,false)
    }
  }
  for(let k=0;k<3;k++){
    drum(-16.33,-6.09+k*1.48,.466,.58+.29*rand(),.025,pick(loose),20)
  }
  block(-15.26,3.96,1.4,1.14,.322,.021,.24,pick(loose),0,.119)
  block(-15.14,4.12,1.14,.63,.33,.317,.19,pick(loose),0,.064)
  for(let k=0;k<13;k++){
    block(-17.54+rand()*3.47,-1.34+rand()*3.96,.43+rand()*.39,.43,.177+rand()*.189,.01,
      rand()*Math.PI,pick(loose),0,.19)
  }
  for(let k=0;k<22;k++){
    const x=-16.94+k*1.494,z=7.3+rand()*.44
    if(k===17||k===18||rand()<.31)continue
    block(x,z,1.013+rand()*.36,.56,.126+.133*rand(),.024,rand()*.131,pick(),0,.144)
  }
  rubble(-1,-6.62,31,2.56,187)
  rubble(-13.46,1.48,8.2,9.46,84)
  rubble(-1.12,.11,13.36,6.92,50)
}

export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
