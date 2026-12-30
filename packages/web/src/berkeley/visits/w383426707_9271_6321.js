// OSM contributors w383426707, west group only. G. P. Stevens, A Tile
// Standard in the Agora of Ancient Athens, fig. 1, pl. 82. Dinsmoor fig. 1.
// Exposed courses, gaps, elevation and surface losses interpreted.
import {excavate} from './agoraExcavation.js'
const site={
  id:'w383426707',name:'Civic Offices',center:[37.97475,23.722347],
  height:1.29,bearing:-.042,
  outline:[[-10.9,1.04],[-5.59,1.04],[-5.59,-1.14],[-.66,-1.14],[-.66,-2.39],[3.17,-2.39],
    [3.17,-5.59],[10.77,-5.59],[10.77,4.61],[-10.9,4.61]],
  rooms:[['West office',-10.9,1.04,5.31,3.57],['Central office',-5.59,-1.14,6.21,5.75],
    ['East office',.62,-1.14,10.15,5.75],['Porch',3.17,-5.59,7.6,3.2],
    ['Standards',-.66,-2.39,11.43,1.25]],
  entries:[[-2.43,-1.14,1.43,Math.PI],[6.95,-5.59,1.87,Math.PI]],
  palette:['#bcaa8a','#bfa686','#d4c2a5','#a18c70','#d7ba90','#bead94']
}
function build({block,course,rand,rubble,drum,pick}){
  // Ground follows the grade. Small bedding scars and terracotta chips.
  for(const [a,b,c,d] of [[-10.9,1.04,-5.59,4.61],[-5.59,-1.14,10.77,4.61],[3.17,-5.59,10.77,-1.14]]){
    const nx=Math.ceil(c-a),nz=Math.ceil(d-b),w=(c-a)/nx,h=(d-b)/nz
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)
      block(a+(i+.5)*w,b+(j+.5)*h,w,h,.071,0,0,'#c0a784',-1,0,false)
    for(let k=0;k<(c-a)*(d-b)*1.42;k++){
      const x=a+.51+(c-a-1.02)*rand(),z=b+.43+(d-b-.86)*rand()
      block(x,z,.18+rand()*.7,.07+rand()*.21,.075+rand()*.013,0,rand()*.52,
        pick(['#c4ac8a','#b69e7e','#baa384','#c3af8c']),-1,0,false)
    }
  }
  course(-10.59,4.22,10.42,4.22,.69,2,.254,site.palette,.52)
  course(-10.54,1.37,-10.54,4.14,.61,2,.296)
  course(-10.49,1.32,-5.61,1.32,.49,1,.313)
  // The three rooms communicate along a staggered line behind the porch.
  for(const [x,z,at] of [[-5.59,-.86,2.64],[.62,-.86,1.67]]){
    course(x,z,x,at-.87,.54,2,.283,site.palette,.37)
    course(x,at+.87,x,4.12,.56,2,.28)
    block(x,at,.68,1.74,.235,-.11,0,pick())
  }
  course(-5.58,-.87,-3.33,-.87,.54,2,.27)
  course(-1.52,-.87,3.43,-.87,.54,1,.29)
  course(3.48,-5.37,3.48,-.85,.52,2,.27,site.palette,.55)
  course(3.68,-2.13,6.52,-2.13,.47,1,.251)
  course(8.27,-2.13,10.39,-2.13,.5,1,.29)
  course(10.36,-5.36,10.36,4.11,.67,2,.321,site.palette,.49)
  for(const x of [5.51,8.37]){
    block(x,-5.12,.81,.83,.284,-.057,0,pick())
    drum(x,-5.12,.31,.17,.212,pick(),16)
  }
  for(let j=0;j<6;j++)block(9.18,-.93+j*.873,1.39,.86,.235,-.089,0,pick())
  // Poros pedestal at A. Red stucco remnant, twin sockets and a
  // fragmentary gauge with a recessed channel, after plate 82.
  for(let j=0;j<2;j++)for(let i=0;i<2;i++)
    block(.05+i*1.04+j*.092,-1.94,1.027,.897,.311,j*.29-.043,0,pick())
  for(let k=0;k<19;k++)block(.71+rand()*.72,-2.386,.032+rand()*.097,.041,
    .025+rand()*.079,.032+rand()*.121,0,'#a05d44',0,.2,false)
  for(const x of [.22,1.05])block(x,-1.948,.392,.082,.031,.539,0,'#76655a',0,.12,false)
  block(.52,-2.05,1.01,.215,.47,.538,0,'#d9cdb6')
  for(const [x,h] of [[.065,.553],[.886,.673],[1.064,.526]])
    block(x,-2.19,.127,.234,h,.535,0,'#e2d8c2')
  block(.879,-2.062,.288,.187,.204,.969,.08,'#cebea2',0,.196)
  rubble(-9.05,1.89,2.21,.58,32)
  rubble(8.95,3.49,2.19,.77,23)
  // Continue the existing ground bed across the Standards recess.
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)
    block(-.66+(i+.5)*3.83/4,-2.39+(j+.5)*1.25/2,3.83/4,1.25/2,.071,0,0,"#c0a784",-1,0,false)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
