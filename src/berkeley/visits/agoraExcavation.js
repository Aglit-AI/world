// Shared rendering primitives for the five open archaeological surfaces to the
// west of the Agora. Individual precincts own all plans and masonry layouts.
// The existing agoragarden paving and referenced tree locations remain intact.
import {handmade} from '../handmade.js'
const {cos,sin,hypot,abs,PI}=Math

export function excavate(data,frame,i,j,site,build){
  if(i!==9271||j!==6321)return
  const {id,name,center,bearing,outline,rooms,entries}=site
  const [X,Z]=frame.position(...center)
  const cellKey=Math.floor(X/128)+','+Math.floor(Z/128)
  const cell=data.cells.get(cellKey)??{houses:[],roads:[],rails:[],trees:[],sites:[]}
  const C=cos(bearing),S=sin(bearing)
  const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S]
  function inside(x,z){
    let ok=false
    for(let k=0,l=outline.length-1;k<outline.length;l=k++){
      const [a,b]=outline[k],[u,v]=outline[l]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)ok=!ok
    }
    return ok
  }
  for(const group of data.cells.values())for(const h of group.houses){
    if(h.campusArt?.id===id||inside(...local(h.x,h.z)))return
  }
  const rim=outline.map(p=>world(...p))
  const area=outline.reduce((sum,[x,z],k)=>{
    const [u,v]=outline[(k+1)%outline.length]
    return sum+x*v-z*u
  },0)/2
  if(area<0)rim.reverse()
  const radius=Math.max(...outline.map(v=>hypot(...v)))
  function covered(u,v){return abs(u-X)<radius&&abs(v-Z)<radius&&inside(...local(u,v))}
  for(const c of data.cells.values()){
    const keep=([x,z,kind])=>kind==='mapped'||!covered(x,z)
    if(c.trees?.some(p=>!keep(p)))c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
  if(data.mask){
    const before=data.mask.paving
    data.mask.paving=(u,v,...a)=>covered(u,v)||before?.(u,v,...a)
  }
  const planRooms=rooms.map(([name,x,z,w,d,polygon],k)=>({id:id+'-r'+k,name,x,z,w,d,
    kind:'hall',...(polygon?{polygon}: {})}))
  const doors=entries.map(([x,z,width,yaw],k)=>{
    const [u,v]=world(x,z)
    return {x:u,z:v,width,length:width,normal:yaw-bearing,thresholdDepth:.1,primary:k===0}
  })
  const plan={id:'PT',floorLabel:'PT',building:id,revision:1,y:0,rooms:planRooms,
    doors:entries.map(([x,z,w,yaw])=>[x,z,w,yaw]),windows:[],links:[],furniture:[],
    trainingEligible:false,features:entries.map(([x,z],k)=>({id:id+'-'+k,kind:'exit',
      x,z,name,publicEntry:true,outdoors:true,to:[]})),footprints:[]}
  const plans=[plan],obstacles=[],pieces=[],contacts=[]
  let seed=+id.slice(1)
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  // All heights are relative to the game terrain under this individual stone.
  function block(x,z,w,d,h,base=0,r=0,t=site.palette[0],type=0,wear=.06,solid=true){
    if(w<.005||d<.005||h<.005)return
    pieces.push({x,z,w,d,h,base,r,t,type,wear})
    if(!solid||base+h<.11)return
    const a=cos(r),b=sin(r)
    contacts.push({x,z,w,d,h,base,r,a,b})
    if(base+h<.31)return
    obstacles.push([x,base,z,w,h,d])
    plan.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(
      ([u,v])=>[x+a*w*u/2-b*d*v/2,z+b*w*u/2+a*d*v/2])})
  }
  const pick=(palette=site.palette)=>palette[Math.floor(rand()*palette.length)]
  function course(x1,z1,x2,z2,width,rows=1,height=.32,palette=site.palette,broken=0){
    const L=hypot(x2-x1,z2-z1),r=Math.atan2(z2-z1,x2-x1)
    const u=cos(r),v=sin(r)
    for(let row=0;row<rows;row++){
      for(let start=0;start<L-.04;){
        let length=Math.min(L-start,.57+rand()*.89)
        if(L-start-length<.3)length=L-start
        const at=start+length/2
        if(!row||rand()>=broken){
          const w=width*(.92+.11*rand()),s=(rand()-.5)*width*.1
          block(x1+u*at-v*s,z1+v*at+u*s,length-.012,w,
            height*(1.03+rand()*.14),row*height-.035,r+(rand()-.5)*.034,pick(palette),0,.09)
        }
        start+=length
      }
    }
  }
  function drum(x,z,r,h,base=0,t=pick(),flutes=0){
    block(x,z,r*2,r*2,h,base,0,t,flutes||1,.033)
  }
  function rubble(x,z,w,d,n){
    for(let k=0;k<n;k++){
      const a=x+(rand()-.5)*w,b=z+(rand()-.5)*d
      if(!inside(a,b))continue
      const l=.046+rand()**2*.29
      block(a,b,l,l*(.5+rand()*.49),l*(.29+rand()*.34),.028,rand()*PI,pick(),0,.185,false)
    }
  }
  function path(x,z,w,d,r=0,t='#cbb691'){
    const nx=Math.ceil(w/1.5),nz=Math.ceil(d/1.5)
    for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
      const u=((a+.5)/nx-.5)*w,v=((b+.5)/nz-.5)*d
      block(x+u*cos(r)-v*sin(r),z+v*cos(r)+u*sin(r),w/nx,d/nz,.065,-.01,r,t,-1,0,false)
    }
  }
  build({block,course,drum,path,rubble,pick,rand})
  let ground
  function level(x,z){return ground(...world(x,z))}
  function at(p,x,z){return abs((x-p.x)*p.a+(z-p.z)*p.b)<=p.w/2&&abs((z-p.z)*p.a-(x-p.x)*p.b)<=p.d/2}
  const art={...handmade,id,door:doors[0],plans,entryId:id+'-0',approach:8,
    wall(){},splitContact:()=>true,
    roof(h,top){
      h.faces.length=0
      // Open sky. Keep the generic cover safely under all surrounding grades.
      const y=h.base-50
      return {clipped:true,height:()=>y,contactBounds:{underside:y-.3,top:y}}
    },
    walkAt(u,v){
      if(!ground||!covered(u,v))return
      const [x,z]=local(u,v)
      let y=ground(u,v)+.06
      for(const p of contacts)if(p.base+p.h<=.34&&at(p,x,z))y=Math.max(y,level(p.x,p.z)+p.base+p.h)
      return y
    },
    blockedAt(u,v){
      if(abs(u-X)>radius+1||abs(v-Z)>radius+1)return false
      const [x,z]=local(u,v)
      return contacts.some(p=>p.base+p.h>.42&&at(p,x,z))
    },
    mapAt(u,v,y){
      if(!ground||!covered(u,v))return
      const feet=y+ground(doors[0].x,doors[0].z)-ground(u,v)
      if(feet< -1.2||feet>3.4)return
      const [x,z]=local(u,v)
      const room=planRooms.find(p=>x>=p.x&&x<=p.x+p.w&&z>=p.z&&z<=p.z+p.d)
      if(!room)return
      return {name,id:'PT',room:room.name,plans,x,z,planAngle:bearing,obstacles,outline:true}
    },
    interior(h,kit){
      ground=kit.ground
      for(const d of doors)h.doors.push({...d,y:ground(d.x,d.z)+.06})
      const {offset,store,solid}=kit
      if(!offset||!store)return
      for(const p of contacts){
        const [u,v]=world(p.x,p.z),base=offset.y+ground(u,v)+p.base
        store.add(solid(offset.x+u,offset.z+v,p.w/2,p.d/2,-bearing-p.r,
          base-.14,base+p.h,'smooth',{noGrip:true,stair:p.base+p.h<=.34}))
      }
    },
    drawElevation(h,{i,parent,T}){
      if(i!==0||!ground)return true
      const positions=[],colors=[],indices=[]
      let pattern=+id.slice(1)
      const noise=()=>((pattern=Math.imul(pattern,16807)>>>0)/4294967296)
      function triangle(a,b,c,tint){
        const k=positions.length/3,shade=.94+noise()*.085
        indices.push(k,k+1,k+2)
        for(const p of [a,b,c]){
          positions.push(...p)
          const f=shade*(.93+noise()*.1)
          colors.push(tint.r*f,tint.g*f,tint.b*f)
        }
      }
      for(const p of pieces){
        const {x,z,w,d,r,type,wear,h,base}=p
        const tint=new T.Color(p.t).multiplyScalar(type===-1?1:.81+noise()*.28)
        const y=level(x,z)+base
        const point=(a,b,h)=>[x+a*cos(r)-b*sin(r),h,z+a*sin(r)+b*cos(r)]
        if(type===-1){
          const quad=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>{
            const q=point(a*w/2,b*d/2,0)
            q[1]=level(q[0],q[2])+h+base
            return q
          })
          triangle(quad[0],quad[1],quad[2],tint);triangle(quad[0],quad[2],quad[3],tint)
          continue
        }
        const q=[],ch=Math.min(w,d)*(.045+wear*noise())
        if(type>0){
          const n=type===1?24:type*3
          for(let j=0;j<n;j++){
            const a=-j*PI*2/n,t=type>1&&j%3!==0?.929:1
            q.push([w/2*t*cos(a),d/2*t*sin(a)])
          }
        }else q.push([-w/2+ch,-d/2],[-w/2,-d/2+ch],[-w/2,d/2-ch],
          [-w/2+ch,d/2],[w/2-ch,d/2],[w/2,d/2-ch],[w/2,-d/2+ch],[w/2-ch,-d/2])
        const rings=[[],[],[]],apex=point(0,0,y+h)
        for(const [a,b] of q){
          const f=wear*noise(),e=Math.min(h*.28,ch*.8)
          const Y=y+h*(1-f)
          rings[0].push(point(a,b,y-(base<.06?.16:.035)))
          rings[1].push(point(a*(1-f*.26),b*(1-f*.26),Y-e))
          rings[2].push(point(a*(1-f),b*(1-f),Y))
        }
        for(let n=0;n<q.length;n++){
          const m=(n+1)%q.length
          triangle(apex,rings[2][n],rings[2][m],tint)
          for(let j=0;j<2;j++){
            const a=rings[j],b=rings[j+1]
            triangle(a[n],a[m],b[m],tint)
            triangle(a[n],b[m],b[n],tint)
          }
        }
      }
      const geometry=new T.BufferGeometry()
      geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      geometry.setIndex(indices);geometry.computeVertexNormals()
      const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide})
      const mesh=new T.Mesh(geometry,material)
      mesh.position.set(X,0,Z);mesh.rotation.y=-bearing;mesh.receiveShadow=true
      parent.add(mesh)
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        geometry.dispose();material.dispose()
      })
      return true
    }}
  if(!data.cells.has(cellKey))data.cells.set(cellKey,cell)
  cell.houses.push({...handmade,name,x:X,z:Z,rim:[rim],size:abs(area),height:site.height,
    anchor:doors[0],radius,lift:0,shape:'flat',levels:1,pitched:false,unknown:false,
    tile:site.palette[0],colour:site.palette[1],campusArt:art,doors:[]})
}
