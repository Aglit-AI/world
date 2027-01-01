// Cedar St. OSM 826280058 / 826280064, Google aerial 37.87931,-122.264 z20,
// March 2025 Street View north from 37.879105,-122.26398.
// Side/rear openings, heights, planting species and screened west entry inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,w,L] of [
    ['826280058',37.879228,-122.263868,7.8,11.2],
    ['826280064',37.8792228,-122.26403875,8.55,14.2]
  ]){
    const west=id==='826280064',yaw=.091,c=Math.cos(yaw),s=Math.sin(yaw)
    const [X,Z]=frame.position(lat,lon)
    const pos=(u,d)=>[X+c*u-s*d,Z-s*u-c*d]
    const local=([x,z])=>[c*(x-X)-s*(z-Z),-s*(x-X)-c*(z-Z)]
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const p=h.rim[0].map(local),xs=p.map(v=>v[0]),ds=p.map(v=>v[1])
      if(Math.abs(Math.min(...xs)+w/2+(west?1.2:0))<1.3&&Math.abs(Math.max(...xs)-w/2)<1.2&&
         Math.abs(Math.min(...ds))<1.2&&Math.abs(Math.max(...ds)-L)<1.4)matches.push({cell,h,p})
    }
    if(matches.length!==1)continue
    const [{cell,h,p}]=matches
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
       h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.interior||h.rooms?.length||h.doors?.length||
       h.reconstruction||h.front?.entrance!=null||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const H=west?6.65:7.65,r=w/2,door=west?3.27:-2.72,landing=west?.85:1.48
    const recess=west?1.65:1.75,front=west?0:.98
    const trees=west?[[.2,-3.5,6.5],[-3.45,-4.7,3.1]]:[]
    const walls=[]
    // Break the front at the porch. All other sides follow the stock ring.
    for(let n=0;n<p.length;n++){
      const [a,b]=p[n],[e,f]=p[(n+1)%p.length]
      if(Math.max(b,f)<1.5||Math.hypot(e-a,f-b)<.025)continue
      walls.push([a,b,e,f])
    }
    const left=door-.66,right=door+.66
    walls.push([-r,front,left,front],[left,front,left,recess],[left,recess,right,recess],
      [right,recess,right,front],[right,front,r,front])
    if(!west)walls.push([-1.55,0,r,0],[-1.55,0,-1.55,front])
    function blockedAt(x,z){
      const [u,d]=local([x,z])
      if(trees.some(([a,b])=>Math.hypot(u-a,d-b)<.22))return true
      if(d<front&&d>front-3.4&&Math.abs(Math.abs(u-door)-.87)<.14)return true
      return walls.some(([a,b,e,f])=>{
        const du=e-a,dd=f-b,t=Math.max(0,Math.min(1,((u-a)*du+(d-b)*dd)/(du*du+dd*dd)))
        return Math.hypot(u-a-t*du,d-b-t*dd)<.14
      })
    }
    function draw(B,{box,tri,ground,T,parent}){
      const wall=west?'#e8e1cc':'#f7f3e8',trim='#fff9e9',glass='#475665',roof='#55555a'
      const point=(u,d,y)=>{const [x,z]=pos(u,d);return [x,B.base+y,z]}
      const grade=(u,d)=>ground(...pos(u,d))-B.base
      function block(u,d,y,width,depth,height,color){
        box(...point(u,d,y+height/2),width,height,depth,yaw,color)
      }
      function panel(a,b,e,f,y,height,depth,color){
        box(...point((a+e)/2,(b+f)/2,y+height/2),Math.hypot(e-a,f-b),height,depth,yaw+Math.atan2(f-b,e-a),color)
      }
      for(const [a,b,e,f] of walls){
        const len=Math.hypot(e-a,f-b)
        panel(a,b,e,f,-1.5,H+1.5,.18,wall)
        if(Math.max(b,f)<2||len<3)continue
        const count=Math.floor(len/3)
        for(let k=0;k<count;k++)for(const y of [1.85,4.85]){
          const u=a+(e-a)*(k+.5)/count,d=b+(f-b)*(k+.5)/count
          const m=(e-a)/len*.55,n=(f-b)/len*.55
          panel(u-m,d-n,u+m,d+n,y,1.44,.22,trim)
          panel(u-m*.89,d-n*.89,u+m*.89,d+n*.89,y+.08,1.28,.24,glass)
          panel(u-m,d-n,u+m,d+n,y+.84,.05,.26,trim)
        }
      }
      function windowBay(u,d,y,width,panes){
        block(u,d-.13,y,width,.1,1.61,glass)
        for(let n=0;n<=panes;n++)block(u-width/2+n*width/panes,d-.2,y,.052,.08,1.61,trim)
        for(const h of [0,.91,1.58])block(u,d-.2,y+h,width+.1,.09,.06,trim)
        block(u,d-.22,y-.1,width+.24,.27,.1,'#bcb6a8')
      }
      for(const y of [1.94,4.9]){
        windowBay(west?-1.25:1.94,0,y,west?4.35:2.93,west?5:6)
        if(!west)windowBay(-.76,0,y,.52,2)
      }
      windowBay(door,front,4.9,west?1.1:.82,3)
      block(door,recess-.11,landing,1.21,.08,2.24,'#664532')
      block(door,recess-.16,landing+1.38,.88,.04,.67,glass)
      block(door,front,landing+2.38,1.36,.2,H-landing-2.38,wall)
      if(!west)for(let n=0;n<16;n++){
        const a=Math.PI*n/16,b=Math.PI*(n+1)/16
        const arch=(t,top)=>point(door+.66*Math.cos(t),front-.11,landing+1.72+(top?.67:.66*Math.sin(t)))
        tri(arch(a,false),arch(b,false),arch(a,true),wall,true)
        tri(arch(b,false),arch(b,true),arch(a,true),wall,true)
      }
      block(door,(front+recess)/2,-.75,1.52,recess-front+.08,landing+.75,wall)
      const steps=west?6:10,run=.31*steps,low=grade(door,front-run)
      for(let n=0;n<steps;n++){
        const d=front-(n+.5)*.31,y=landing-(landing-low)*n/steps
        block(door,d,low-.27,1.62,.32,y-low+.27,west?'#96877b':'#a05442')
        for(const side of [-1,1])block(door+.87*side,d,low-.3,.19,.32,y-low+.69,wall)
      }
      block(0,L/2,H-.22,w+.3,L+.32,.24,roof)
      if(west){
        const a=point(-r-.39,-.45,H),b=point(r+.39,-.45,H),e=point(r+.39,L+.4,H),f=point(-r-.39,L+.4,H)
        const g=point(0,1.4,H+1.85),k=point(0,L-3.4,H+1.85)
        for(const face of [[a,b,g],[b,e,k],[b,k,g],[e,f,k],[f,a,g],[f,g,k]])tri(...face,roof,true)
        block(-r-.5,7.95,H-.19,1.38,6.4,.22,roof)
        block(door,-.74,3.58,2.24,1.7,.19,roof)
        for(const u of [door-.95,door+.95])block(u,-1.42,-.25,.16,.16,3.85,trim)
      }else{
        for(const u of [-r,r])block(u,L/2,H,.19,L,.39,wall)
        for(const d of [0,L])block(0,d,H,w,.19,.39,wall)
        tri(point(-1.55,0,H+.37),point(1.18,0,H+.95),point(r,0,H+.37),wall,true)
        block(1.94,-.52,6.67,3.42,1,.1,'#e8debf')
        for(let n=0;n<19;n++)block(.32+n*.18,-1,6.51,.18,.08,.19,n%2?trim:'#967365')
      }
      // Segmented garden paving follows the local slope.
      for(let n=0;n<10;n++){
        const d=front-run-.38-.76*n
        if(d< -8.2)break
        block(door,d,grade(door,d)-.068,1.64,.74,.09,'#bfb9aa')
      }
      function oval(u,d,y,x,h,z,color){
        const mesh=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color}))
        mesh.position.set(...point(u,d,y));mesh.scale.set(x,h,z);parent.add(mesh)
      }
      for(let n=0;n<16;n++){
        const u=west?-4+n*.36:-4.55,d=west?-5.65:-1-n*.39
        oval(u,d,grade(u,d)+.4,.39,.52,.41,n%2?'#586e32':'#506331')
        if(west)block(u,-6.92,grade(u,-6.92)-.1,.37,1.91,.13,'#74904c')
      }
      for(const [u,d,h] of trees){
        const y=grade(u,d)
        function limb(a,b,r){
          const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A)
          const mesh=new T.Mesh(new T.CylinderGeometry(r*.51,r,D.length(),7),new T.MeshLambertMaterial({color:'#68513d'}))
          mesh.position.copy(A).addScaledVector(D,.5)
          mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());parent.add(mesh)
        }
        const at=(a,t,l)=>point(u+l*Math.cos(a),d+l*Math.sin(a),y+h*t)
        limb(at(0,-.05,0),at(0,.72,0),h*.039)
        for(let n=0;n<12;n++){
          const a=n*2.4,t=.31+n*.032,l=h*(.25-.008*n)
          if(n<5)limb(at(a,.09,0),at(a,-.012,.43),.105)
          limb(at(a,t,0),at(a,t+.22,l),.085)
          for(const side of [-1,1]){
            const angle=a+side*.35
            limb(at(a,t+.22,l),at(angle,t+.31,l*1.22),.041)
            oval(u+l*Math.cos(angle),d+l*Math.sin(angle),y+h*(t+.28),h*.147,h*.135,h*.15,
              h<4?(n%2?'#803f36':'#692f35'):['#586e33','#707e39','#485e31'][n%3])
          }
        }
      }
    }
    replaceDefault(cell,h,{id,height:H+(west?1.85:.95),draw,blockedAt})
  }
}
