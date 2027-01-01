import * as T from 'three'
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

// OSM contributors, ways 185773038 and 185773041 (ODbL), clockwise in x,z.
// Esri World Imagery z19/202484/84095: brown hip north, pale stepped roof south,
// trees west, shared garden south. BSC hip-profile.jpg: rose plaster, dark
// cornice, red sash and projected bay. Attribution to main house inferred.
// Heights, sash layout, entrances, landscaping and rear elevations estimated.
const plans=[
  [185773038,[[8680,1595],[9666,1676],[9748,99],[8761,17]]],
  [185773041,[[7192,1703],[8323,1801],[8422,-51],[8207,-65],[8232,-688],
    [8455,-667],[8483,-1189],[7569,-1268],[7532,-584],[7316,-603]]]
]
const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b)
function free(h){
  return !preserved(h)&&[h.detailTier,h.coverageTier].every(v=>v==null||v===4)&&
    h.rim.length===1&&!h.doors?.length&&![
      'authored','campusArt','edited','reviewedShell','surveyHeight','part','planOnly',
      'model','profile','draw','claimed','owner','reserved','hidden','lift','tiered',
      'colonnade','mappedCanopy','mappedPost','entryId','mountedFloor','anchor',
      'reconstruction','plan','interior'
    ].some(k=>h[k])
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,points] of plans){
    const ring=points.map(([lat,lon])=>frame.position(37.863+lat/1e7,-122.256-lon/1e7))
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(r?.length&&ring.every(p=>r.some(q=>distance(p,q)<1.35))&&
         r.every(q=>ring.some(p=>distance(p,q)<1.35)))matches.push([cell,h])
    }
    if(matches.length!==1||!free(matches[0][1]))continue
    const [cell,h]=matches[0],main=way===185773041
    const H=main?9.65:10.05
    const edges=ring.map(([x,z],k)=>{
      const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z)
      const A=(u-x)/L,B=(v-z)/L
      return {x,z,L,A,B,yaw:-Math.atan2(B,A),at:(t,d)=>[x+A*t+B*d,z+B*t-A*d]}
    })
    const front=edges[0],door=front.L*(main?.24:.5)
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,A,B,L},k)=>{
        const t=(x-u)*A+(z-v)*B,d=(x-u)*B-(z-v)*A
        if(k===0&&Math.abs(t-door)<.91)return false
        return t>=-.09&&t<=L+.09&&Math.abs(d)<.15
      })
    }
    function draw(b,{box,ground,tri}){
      const Y=ground(...front.at(door,0)),top=Y+H
      const plaster=main?'#dcbfb6':'#dcccb1',wood=main?'#633e40':'#60483a'
      const sash=main?'#994c47':'#ece0c7',glass='#415965',stone='#988779'
      const ridge='#725649',iron='#413c3b'
      const mesh=ring.map(([x,z])=>new T.Vector2(x,z))
      for(const [a,c,d] of T.ShapeUtils.triangulateShape(mesh,[])){
        const p=k=>[...ring[k].slice(0,1),top,ring[k][1]]
        tri(p(a),p(d),p(c),main?'#c4c1b6':ridge)
      }
      if(!main){
        const [a,b,c,d]=ring.map(([x,z])=>[x,top,z])
        const peak=t=>[0,1,2].map(i=>i===1?top+2.18:
          ((a[i]+b[i])*(1-t)+(c[i]+d[i])*t)/2)
        const l=peak(.36),r=peak(.64)
        tri(a,l,b,ridge);tri(b,l,r,'#695044');tri(b,r,c,'#695044')
        tri(c,r,d,ridge);tri(d,r,l,'#866654');tri(d,l,a,'#866654')
      }
      edges.forEach(({at,L,yaw},k)=>{
        function part(t,o,y,w,h,d,color){
          const [x,z]=at(t,o)
          box(x,Y+y,z,w,h,d,yaw,color)
        }
        const low=Math.min(ground(...at(0,0)),ground(...at(L,0)),Y)-Y-.42
        function wall(a,b){
          part((a+b)/2,0,(H+low)/2,b-a+.02,H-low,.21,plaster)
          part((a+b)/2,.04,(low+.45)/2,b-a,.45-low,.2,stone)
        }
        if(k)wall(0,L)
        else{
          wall(0,door-.95);wall(door+.95,L)
          part(door,0,(H+2.65)/2,1.9,H-2.65,.21,plaster)
          for(const s of [-1,1]){
            part(door+s*.96,-.56,1.33,.12,2.66,1.3,wood)
            part(door+s*1.12,.38,1.33,.18,2.66,.18,wood)
          }
          part(door,.08,2.73,2.7,.16,1.85,wood)
          part(door,-.43,.015,1.9,.03,1.55,stone)
          for(let step=0;step<12;step++){
            const d=.48+step*.4,g=ground(...at(door,d))-Y
            part(door,d,g+.018,2,.046,.402,'#b4a897')
          }
        }
        part(L/2,.08,H-.22,L+.15,.23,.43,wood)
        part(L/2,.09,H,L+.25,.13,.57,main?'#73605a':ridge)
        if(main)part(L/2,0,H+.2,L,.35,.16,'#d8cfbe')
        const n=Math.floor(L/2.42)
        for(let a=0;a<n;a++){
          const t=L*(a+.5)/n
          for(let level=0;level<3;level++){
            if(!k&&!level&&Math.abs(t-door)<1.82)continue
            const bay=main&&!k&&a===n-2&&level===1
            const y=1.66+level*3.11
            if(bay){
              // Fan the three sash lights around a continuous bowed apron.
              for(let m=-4;m<=4;m++){
                const angle=m*.24,cs=Math.cos(angle),sn=Math.sin(angle)
                function arc(radius,h,w,height,depth,color){
                  const [x,z]=at(t+sn*radius,-.55+cs*radius)
                  box(x,Y+y+h,z,w,height,depth,yaw-angle,color)
                }
                arc(1.22,0,.355,3.06,.26,plaster)
                arc(1.31,1.47,.395,.17,.44,wood)
                arc(1.28,-1.45,.375,.14,.36,wood)
                if(m%3===0){
                  arc(1.37,0,.82,2,.1,wood)
                  arc(1.44,0,.68,1.79,.05,glass)
                  arc(1.48,.39,.69,.06,.05,sash)
                  arc(1.48,0,.04,1.8,.05,sash)
                  arc(1.45,-.98,.88,.09,.21,wood)
                }
              }
              continue
            }
            const o=.13,w=1.32
            part(t,o,y,w+.19,1.99,.09,wood)
            part(t,o+.055,y,w,1.79,.05,glass)
            for(const m of [-.5,0,.5])part(t+m*w,o+.09,y,.055,1.86,.05,sash)
            part(t,o+.09,y+.36,w,.069,.05,sash)
            part(t,o+.07,y-.98,w+.27,.105,.26,wood)
            if(main)for(const f of [-.25,.25]){
              const pane=(u,v)=>{
                const [x,z]=at(t+f*w+u,o+.12)
                return [x,Y+y+.63+v,z]
              }
              for(const dx of [-.30,.30])for(const dy of [-.25,.25]){
                const a=pane(dx,0),b=pane(0,dy),c=pane(dx*.83,0),d=pane(0,dy*.83)
                if(dx*dy<0){tri(a,b,c,sash);tri(c,b,d,sash)}
                else{tri(b,a,c,sash);tri(b,c,d,sash)}
              }
            }
          }
        }
        if(!k){
          // Leave the central approach clear. Low clipped planting below existing crowns.
          for(let a=.45;a<L;a+=.7){
            if(Math.abs(a-door)<1.6)continue
            const [x,z]=at(a,2.14+.19*Math.sin(a*3)),g=ground(x,z)
            for(let m=0;m<3;m++){
              const h=.45+.16*Math.sin(a*7+m)+m*.09
              box(x+.12*m,g+h/2-.04,z,.68-m*.09,h,.76-m*.13,yaw+m*.54,
                ['#40553b','#536841','#6c7b4c'][m])
            }
          }
        }
      })
    }
    const shell=replaceDefault(cell,h,{id:'hillegass/'+way,height:H,draw,blockedAt})
    Object.assign(shell,{rim:[ring],levels:3,shape:main?'flat':'hipped',pitched:!main,roofHeight:main?0:2.18})
  }
}
