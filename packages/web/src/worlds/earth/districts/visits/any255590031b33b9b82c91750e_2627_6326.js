// OSM 180503784, 293158399. Shattuck at Francisco, Street View March 2025
// V33GBkz0r8fM9bBWNvL1VQ and Maps satellite. Rear bays, equipment,
// heights, species and obscured garage depth inferred. No inferred signs.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,long] of [
    ['180503784',37.87615,-122.268564,true],
    ['293158399',37.875594,-122.26841,false]
  ]){
    const [cx,cz]=frame.position(lat,lon),hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.part||h.planOnly)continue
      const ring=h.rim[0]
      if(!ring.length||Math.abs(ring[0][0]-cx)>55||Math.abs(ring[0][1]-cz)>70)continue
      const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
      const l=Math.min(...xs),r=Math.max(...xs),n=Math.min(...zs),s=Math.max(...zs)
      if(Math.abs((l+r)/2-cx)<6&&Math.abs((n+s)/2-cz)<6&&
         Math.abs(s-n-(long?92:31))<8&&Math.abs(r-l-31)<9)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.model||h.profile||h.draw||
       h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
       h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||
       h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const pts=h.rim[0],sgn=Math.sign(pts.reduce((a,[x,z],k)=>{
      const [u,v]=pts[(k+1)%pts.length]
      return a+(x-cx)*(v-cz)-(z-cz)*(u-cx)
    },0))
    const edges=pts.map(([x,z],k)=>{
      const [u,v]=pts[(k+1)%pts.length],L=Math.hypot(u-x,v-z)
      if(L<.05)return null
      const a=sgn*(u-x)/L,b=sgn*(v-z)/L,X=(x+u)/2,Z=(z+v)/2
      return {L,X,Z,b,yaw:Math.atan2(-b,a),
        at:(s,d)=>[X+a*s+b*d,Z+b*s-a*d],
        local:(x,z)=>[(x-X)*a+(z-Z)*b,(x-X)*b-(z-Z)*a]}
    }).filter(Boolean)
    const westFaces=edges.filter(e=>e.b<-.8&&e.X<cx&&e.L>5)
    const front=westFaces.sort((a,b)=>long?b.L-a.L:Math.abs(a.Z-cz)-Math.abs(b.Z-cz))[0]
    if(!front||front.L<(long?65:5))continue
    const gate=long?front.L*.09:0,width=long?4.6:Math.min(5,front.L*.58)
    const trees=(long?[-.42,-.31,-.18,-.045,.24,.39]:[-.41,.42]).map(f=>front.at(front.L*f,long?3.25:2.85))
    function blockedAt(x,z){
      if(trees.some(([u,v])=>Math.hypot(x-u,z-v)<.32))return true
      return edges.some(e=>{
        const [s,d]=e.local(x,z)
        if(Math.abs(s)>e.L/2+.1)return false
        if(e===front&&Math.abs(s-gate)<width/2+.1){
          const t=Math.abs(s-gate)
          return (t>width/2-.1&&d<.1&&d>-2.4)||(Math.abs(d+2.4)<.1&&t>.77)
        }
        return Math.abs(d)<.16
      })
    }
    const height=long?13.3:12.9
    function draw(B,{box,tri,T,ground}){
      const base=B.base,top=B.eave,step=(top-base)/4
      const plaster=long?'#ddd1b9':'#eeeae4',metal=long?'#283942':'#51484a'
      const blue='#43596b',concrete='#b6aea2'
      for(const face of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[]))
        tri(...face.reverse().map(k=>[pts[k][0],top,pts[k][1]]),'#d4d0c6',true)
      for(const e of edges){
        const {L,yaw,at}=e
        function put(s,d,y,w,h,t,c){
          if(w<=0||h<=0)return
          const [x,z]=at(s,d)
          box(x,y+h/2,z,w,h,t,yaw,c)
        }
        const low=Math.min(base,ground(...at(-L/2,0)),ground(...at(L/2,0)))-.4
        const west=e.b<-.8&&e.X<cx,main=e===front
        const floor=base+step,wall=long&&west?'#978573':plaster
        put(0,-.12,floor,L,top-floor,.24,plaster)
        if(!main)put(0,-.12,low,L,floor-low,.24,wall)
        else{
          for(const side of [-1,1]){
            const len=L/2-side*gate-width/2
            put(side*(L-len)/2,-.12,low,len,floor-low,.24,wall)
            put(gate+side*width/2,-1.15,low,.14,floor-low,2.34,concrete)
          }
          put(gate,-1.2,floor-.24,width,.24,2.4,metal)
          for(const side of [-1,1])put(gate+side*(width+1.6)/4,-2.4,low,(width-1.6)/2,floor-low,.12,'#243039')
          // Anchor the reveals to the back panels, clear of the walking gap.
          for(const side of [-1,1])put(gate+side*.85,-2.32,low,.10,floor-low,.15,metal)
          if(long){
            const stair=-L/2+.95
            for(let k=0;k<10;k++){
              const d=2.65-k*.26,y=ground(...at(stair,d))
              put(stair,d,y-.12,1.48,.12+(k+1)*.16,.29,concrete)
              for(const side of [-1,1]){
                put(stair+side*.71,d,y+(k+1)*.16,.04,.88,.04,metal)
                put(stair+side*.71,d,y+(k+1)*.16+.86,.06,.06,.31,metal)
              }
            }
            const landing=ground(...at(stair,.31))+1.6
            put(stair,.1,landing,1.34,2.06,.16,metal)
            put(stair,.21,landing+.12,1.1,1.77,.08,blue)
            for(const f of [-.255,.28])for(let k=-10;k<=10;k++)
              put(L*f+k*.31,.22,low,.13,floor-low,.35,blue)
          }
        }
        put(0,0,top,L+.12,.27,.27,'#c6bfae')
        put(0,.06,top-.14,L+.2,.17,long?.82:.38,plaster)
        const count=Math.floor(L/(west?3.65:3.15))
        for(let k=0;k<count;k++){
          const spacing=L/count,s=(k+.5)*spacing-L/2
          const stripe=long&&west&&(k%7===5||k%7===6)
          const balcony=west&&!stripe&&(long?k%7>=2:k%3!==1)
          if(stripe)put(s,.03,floor,spacing,top-floor,.12,blue)
          for(let level=1;level<4;level++){
            const y=base+step*level,w=spacing*(stripe?.29:west?.78:.51)
            const sill=y+(balcony?.1:.48),gh=balcony?2.53:1.94
            put(s,.11,sill,w+.14,gh+.16,.12,stripe?plaster:metal)
            put(s,.19,sill+.08,w,gh,.055,(level+k)%3?'#657987':'#82919a')
            put(s,.23,sill+.08,.055,gh,.045,metal)
            put(s,.23,sill+gh*.73,w,.055,.045,metal)
            if(!balcony)continue
            put(s,.62,y,spacing,.13,1.33,concrete)
            put(s,1.24,y+1.06,spacing,.065,.07,metal)
            for(let n=0;n<14;n++)put(s+spacing*(n/14-.5),1.24,y+.12,.034,.96,.04,metal)
            for(const side of [-1,1])put(s+side*(spacing/2-.06),.63,y,.12,step,1.3,long?metal:plaster)
          }
        }
        if(!main)continue
        for(const f of long?[-.31,-.07,.32]:[0]){
          put(f*L,-9,top,4.2,.83,3.1,'#aaa79f')
          put(f*L,-9,top+.83,4.36,.12,3.25,'#e1ded4')
        }
        for(let s=-L/2+2;s<L/2-.5;s+=1){
          if(Math.abs(s-gate)<width/2+.65)continue
          const y=ground(...at(s,1.22))
          put(s,1.22,y-.13,1.01,.17,2.22,'#657448')
          if(!long||Math.floor(s)%3===0){
            put(s,.84,y,.93,.71,.8,'#425536')
            put(s,.84,y+.68,.78,.16,.68,'#60734a')
          }
        }
      }
      // Bake taper into the shell batch so distant and walking passes agree.
      function limb(a,b,r,t){
        const v=b.clone().sub(a).normalize()
        const u=new T.Vector3(0,0,1).cross(v).normalize(),w=v.clone().cross(u)
        function tip(p,R,k){
          const angle=k*Math.PI*.4
          return p.clone().addScaledVector(u,R*Math.cos(angle)).addScaledVector(w,R*Math.sin(angle)).toArray()
        }
        for(let k=0;k<5;k++){
          const A=tip(a,r,k),B=tip(a,r,k+1),C=tip(b,t,k+1),D=tip(b,t,k)
          tri(A,B,C,'#51433d',true)
          tri(A,C,D,'#51433d',true)
        }
      }
      trees.forEach(([x,z],i)=>{
        const y=ground(x,z),p=(a,h,r)=>new T.Vector3(x+r*Math.cos(a),y+h,z+r*Math.sin(a))
        limb(p(0,-.15,0),p(i,2.65,.17),.22,.125)
        for(let k=0;k<6;k++){
          const a=i+k*2.4
          limb(p(0,.34,0),p(a,-.04,.48),.15,.036)
          const fork=p(a,3.8+k*.38,1.16)
          limb(p(i,2.16+k*.075,.15),fork,.105,.055)
          for(const sign of [-1,1]){
            const tip=p(a+sign*.44,5.2+k*.44,2.07)
            limb(fork,tip,.055,.022)
            for(const shift of [-.21,.18])limb(tip,p(a+sign*.44+shift,6+k*.44,2.38),.023,.005)
          }
        }
      })
    }
    replaceDefault(cell,h,{id:'shattuck'+id,height,draw,blockedAt})
  }
}
