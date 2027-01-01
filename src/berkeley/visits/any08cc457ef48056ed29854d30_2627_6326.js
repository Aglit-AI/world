// Oxford St, OSM ways 440425612/3. March 2025 Street View west from
// 37.8781873,-122.2668042 and 37.878065,-122.26679, Google aerial z20.
// 1622 screened by trees: infer two floors, siding, openings and hip pitch.
// Rear elevations, species, heights and grade transitions estimated.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,slope,width,length] of [
    ['440425612',37.87822485,-122.26702625,.085,9.6,12.6],
    ['440425613',37.8780736,-122.266958,.07,12.5,27.8]
  ]){
    const house=id==='440425612', yaw=Math.atan(slope)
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
    const p=h.rim[0].map(uv),r=width/2,L=length,H=house?6.35:9.15,door=house?-3.32:-3.86
    const height=house?8.65:9.6
    const trees=house?[[2,-6,12,.26],[-.6,-8.6,10,.21],[-1.4,-3.8,8,.17]]:[[0,-4,4,.085]]
    function blockedAt(x,z){
      const [s,d]=uv([x,z])
      if(house&&Math.abs(d+10.8)<.11&&s>=-2.15&&s<=r)return true
      if(trees.some(([u,v,,rad])=>Math.hypot(s-u,d-v)<rad))return true
      if(Math.abs(s-door)<.77&&d<1.1)return false
      return p.some(([u,v],n)=>{
        const [m,k]=p[(n+1)%p.length],ds=m-u,dd=k-v
        const t=Math.min(1,Math.max(0,((s-u)*ds+(d-v)*dd)/(ds*ds+dd*dd||1)))
        return Math.hypot(u+t*ds-s,v+t*dd-d)<.13
      })
    }
    function draw(B,{box,tri,T,parent,ground}){
      const white='#f4f1e8',wall=house?'#c1baaa':'#e4e3df',glass='#526370',brick='#ae6952'
      function slab(s,d,y,w,t,h,c){
        const [x,z]=pos(s,d)
        box(x,B.base+y+h/2,z,t,h,w,yaw,c)
      }
      const grade=(s,d)=>ground(...pos(s,d))-B.base
      const pt=(s,d,y)=>{const [x,z]=pos(s,d);return [x,B.base+y,z]}
      // Follow every edge of the surveyed perimeter, including the rear jog.
      for(let n=0;n<p.length;n++){
        const [u,v]=p[n],[m,k]=p[(n+1)%p.length],len=Math.hypot(m-u,k-v)
        if(len<.01||Math.max(v,k)<1.3)continue
        const [x,z]=pos((u+m)/2,(v+k)/2)
        box(x,B.base+(H-1.2)/2,z,len,H+1.2,.2,yaw+Math.atan2(m-u,k-v),wall)
        if(len<4)continue
        for(let j=0,N=Math.floor(len/3.6);j<N;j++){
          const f=(j+.5)/N,[wx,wz]=pos(u+(m-u)*f,v+(k-v)*f)
          for(const y of house?[1,4.05]:[3.7,6.8]){
            const pane=(dy,w,h,t,c)=>box(wx,B.base+y+dy,wz,w,h,t,yaw+Math.atan2(m-u,k-v),c)
            pane(.65,1.7,1.5,.26,white);pane(.65,1.53,1.34,.28,glass);pane(.65,.06,1.4,.3,white)
          }
        }
      }
      for(const [l,u] of [[-r,door-.86],[door+.86,r]])slab((l+u)/2,0,-1.2,u-l,.22,3.72,house?wall:brick)
      slab(0,0,2.52,width,.22,H-2.52,wall)
      slab(0,L/2,2.56,width,L,.18,white)
      for(const side of [-1,1]){
        slab(door+side*.86,.38,-.65,.15,.92,3.2,house?white:brick)
        slab(door+side*.79,.81,-.6,.12,.1,3.12,white)
      }
      slab(door,.8,2.18,1.62,.09,.34,glass)
      const pane=(s,y,w,n)=>{
        slab(s,-.16,y,w,.13,2.04,white)
        slab(s,-.235,y+.09,w-.16,.045,1.85,glass)
        for(let k=1;k<n;k++)slab(s-w/2+k*w/n,-.28,y,.075,.08,2,white)
        slab(s,-.29,y+.81,w,.06,.078,white)
        slab(s,-.28,y-.06,w+.08,.26,.1,white)
      }
      if(house){
        for(const y of [.78,3.82])for(const s of [-3.25,0,3.25])if(y>3||s>door+1)pane(s,y,1.87,2)
        for(let y=.16;y<H;y+=.19)slab(1.2,-.115,y,width-2.4,.02,.018,'#a99f90')
        slab(door,-.52,2.68,2.3,1.36,.18,white)
        const A=pt(-5.14,-.4,H),C=pt(5.14,-.4,H),D=pt(5.14,13,H),E=pt(-5.14,13,H)
        const F=pt(0,4.6,height),G=pt(0,8,height)
        for(const face of [[A,C,F],[C,D,F],[D,G,F],[D,E,G],[E,A,G],[A,F,G]])tri(...face,'#696866',true)
        slab(0,6.3,H-.18,10.3,13.45,.21,white)
        for(let n=0;n<46;n++){
          const s=-2.1+n*.15,g=grade(s,-10.8)
          slab(s,-10.8,g-.12,.146,.09,1.68,n%3?'#ae7957':'#bb8964')
          slab(s,-10.8,g+1.81,.16,.13,.08,'#966143')
          for(let k=0;k<4;k++)for(const sign of [-1,1])
            slab(s+sign*(k-1.5)*.035,-10.8,g+1.55+k*.064,.045,.055,.07,'#b18060')
          if(n%9===0)slab(s,-10.8,g-.1,.14,.17,2,'#845337')
        }
      }else{
        for(const y of [3.28,6.38]){
          for(const s of [-3.55,3.55])pane(s,y,3.64,3)
          pane(0,y,1.87,1)
        }
        for(const s of [-r+.24,r-.24])slab(s,-.34,2.48,.5,.71,6.8,white)
        for(const s of [-1.22,1.28,4.03]){
          slab(s,-.14,-.5,2.37,.08,2.92,'#d2d1cd')
          for(let k=1;k<6;k++)slab(s,-.19,.4*k,2.37,.035,.028,'#9e9d97')
        }
        for(const y of [2.48,8.84,9.32])slab(0,-.34,y,width+.12,.76,.24,white)
        slab(0,L/2,H-.12,width,L,.21,'#d7d4c8')
        for(const s of [-r,r])slab(s,L/2,H,.17,L,.42,white)
        slab(0,L,H,width,.17,.42,white)
        slab(0,1.55,H,1.26,1.5,1.45,wall)
        slab(1,21,H,6,5,.85,wall)
        for(let k=0;k<6;k++)slab(4.25,18+k*1.16,H+.18,2.2,1.1,.12,'#414d61')
      }
      const reach=house?11.4:5.95
      for(let k=0;k<24;k++){
        const d=-(k+.5)*reach/24
        for(const [s,w,c] of house?[[door,2.08,'#b3a695'],[1.28,6.8,'#64543d']]:
          [[-3.66,4.9,'#bcb6ab'],[.04,2.4,'#78664c'],[3.72,4.88,'#bdb6aa']])
          slab(s,d,grade(s,d)-.105,w,reach/24+.015,.13,c)
      }
      // Batch tapered wood and leaf sprays separately so the forks remain
      // continuous even in gaps between the evergreen boughs.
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
        for(let k=0;k<21;k++){
          const u=Math.cos(k*2.4),v=Math.sin(k*2.4),f=k/21,R=h*(.195-.13*f)
          const y=g+h*(.39+.55*f),fork=pt(s+u*R*.68,d+v*R*.68,y-.05*h)
          if(k<6)limb(pt(s,d,g+.33),pt(s+u*rad*2.6,d+v*rad*2.6,g-.05),rad*.81)
          limb(pt(s,d,y-.15*h),fork,rad*(.51-.2*f))
          for(const side of [-1,1]){
            const U=s+R*(u-side*v*.41),V=d+R*(v+side*u*.41),Y=y+side*.029*h
            limb(fork,pt(U,V,Y),rad*.14)
            const size=h*(.092-.036*f+.016*Math.sin(k))
            spray(U,V,Y,size,k)
            spray(U+u*size*.55,V+v*size*.55,Y+size*.33,size*.67,k+4)
          }
        }
        spray(s,d,g+h*.96,h*.075,2)
      }
      for(let k=0;k<18;k++){
        const s=house?-1.65+k*.33:Math.sin(k*2.4)*.63,d=house?-9.85:-2.6-k*.13
        spray(s,d,grade(s,d)+.28,.48+.11*Math.cos(k),k)
      }
      function batch(matrices,geometry,color){
        const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({color}),matrices.length)
        matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
        mesh.instanceMatrix.needsUpdate=true
        parent.add(mesh)
      }
      batch(wood,new T.CylinderGeometry(.29,1,1,7),'#625040')
      const geo=new T.IcosahedronGeometry(1,0)
      foliage.forEach((list,i)=>batch(list,geo,['#345134','#527041','#687e43'][i]))
    }
    replaceDefault(cell,h,{id,height,draw,blockedAt})
  }
}
