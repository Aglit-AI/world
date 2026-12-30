// Alai Minar. © OpenStreetMap contributors https://www.openstreetmap.org/way/476004365
// https://dspace.library.uvic.ca/bitstreams/db9e8e88-d8f2-4257-a463-fcc286ec518d/download#page=51
// https://commons.wikimedia.org/wiki/File:Alai_Minar_2022.jpg
import {visit} from './mehrauliCraft.js'
const {PI,sin,cos,abs}=Math
const rock=['#a3715f','#995e46','#b37a5b','#a9785a','#795046','#9a6052','#8c594a','#c18c67']
const grout='#715045',buff='#cc966e',dark='#563b30'
export const apply=visit({id:'q62915972',name:'Alai Minar',lat:28.5258006,lon:77.1853476,height:24.38,radius:14.5,
 anchors:[[1.23,9.78],[-10.31,-1.24],[.71,-10.69],[10.15,-1.77]],
 source:'https://dspace.library.uvic.ca/bitstreams/db9e8e88-d8f2-4257-a463-fcc286ec518d/download#page=51'},
 ({box,band,wall,deck,stair,floor,entry,link,rand,quad})=>{
 const pick=()=>rock[Math.floor(8*rand())]
 const turn=PI*2,top=24.38,foot=1.4,N=96,pitch=(top-foot)/4
 const plans=[]
 for(let i=0;i<5;i++){
  const f=floor(i===0?'G':i===4?'T':String(i),foot+i*pitch,i===4?'Crown':i===0?'South entrance':'Spiral ramp',i===0?29:21,i===0?29:21)
  if(i)link(plans[i-1],f,0,6.8,0,6.8,'Spiral ramp')
  plans.push(f)
 }
 entry(plans[0],0,13.72,2.65)
 for(let i=0;i<8;i++)stair(0,14.66+i*.32,3.28,.323,foot-i*.175,0,buff,2-.175*i)
 for(let k=0;k<24;k++){
  deck(0,0,28.73,1.94,foot,k*PI/24,2)
 }
 band(0,0,-2.6,3.73,14.53,14.53,grout,64)
 band(0,0,1.13,.27,14.66,14.53,rock[3],64)
 band(0,0,foot,.001,14.56,.001,buff,64)
 for(let k=0;k<32;k++){
  const t=k*turn/32,C=cos(t),S=sin(t)
  const b=(u,y,r,w,h,d,color)=>box(u*C+r*S,y,r*C-u*S,w,h,d,color,t)
  const opening=k===0,window=k%8===4
  const H=top-.27+rand()*.34
  const width=2.57
  const lo=opening?5.63:foot
  // Outer rubble mass and inner passage are separate concentric surfaces.
  if(!opening)wall(S*10.51,C*10.51,2.36,3.78,foot,top-foot,t)
  if(window){
   b(0,7.1,10.48,width,11.4,4.2,grout)
   b(0,(15.06+H)/2,10.48,width,H-15.06,4.2,grout)
   for(let side of [-1,1])b(side*.894,13.93,10.48,.775,2.26,4.2,grout)
  }else b(0,(H+lo)/2,10.48,width,H-lo,4.2,grout)
  for(let l=0;l<45;l++){
   const y=foot+(l+.5)*.504,r=13.23-.058*y
   if(opening&&y<5.64||window&&y>12.59&&y<15.23)continue
   for(let j=-1;j<=1;j++){
    const u=j*(.849-.0029*y),w=.876-.00285*y
    const tip=r-.22*abs(j)+.21*rand()
    b(u,y,(tip+11.34)/2,w,.499,tip-11.34,pick())
    if(rand()<.43)b(u+.077,y+.049,tip,.493,.264,.176,pick())
   }
  }
  // Inner core stays continuous from the masonry bed to the top rim.
  b(0,12.68,4.548,.955,22.56,.61,dark)
  wall(4.55*S,4.55*C,1.02,.61,foot,22.8,t)
  for(let j=0;j<12;j++)b(0,2.35+j*1.89,4.82,.95,1.81,.166,rock[(j+k)%4])
  if(!opening)for(let j=0;j<12;j++){
   if(window&&(j===6||j===7))continue
   b(0,2.35+j*1.89,8.39,1.69,1.84,.204,rock[(j+k+3)%5])
  }
 }
 // A continuous winding ascent, individual contact ribbons retain height across turns.
 for(let k=0;k<4*N;k++){
  const t=turn*(k+.5)/N,y=foot+pitch*(k+1)/N
  stair(6.67*sin(t),6.67*cos(t),.559,3.39,y,t,rock[2+k%3],.29)
 }
 for(let k=0;k<48;k++){
  const t=turn*k/48
  stair(10.06*sin(t),10.06*cos(t),1.61,3.53,top,t,pick(),.48)
  if(k>0&&k<46)stair(6.6*sin(t),6.6*cos(t),1.111,3.66,top,t,pick(),.17)
 }
 band(0,0,24.16,.2,4.91,.001,rock[6],32)
 deck(0,0,6.88,6.88,24.36)
 for(const side of [-1,1]){
  box(1.45*side,3.48,11.13,.39,4.17,5.21,rock[0])
  wall(side*1.45,11.13,.39,5.21,foot,4.17)
 }
 for(let i=-8;i<=8;i++){
  const t=i*PI/16
  box(1.49*sin(t),4.43+1.29*cos(t),13.34,.307,.39,.484,i%3?rock[1]:buff)
 }
})
