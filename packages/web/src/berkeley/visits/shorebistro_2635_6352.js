// map-ref: shoreline-lake-boathouse-promenade
// 3160 N Shoreline Blvd, Mountain View. Checked 2026-12-28.
// https://www.shorelinelake.com/ and https://www.shorelinelake.com/retail.html
// The Bistro is closed for remodeling. Patio tables moved to the water
// in front of the open Boathouse. No surveyed Retail Shop door available.
// https://mountainview.legistar.com/LegislationDetail.aspx?ID=7648861&GUID=98C0A465-A680-4C33-9252-3169ED32CFCE
// City project 20-39 approved 2025-09-09. No as-built drawings verified.
// https://www.mv-voice.com/city-government/2026/11/11/construction-delays-push-out-mountain-views-reopening-of-shoreline-boathouse-cafe/
// Photo references (published 2025, not a survey of current construction):
// https://www.bizjournals.com/sanjose/news/2025/09/12/mountain-view-boathouse-construction.html
// https://www.mv-voice.com/food/2025/10/14/shoreline-lake-cafe-looks-to-operate-from-food-truck-during-construction/
// Waterfront and oblique views suggest timber, yellow umbrellas and picnic seating.
// © OpenStreetMap contributors ODbL https://www.openstreetmap.org/way/456121246
// One storey (2022-04-02), Bistro node 441986670 in south wing.
// https://www.openstreetmap.org/way/1381669778 2025-04-27 layer -1 footway
// across narrow link, no entrance nodes. Strong path evidence, inferred
// covered passage at grade. Width, soffit, patio limits, finish, seat and
// lamp positions estimated. No dock extension, indoor access or new stairs.
// OpenFreeMap 20261220 14/2635/6352: water begins west of the fitted patio.
// 238. Operator's retail notice confirms temporary waterfront seating,
// not an open Bistro or the exact shop sill. Keep both wings intact.
// https://www.shorelinelake.com/retail.html (checked 2026-12-28)
// Table spacing and handrail details are estimates within the existing deck.
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const wood='#a4704e',cream='#e8e0c8',metal='#344d50',gold='#f4b833'
const id='shoreline-lake-promenade',width=1.16,deckEdge=-13.5,west=-19
const diningX=(west+deckEdge)/2,tables=[-2.35,-7.03],seatOffset=1.62
const seats=tables.flatMap(t=>[-1,1].map(side=>({z:t+side*seatOffset,side})))
const lamps=[-1.45,1.45]
export function apply(data,frame,key,i,j){
  if(i!==2635||j!==6352)return
  const [a,b]=frame.position(37.432640,-122.088156)
  const ox=a+4.9,oz=b-13.2
  const angle=-Math.atan2(13.3,30.1),c=Math.cos(angle),s=Math.sin(angle)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.protected||h.authored||h.detailTier===1||h.campusArt||h.part||h.lift||
       h.profile||h.model||h.tiered||h.residence||!h.rim?.[0])continue
    const rim=h.rim[0].map(p=>local(...p))
    if(![[-13,-11.3],[10.3,-11.3],[12.9,14.5],[-4.3,28.4]].every(
      ([u,v])=>rim.some(([x,z])=>Math.hypot(x-u,z-v)<1.4)))continue
    // The path crosses just the two short sides of the waist. Retain every
    // other wall, the original roof polygon, and all inner ring geometry.
    const cuts=new Map()
    for(let n=0;n<rim.length;n++){
      const [x,z]=rim[n],[u,v]=rim[(n+1)%rim.length]
      if(Math.abs(x)>3||Math.abs(u)>3||Math.abs(x-u)>.65||
         Math.min(z,v)>-1.32||Math.max(z,v)<1.32)continue
      const at=t=>world(x+(u-x)*(t-z)/(v-z),t)
      cuts.set(n,{x,z,u,v,at})
    }
    if(cuts.size!==2)continue
    const [p,q]=[...cuts.values()].sort((p,q)=>p.x-q.x)
    if(p.x> -1.5||q.x<1.5)continue
    const art=promenade(world,local,angle,cuts,p,q,h.rim)
    if(data.mask){
      const previous=data.mask.paving
      data.mask.paving=(X,Z)=>{
        const [x,z]=local(X,Z)
        return x>=west&&x<=16.3&&z<=width&&z>=(x<=deckEdge?-10:-width)||!!previous?.(X,Z)
      }
    }
    Object.assign(h,handmade,{name:'Shoreline Lake Boathouse',campusArt:art,
      anchor:art.door,levels:1,height:5.2,shape:'flat',pitched:false,unknown:false,
      colour:'#b69b7c',tile:'#526a61'})
    return
  }
}

