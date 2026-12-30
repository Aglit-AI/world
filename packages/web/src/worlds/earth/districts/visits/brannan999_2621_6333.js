// map-ref: brannan999-f1
// Airbnb / CBRE 999 Brannan offering, 2022, atrium and F1.
// https://commissions.sfplanning.org/cpcpackets/2013.0585B.pdf
import {t} from '../../../../i18n.js'
import {parcel,court,inlay} from '../officeCourt.js'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const match=parcel(data,frame,[[545,4239],[639,4146],[690,4271]])
  if(!match)return
  court(data,match.b,match.index[0],{id:'brannan999',name:'999 Brannan',address:'999 Brannan',
    source:'https://commissions.sfplanning.org/cpcpackets/2013.0585B.pdf',
    H:12.35,W:12,D:50,levels:3,brick:'#c4bcb1',green:'#245775',
    decorate({box,mass,wood,paper,metallic,W,D,H,panes,feature,plan,seats,lights}){
      for(const side of [-1,1])for(const z of [-10.5,-20.5])
        inlay(box,side,side*(W-.33),1.75,z,'arches',side+1)
      // Reception leads through a real opening into the curved dining court.
      const cream='#fbf8ee',jade='#217974',walnut='#a56640'
      feature('desk',t('brannan.desk','Reception'),-3.3,-5)
      feature('dining',t('brannan.dining','Dining room'),0,-37)
      for(let x=-10;x<=10;x+=4)box(x,H-.21,-28,.21,.38,40,cream)
      for(let z=-8;z>=-48;z-=4)box(0,H-.18,z,20,.18,.14,metallic)
      box(0,3.98,-3.9,W*2,.16,7.8,cream)
      mass(-4.7,-6,4,1,1.05,wood)
      box(-4.7,1.1,-6,4.18,.12,1.14,cream)
      box(-4.7,1.38,-6,.84,.47,.08,metallic)
      for(const k of [-1,1]){
        for(const z of [-13,-21]){
          mass(k*5,z,2.78,1.1,.48,jade)
          box(k*5,.71,z-.46,2.79,.58,.24,walnut)
          seats.push([k*5,z,0,k>0&&z===-13?'etta':null,.48])
          mass(k*5,z+1.82,1.58,.68,.38,wood)
        }
        mass(k*6.98,-26,10.04,.38,4.2,wood,'partition')
        box(k*6.98,8.25,-26,10.04,8.1,.28,paper)
      }
      plan.doors.push([0,-26,3.92,0])
      for(let n=-59;n<=59;n++){
        const x=n*.2,arch=Math.round(x/5.4),dx=x-arch*5.4
        const low=Math.abs(dx)<2&&Math.abs(arch)<=1?2.15+Math.sqrt(4-dx*dx):0
        const top=H-.18
        box(x,(top+low)/2,-25.69,.114,top-low,.24,n%3?wood:walnut)
        if(low)box(x,low+.048,-25.54,.205,.12,.26,cream)
        if(low&&arch)box(x,low/2,-25.788,.205,low,.05,arch<0?'#e3ae26':'#43636b')
        if(!arch)box(x,(low+top)/2,-26,.208,top-low,.28,wood)
      }
      for(const k of [-1,1]){
        for(let n=0;n<30;n++){
          const a=n*.085,x=k*(7.25+1.65*Math.cos(a)),z=-36+6.3*Math.sin(a-1.24)
          for(const y of [4.1,8.2]){
            box(x,y,z,3.2,.39,.69,cream,k*.24*Math.sin(a))
            panes.push([x-k*1.55,y+.72,z,.68,1.17,Math.PI/2+k*.24*Math.sin(a)])
          }
        }
        for(const z of [-33,-39,-45]){
          const x=4.45*k
          mass(x,z,3.5,1.26,.76,wood)
          for(const j of [-1,1]){
            mass(x,z+j*1.41,2.78,.8,.47,jade)
            seats.push([x,z+j*1.41,j===1?Math.PI:0,k<0&&z===-39&&j===-1?'omar':null,.47])
          }
          lights.push([x,3.14,z])
          box(x,3.59,z,.035,.9,.035,metallic)
        }
      }
      // Upper gallery glazing and a recessed servery behind the curved bar.
      for(const y of [4.1,8.2]){
        box(0,y,-48.5,21,.32,2.8,cream)
        for(let i=-5;i<=5;i++){
          const x=i*1.86
          box(x,y+1.84,-49.73,1.84,3.44,.1,i%3?'#60838f':'#486675')
          box(x-.91,y+1.84,-49.51,.09,3.45,.3,cream)
          panes.push([x,y+.76,-47.12,1.83,1.18,0])
          box(x,y+1.36,-47.12,1.86,.06,.07,metallic)
        }
      }
      box(0,1.89,-49.84,17,3.74,.16,jade)
      for(const x of [-6,-3,0,3,6]){
        box(x,2.96,-49.68,2.67,1.21,.1,'#253941')
        for(let j=0;j<4;j++)box(x-.17,3.28-j*.21,-49.61,1.94-.18*j,.04,.02,cream)
        box(x,2.18,-49.52,2.98,.12,.72,wood)
        for(let i=-2;i<=2;i++)box(x+i*.53,1.68,-49.62,.34,.86,.35,i%2?cream:walnut)
      }
      for(let j=-8;j<=8;j++){
        const x=j*.8,z=-47.9+.038*x*x
        mass(x,z,.81,.7,1.03,walnut)
        box(x,1.09,z,.83,.12,.83,cream)
      }
    }})
}
