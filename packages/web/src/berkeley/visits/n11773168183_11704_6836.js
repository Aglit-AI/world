// Sanderson memorial, © OpenStreetMap contributors https://www.openstreetmap.org/node/11773168183
// https://commons.wikimedia.org/wiki/File:Sanderson%27s_Sundial.jpg
import {visit} from './mehrauliCraft.js'
const {PI,sin,cos,atan2}=Math
export const apply=visit({id:'n11773168183',name:'Sanderson’s Sundial',lat:28.5242267,lon:77.1863566,height:1.59,radius:1.46,
 source:'https://commons.wikimedia.org/wiki/File:Sanderson%27s_Sundial.jpg'},({box,band,floor,wall,deck,quad})=>{
 floor('G',0,'Sundial',4,4)
 const marble='#eddfc2',light='#fff2d8',grey='#b4a68b',brass='#ac823d',metal='#574f47'
 box(0,-.62,0,2.75,1.24,2.75,grey)
 deck(0,0,2.75,2.75,0)
 box(0,.085,0,1.45,.17,1.45,marble)
 for(const [y,h,r,R] of [[.17,.1,.67,.67],[.27,.094,.63,.54],[.364,.083,.53,.52],[.447,.636,.48,.386],[1.083,.06,.414,.459],[1.143,.078,.475,.508]]){
  band(0,0,y,h,r,R,marble,12)
 }
 for(let i=0;i<12;i++){
  const t=PI*i/6
  box(sin(t)*.405,.76,cos(t)*.405,.087,.64,.07,light,t)
 }
 box(0,1.238,0,1.15,.109,1.15,light)
 for(let i=-6;i<=6;i++){
  const t=atan2(sin(i*PI/12)*sin(.49785),cos(i*PI/12))
  box(.264*sin(t),1.295,.264*cos(t),.007,.006,.394,grey,t)
 }
 for(let i=0;i<96;i++){
  const t=PI*i/48
  box(.495*sin(t),1.296,.495*cos(t),i%4?.005:.012,.007,i%4?.035:.067,grey,t)
 }
 // North-polar edge of the brass style.
 for(const x of [-.012,.012]){
  const A=[x,1.292,0],B=[x,1.292,-.455],C=[x,1.539,-.455],D=[x,1.294,-.004]
  quad(A,B,C,D,brass);quad(D,C,B,A,brass)
 }
 quad([-.012,1.294,-.004],[.012,1.294,-.004],[.012,1.539,-.455],[-.012,1.539,-.455],brass)
 box(0,1.415,-.453,.025,.247,.014,brass)
 box(0,1.298,.243,.215,.011,.144,brass)
 for(let i=0;i<4;i++){
  const a=i*PI/2,C=cos(a),S=sin(a)
  wall(S*1.12,C*1.12,2.25,.052,0,1.01,a)
  for(const y of [.165,.874])box(S*1.12,y,C*1.12,2.26,.036,.041,metal,a)
  for(let j=0;j<14;j++){
   const x=1.12*S+C*(j-7)*.16,z=1.12*C-S*(j-7)*.16
   box(x,.481,z,.025,.98,.025,metal,a)
   band(x,z,.95,.102,.037,.003,metal,5)
  }
 }
 wall(0,0,1.45,1.45,0,1.54)
})