function promenade(world,local,angle,cuts,p,q,rings){
  const [ox,oz]=world(0,0)
  const renderEdge=cuts.keys().next().value
  let deck,origin,profile
  const fixtures=[]
  // Share the last graded panel with the walking and solid queries.
  // Its outer edge meets the current terrain at all seven sample points.
  let landing
  function arrival(x,z,row=landing,h=profile[profile.length-2][1]){
    const t=Math.min(6,Math.max(0,(z+width)*3/width))
    const i=Math.min(5,Math.floor(t)),b=t-i
    const a=Math.min(1,Math.max(0,(x-14.5)/1.8))
    // Diagonal runs from (14.5,z0) to (16.3,z1).
    return h*(1-a)+row[i]*Math.max(0,a-b)+row[i+1]*Math.min(a,b)
  }
  function surface(x,z){
    if(!profile)return
    if(x>=west&&x<=deckEdge&&z>=-10&&z<=width)return deck
    if(Math.abs(z)>width||x<west||x>16.3)return
    if(x>=14.5)return arrival(x,z)
    for(let i=1;i<profile.length;i++){
      const [u,b]=profile[i]
      if(x>u)continue
      const [a,h]=profile[i-1]
      return h+(b-h)*(x-a)/(u-a)
    }
  }
  function contains(X,Z,r){
    let inside=false
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [x,z]=r[i],[u,v]=r[j]
      if((v>Z)!==(z>Z)&&X<x+(u-x)*(Z-z)/(v-z))inside=!inside
    }
    return inside
  }
  return {id,door:{x:ox,z:oz},
    // The mounted study supplies walking heights only. The open-air
    // crossing has neither indoor thresholds nor a room plan.
    mapAt(){return undefined},
    outdoorTitleAt(X,Z,feet){
      const [x,z]=local(X,Z),y=surface(x,z)
      if(y==null||feet<y-.35||feet>y+1.8)return
      return x<=deckEdge?'Shoreline Lake · Waterfront patio':'Shoreline Lake Boathouse'
    },
    walkAt(X,Z){return surface(...local(X,Z))},
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(Math.abs(x)>32||Math.abs(z)>35)return false
      if(fixtures.some(([u,v,w,d])=>Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2))return true
      if(Math.abs(z)<width&&Math.abs(x)<3)return false
      return contains(X,Z,rings[0])&&!rings.slice(1).some(r=>contains(X,Z,r))
    },
    roof(){return false}, // district roof and contact follow the footprint
    wall(b,{x,z,u,v,l,base,wall,box,courtyard}){
      if(courtyard||l<2.5)return
      const a=-Math.atan2(v-z,u-x)
      box((x+u)/2,wall-.28,(z+v)/2,l,.26,.32,a,metal)
      const bays=Math.ceil(l/1.6)
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays
        box(x+(u-x)*t,base+1.98,z+(v-z)*t,l/bays-.11,1.64,.095,a,'#57767b')
        box(x+(u-x)*t,base+1.1,z+(v-z)*t,l/bays-.04,.12,.23,a,cream)
      }
    },
    splitContact(i,put){
      const cut=cuts.get(i)
      if(!cut)return false
      for(const [x,z] of [[cut.x,cut.z],[cut.u,cut.v]])
        put(...world(x,z),...cut.at(Math.sign(z)*width))
      return true
    },
    interior(b,{ground,store,offset,solid,box,tri,parent}){
      origin=offset
      fixtures.length=0
      const sample=(x,z)=>ground(...world(x,z))
      function highest(a,u,lo,hi){
        let y=-Infinity
        for(let i=0;i<=12;i++)for(let j=0;j<=10;j++)
          y=Math.max(y,sample(a+(u-a)*i/12,lo+(hi-lo)*j/10))
        return y
      }
      deck=highest(west,deckEdge,-10,width)+.09
      // Use separate terrain samples for the landings and the elevated
      // seating surface. Walk, mesh and inclined contact share each segment.
      const xs=[deckEdge,-10,-6,-3,3,6,9,12,14.5,16.3]
      const levels=xs.slice(1).map((x,i)=>highest(xs[i],x,-width,width)+.055)
      deck=Math.max(deck,levels[0])
      profile=xs.map((x,i)=>[x,i?Math.max(levels[i-1],levels[i]??-Infinity):deck])
      const crown=Math.max(profile[3][1],profile[4][1])
      profile[3][1]=profile[4][1]=crown
      landing=Array.from({length:7},(_,j)=>sample(16.3,width*(j/3-1))+.025)
      profile[profile.length-1][1]=landing[3]
      // Terrain depth is -local Z. Only the two supported surfaces own cuts.
      bindVisitSlab(ground,parent,[ox,oz,Math.cos(angle),Math.sin(angle)],
        [[west,deckEdge,-width,10],[deckEdge,16.3,-width,width]])
      const pt=(x,y,z)=>{const [X,Z]=world(x,z);return [X,y,Z]}
      function hit(x,z,w,d,y,h,kind,extra={},yaw=angle){
        if(!store||!offset)return
        const [X,Z]=world(x,z)
        store.add(solid(X+offset.x,Z+offset.z,w/2,d/2,yaw,y+offset.y,y+h+offset.y,
          kind,{noGrip:true,...extra}))
      }
      function piece(x,z,w,d,y,h,color,kind){
        box(...pt(x,y+h/2,z),w,h,d,angle,color)
        if(kind)hit(x,z,w,d,y,h,kind)
        if(kind==='thing')fixtures.push([x,z,w,d])
      }
      for(let i=1;i<profile.length;i++){
        const [a,y]=profile[i-1],[u,h]=profile[i]
        const end=i===profile.length-1,n=end?6:1
        for(let j=0;j<n;j++){
          const v=width*(2*j/n-1),w=width*(2*(j+1)/n-1)
          const A=pt(a,y,v),B=pt(a,y,w),C=pt(u,end?landing[j+1]:h,w),D=pt(u,end?landing[j]:h,v)
          tri(A,B,C,'#c8bba4');tri(A,C,D,'#c8bba4')
        }
        if(end){
          const row=landing,lo=Math.min(y,...row),hi=Math.max(y,...row)
          hit((a+u)/2,0,u-a,2*width,lo-.22,hi-lo+.22,'roof',{
            sampleTop:(X,Z)=>offset.y+arrival(...local(X-offset.x,Z-offset.z),row,y)
          })
        }else hit((a+u)/2,0,2*width,u-a,y-.16,.16,'smooth',
          {tilt:h-y,thick:.16},angle+Math.PI/2)
      }
      // Two continuous returns enclose the wings. The crosswalk stays open
      // below the soffit, including at the two exterior cuts.
      const gap=3.12
      for(const side of [-1,1]){
        const z=side*width
        const [l]=local(...p.at(z)),[r]=local(...q.at(z))
        piece((r+l)/2,z+side*.1,r-l,.2,crown-.24,gap+.24,wood,'wall')
        for(let n=0;n<12;n++)piece(l+(n+.5)*(r-l)/12,z,.035,.055,crown,gap,cream)
      }
      piece(0,0,4.58,2*width,crown+gap,.17,metal,'roof')
      for(const x of lamps)piece(x,0,.26,1.22,crown+gap-.04,.04,LANTERN)
      for(const cut of cuts.values()){
        const {x,z,u,v}=cut
        const a=angle-Math.atan2(v-z,u-x)
        const span=(lo,hi,y,h,color)=>{
          const [X,Z]=cut.at((lo+hi)/2)
          const l=Math.abs(hi-lo)*Math.hypot(x-u,z-v)/Math.abs(z-v)
          box(X,y+h/2,Z,l,h,.22,a,color)
        }
        for(const end of [z,v])span(end,Math.sign(end)*width,b.base-3,b.eave-b.base+3,wood)
        if(b.eave>crown+gap)span(-width,width,crown+gap,b.eave-crown-gap,cream)
      }
      const middle=(west+deckEdge)/2,length=deckEdge-west
      // Flush plank finish on a common 250 mm deck. The joints have
      // their own strips, not a second exposed face on top of a slab.
      piece(middle,(width-10)/2,length,10+width,deck-.25,.23,wood)
      hit(middle,(width-10)/2,length,10+width,deck-.25,.25,'smooth')
      const pitch=(10+width)/45
      for(let i=0;i<45;i++){
        const z=-10+i*pitch
        piece(middle,z+(pitch-.012)/2,length,pitch-.012,deck-.02,.02,i%3?'#bd936b':'#c69d75')
        piece(middle,z+pitch-.006,length,.012,deck-.02,.02,wood)
      }
      // One shared corner post. Rail runs stop against the adjacent posts.
      function fence(points){
        for(let i=1;i<points.length;i++){
          const [a,b]=points[i-1],[x,z]=points[i]
          for(const h of [.44,.98])
            piece((x+a)/2,(z+b)/2,x===a ? .12 : x-a-.12,z===b ? .12 : z-b-.12,deck+h,.07,h>.8?wood:metal)
        }
      }
      const side=[-9.92,-7.2,-4.5,-1.8,1.06].map(z=>[west+.06,z])
      const end=[west+.06,middle,deckEdge-.06].map(x=>[x,-9.92])
      for(const [x,z] of [...side,...end.slice(1)])piece(x,z,.12,.12,deck,1.05,metal)
      fence(side);fence(end)
      for(const [x,z,w,d] of [[west+.06,-4.43,.12,11.1],[middle,-9.92,length,.12]]){
        hit(x,z,w,d,deck,1.05,'smooth')
        fixtures.push([x,z,w,d])
      }
      for(const {z} of seats){
        for(const k of [-1,1])piece(diningX+k*1.08,z,.11,.38,deck,.43,metal)
        piece(diningX,z,2.78,.42,deck+.43,.06,wood)
        for(const k of [-1,0,1])piece(diningX,z+k*.14,2.78,.14,deck+.49,.03,cream)
        hit(diningX,z,2.78,.42,deck,.52,'thing')
        fixtures.push([diningX,z,2.78,.42])
      }
      for(const z of tables){
        const x=diningX
        piece(x,z,2.56,.72,deck+.73,.09,cream)
        hit(x,z,2.56,.72,deck,.82,'smooth')
        fixtures.push([x,z,2.56,.72])
        for(const k of [-1,1])piece(x+k*.95,z,.12,.65,deck,.73,metal)
        piece(x,z,.075,.075,deck+.82,2.09,metal,'thing')
        const point=n=>pt(x+1.59*Math.cos(n*Math.PI/4),deck+2.38,z+1.59*Math.sin(n*Math.PI/4))
        for(let n=0;n<8;n++){
          const A=point(n),B=point(n+1),C=pt(x,deck+2.91,z)
          tri(A,C,B,n%2?gold:'#fac94f')
          tri(B,C,A,'#d59a33')
        }
        hit(x,z,3.04,3.04,deck+2.38,.48,'roof')
      }
    },
    drawElevation(b,{i,T,parent}){
      if(!cuts.has(i))return false
      if(i===renderEdge&&origin&&profile){
        // Each clear strip extends from the inner edge of its bench to
        // the table. Exclude the far side, adjacent tables and the water.
        const mountedDeck=deck,offset=origin
        for(const {z,side} of seats){
          const [x,v]=world(diningX,z)
          const area={get inside(){
            const pos=G.player?.pos
            if(!pos||Math.abs(pos.y-offset.y-mountedDeck)>.2)return false
            const [u,d]=local(pos.x-offset.x,pos.z-offset.z)
            const reach=side*(z-d)
            return Math.abs(u-diningX)<=1.39&&reach>=.609&&reach<=.86
          }}
          addBench(parent,new T.Matrix4().makeRotationY(angle+(side>0?Math.PI:0))
            .setPosition(x,mountedDeck,v),offset,area)
        }
        for(const x of lamps){
          const lamp=new T.PointLight(0xffe1b1,6,5,2),[X,Z]=world(x,0)
          lamp.position.set(X,profile[3][1]+2.98,Z)
          parent.add(lamp)
        }
      }
      return true
    }
  }
}
