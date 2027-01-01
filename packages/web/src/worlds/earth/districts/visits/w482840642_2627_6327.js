// OSM contributors, durantBuildings. Esri World Imagery and Google Street View
// March 2025, Durant, Dana and Bancroft. Court, grade and hidden returns estimated.
import {replaceDefault,installed} from '../outline.js'

function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[c,d]=r[j]
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const way of [482840642,431330559]){
    const big=way===482840642, matches=[]
    // Compacted live tiles can omit OSM ids and rotate or simplify rings.
    const points=big?[13519,-23424,9577,-22666,9601,-22505,6430,-22018,6833,-18652,8083,-18892,7877,-20614,9547,-20936,9723,-19467,10097,-19539,10123,-19325,10447,-19387,10618,-17959,12749,-18369,12777,-18139,14122,-18398]:[9247,-17395,7801,-17034,7602,-18318,8873,-18636,9010,-17757,9184,-17801]
    const rim=[]
    for(let n=0;n<points.length;n+=2)rim.push(frame.position(37.867+points[n]/1e7,-122.259+points[n+1]/1e7))
    if(big)rim.reverse()
    const front=big?11:1
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r?.length)continue
      const near=([x,z])=>r.some(([a,b])=>Math.hypot(x-a,z-b)<1.25)
      if(near(rim[front])&&near(rim[front+1])&&rim.filter(near).length>=rim.length*.7)
        matches.push({cell,h})
    }
    if(matches.length!==1)continue
    const {cell,h}=matches[0]
    if(installed(h)||(!h.unknown&&!h.direct&&h.id!=null&&String(h.id)!==String(way))||h.hidden||h.lift||h.tiered||h.owner||h.claimed||
      h.reserved||h.protected||h.entry||h.entryId||h.arrivalDoor||h.doors?.length||
      h.plan||h.part||h.planOnly||h.model||h.draw||h.profile||h.edited||h.reviewedShell||
      h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.reconstruction||
      h.rim?.length!==1||
      [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
    const height=big?27.4:12.45
    const [x0,z0]=rim[big?15:1], [x1,z1]=rim[big?0:2]
    const L=Math.hypot(x1-x0,z1-z0),c=(x1-x0)/L,s=(z1-z0)/L
    const local=(u,v)=>[x0+c*u-s*v,z0+s*u+c*v]
    const court=big?[[14,14],[14,35],[30,35],[30,14]].map(p=>local(...p)):[]
    const walls=[]
    for(const ring of big?[rim,court]:[rim])ring.forEach(([x,z],k)=>{
      const [a,b]=ring[(k+1)%ring.length],len=Math.hypot(a-x,b-z)
      const edge=ring===rim?k:-1
      const doors=big?(edge===15?[.35,.58,.86]:edge===11?[.087]:edge===14?[.64]:[]):edge===1?[.5]:[]
      walls.push({x,z,len,C:(a-x)/len,S:(b-z)/len,edge,doors:doors.map(t=>len*t)})
    })
    function blockedAt(x,z){
      if(!inside(rim,x,z)||inside(court,x,z))return false
      for(const w of walls){
        const a=x-w.x,b=z-w.z,u=a*w.C+b*w.S,v=b*w.C-a*w.S
        if(v>=0&&v<1.65&&w.doors.some(t=>Math.abs(t-u)<1.12))return false
      }
      return true
    }
    function draw(b,{box,tri,quad,ground,T}){
      const Y=b.base??ground(h.x,h.z),H=(b.eave??Y+height)-Y
      const stone='#deddd5',chalk='#eeeae2',gold='#d6a253',sand='#c5a776'
      const iron='#353636',glass='#425763',teal='#53716f',grey='#a5a49d'
      const vectors=r=>r.map(([x,z])=>new T.Vector2(x,z))
      const roof=[...rim,...court].map(([x,z])=>[x,Y+H-.22,z])
      for(const [a,d,e] of T.ShapeUtils.triangulateShape(vectors(rim),big?[vectors(court)]:[]))
        tri(roof[e],roof[d],roof[a],big?chalk:'#626362',true)
      for(const {x,z,len,C,S,edge:k,doors} of walls){
        const yaw=-Math.atan2(S,C)
        function slab(u,v,y,w,d,t,color){
          if(w>.005&&t>.005)box(x+C*u-S*v,Y+y+t/2,z+S*u+C*v,w,t,d,yaw,color)
        }
        const base=big?(k===15?5.25:7.05):1.55
        const low=Math.min(0,ground(x,z)-Y,ground(x+C*len,z+S*len)-Y)-.35
        const street=[11,12,14,15].includes(k)
        const north=k===15,blank=big&&(k===10||k===3)
        const end=big?3.35:4.25
        let start=0
        for(const u of [...doors,len+1.2]){
          const w=u-1.2-start,mid=start+w/2
          const shop=big&&street&&w>2
          slab(mid,.14,low,w,.26,base-low,shop?teal:big?'#918c86':'#b6b5ad')
          if(shop){
            const n=Math.ceil(w/1.55),step=w/n
            for(let m=0;m<n;m++){
              const t=start+(m+.5)*step
              slab(t,-.028,.06,.085,.12,base-.06,iron)
              if(!north&&m%3===0)slab(t,-.08,.05,step*.78,.12,base-.05,'#ab6038')
              else if(m%5===2)slab(t,-.09,.05,.38,.25,base-.05,stone)
            }
            slab(mid,-.04,base*.68,w,.1,.12,iron)
            slab(mid,-.05,low,w,.12,.37-low,grey)
          }
          if(u>len)break
          if(north)slab(u,-.12,end+.1,2.65,.24,.4,iron)
          slab(u,.12,end,2.4,.25,base-end,grey)
          slab(u,1.78,low,2.4,.16,end-low,iron)
          for(const side of [-1,1]){
            slab(u+side*1.17,.85,low,.12,1.7,end-low,stone)
            slab(u+side*.5,1.68,big?.15:1.55,.92,.08,big?2.75:2.2,glass)
          }
          slab(u,.84,end-.08,2.4,1.72,.08,iron)
          if(big)slab(u,-.36,end,2.66,.87,.19,iron)
          start=u+1.2
        }
        slab(len/2,.09,H-.32,len+.03,.34,.45,big?stone:grey)
        if(big){
          const finish=u=>(north?u<len*.55:k===14&&u<len*.6)
          const n=Math.max(1,Math.round(len/2.72)),p=len/n,dy=(H-base-.32)/6
          if(blank||len<2.4){slab(len/2,.1,base,len,.24,H-base,blank?gold:stone);continue}
          for(let g=0;g<3;g++){
            const y=base+2*g*dy
            for(let m=0;m<n;m++){
              const u=(m+.5)*p,warm=finish(u),band=warm?sand:chalk
              const curtain=(north&&m<3)||(k===14&&m===n-1)
              slab(u,.17,y,p+.015,.27,2*dy,curtain?glass:warm?stone:gold)
              if(!curtain){
                const t=u+(m%2?.21:-.21)*p+(m%3===1?.23:-.1)
                for(let f=0;f<2;f++){
                  slab(t,-.01,y+f*dy+.28,1.18,.14,dy-.88,iron)
                  slab(t,-.09,y+f*dy+.39,1,.04,dy-1.12,(m+f)%4?glass:'#65737a')
                }
              }
              if(curtain)for(const offset of [-.49,0,.49])slab(u+p*offset,-.05,y,.068,.14,2*dy,iron)
              if(street){
                slab(u,-.19,y-.04,p+.02,.52,.78,band)
                if((m+g*2)%5===0||m===0||m===n-1)
                  slab(u+(m%2?-.33:.33)*p,-.16,y,curtain?.12:p*.48,.48,2*dy,curtain?iron:band)
              }
            }
          }
          if(street&&!north){
            for(let u=1;u<len-1;u+=1.1)if(doors.every(t=>Math.abs(u-t)>2)){
              const y=ground(x+C*u+S*.5,z+S*u-C*.5)-Y
              slab(u,-.42,y,1,.59,.19,'#80776a')
              slab(u,-.42,y+.15,.78,.48,.28+.12*Math.sin(u),'#637338')
            }
          }
        }else{
          const front=k===1,dy=(H-base-.48)/3
          slab(len/2,.14,front?end:base,len,.26,H-(front?end:base),stone)
          if(front)for(const u of [len*.25-.6,len*.75+.6])slab(u,.14,base,len/2-1.2,.26,end-base,stone)
          const n=front?3:Math.max(1,Math.floor(len/3.45))
          for(let f=0;f<3;f++){
            const y=base+dy*f
            slab(len/2,-.15,y+dy-.27,len+.3,.55,.24,grey)
            for(let m=0;m<n;m++){
              const u=(m+.5)*len/n
              if(front&&m===1&&!f||len<2.4)continue
              slab(u,-.07,y+.47,2.27,.24,2.32,chalk)
              for(const a of [-.76,0,.76])slab(u+a,-.205,y+.6,.65,.06,2.05,glass)
              slab(u,-.26,y+2.13,2.23,.08,.075,chalk)
            }
          }
          if(!front)continue
          const u=len/2
          for(let a=0;a<9;a++)slab(u,-2.65+a*.31,0,2.32,.32,(a+1)*.17,grey)
          slab(u,.68,0,2.35,1.65,1.53,grey)
          for(const a of [-1,1]){
            slab(u+a*1.23,-1.24,0,.24,2.6,1.46,stone)
            slab(u+a*2.97,-6.6,.02,3.65,7.5,.08,'#78824a')
            const t=u+a*3.12
            slab(t,-6.2,.08,.29,.33,3.12,'#664732')
            for(let q=0;q<11;q++){
              const r=q*2.4,R=q<8?1.18:.46
              const U=t+Math.sin(r)*R,V=-6.2+Math.cos(r)*R
              const y=3.25+.4*Math.sin(q*3.8)+.85*(q>=8)
              const leaf=(i,j)=>{
                const v=j*Math.PI/4,rad=Math.sin(v)*(1+.13*Math.sin(i*Math.PI*.75+q))
                const du=U+rad*Math.cos(i*Math.PI/4),dv=V+rad*Math.sin(i*Math.PI/4)
                return [x+C*du-S*dv,Y+y+Math.cos(v),z+S*du+C*dv]
              }
              for(let i=0;i<8;i++)for(let j=0;j<4;j++){
                const color=['#819143','#697933','#526428','#465627'][j]
                quad(leaf(i,j),leaf(i+1,j),leaf(i+1,j+1),leaf(i,j+1),color)
              }
            }
          }
          slab(u,-6.7,0,2.17,7.9,.09,'#b4ab98')
          for(let f=1;f<=2;f++){
            const y=base+f*dy
            slab(u,-.63,y,4.3,1.28,.12,iron)
            slab(u,-1.22,y+1,4.3,.065,.065,iron)
            for(let a=-2;a<=2;a+=.24)slab(u+a,-1.22,y,.037,.04,1,iron)
            for(let a=0;a<14;a++)slab(u+1.3-a*.18,-1.56,y-dy+a*dy/14,.21,.65,.065,grey)
          }
        }
      }
      if(big)for(const [u,v,w,d] of [[8,23,6,14],[22,7,15,5],[36,24,5,12],[9,59,7,17],[20,73,10,4]]){
        const [x,z]=local(u,v)
        box(x,Y+H+.52,z,w,1.4,d,-Math.atan2(s,c),'#acaaa0')
        box(x,Y+H+1.25,z,w+.24,.14,d+.24,-Math.atan2(s,c),stone)
      }
    }
    replaceDefault(cell,h,{id:'w'+way,height,draw,blockedAt})
  }
}
