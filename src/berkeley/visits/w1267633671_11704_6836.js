// Smith's cupola, © OpenStreetMap contributors https://www.openstreetmap.org/way/1267633671
// https://rangandatta.wordpress.com/wp-content/uploads/2012/08/qutub-smith-folly1.jpg
// https://delhi-heritage.blogspot.com/2015/08/smiths-folly-on-top-of-qutub-minar.html
import {visit} from './mehrauliCraft.js'
const {PI,sin,cos,sqrt,abs}=Math
const rose='#ba6246',red='#a74e37',shadow='#743425',peach='#d77c58',pale='#dabe91'
export const apply=visit({id:'w1267633671',name:'Smith’s Folly',lat:28.5239795,lon:77.1865605,radius:3.26,height:6.47,
 source:'https://www.openstreetmap.org/way/1267633671'},({floor,entry,deck,wall,box,quad,band} )=>{
 const g=floor('G',.32,'Cupola',6.4,6.4)
 for(const [radius,y,t] of [[3.26,0,pale],[2.91,.16,rose],[1.86,.32,peach]]){
  band(0,0,y-(y?.16:1.7),y?.16:1.7,radius,radius,t)
  band(0,0,y,.004,radius,.001,t)
  for(let i=0;i<12;i++)deck(0,0,radius*1.96,radius*.28,y,PI*i/12)
 }
 for(let i=0;i<8;i++){
  const r=i*PI/4,x=sin(r)*1.58,z=cos(r)*1.58
  wall(x,z,.39,.39,.32,5.4,r)
  for(const [y,h,w,t] of [[.56,.5,.41,red],[.85,.11,.43,peach],[1.12,.47,.34,red],[2,.14,.34,rose],[1.96,1.27,.244,red],[2.63,.34,.362,rose],[2.91,.21,.384,red],[3.67,1.45,.38,rose],[4.51,.24,.43,peach],[5.6,.86,.36,red]]){
   box(x,y,z,w,h,w,t,r)
  }
  for(let n=0;n<8;n++){
   const b=n*PI/4
   box(x+sin(b)*.135,1.94,z+cos(b)*.135,.062,1.26,.067,peach,b)
   box(x+sin(b)*.182,2.74,z+cos(b)*.182,.073,.225,.07,shadow,b)
  }
  for(let k=0;k<5;k++)box(x,4.51+k*.064,z,.125+.038*k,.067,.125+.038*k,pale,r)
  const t=r+PI/8,C=cos(t),S=sin(t)
  entry(g,S*1.47,C*1.47,.64,t)
  const b=(u,y,v,w,h,d,color)=>box(C*u+S*v,y,C*v-S*u,w,h,d,color,t)
  for(let j=0;j<23;j++){
   const u=(j-11)/11,h=3.13+.83*(1-abs(u)**1.46)**.69+.038*sin(abs(u)*PI*5)
   b(u*.461,(4.43+h)/2,1.46,.044,4.43-h,.34,rose)
   b(u*.461,h,1.465,.048,.076,.382,red)
   b(u*.624,5.07-.257*u*u,1.55,.06,.087,.84,red)
   b(u*.624,5.09-.257*u*u,1.96,.06,.042,.075,peach)
  }
  b(0,4.35,1.51,1.21,.084,.37,peach)
  b(0,4.67,1.46,1.13,.48,.24,red)
  b(0,4.69,1.59,.144,.128,.045,shadow)
  b(0,5.23,1.47,1.29,.124,.42,peach)
  b(0,5.55,1.46,1.24,.5,.21,red)
  b(0,5.98,1.46,1.29,.093,.136,peach)
  for(const side of [-1,1])b(side*.229,4.11,1.653,.095,.104,.051,peach)
  for(let k=0;k<10;k++){
   const w=.074+.332*(1-k/10)
   box(x,6.02+k*.049,z,w,.051,.207,rose,r)
  }
 }
 band(0,0,5.19,.035,1.61,.001,shadow,8,true)
 band(0,0,5.25,.03,1.61,.001,rose,8)
})
