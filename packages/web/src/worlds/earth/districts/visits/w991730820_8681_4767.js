// map-ref: w991730820, Ekeberg Pavilion, Dan Graham, 2013.
// Plan © OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/way/991730820
// https://ekebergparken.com/en/artworks/ekeberg-pavilion
// https://www.kak.net/bilder/natur/ekebergparken/ekebergparken067s.jpg
// One open bay on the chord, clear overhead glazing. Estimated dimensions,
// seams, roof ribs and grade. No hinged door, ticket desk or internal WC.
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'

const name='Ekeberg Pavilion',id='w991730820',entryId=id+'-southeast'
const source='https://ekebergparken.com/kunstverk/ekeberg-pavilion'
// Origin midway between mapped ends 9162903707 and 9162903700.
// Local +x follows the chord NE, +z faces the woodland path.
const yaw=Math.atan2(6.134,4.79),c=Math.cos(yaw),s=Math.sin(yaw)
const arc=[[-3.89,0],[-3.67,-1.13],[-3.07,-2.05],[-2.40,-2.73],[-1.52,-3.42],
  [-.56,-3.82],[.49,-3.92],[1.46,-3.76],[2.40,-3.29],[3.33,-2.46],
  [3.77,-1.53],[4,-.51],[3.89,0]]
const axis=1.63,width=1.42,left=axis-width/2,right=axis+width/2,H=2.76
const finite=(...v)=>v.every(Number.isFinite)
const contains=(a,b)=>arc.every(([x,z],i)=>{
  const [u,v]=arc[(i+1)%arc.length]
  return (u-x)*(b-z)-(v-z)*(a-x)>=-1e-6
})
export function apply(data,frame,key,i,j){
  if(i!==8681||j!==4767)return
  const [cx,cz]=frame.position(59.89874085,10.761613)
  if(!finite(cx,cz))return
  const world=(a,b)=>[cx+c*a+s*b,cz-s*a+c*b]
  const local=(a,b)=>[c*(a-cx)-s*(b-cz),s*(a-cx)+c*(b-cz)]
  const rim=arc.map(p=>world(...p)),[mx,mz]=world(0,-1.64)
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.rim?.[0]?.length)continue
    const points=h.rim[0].map(p=>local(...p))
    const X=points.map(p=>p[0]),Z=points.map(p=>p[1])
    if(Math.max(...X)<-4.1||Math.min(...X)>4.2||Math.max(...Z)<-4.1||Math.min(...Z)>.2)continue
    if(host||h.rim.length!==1||h.protected||h.authored||h.campusArt||h.model||h.reviewedShell||
       h.profile||h.lift||h.part||h.steps||h.tiered||h.residence||h.heritage||h.entry||h.booked||
       h.detailTier===1||h.tenants?.length||h.outlets?.length)return
    if(![arc[0],arc[6],arc[12]].every(([a,b])=>points.some(([x,z])=>Math.hypot(x-a,z-b)<1.25))
       ||points.some(([x,z])=>!finite(x,z)||Math.abs(x)>5||z>1||z< -5))return
    host=h
  }
  // A small curved civic way can disappear in z14 generalisation. Restore
  // the mapped ring only on an empty parcel, never over another candidate.
  if(!host){
    const k=key(mx,mz)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    const size=arc.reduce((sum,[a,b],i)=>{
      const [u,v]=arc[(i+1)%arc.length]
      return sum+(a*v-b*u)/2
    },0)
    host={x:mx,z:mz,size,category:'civic',lift:0,metadata:{},seed:547}
    data.cells.get(k).houses.push(host)
  }
  const art=pavilion(cx,cz,world,local)
  Object.assign(host,handmade,{name,rim:[rim],height:H,levels:1,shape:'flat',pitched:false,
    unknown:false,colour:'#adb3ae',tile:'#899894',anchor:art.door,campusArt:art,fittings:[]})
  if(data.mask){
    const paving=data.mask.paving
    data.mask.paving=function(x,z,...args){
      const [a,b]=local(x,z)
      return contains(a,b)||(Math.abs(a-axis)<=width/2&&b>=0&&b<=2)||paving?.call(this,x,z,...args)
    }
  }
}

