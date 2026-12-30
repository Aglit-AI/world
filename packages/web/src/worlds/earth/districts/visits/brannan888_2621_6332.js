// map-ref: brannan888-f1
// https://www.gensler.com/projects/888-brannan-street
// https://vantagepi.com/wp-content/uploads/2016/11/888-brannan-site-plan.pdf
import {t} from '../../../../i18n.js'
import {parcel,court,inlay} from '../officeCourt.js'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6332)return
  const match=parcel(data,frame,[[914,3794],[785,3921],[651,3785]])
  if(!match)return
  court(data,match.b,match.index[0],{id:'brannan888',name:'Airbnb',address:'888 Brannan',
    source:'https://www.gensler.com/projects/888-brannan-street',
    H:17.9,W:12,D:42,levels:5,brick:'#beb39e',green:'#923f32',
    decorate({box,mass,wood,paper,metallic,W,D,H,panes,feature,seats}){
      for(const side of [-1,1])for(const z of [-10.5,-20.5])
        inlay(box,side,side*(W-.33),1.75,z,'leaves',side+1)
      // Gensler's tall gallery: suspended dark and oak surrounds, inset
      // openings in the planted wall, bleachers and communal work benches.
      const ink='#323238',red='#cd4a30',oak='#926043'
      feature('garden',t('brannan.garden','Living wall'),0,-39)
      feature('table',t('brannan.table','Shared table'),-3,-18)
      for(let z=-8;z>=-40;z-=4)box(0,H-.19,z,20,.28,.14,paper)
      for(let x=-10;x<=10;x+=4)box(x,H-.18,-24,.15,.28,32,paper)
      box(0,3.94,-3.9,W*2,.12,7.8,paper)
      function bay(x,y,w,h,tint){
        for(const k of [-1,1]){
          box(x+k*w/2,y,-D+1.1,.31,h+.3,1.8,tint)
          box(x,y+k*h/2,-D+1.1,w,.31,1.8,tint)
          box(x+k*w/6,y,-D+.88,.055,h,.08,metallic)
        }
        box(x,y,-D+.22,w,h,.11,'#465e61')
        panes.push([x,y,-D+.93,w-.23,h-.2,0])
      }
      for(let i=0;i<38;i++)for(let j=0;j<27;j++){
        const x=(i-18.5)*.5,y=1.24+j*.57
        if((Math.abs(x+5)<3.1&&Math.abs(y-10)<2.35)||(Math.abs(x-5)<3.1&&Math.abs(y-4.1)<1.95))continue
        const q=Math.sin(x*.51-y*.36)+Math.sin(y*.85+x*.32)*.58+.23*Math.cos(i*18+j*33)
        box(x,y,-D+.53+.08*q,.51,.59,.48,q<-.8?'#214636':q<0?'#3c663b':q<.75?'#698943':'#a4b964')
      }
      bay(-5,10,6,4.55,ink);bay(5,4.1,6,3.8,paper)
      for(const k of [-1,1]){
        const x=k*8.55,y=k===1?9.5:12,tint=k===1?oak:ink
        for(const side of [-1,1]){
          box(x,y+side*2.15,-22,3.8,.42,8.4,tint)
          box(x,y,-22+side*4,3.8,4.15,.4,tint)
        }
        panes.push([k*6.83,y,-22,7.6,3.95,Math.PI/2])
        for(let j=-3;j<=3;j++)box(k*9.7,y,-22+j,.14,3.95,.065,paper)
        for(const z of [-16,-29]){
          mass(k*5,z,2.78,.88,.46,oak)
          box(k*5,.48,z,2.78,.06,.9,red)
          seats.push([k*5,z,0,k<0&&z===-16?'mika':k>0&&z===-29?'teo':null,.51])
        }
        mass(k*4.7,-19.8,1.5,4.2,.77,ink)
        for(let i=0;i<3;i++){
          const z=-18.5-1.3*i
          mass(k*6,z,.55,.53,.43,red)
          box(k*6.24,.68,z,.09,.52,.54,red)
          box(k*4.7,1.02,z,.09,.5,.86,metallic)
        }
        for(let j=0;j<3;j++)mass(k*5,-34-j*.78,5.2,.78,.17*(j+1),j%2?wood:oak)
      }
      for(let j=0;j<34;j++){
        const a=j*2.4,r=1.6*Math.sqrt(j/34),y=7+.42*Math.cos(a*2)
        box(r*Math.sin(a),y,r*Math.cos(a)-22,.68,.91,.44,'#fff6db',a)
      }
      for(let x=-1;x<=1;x++)box(x,12.5,-22,.026,10.1,.026,metallic)
    }})
}
