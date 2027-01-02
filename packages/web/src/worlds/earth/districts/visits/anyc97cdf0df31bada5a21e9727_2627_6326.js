// Oxford St, OSM ways. Google aerial and Mar 2025 street imagery.
// Rear openings, pitches, planting sizes and changes of grade inferred.
// Shared Oxford visit conventions for rim matching, collision and tree branching.

import {installed,replaceDefault} from "../outline.js"

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,slope,width,length] of [
    ["440425616",37.8776615,-122.2668833,.071,15.36,38],
    ["826209447",37.87752425,-122.26686625,.083,11.32,35.1]

  ]){
    const house=id==="440425616", yaw=Math.atan(slope)
    const a=Math.cos(yaw),b=Math.sin(yaw),[X,Z]=frame.position(lat,lon)
    // s north along frontage, d west from the front wall
    const pos=(s,d)=>[X-b*s-a*d,Z-a*s+b*d]
    const uv=([x,z])=>[(X-x)*b+(Z-z)*a,(X-x)*a-(Z-z)*b]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const p=h.rim[0].map(uv),s=p.map(q=>q[0]),d=p.map(q=>q[1])
      if(Math.abs(Math.min(...s)+width/2)<1.25&&Math.abs(Math.max(...s)-width/2)<1.25&&
         Math.abs(Math.min(...d))<1.25&&Math.abs(Math.max(...d)-length)<1.45)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
       h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
       h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue

    const p=h.rim[0].map(uv),r=width/2,L=length,H=house?5.2:6.25,door=house?-.43:-.8
    const height=house?7.95:6.85
    const trees=house?[[-3,13,4,.09]]:[[2.1,-5.6,7.1,.19],[-4.25,-3.3,3.8,.09]]

    function blockedAt(x,z){
      const [s,d]=uv([x,z])
      if(trees.some(([u,v,,rad])=>Math.hypot(s-u,d-v)<rad))return true
      if(Math.abs(s-door)<.77&&d<1.1)return false
      return p.some(([u,v],n)=>{
        const [m,k]=p[(n+1)%p.length],ds=m-u,dd=k-v
        const t=Math.min(1,Math.max(0,((s-u)*ds+(d-v)*dd)/(ds*ds+dd*dd||1)))
        return Math.hypot(u+t*ds-s,v+t*dd-d)<.13
      })
    }
    function draw(B,{box,tri,T,parent,ground,glassSheet}){
      const white="#f4f1e8",wall=house?"#ede6d7":"#b9bd93",brick="#ae6952"
      function slab(s,d,y,w,t,h,c){
        const [x,z]=pos(s,d)
        box(x,B.base+y+h/2,z,t,h,w,yaw,c)
      }
      const grade=(s,d)=>ground(...pos(s,d))-B.base
      const pt=(s,d,y)=>{const [x,z]=pos(s,d);return [x,B.base+y,z]}
      const oak="#534033",tile=house?"#865d48":"#494648"
      const front=(s,y,w,t,c,d=-.16)=>slab(s,d,y,w,.1,t,c)
      // Local coordinates along a wall. Cut the full thickness from sill to head.
      function elevation(u,v,m,k,top,openings,street=false,bottom=-1.2){
        const len=Math.hypot(m-u,k-v),angle=yaw+Math.atan2(m-u,k-v)
        const at=(t,y)=>pt(u+(m-u)*t/len,v+(k-v)*t/len,y)
        function part(l,r,lo,hi,depth=.2,color=wall){
          if(r-l<.001||hi-lo<.001)return
          const [x,y,z]=at((l+r)/2,(lo+hi)/2)
          box(x,y,z,r-l,hi-lo,depth,angle,color)
        }
        const cuts=openings.map(([s,w,lo,hi,entry])=>[s-w/2,s+w/2,lo,hi,entry])
        const levels=[...new Set([bottom,top,...cuts.flatMap(c=>c.slice(2,4))])].sort((a,b)=>a-b)
        cuts.sort((a,b)=>a[0]-b[0])
        for(let i=1;i<levels.length;i++){
          const lo=levels[i-1],hi=levels[i]
          let cursor=0
          for(const [l,r,y,h] of cuts)if(lo>=y&&hi<=h){
            part(cursor,l,lo,hi)
            cursor=r
          }
          part(cursor,len,lo,hi)
        }
        for(const [l,r,lo,hi,entry] of cuts){
          if(entry)continue
          const c=street&&house?oak:white,b=.07,mid=(l+r)/2
          part(l,l+b,lo,hi,.235,c)
          part(r-b,r,lo,hi,.235,c)
          part(l+b,r-b,lo,lo+b,.28,c)
          part(l+b,r-b,hi-b,hi,.23,c)
          glassSheet(at(l+b,lo+b),at(r-b,lo+b),hi-lo-2*b)
          if(r-l>1.24)part(mid-.026,mid+.026,lo+b,hi-b,.09,white)
          const rail=lo+(hi-lo)*(house?.63:.54)
          if(r-l>.8)part(l+b,r-b,rail,rail+.045,.09,white)
        }
      }
      for(let n=0;n<p.length;n++){
        const [u,v]=p[n],[m,k]=p[(n+1)%p.length],len=Math.hypot(m-u,k-v)
        if(len<.01||Math.max(v,k)<1.3)continue
        const cuts=[],count=Math.floor(len/3.6)
        for(let j=0;j<count;j++)for(const sill of house?[.58,3.05]:[.85,3.97])
          cuts.push([(j+.5)*len/count,1.65,sill,sill+1.48])
        elevation(u,v,m,k,H,cuts)
      }
      const bays=[[door+r,1.72,-1.2,2.52,true]]
      if(house){
        for(const s of [.68,1.9,3.12,5.95])bays.push([s+r,s>4?1.95:1.14,3,s>4?4.72:5.1])
      }else{
        for(const s of [-4,-.8,1.7,4.35]){
          if(s!==door)bays.push([s+r,1.54,.72,2.55])
          bays.push([s+r,1.65,4.02,5.63])
        }
      }
      if(house){
        elevation(-r,0,-1.29,0,3.06,[],true)
        elevation(-1.29,0,r,0,H,bays.map(([x,...rest])=>[x-r+1.29,...rest]),true)
      }else elevation(-r,0,r,0,H,bays,true)

      for(const side of [-1,1])slab(door+side*.85,.44,0,.13,1,2.53,oak)
      slab(door,.45,2.5,1.8,1,.14,oak)
      slab(door+.71,.85,.02,.12,1.36,2.34,"#46565a")
      // Follow the actual polygon for the ceiling over every setback.
      const ring=p.slice()
      if(Math.hypot(ring[0][0]-ring.at(-1)[0],ring[0][1]-ring.at(-1)[1])<.01)ring.pop()
      for(const face of T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[])){
        for(const y of [0,house?2.74:3.03,H])tri(...face.map(n=>pt(...ring[n],y)),y===H?tile:"#bfa88d",true)
      }
      function gable(s,w,start,end,y,rise){
        const ridge=pt(s,start,y+rise),back=pt(s,end,y+rise)
        if(s===-4.5){
          // The small garage gable has a single narrow light.
          const half=.38,head=y+rise*(1-half/w)
          const left=pt(s-half,start,head),right=pt(s+half,start,head)
          tri(pt(s-w,start,y),pt(s-half,start,y),left,wall,true)
          tri(pt(s+w,start,y),pt(s+half,start,y),right,wall,true)
          tri(left,ridge,right,wall,true)
          elevation(s-half,start,s+half,start,head,[[half,.68,3.87,5.08]],true,y)
          slab(s,start/2,y-.12,w*2,-start,.12,wall)
        }else tri(pt(s-w,start,y),ridge,pt(s+w,start,y),wall,true)
        tri(pt(s-w,end,y),back,pt(s+w,end,y),wall,true)
        for(const side of [-1,1]){
          const u=s+w*side,A=pt(u,start,y),C=pt(u,end,y)
          tri(A,C,ridge,tile,true);tri(C,back,ridge,tile,true)
          for(let k=0;k<24;k++)front(s+side*(k+.5)*w/24,y+rise*(1-(k+.5)/24)-.08,w/23,.19,oak,start-.05)
        }
      }
      if(house){
        gable(3.2,4.65,-.12,32,H,1.6)
        gable(1.9,3.08,-.48,7,H,2.74)
        gable(-4.5,3.28,-.42,6.85,3.06,3.46)
        gable(.52,7.35,32,L,H,2.55)
        for(const [u,w] of [[-4.5,5.86],[1.6,2.1],[4.48,2.35]]){
          front(u,-.35,w+.27,2.99,oak,-.46)
          front(u,-.35,w,2.8,white,-.53)
          for(let k=1;k<7;k++)front(u,k*.37,w,.025,"#cbbca5",-.6)
        }
        for(const u of [.55,1.9,3.25])front(u,5.16,.115,2.69-Math.abs(u-1.9)*.89,oak,-.56)
        // Recessed entry with a curved soffit.
        for(let k=-8;k<=8;k++){
          const y=1.68+Math.sqrt(.85**2-(k*.1)**2)
          front(door+k*.1,y,.106,2.56-y,wall,-.32)
          front(door+k*.1,y,.11,.13,oak,-.39)
        }
      }else{
        for(const u of [-5.55,-2.35,.47,3,5.53])slab(u,-.57,-.42,.16,.22,6.77,white)
        slab(0,-.3,6.12,width+.7,1.4,.22,white)
        slab(0,-.25,6.34,width+.82,1.58,.1,tile)
        slab(5.6,5,0,.62,1.12,6.85,brick)
        for(const u of [-3.4,2.83]){
          slab(u,-2.4,grade(u,-2.4)-.22,3.25,4,.29,"#766346")
        }
        for(let n=0;n<3;n++){
          const d=-.25-n*.33,g=grade(door,d)
          slab(door,d,g-.22,1.74,.34,.23+Math.max(0,-g)*(3-n)/3,"#bfae98")
        }
        for(const u of [door-.92,door+.92]){
          for(let n=0;n<5;n++)slab(u,-n*.24,0,.045,.045,.88,oak)
          slab(u,-.48,.86,.055,1.06,.06,oak)
        }
      }
      for(let n=0;n<12;n++){
        const d=-.25-n*.5
        for(const u of house?[-4.46,door,3.68]:[door])
          slab(u,d,grade(u,d)-.16,u===door?1.7:5.98,.51,.18,"#bcafa1")
      }

      const wood=[],foliage=[[],[],[]],up=new T.Vector3(0,1,0)
      function limb(from,to,radius){
        const v=new T.Vector3(...from),w=new T.Vector3(...to),axis=w.clone().sub(v)
        const m=new T.Object3D()
        m.scale.set(radius,axis.length(),radius)
        m.position.copy(v.lerp(w,.5))
        m.quaternion.setFromUnitVectors(up,axis.normalize())
        m.updateMatrix()
        wood.push(m.matrix)
      }
      function spray(s,d,y,size,k){
        const m=new T.Object3D()
        m.position.set(...pt(s,d,y))
        m.scale.set(size,size*(.58+.19*Math.sin(k)),size*.83)
        m.rotation.set(.22*Math.sin(k),k*2.4,.24*Math.cos(k))
        m.updateMatrix()
        foliage[k%3].push(m.matrix)
      }
      for(const [s,d,h,rad] of trees){
        const g=grade(s,d)
        limb(pt(s,d,g-.23),pt(s,d,g+h*.91),rad*1.25)
        const count=h>6?42:21
        for(let k=0;k<count;k++){
          const u=Math.cos(k*2.4),v=Math.sin(k*2.4),f=k/count,R=h*(h>6?.125+.113*Math.sin(Math.PI*f)-.06*f:.195-.13*f)
          const y=g+h*(.39+.55*f),fork=pt(s+u*R*.68,d+v*R*.68,y-.05*h)
          if(k<6)limb(pt(s,d,g+.33),pt(s+u*rad*2.6,d+v*rad*2.6,g-.05),rad*.81)
          limb(pt(s,d,y-.15*h),fork,rad*(.51-.2*f))
          for(const side of [-1,1]){
            const U=s+R*(u-side*v*.41),V=d+R*(v+side*u*.41),Y=y+side*.029*h
            limb(fork,pt(U,V,Y),rad*.14)
            const size=h*((h>6?.119:.092)-.036*f+.016*Math.sin(k))
            spray(U,V,Y,size,k)
            spray(U+u*size*.55,V+v*size*.55,Y+size*.33,size*.67,k+4)
          }
        }
        spray(s,d,g+h*.96,h*.075,2)
      }

      if(!house)for(let k=0;k<48;k++){
        const u=k%2?1.08+(k%12)*.3:-5+(k%12)*.31,d=-1.35-Math.floor(k/12)*.86
        spray(u,d,grade(u,d)+.34,.49+.16*Math.cos(k),k)
      }

      function batch(matrices,geometry,color){
        const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({color}),matrices.length)
        matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
        mesh.instanceMatrix.needsUpdate=true
        parent.add(mesh)
      }
      batch(wood,new T.CylinderGeometry(.29,1,1,7),"#625040")
      const geo=new T.IcosahedronGeometry(1,0)
      foliage.forEach((list,i)=>batch(list,geo,["#345134","#527041","#687e43"][i]))
    }
    replaceDefault(cell,h,{id,height,draw,blockedAt})
  }
}