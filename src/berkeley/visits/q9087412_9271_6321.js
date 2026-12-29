// © OpenStreetMap contributors. https://www.openstreetmap.org/way/145662892
// American School of Classical Studies at Athens, The Athenian Agora.
// https://www.agathe.gr/file?field=PDF&id=Agora%3APublication%3AAgora+Picture+Book+16&path=%2FAgora%2FPDFs%2FPicture+Books%2FAgora+Picture+Book+16.pdf#page=14
// https://upload.wikimedia.org/wikipedia/commons/9/94/%CE%98%CF%8C%CE%BB%CE%BF%CF%82_%CE%91%CF%81%CF%87%CE%B1%CE%AF%CE%B1%CF%82_%CE%91%CE%B3%CE%BF%CF%81%CE%AC%CF%82_1149.jpg
// Exposed foundations only. Joint courses and individual fragments interpreted.
import {excavate} from './agoraExcavation.js'

const {PI,cos,sin}=Math
const outline=Array.from({length:48},(_,k)=>[9.3*cos(k*PI/24),9.3*sin(k*PI/24)])
const site={
  id:'q9087412',name:'Tholos',center:[37.9748722,23.7219392],bearing:0,height:.84,
  outline,palette:['#bfae93','#94856e','#a09580','#897d67','#b6a38b','#cab997'],
  rooms:[['Dining hall',-9.3,-9.3,18.6,18.6,outline]],
  entries:[[8.9,0,2.25,PI/2]]
}
function build({block,drum,rubble,path,rand,pick}){
  // Radiating joints, two exposed rings at the lip of the circular dining floor.
  const tangent=PI/2
  for(let ring=0;ring<2;ring++){
    const n=ring?49:56,r=ring?8.31:8.97
    for(let k=0;k<n;k++){
      const a=(k+.5*ring)*2*PI/n
      if(cos(a)>.985)continue
      const h=(ring?.24:.48)+rand()*.14
      block(r*cos(a),r*sin(a),2*PI*r/n-.022,.64,h,-.02,a+tangent,pick(),0,.12)
      if(!ring&&k>16&&k<35&&rand()>.33)
        block(8.92*cos(a),8.92*sin(a),.83,.54,.21,h-.047,a+tangent,pick())
    }
  }
  // The six interior support positions survive as low pads, not full shafts.
  for(let k=0;k<6;k++){
    const a=(k+.5)*PI/3,x=4.48*cos(a),z=4.48*sin(a)
    block(x,z,.98,.96,.125,.035,a,'#c7b697')
    drum(x,z,.359,k===2?.34:.122,.14,'#d7caae')
  }
  for(let n=-7;n<=7;n++){
    const l=2*Math.sqrt(64-(Math.abs(n)+.5)**2)
    path(0,n,l,1,0,n%3?'#bba78b':'#c2ac8c')
  }
  for(let a of [-1,1]){
    block(8.76,1.49*a,1.25,.62,.49,-.035,0,'#907d66')
    block(8.76,1.49*a,1.31,.66,.17,.426,0,'#dfd6c6')
  }
  for(let j=0;j<4;j++)block(7.71+j*.45,0,.442,2.29,.107,.004,0,'#ddcfb8')
  for(let j=0;j<5;j++)block(-1.2+j*.6,-1.43,.568,1.52,.088,.015,.07,'#d7cbbb')
  rubble(0,0,17,17,123)
}

export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
