// 1625 and 1629 Walnut. OSM contributors via Nominatim, Google aerial and
// June 2025 street panoramas. Rear openings, entries, heights, planting
// species and grade behind the hedge inferred. 440425602 belongs to EFTO-4368.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [way,lat,lon,length,width,angle] of [
    [440425601,37.87761865,-122.2677348,17.5,9.35,.076],
    [440425600,37.8774919,-122.26771915,21.7,9.78,.1]
  ]){
    const [ox,oz]=frame.position(lat,lon),c=Math.cos(angle),s=Math.sin(angle)
    const local=([x,z])=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    const world=(d,u)=>[ox+d*c+u*s,oz-d*s+u*c]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length<4)continue
      const pts=h.rim[0].map(local),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1])
      const left=Math.min(...xs),right=Math.max(...xs),lo=Math.min(...zs),hi=Math.max(...zs)
      if(Math.abs(left)<1.65&&Math.abs(right-length)<2.4&&Math.abs(lo+width/2)<1.6&&Math.abs(hi-width/2)<1.6)
        hits.push({cell,h,left,right,lo,hi})
    }
    if(hits.length!==1)continue
    const [{cell,h,left,right,lo,hi}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
      h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
      h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const white=way===440425600,w=(hi-lo)/2,L=right-left,D=L*(white?.71:.73)
    const rear=w*.73,height=white?9.8:9.45,door=white?-1.85:1.95
    const at=(d,u)=>world(d+left,u+(hi+lo)/2)
    const trees=white?[[-5.1,3.2],[-4,-3.85]]:[[-4.9,-3.35],[-2.3,2.98]]
    function blockedAt(x,z){
      const [a,b]=local([x,z]),d=a-left,u=b-(hi+lo)/2
      if(trees.some(([p,q])=>Math.hypot(p-d,q-u)<.23))return true
      if(white&&Math.abs(d+5.55)<.16&&u>door+1&&u<w)return true
      if(d<0&&d>-2&&Math.abs(Math.abs(u-door)-.91)<.085)return true
      if(Math.abs(d)<.18&&Math.abs(u)<w+.12&&Math.abs(u-door)>.74)return true
      if(d>=0&&d<=.95&&Math.abs(Math.abs(u-door)-.82)<.13)return true
      return (d>=0&&d<=D&&Math.abs(Math.abs(u)-w)<.16)||
        (Math.abs(d-D)<.16&&Math.abs(u)>rear-.12&&Math.abs(u)<w+.1)||
        (d>=D&&d<=L&&Math.abs(Math.abs(u)-rear)<.16)||
        (Math.abs(d-L)<.16&&Math.abs(u)<rear+.1)
    }
    function draw(B,{box,tri,ground,T,parent}){
      const base=B.base,wall=white?'#edeae2':'#818999',trim='#f2eddf',glass='#394a5c'
      const roof=white?'#76514a':'#bba28c',e=height-2.28,stone='#bbb3a5'
      function block(d,u,y,l,t,b,k){
        const [x,z]=at(d,u)
        box(x,base+y+t/2,z,l,t,b,angle,k)
      }
      const level=(d,u)=>ground(...at(d,u))-base
      const point=([d,u,y])=>{const [x,z]=at(d,u);return [x,base+y,z]}
      function face(a,b,c,k=roof){tri(point(a),point(b),point(c),k,true)}
      function hip(x,X,r,y,H,k=roof){
        const a=[x,-r,y],b=[x,r,y],f=[X,r,y],g=[X,-r,y]
        const inset=Math.min((X-x)*.44,r),p=[x+inset,0,H],q=[X-inset,0,H]
        face(a,b,p,k);face(b,f,q,k);face(b,q,p,k);face(f,g,q,k);face(g,a,p,k);face(g,p,q,k)
      }
      // Foundation follows the downhill street edge. Keep the recessed opening clear.
      const low=Math.min(-.7,level(0,w)-.35,level(0,-w)-.35)
      for(const sign of [-1,1]){
        block(D/2,sign*w,low,D,e-low,.21,wall)
        block((D+L)/2,sign*rear,low,L-D,e-.55-low,.2,wall)
        block(D,sign*(rear+w)/2,low,.22,e-low,w-rear,wall)
        const end=door+sign*.82
        block(0,(end+sign*w)/2,low,.23,e-low,Math.abs(sign*w-end),wall)
        block(.46,end,low,.95,3-low,.14,trim)
        block(D/2,sign*(w+.12),e-.24,D+.66,.25,.34,trim)
      }
      block(L,0,low,.21,e-.55-low,rear*2,wall)
      block(D,0,e-.55,.21,.55,rear*2,wall)
      block(0,door,3,.24,e-3,1.66,wall)
      block(.49,door,2.86,1,.14,1.68,trim)
      block(D/2,0,.38,D,.14,w*2,stone)
      block((D+L)/2,0,.38,L-D,.14,rear*2,stone)
      block(.98,door+.7,.52,.09,2.34,.21,'#594339')
      block(.94,door+.69,1.42,.08,1,.15,glass)
      block(-.18,door,2.92,1,.16,2.18,trim)
      for(let n=0;n<2;n++)block(n?D:0,0,e-.24,.46,.26,2*w+.78,trim)
      hip(-.45,D+.45,w+.45,e,height)
      if(white)block((D+L)/2,0,e-.58,L-D+.35,.2,rear*2+.45,'#c2beb6')
      else hip(D-1,L+.3,rear+.28,e-.56,height-.64)
      // Front dormer with a shallow pediment and divided lights.
      block(2.24,0,e+.18,2.8,1.24,2.88,wall)
      block(.77,0,e+.32,.14,.97,2.48,glass)
      for(const u of [-1.22,-.48,.48,1.22])block(.68,u,e+.29,.08,1.06,.075,trim)
      block(.77,0,e+1.37,.48,.14,3.32,trim)
      face([.59,-1.64,e+1.5],[.59,1.64,e+1.5],[.59,0,e+1.92],trim)
      for(const a of [-1,1]){
        const p=[.56,1.68*a,e+1.48],q=[3.8,1.68*a,e+1.48],r=[3.8,0,e+1.94],t=[.56,0,e+1.94]
        face(p,q,r);face(p,r,t)
      }
      function windowAt(d,u,y,side,span){
        const pane=(out,z,h,b,k,shift=0)=>side?
          block(d+shift,u+side*out,z,b,h,.07,k):block(d+(d===0?-out:out),u+shift,z,.07,h,b,k)
        pane(.14,y,1.82,span+.22,trim)
        pane(.19,y+.1,1.62,span,glass)
        pane(.235,y+.99,.065,span,trim)
        pane(.235,y+.08,1.67,.06,trim)
        pane(.25,y-.04,.11,span+.35,trim)
        if(white&&d===0&&y>4){
          block(-.57,u,y+1.76,1.02,.13,span+.66,'#26242c')
          block(-1.04,u,y+1.5,.09,.31,span+.66,'#292630')
        }
      }
      for(const y of [1.28,4.88])for(const sign of [-1,1]){
        if(y>4||sign*door<0)windowAt(0,sign*w*.54,y,0,1.36)
        windowAt(L,sign*1.64,y,0,1.15)
        for(const k of [.17,.49,.81])windowAt(D*k,w*sign,y,sign,1.29)
        windowAt((L+D)/2,rear*sign,y,sign,1.02)
      }
      for(let n=0;n<32;n++){
        const y=.67+n*.208
        if(y>3.12)block(-.12,0,y,.027,.023,w*2,white?'#cfcac1':'#717887')
      }
      const grade=level(-1.95,door)
      for(let n=0;n<5;n++){
        const top=grade+(.52-grade)*(5-n)/5
        block(-.2-n*.4,door,grade-.26,.405,top-grade+.26,1.8,stone)
        for(const sign of [-1,1]){
          block(-.2-n*.4,door+sign*.91,top,.055,.84,.055,'#383838')
          block(-.2-n*.4,door+sign*.91,top+.83,.43,.067,.075,'#383838')
        }
      }
      for(let n=0;n<10;n++){
        const d=-2.2-n*.4
        block(d,door,level(d,door)-.1,.42,.14,1.54,stone)
        if(white)block(-5.55,door+1+(n+.5)*(w-door-1)/10,level(-5.55,0)-.29,.24,1.53,(w-door-1)/10+.01,trim)
      }
      if(!T||!parent)return
      const geo=new T.IcosahedronGeometry(1,1),mats=new Map()
      function material(color){
        if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.92}))
        return mats.get(color)
      }
      function tuft(d,u,y,r,H,k){
        const mesh=new T.Mesh(geo,material(k)),[x,z]=at(d,u)
        mesh.position.set(x,base+y,z);mesh.scale.set(r,H,r*.88);mesh.rotation.y=d*7+u
        parent.add(mesh)
      }
      for(let n=0;n<13;n++){
        const u=(n-6)*w/6.8
        if(Math.abs(u-door)<1.48)continue
        for(const d of [-4.54,-3.24]){
          const y=level(d,u)
          block(d,u,y-.15,1.34,.19,.78,'#5b4833')
          tuft(d,u,y+.92,.86,1.13+.24*Math.cos(n+d),[0x455c2a,0x647736,0x354e26][n%3])
        }
      }
      const bark=material(0x574237)
      function limb(p,q,r,t){
        const v=q.clone().sub(p),mesh=new T.Mesh(new T.CylinderGeometry(t,r,v.length,7),bark)
        mesh.position.copy(p).lerp(q,.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
        parent.add(mesh)
      }
      trees.forEach(([d,u],index)=>{
        const y=level(d,u),v=(a,b,h)=>new T.Vector3(...point([d+a,u+b,y+h]))
        const fork=v(.09,0,1.72)
        limb(v(0,0,-.18),fork,.2,.126)
        for(let n=0;n<8;n++){
          const a=n*2.4,x=Math.cos(a),z=Math.sin(a)
          if(n<5)limb(v(0,0,.31),v(.51*x,.51*z,level(d+.51*x,u+.51*z)-y-.055),.12,.028)
          const joint=v(.65*x,.65*z,2.17+n*.19)
          limb(fork,joint,.085,.047)
          for(const side of [-1,1]){
            const X=1.12*x-side*z*.42,Z=1.12*z+side*x*.42,H=2.92+n*.29
            limb(joint,v(X,Z,H),.048,.014)
            tuft(d+X,u+Z,y+H,.84,.86+.12*side,(index?[0x344e2d,0x61753b,0x42602e]:[0x502033,0x762940,0x451f32])[n%3])
          }
        }
      })
    }
    replaceDefault(cell,h,{id:'walnut-'+way,height,draw,blockedAt})
  }
}
