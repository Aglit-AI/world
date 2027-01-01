// OSM 826209423/4. Google aerial and March 2025 Street View looking south
// from 37.8771346,-122.2592714 and west from 37.8770013,-122.2586823.
// Rear bays, heights, planting species and grade transitions inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const east of [false,true]){
    const id=east?'826209424':'826209423'
    const [X,Z]=east?frame.position(37.877026,-122.2591064):frame.position(37.8770094,-122.2592986)
    const yaw=.159,c=Math.cos(yaw),s=Math.sin(yaw)
    const world=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
    const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const p=h.rim[0].map(local),x=p.map(a=>a[0]),z=p.map(a=>a[1])
      if(Math.abs(Math.min(...x))<1.15&&Math.abs(Math.min(...z))<1.15&&
         Math.abs(Math.max(...x)-(east?18.4:12.46))<1.35&&Math.abs(Math.max(...z)-(east?23.1:20.9))<1.35)hits.push({cell,h,p})
    }
    if(hits.length!==1)continue
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
       h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
       h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
       h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const H=east?9.6:6.85,height=H+(east?1.55:2.1)
    const trees=east?[[22,12,7],[16,17,9]]:[[9.5,-4.1,12]]
    const entry=([x,z])=>east?Math.abs(z-8.85)<.94&&x>12.8:Math.abs(x-6.2)<1.34&&z<1.4
    function blockedAt(x,z){
      const [u,v]=local([x,z])
      if(entry([u,v]))return false
      if(trees.some(([a,b])=>Math.hypot(a-u,b-v)<.24))return true
      if(east&&Math.abs(Math.abs(v-8.85)-1.37)<.14&&u>14&&u<17.7)return true
      let inside=false
      p.forEach(([a,b],n)=>{
        const [m,k]=p[(n+1)%p.length]
        if((b>v)!==(k>v)&&u<a+(v-b)*(m-a)/(k-b))inside=!inside
      })
      return inside
    }
    function draw(B,{T,parent,box,ground,tri}){
      const wall=east?'#dabc7e':'#c5a384',trim=east?'#ecd9af':'#f0e7d7',wood='#503c30',iron='#343537'
      const tile=east?'#a55036':'#45474c',glass='#46535b'
      const pt=(u,v,y)=>{const [x,z]=world(u,v);return [x,B.base+y,z]}
      const grade=(u,v)=>ground(...world(u,v))-B.base
      const slab=(u,v,y,w,d,t,color,a=0)=>box(...pt(u,v,y+t/2),w,t,d,yaw+a,color)
      const face=(a,b,c,col)=>tri(pt(...a),pt(...b),pt(...c),col,true)
      function panel(a,b,c,d,col){face(a,b,c,col);face(a,c,d,col)}
      function hip(x,z,w,d,y,r){
        const A=[x,z,y],B=[x+w,z,y],C=[x+w,z+d,y],D=[x,z+d,y]
        const k=Math.min(w,d)*.44,M=[x+k,z+k,y+r],N=[x+w-k,z+d-k,y+r]
        if(w<d)M[0]=N[0]=x+w/2
        else M[1]=N[1]=z+d/2
        if(w<d){face(A,B,M,tile);panel(B,C,N,M,tile);face(C,D,N,tile);panel(D,A,M,N,tile)}
        else{panel(A,B,N,M,tile);face(B,C,N,tile);panel(C,D,M,N,tile);face(D,A,M,tile)}
        slab(x+w/2,z+d/2,y-.16,w,d,.16,east?wood:trim)
      }
      function pane(u,v,a,y,w,t,cols){
        const bar=(q,b,width,high,depth,color)=>slab(u+Math.cos(a)*q,v-Math.sin(a)*q,b,width,depth,high,color,a)
        const frame=east?wood:trim
        bar(0,y,w,t,.29,frame);bar(0,y+.09,w-.17,t-.18,.31,glass)
        for(let n=1;n<cols;n++)bar(w*(n/cols-.5),y,.065,t,.34,frame)
        bar(0,y+t*.61,w,.055,.35,frame);bar(0,y-.07,w+.17,.09,.42,trim)
      }
      const contour=p.slice()
      if(Math.hypot(...contour[0].map((q,k)=>q-contour.at(-1)[k]))<.01)contour.pop()
      for(const f of T.ShapeUtils.triangulateShape(contour.map(([x,z])=>new T.Vector2(x,z)),[])){
        for(const y of [H-.02,east?1:.38]){
          const [a,b,c]=f.map(n=>[...contour[n],y])
          face(a,b,c,y>2?tile:'#91877c')
        }
      }
      p.forEach(([x,z],n)=>{
        const [m,k]=p[(n+1)%p.length],L=Math.hypot(m-x,k-z)
        if(L<.015)return
        const a=Math.atan2(z-k,m-x),u=(m+x)/2,v=(k+z)/2
        const edge=(lo,hi,y,t,color=wall,d=.19)=>slab(x+(m-x)*(lo+hi)/2,z+(k-z)*(lo+hi)/2,y,L*(hi-lo),d,t,color,a)
        const front=east?u>13.3&&u<14.9&&Math.min(z,k)<8.3&&Math.max(z,k)>8.3:Math.max(z,k)<.8&&L>8
        const bottom=Math.min(-1,grade(x,z)-.2,grade(m,k)-.2)
        if(front){
          const center=east?(8.85-z)/(k-z):(6.2-x)/(m-x),r=(east?.92:1.98)/L
          edge(0,center-r,bottom,H-bottom);edge(center+r,1,bottom,H-bottom)
          const lintel=east?4:6.25
          edge(center-r,center+r,lintel,H-lintel)
          edge(center-r,center+r,bottom,(east?1:.38)-bottom,trim)
        }else edge(0,1,bottom,H-bottom)
        edge(0,1,H-.19,.17,trim,.3)
        if(!east&&front||east&&u>17&&L>4||L<2.3)return
        const count=Math.max(1,Math.floor(L/3.3))
        for(let l=0;l<count;l++){
          const f=(l+.5)/count
          for(const y of east?[1.45,4.64,7.55]:[1,4.22]){
            if(front&&y<4)continue
            pane(x+(m-x)*f,z+(k-z)*f,a,y,east?.94:1.56,1.49,2)
          }
        }
      })
      if(!east){
        hip(-.4,-.45,13.26,16.8,H,2.1);hip(3.65,14,9.1,7.3,H,1.3)
        for(const x of [2.46,9.96])for(const y of [1,4.21]){
          pane(x,0,0,y,2.88,1.65,3)
          for(const side of [-1,1])for(let n=0;n<3;n++)slab(x+side*(1.55+n*.16),-.125,y,.145,.09,1.65,trim)
        }
        for(const x of [4.24,8.18]){
          slab(x,.56,.38,.18,1.25,5.95,wall)
          slab(x,-.54,.36,.25,.25,2.94,trim)
          slab(x,-.54,2.96,.38,.38,.23,trim)
        }
        slab(6.21,1.17,.35,4,.19,6,wall)
        for(const y of [.38,3.7])pane(6.21,1.08,0,y,2.7,2.31,5)
        slab(6.21,.15,3.22,4.35,2.1,.44,wall)
        slab(6.21,-.88,4.53,4.4,.07,.065,iron)
        for(let n=0;n<27;n++)slab(4.07+n*.165,-.88,3.65,.029,.04,.9,iron)
        const foot=grade(6.21,-1.48)
        for(let n=0;n<3;n++){
          const top=foot+(.38-foot)*(n+1)/4
          slab(6.21,-1.26+n*.35,Math.min(foot,top)-.25,2.78,.36,top-Math.min(foot,top)+.25,trim)
        }
        face([3.3,1,7.22],[9.1,1,7.22],[6.2,1,8.77],wall)
        for(const side of [-1,1])panel([6.2,.82,8.85],[6.2,5,8.85],[6.2+side*3,5,7.23],[6.2+side*3,.82,7.23],tile)
        pane(6.2,1,0,7.35,1.46,.72,3)
      }else{
        hip(-.22,-.21,4.16,10.43,H,1.16)
        hip(1.36,9.89,8.24,13.12,H,1.31)
        hip(7.67,.28,10.92,7.18,H,1.55)
        // Pale flat roof behind the notch, red tile over the entry.
        slab(6.52,7.22,H-.03,5.54,5.68,.08,'#d7c9b5')
        hip(9.26,7.18,5.13,3.48,H,.74)
        for(const z of [2.13,4.7])pane(18.38,z,Math.PI/2,5.12,.97,1.72,2)
        pane(18.38,3.42,Math.PI/2,1.12,4.15,3.13,6)
        slab(18.45,3.42,4.25,.45,4.65,.18,trim)
        slab(12.94,8.85,1,.2,2,3,wood);pane(13.07,8.85,Math.PI/2,1,1.58,2.3,3)
        for(const side of [-1,1]){
          slab(13.56,8.85+side*.92,1,1.23,.16,2.99,trim)
          slab(15.74,8.85+side*1.37,0,3.84,.24,1.24,wall)
        }
        for(let n=0;n<18;n++){
          const arc=(k,r)=>[14.13,8.85+r*Math.cos(k*Math.PI/18),3+r*Math.sin(k*Math.PI/18)]
          const a=arc(n,.9),b=arc(n+1,.9)
          panel(a,b,[14.13,b[1],4.02],[14.13,a[1],4.02],wall)
          panel(arc(n,.79),arc(n+1,.79),b,a,trim)
          panel(a,b,[13,b[1],b[2]],[13,a[1],a[2]],trim)
        }
        slab(14.6,8.85,0,2.9,2.65,1,trim)
        const foot=grade(17.8,8.85)
        for(let n=0;n<6;n++){
          const top=foot+(1-foot)*(n+1)/7
          slab(17.63-n*.305,8.85,Math.min(foot,top)-.32,.31,2.55,top-Math.min(foot,top)+.32,'#afa599')
        }
      }
      const patch=(x,z,w,d,color)=>slab(x,z,grade(x,z)-.07,w,d,.096,color)
      for(let n=0;n<(east?10:3);n++){
        const x=east?18.16+n*.98:6.21,z=east?8.85:-1.95-n*.83
        patch(x,z,east?.965:2.34,east?1.92:.82,'#b8afa2')
        for(const side of [-1,1])patch(east?x:x+side*3.64,east?z+side*4:z,east?.98:4.8,east?5.96:.83,east?'#839452':'#66553e')
      }
      const bark=new T.MeshLambertMaterial({color:'#655344'})
      const leaves=[0x45592f,0x66773a,0x788847].map(color=>new T.MeshLambertMaterial({color}))
      const geo=new T.IcosahedronGeometry(1,0)
      function spray(x,z,y,r,n){
        const m=new T.Mesh(geo,leaves[n%3])
        m.position.set(...pt(x,z,y));m.scale.set(r,r*.84,r*.78);m.rotation.y=n*2.4;parent.add(m)
      }
      for(let n=0;n<24;n++){
        const x=east?18.6+n%6*.71:(n%2?2.6:9.82)+1.51*Math.cos(n*2.4)
        const z=east?8.32+(n%2?1:-1)*(1.53+.58*Math.sin(n*.72)**2):-1.78+.82*Math.sin(n*2.4)
        spray(x,z,grade(x,z)+.45,.38+.4*Math.cos(n)**2,n)
      }
      function limb(a,b,r,t){
        const start=new T.Vector3(...pt(...a)),end=new T.Vector3(...pt(...b)),axis=end.clone().sub(start)
        const m=new T.Mesh(new T.CylinderGeometry(t,r,axis.length(),7),bark)
        m.position.copy(start.lerp(end,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());parent.add(m)
      }
      for(const [x,z,h] of trees){
        const y=grade(x,z)
        limb([x,z,y-.17],[x+.16,z,y+h*.82],.25,.038)
        for(let n=0;n<12;n++){
          const a=n*2.4,u=Math.cos(a),v=Math.sin(a),r=h*(.225-n*.009)
          if(n<5)limb([x,z,y+.45],[x+.54*u,z+.54*v,y-.07],.135,.035)
          const joint=[x+u*r*.54,z+v*r*.54,y+h*(.42+n*.036)]
          limb([x+.075,z,y+h*(.26+n*.037)],joint,.087,.049)
          for(const side of [-1,1]){
            const tip=[x+r*u-side*v*.48,z+r*v+side*u*.48,joint[2]+h*.115]
            limb(joint,tip,.046,.014)
            limb(tip,[tip[0]+u*.41,tip[1]+v*.41,tip[2]+.64],.015,.004)
            spray(...tip,h*(east?.137:.075),n+(side+1))
          }
        }
      }
    }
    replaceDefault(cell,h,{id,height,draw,blockedAt})
  }
}
