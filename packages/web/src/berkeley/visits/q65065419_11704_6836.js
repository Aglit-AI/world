// Imam Zamin. © OpenStreetMap contributors https://www.openstreetmap.org/way/1267633676
// https://ignca.gov.in/Asi_data/41873.pdf#page=41
// https://commons.wikimedia.org/wiki/File:Qutb_Minar_Complex_Tomb_of_Imam_Zamin.jpg
import {visit} from './mehrauliCraft.js'
const {PI,sin,cos}=Math
const white='#f3e5c9',grey='#afa18a',red='#aa5136',ochre='#c17451',deep='#623526',cream='#dbba8d'
export const apply=visit({id:'q65065419',name:'Tomb of Imam Zamin',lat:28.5242006,lon:77.1858815,angle:.068,height:9.29,radius:4.31,
 anchors:[[-4.29,-3.59],[3.58,-4.11],[4.1,3.76],[-3.77,4.28]],source:'https://ignca.gov.in/Asi_data/41873.pdf#page=41'},
 ({box,band,dome,wall,deck,entry,stair,floor,quad})=>{
 const g=floor('G',.16,'Tomb of Imam Zamin',7.6,7.6)
 entry(g,0,3.76,1.579)
 deck(0,0,7.99,7.99,.16)
 box(0,-1.33,0,8,2.9,8,grey)
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)box(i*.725,.121,j*.725,.721,.078,.721,(i+j)%2?cream:'#d2af84')
 wall(0,0,1.26,2.59,.16,.96)
 for(let k=0;k<8;k++)box(0,.218+.117*k,0,1.27-k*.08,.115,2.59-k*.11,k===2?cream:white)
 stair(0,4.18,2.17,.37,.046,0,cream)
 for(let i=0;i<4;i++){
  const a=i*PI/2,C=cos(a),S=sin(a)
  const b=(u,y,d,w,h,l,t)=>box(C*u+S*d,y,C*d-S*u,w,h,l,t,a)
  for(let j=-1;j<=1;j++){
   const x=j*2.34
   const p=x-1.17
   wall(C*p+S*3.51,C*3.51-S*p,.44,.44,.15,4.9,a)
   b(p,2.14,3.51,.42,3.96,.42,white)
   for(const [y,w,h,t] of [[.33,.54,.34,red],[.55,.52,.091,white],[.718,.46,.2,ochre],[3.46,.49,.09,grey],[3.63,.57,.25,cream],[3.82,.69,.13,white],[3.94,.81,.105,grey]]){
    b(p,y,3.51,w,h,w,t)
   }
   for(let k=0;k<5;k++)b(p,3.94+.11*k,3.83+.075*k,.24+.044*k,.12,.616,cream)
   if(j===0&&(i===0||i===3)){
    for(const side of [-1,1]){
     if(i===0){
      wall(.937*side,3.54,.158,.42,.13,2.64)
      wall(.824*side,3.558,.069,.38,.14,2.62)
     }
     b(.937*side,1.45,3.54,.158,2.64,.42,white)
     b(.824*side,1.45,3.558,.069,2.62,.38,ochre)
    }
    if(i===3){
     wall(S*3.51,C*3.51,1.96,.34,.16,3.9,a)
     b(0,1.44,3.57,1.78,2.62,.22,white)
     b(0,1.21,3.43,1.27,1.97,.06,grey)
     b(0,1.03,3.38,1.14,1.57,.06,cream)
     for(let k=0;k<15;k++){
      const t=k/14*PI
      b(.57*cos(t),1.87+.61*sin(t),3.335,.13,.18,.075,white)
     }
    }
    b(0,2.93,3.51,1.938,.47,.39,white)
    b(0,2.95,3.74,1.59,.28,.09,cream)
    b(0,3.49,3.51,1.87,.64,.24,deep)
   }else{
    wall(C*x+S*3.51,C*3.51-S*x,1.96,.19,.16,3.9,a)
    b(x,.4,3.515,1.97,.48,.245,red)
    b(x,3.61,3.515,1.97,.643,.209,deep)
    // Pierced screen made of opposed chevrons with open diamond-shaped cells.
    const P=(u,y)=>[C*(x+u)+S*3.52,y,C*3.52-S*(x+u)]
    for(let row=0;row<14;row++)for(let col=0;col<9;col++){
     const x0=(col-4)*.21,y0=.719+row*.19
     for(const v of [-1,1]){
      const points=[P(x0-.106,y0-.035-v*.094),P(x0+.106,y0-.035+v*.094),
       P(x0+.106,y0+.035+v*.094),P(x0-.106,y0+.035-v*.094)]
      quad(...points,row%4?red:ochre);quad(...points.reverse(),deep)
     }
    }
    for(const y of [.66,3.31])b(x,y,3.51,1.963,.087,.26,ochre)
   }
   b(x,4.8,3.59,2.26,.47,.14,white)
   b(x,4.53,3.633,2.35,.08,.168,ochre)
  }
  b(0,4.064,3.61,7.67,.22,1.34,grey)
  b(0,4.25,3.51,8.46,.124,1.53,red)
  b(0,4.74,3.51,7.33,.892,.25,red)
  b(0,5.16,3.51,7.81,.168,.69,white)
  b(0,5.294,3.51,7.83,.099,.73,ochre)
  b(0,4.36,3.47,7.36,.19,1.25,deep)
  for(let j=-8;j<=8;j++){
   const t=j*.422
   b(t,5.46,3.5,.398,.24,.21,red)
   b(t,5.64,3.5,.253,.155,.178,ochre)
   b(t,5.76,3.5,.098,.117,.16,red)
  }
 }
 for(let k=0;k<8;k++){
  const a=(k+.5)*PI/4,x=sin(a),z=cos(a)
  box(x*3.01,5.14,z*3.01,2.56,1.37,.46,white,a)
  for(const y of [5.57,5.74])box(x*3.09,y,z*3.09,2.73,.098,.62,red,a)
  for(let t=-3;t<=3;t++){
   const u=x*3.12+t*.36*z,v=z*3.12-t*.36*x
   box(u,5.91,v,.315,.38,.197,red,a)
   box(u,6.12,v,.166,.173,.161,ochre,a)
  }
 }
 dome(0,0,5.84,3.21,2.53,'#dfc7a4','#e6cc9e')
 for(let i=0;i<7;i++)band(0,0,8.36+i*.11,.119,.241-i*.03,.228-i*.03,i%2?red:white,12)
})