function pavilion(cx,cz,world,local){
  const [dx,dz]=world(axis,0),door={id:entryId,x:dx,z:dz,normal:yaw,length:width,primary:true}
  const plan={id:'0',building:id,y:0,floorLabel:'Bakkeplan',revision:1,source,
    estimated:true,trainingEligible:false,mapOrigin:'generated-collision',
    rooms:[{id:'glass',name,kind:'room',x:-3.89,z:-3.92,w:7.89,d:3.92,visitRings:[arc]}],
    doors:[[axis,0,width,0]],doorIds:[entryId],features:[
      {id:entryId,kind:'exit',publicEntry:true,outdoors:true,x:axis,z:0,name:'Utgang til stien',to:[]}],
    glazingLines:[],footprints:[],furniture:[],windows:[],stairs:[],lifts:[]}
  const plans=[plan],panels=[],obstacles=[]
  function panel([x,z],[u,v]){
    const a=(x+u)/2,b=(z+v)/2,w=Math.hypot(u-x,v-z),t=Math.atan2(z-v,u-x)
    const nx=Math.sin(t)*.042,nz=Math.cos(t)*.042
    if(!finite(a,b,w,t)||w<=.05)throw Error('Ekeberg glass dimensions')
    panels.push({a,b,w,t,x,z,u,v})
    plan.glazingLines.push([x,z,u,v])
    plan.footprints.push({kind:'partition',points:[[x-nx,z-nz],[x+nx,z+nz],[u+nx,v+nz],[u-nx,v-nz]]})
    // Floor review takes unrotated obstacles. Subdivide oblique spans.
    const count=Math.abs(v-z)<.001?1:Math.ceil(w/.15)
    for(let n=0;n<count;n++){
      const f=(n+.5)/count
      obstacles.push([x+f*(u-x),0,z+f*(v-z),Math.abs(u-x)/count+2*Math.abs(nx),H,Math.abs(v-z)/count+2*Math.abs(nz)])
    }
  }
  for(let i=1;i<arc.length;i++)panel(arc[i-1],arc[i])
  for(const [l,r] of [[-3.89,-2.22],[-2.22,-.62],[-.62,left],[right,3.89]])panel([l,0],[r,0])
  let floor,terrain
  const at=(a,b)=>terrain(...world(a,b))
  const landing=[]
  // Use the exact two triangles of each strip when sampling walk height.
  function apron(x,z){
    const k=Math.max(0,Math.min(7,Math.floor(z*4))),a=(x-left)/width,b=z*4-k
    const [p,q]=landing[k],[r,t]=landing[k+1]
    return a<=b?p+(r-p)*b+(t-r)*a:p+(q-p)*a+(t-q)*b
  }
  return {id,entryId,door,approach:5.6,pitch:-.04,wall(){},splitContact:()=>true,
    components:[{id:'two-way-glass',glass:true,lightSource:false}],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      return panels.some(({a,b,w,t})=>{
        const X=x-a,Z=z-b,C=Math.cos(t),S=Math.sin(t)
        return Math.abs(X*C-Z*S)<w/2+.012&&Math.abs(X*S+Z*C)<.052
      })
    },
    walkAt(px,pz){
      if(!finite(floor))return
      const [x,z]=local(px,pz)
      if(contains(x,z))return floor
      if(z>0&&z<=2&&x>=left&&x<=right)return apron(x,z)
    },
    mapAt(px,pz,y){
      if(!finite(floor,y))return
      const [x,z]=local(px,pz),h=y+terrain(dx,dz)-floor
      if(z>=0||h<-.42||h>1.14||!contains(x,z))return
      return {name,building:id,id:plan.id,plans,x,z,room:name,planAngle:-yaw,
        obstacles,reviewObstacles:()=>obstacles,outline:true,estimated:true,trainingEligible:false}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      const heights=arc.map(p=>at(...p))
      for(let x=-3.75;x<4;x+=.5)for(let z=-3.75;z<=0;z+=.5)
        if(contains(x,z))heights.push(at(x,z))
      floor=Math.max(...heights,at(axis,0))+.055
      if(!finite(floor))throw Error('Ekeberg grade')
      for(let n=0;n<=8;n++){
        const z=n/4
        landing[n]=[left,right].map(x=>floor+(at(x,z)-floor)*n/8)
        if(!finite(...landing[n]))throw Error('Ekeberg approach grade')
      }
      if(!store||!offset)return
      const y=offset.y+floor
      for(const {a,b,w,t} of panels){
        const [x,z]=world(a,b)
        store.add(solid(offset.x+x,offset.z+z,w/2+.009,.046,yaw+t,y-.18,y+H,'wall',{noGrip:true}))
      }
      for(let n=0;n<8;n++){
        const [x,z]=world(axis,(n+.5)/4),h=[...landing[n],...landing[n+1]]
        store.add(solid(x+offset.x,z+offset.z,width/2,.125,yaw,
          offset.y+Math.min(...h)-.09,offset.y+Math.max(...h),'roof',{
            noGrip:true,sampleTop:(u,v)=>{
              const [a,b]=local(u-offset.x,v-offset.z)
              return offset.y+apron(Math.max(left,Math.min(right,a)),Math.max(0,Math.min(2,b)))
            }}))
      }
      store.add(solid(cx+offset.x,cz+offset.z,4.03,4,yaw,y-.2,y,'roof',{
        footprint:(x,z)=>contains(...local(x-offset.x,z-offset.z)),noGrip:true}))
    },
    roof(b,cap){
      // district holds this draw shell's triangulation in f. Replace just
      // its opaque top with the glazing below. Retain mapped roof collision.
      if(Array.isArray(b.faces))b.faces.length=0
      const y=(floor??b.base)+H
      return {clipped:true,height:()=>y,contactBounds:{underside:y-.13,top:y}}
    },
    drawElevation(b,{i,T,parent}){
      if(i!==0)return true
      if(!finite(floor))return true
      if(!b.doors.some(d=>d.id===entryId))b.doors.push({...door,y:floor})
      const root=new T.Group()
      root.position.set(cx,floor,cz);root.rotation.y=yaw;parent.add(root)
      const unit=new T.BoxGeometry(),steel=new T.MeshStandardMaterial({color:0xa6aba9,roughness:.32,metalness:.38})
      const shadow=new T.MeshLambertMaterial({color:0x454942})
      const pane=new T.MeshStandardMaterial({color:0x86a9aa,transparent:true,opacity:.39,roughness:.105,
        metalness:.34,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
      pane.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
          'diffuseColor.a += .43 * pow(1. - clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);\n#include <opaque_fragment>')
      }
      const frameParts=[],panes=[]
      function part(a,y,b,w,h,d,t=0,list=frameParts){
        if(!finite(a,y,b,w,h,d,t)||Math.min(w,h,d)<=0)throw Error('Ekeberg panel transform')
        list.push(new T.Matrix4().makeRotationY(t).scale(new T.Vector3(w,h,d)).setPosition(a,y,b))
      }
      for(const {a,b,w,t,x,z} of panels){
        part(a,.066,b,w,.132,.086,t)
        part(a,H-.064,b,w,.128,.094,t)
        part(a,H/2,b,w-.008,H-.246,.014,t,panes)
        if(x!==right||z!==0)part(x,H/2,z,.028,H,.052,t)
      }
      for(const a of [left-.026,right+.026])part(a,H/2,0,.052,H,.087)
      part(axis,H-.064,0,width,.128,.094)
      const beam=([x,z],[u,v],h=.094)=>part((x+u)/2,H-.072,(z+v)/2,Math.hypot(u-x,v-z),h,.082,Math.atan2(z-v,u-x))
      const hub=[0,-1.59],inner=arc.map(([x,z])=>[x*.52,hub[1]+(z-hub[1])*.52])
      for(let k=0;k<arc.length;k++){
        beam(inner[k],inner[(k+1)%arc.length])
        if(k%2===0)beam(hub,arc[k])
      }
      beam([0,0],hub)
      part(0,H-.095,hub[1],.25,.13,.25)
      const glassGeo=new T.PlaneGeometry()
      for(const [geo,list,mat] of [[unit,frameParts,steel],[glassGeo,panes,pane]]){
        const mesh=new T.InstancedMesh(geo,mat,list.length)
        list.forEach((matrix,n)=>mesh.setMatrixAt(n,matrix))
        if(!mesh.instanceMatrix.array.every(Number.isFinite))throw Error('Ekeberg non-finite instance')
        mesh.userData.lightSource=false;mesh.userData.glass=mat===pane
        mesh.receiveShadow=true;root.add(mesh)
      }
      const pixels=new Uint8Array(128*128*4)
      let seed=547
      for(let n=0;n<pixels.length;n+=4){
        seed=(1664525*seed+1013904223)>>>0
        const v=186+(seed>>>27)
        pixels.set([v,v-2,v-6,255],n)
      }
      const grain=new T.DataTexture(pixels,128,128)
      grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true
      grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true
      const stone=new T.MeshLambertMaterial({color:0xb2afa8,map:grain,side:T.DoubleSide})
      const flat=(rows,material)=>{
        if(rows.length%9||!rows.every(Number.isFinite))throw Error('Ekeberg non-finite surface')
        const geo=new T.BufferGeometry(),uv=[]
        for(let i=0;i<rows.length;i+=3)uv.push(rows[i],rows[i+2])
        geo.setAttribute('position',new T.Float32BufferAttribute(rows,3))
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
        const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;root.add(mesh)
        return mesh
      }
      const deck=[],sides=[],lid=[]
      for(let n=0;n<arc.length;n++){
        const [x,z]=arc[n],[u,v]=arc[(n+1)%arc.length]
        for(const [list,y] of [[deck,0],[lid,H-.013]])list.push(0,y,hub[1],u,y,v,x,y,z)
        const a=Math.min(-.13,at(x,z)-floor-.07),d=Math.min(-.13,at(u,v)-floor-.07)
        sides.push(x,0,z,u,0,v,u,d,v,x,0,z,u,d,v,x,a,z)
      }
      for(let n=0;n<8;n++){
        const a=n/4,b=(n+1)/4
        const p=(x,z)=>[x,apron(x,z)-floor,z]
        deck.push(...p(left,a),...p(left,b),...p(right,b),...p(left,a),...p(right,b),...p(right,a))
      }
      flat(deck,stone);shadow.side=T.DoubleSide;flat(sides,shadow)
      flat(lid,pane).userData.glass=true
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:-.73,w:7.16,t:1.46,bottom:-.1,top:H},
        {x:.11,z:-1.94,w:5.71,t:1.47,bottom:-.1,top:H},
        {x:.3,z:-2.87,w:4.10,t:1.14,bottom:-.1,top:H},
        {x:.42,z:-3.51,w:1.95,t:.64,bottom:-.1,top:H}])
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('removed',retire);rain.delete(root)
        for(const child of root.children)if(child.isInstancedMesh)child.dispose()
        for(const item of [unit,glassGeo,steel,pane,shadow,grain,stone])item.dispose()
      })
      return true
    }}
}
