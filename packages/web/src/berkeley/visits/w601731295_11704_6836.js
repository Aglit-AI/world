// Muhammad Quli Khan, Dilkusha. © OpenStreetMap contributors https://www.openstreetmap.org/way/601731295
// https://archaeology.delhi.gov.in/archaeology/quli-khans-tomb
// https://kevinstandagephotography.wordpress.com/2024/09/06/muhammad-quli-khans-tomb-delhi/
import {visit} from './mehrauliCraft.js'
const {PI,abs,cos,sin,sqrt}=Math
const white='#e5d1ac',warm='#cba87b',dark='#76604f',blue='#4e898d',umber='#956147',cream='#e2bc89'
const palette=['#ac8063','#c0a17b','#b69a78','#907664','#a98865','#af8055']
export const apply=visit({id:'w601731295',name:'Tomb of Mohammad Quli Khan',lat:28.5224743,lon:77.1869714,
 angle:.117,height:16.38,radius:16.25,anchors:[[11.36,12.54],[-17.5,.47],[1.91,-17.37],[17.13,-2.15]],
 source:'https://archaeology.delhi.gov.in/archaeology/quli-khans-tomb'},
 ({box,band,dome,wall,deck,stair,quad,floor,link,entry,rand})=>{
 const H=4.8,top=12.06,paint=()=>palette[Math.floor(rand()*6)]
 const g=floor('G',H,'Tomb chamber',6.3,6.3)
 g.rooms.push({id:'plinth',kind:'hall',name:'Garden terrace',x:-15.4,z:-15.4,w:30.8,d:30.8})
 const crypt=floor('B1',0,'Burial chamber',6.3,6.3)
 crypt.rooms.push({id:'passage',kind:'hall',name:'North passage',x:-1.21,z:-15.24,w:2.42,d:12.1})
 const roof=floor('T',top,'Upper terrace',14,14)
 link(g,roof,-5.5,3.46,-5.5,-3.46,'West stair')
 link(g,crypt,0,-15.1,0,-15.1,'North passage')
 entry(g,7,0,1.75,PI/2)
 entry(g,-7,0,1.75,-PI/2)
 entry(crypt,0,-15.1,2.42,PI)
 // The present terrace lies above the original burial level.
 box(0,-1.5,0,7,3,7,dark)
 deck(0,0,6.3,6.3,0)
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  box(i*.7,H-.067,j*.7,.695,.134,.695,(i+j)%2?white:cream)
  box(i*.7,-.032,j*.7,.696,.064,.696,paint())
 }
 box(0,-.24,-9.11,2.42,.48,11.94,umber)
 deck(0,-9.11,2.42,11.94,0)
 for(const b of [-1,1]){
  for(const [x,z,w,d] of [[b*3.4,0,.5,6.94],[b*2.18,-3.4,1.94,.5],[b*1.48,-9.11,.54,11.96]]){
   wall(x,z,w,d,0,4.6)
   for(let j=0;j<10;j++)box(x,.24+j*.46,z,w,.453,d,paint())
  }
 }
 wall(0,3.4,7,.5,0,4.6)
 box(0,2.3,3.4,7,4.6,.5,umber)
 wall(0,0,1.16,2.1,0,.59)
 for(let k=0;k<4;k++)box(0,.072+k*.144,0,1.16-.1*k,.143,2.1-k*.118,cream)
 for(let i=0;i<8;i++){
  const t=PI*i/4,S=sin(t),C=cos(t)
  const b=(u,y,v,w,h,d,col)=>box(u*C+v*S,y,v*C-u*S,w,h,d,col,t)
  const hit=(u,v,w,d,y,h)=>wall(u*C+v*S,v*C-u*S,w,d,y,h,t)
  const plinth=15.02
  const flight=[0,1,2,5,6].includes(i)
  for(let side of [-1,1]){
   const gap=i===4?1.22:flight?1.69:0
   const w=6.24-gap
   const u=(gap+w/2)*side
   b(u,.93,14.64,w,7.51,.83,dark)
   hit(u,14.64,w,.83,-2.74,7.29)
   for(let j=0;j<12;j++)for(let k=0;k<6;k++)b(u+(k-2.5)*w/6,.201+j*.39,15.074,w/6-.012,.386,.104,paint())
   b(u,4.57,15.12,w,.186,.33,warm)
  }
  if(flight){
   for(let j=0;j<27;j++){
    const v=j===0?15.185:15.2+j*.29,y=H*(1-j/27)
    stair(v*S,v*C,3.38,j===0?.329:.299,y,t,j%4?warm:umber,y+.94)
   }
  }
  if(i===4)b(0,3.89,14.64,2.44,1.31,.83,umber)
  // Eight radial sectors leave the floor above the crypt hollow.
  for(let j=0;j<26;j++){
   const v=(j+.5)*plinth/26,w=v*.829+.24
   deck(v*S,v*C,w,.585,H,t,.25)
   b(0,H-.154,v,w,.26,.585,j%4?warm:'#ccae88')
  }
  // Include masonry above recesses in the grip up to the underside of
  // each roof slab. Keep the west stair opening clear.
  const roofSlab=i!==6&&i!==5
  // Outer arch panels and alternating blocked diagonal recesses.
  for(const side of [-1,1]){
   b(side*2.31,H+3.53,6.47,1.24,7.06,1.04,paint())
   hit(side*2.31,6.47,1.24,1.04,H,7.06)
   for(let j=0;j<18;j++)b(side*2.824,H+.196+j*.39,7.018,.22,.383,.122,paint())
   for(const [u,w,col] of [[1.79,.09,white],[1.97,.19,umber],[2.162,.07,i===2?blue:white]]){
    b(side*u,H+3.34,7.036,w,6.68,.096,col)
   }
   b(side*1.28,H+2.86,5.78,.79,5.72,.52,white)
   hit(side*1.28,5.78,.79,.52,H,roofSlab?top-H-.22:5.72)
  }
  const open=i%2===0
  if(!open){
   b(0,H+3.12,5.84,1.79,6.24,.49,warm)
   hit(0,5.84,1.79,.49,H,roofSlab?top-H-.22:6.24)
   b(0,H+2,6.11,.88,1.23,.08,umber)
   b(0,H+2,6.16,.66,1.02,.04,cream)
  }else{
   b(0,H+2.882,5.84,1.79,.53,.49,white)
   b(0,H+5.42,5.84,1.79,1.31,.49,warm)
   for(let s of [-1,1])b(s*.741,H+3.965,5.84,.314,1.64,.49,white)
  }
  for(let j=-17;j<=17;j++){
   const v=j/17.5,h=4.41+1.872*sqrt(1-v*v)*(1-.256*abs(v))
   b(v*1.72,H+(7.09+h)/2,6.46,.101,7.09-h,1.087,white)
   b(v*1.72,H+h,7.023,.1,.126,.123,i===2&&j%2?blue:umber)
  }
  b(0,H+6.71,7.059,4.48,.15,.126,umber)
  b(0,H+7.125,6.955,5.911,.155,.424,white)
  for(let j=-7;j<=7;j++){
   b(j*.388,H+7.35,6.91,.37,.31,.319,dark)
   b(j*.388,H+7.54,6.91,.214,.146,.24,cream)
  }
  // A painted enclosure follows the square inner room.
  if(open){
   for(const v of [-1,1]){
    b(v*2.11,H+3.56,3.38,2.35,7.12,.46,white)
    hit(v*2.11,3.38,2.35,.46,H,7.12)
    for(let j=0;j<5;j++){
     b(v*(1.12+j*.427),H+3.674,3.13,.069,6.484,.06,j%2?blue:umber)
     for(let k=0;k<8;k++)b(v*(1.271+j*.426),H+.85+k*.737,3.084,.146,.287,.036,k%2?'#bd8650':blue)
    }
   }
   b(0,H+3.005,3.38,1.886,.642,.46,warm)
   b(0,H+5.881,3.38,1.886,2.439,.46,cream)
   for(const y of [4.94,5.48,5.75,6.87])b(0,H+y,3.15,6.22,.093,.139,blue)
  }
  if(roofSlab){
   const u=5.58
   // Broad roof slabs above the arches also serve as climb landings.
   stair(S*u,C*u,4.72,2.9,top,t,warm,.22,false)
  }
 }
 // Western stair to the parapet. Its turn runs through the west-wall passage.
 for(let j=0;j<39;j++)stair(-4.69,3.45-j*.181,1.16,.19,H+(j+1)*(top-H)/39,0,j%2?warm:cream)
 stair(-4.69,-3.79,1.16,.72,top,0,cream)
 stair(-6.126,0,1.588,4.79,top,0,warm)
 stair(-6.08,-2.987,1.416,1.482,top,0,warm)
 stair(-5.23,3.58,3.36,1.61,top,PI/4,warm)
 dome(0,0,top,3.987,3.78,'#9e917e','#ddba90')
 for(let i=0;i<13;i++)band(0,0,top+i*.069,.071,3.812-i*.016,3.805-i*.016,i%2?umber:cream,32,true)
 for(let k=0;k<6;k++)band(0,0,top+3.69+k*.099,.11,.53-.081*k,.49-.081*k,umber)
})
