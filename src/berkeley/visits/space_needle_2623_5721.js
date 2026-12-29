// Space Needle · 400 Broad Street · ground lobby at valet turnaround
// https://www.spaceneedle.com/faq (VIP check-in left of south entry)
// https://space-needle.myshopify.com/ · https://madesignllc.com/project/space-needle/
// OFM 20261227 building 129031322 and path 63832240 share the sill.
// Outline is a fitting envelope, not an as-built shop survey. Keep the
// ticketed spiral, elevators and north queue out of this ground-floor map.
import {G} from '../../core.js'
import {handmade,preserved} from '../handmade.js'
const id='space-needle-base',name='Space Needle · South Lobby'
const inside=(r,x,z)=>{
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==2623||j!==5721)return
  const [X,Z]=frame.position(47.6205,-122.3493),k=frame.span/1648.9
  const world=([x,z])=>[X+x*k,Z+z*k],local=(x,z)=>[(x-X)/k,(z-Z)/k]
  const cells=[...data.cells.values()],all=cells.flatMap(c=>c.houses)
  const near=all.filter(h=>Math.hypot(h.x-X,h.z-Z)<20*k)
  if(near.some(h=>!h.lift&&(preserved(h)||h.campusArt||h.model||h.profile||h.residence||h.size>500*k*k)))return
  const matches=(h,points)=>points.every(p=>h.rim[0].some(([x,z])=>{
    const [a,b]=local(x,z)
    return Math.hypot(a-p[0],b-p[1])<.85
  }))
  const core=near.find(h=>!h.lift&&matches(h,[[-9.8,-2.2],[8.7,.2],[-3,-9.9],[1,8.7]]))
  if(!core||core.rim.length!==1)return
  // Preserve every tower part, including the existing central cylinder.
  const inner=core.rim[0].map(p=>local(...p)).reverse()
  const feet=near.filter(h=>!h.lift&&h!==core&&h.rim&&h.rim[0].some(p=>{
    const [x,z]=local(...p)
    return Math.hypot(x,z)>9&&Math.hypot(x,z)<15
  })).map(h=>h.rim[0].map(p=>local(...p)))
  const outer=[[-2.6,18.3],[-5,17.5],[-8.6,16.3],[-12.2,14.3],[-15.1,11.5],[-17.1,7.9],
    [-18.7,4.2],[-19.1,.2],[-19.1,-3.8],[-17.9,-7.4],[-16.3,-11.1],[-13.4,-14.3],
    [-10.6,-16.7],[-7,-18.3],[-3,-19.5],[1,-19.5],[8.3,-17.5],[13.9,-13.1],
    [17.5,-6.6],[18.8,.6],[16.7,7.5],[12.3,13.5],[6.3,17.1],[.6,18.3]]
  const [dx,dz]=world([-1,18.52])
  const door={id:id+'-south',primary:true,normal:0,x:dx,z:dz,length:3.2*k,thresholdDepth:2.4}
  const rings=[outer,inner],room={id:'lobby',name:'Lobby · SpaceBase',kind:'room',x:-19.1,z:-19.5,w:37.9,d:37.8,y:0,visitRings:rings,estimated:true}
  const plan={id:'0',building:id,revision:1,floorLabel:'Ground',y:0,rooms:[room],estimated:true,trainingEligible:false,
    doorIds:[door.id],doors:[[-1,18.52,3.2,0]],windows:[],furniture:[],footprints:feet.map(points=>({kind:'partition',points})),
    features:[{id:door.id,name:'Valet turnaround',kind:'exit',publicEntry:true,outdoors:true,x:-1,z:18.52,to:[]},
      {id:id+'-vip',kind:'info',name:'VIP check-in',x:-3.45,z:15.4,to:[]},
      {id:id+'-shop',kind:'info',name:'SpaceBase',x:4.2,z:13.4,to:[]}]}
  const plans=[plan],rows=[],hits=[],lights=[],obstacles=[]
  const metal='#344452',silver='#abb4b5',wood='#b97948',paper='#f0e9d6',blue='#19556f'
  const box=(x,z,w,d,y,h,col,yaw=0,hit=false)=>{
    const p={x,z,w,d,y,h,col,yaw,c:Math.cos(yaw),s:Math.sin(yaw)}
    rows.push(p)
    if(!hit)return
    hits.push(p)
    const {c,s}=p
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(a*w*c+b*d*s)/2,z+(b*d*c-a*w*s)/2])
    if(hit==='desk')plan.furniture.push([x,z,w,d])
    else plan.footprints.push({kind:'partition',points})
    const n=Math.max(1,Math.ceil(Math.abs(w*c*s)/.12))
    for(let i=0;i<n;i++){
      const t=w*((i+.5)/n-.5)
      obstacles.push([x+c*t,y,z-s*t,Math.abs(c)*w/n+Math.abs(s)*d,h,Math.abs(s)*w/n+Math.abs(c)*d])
    }
  }
  // Glass spans the actual void from the low rail to the head.
  // No second wall batch. Interior and exterior each see one pane.
  const H=5.2
  for(let i=0;i<outer.length;i++){
    const [x,z]=outer[i],[a,b]=outer[(i+1)%outer.length]
    const len=Math.hypot(a-x,b-z),u=(a-x)/len,v=(b-z)/len,yaw=-Math.atan2(v,u)
    const part=(m,w,y,h,d,col,hit=false)=>box(x+m*u,z+m*v,w,d,y,h,col,yaw,hit)
    const gate=i===outer.length-1
    part(0,.126,0,H,.18,silver,true)
    part(len/2,len,4.75,.45,.32,metal)
    part(len/2,len,4.77,.055,.345,silver)
    const n=gate?2:Math.max(1,Math.round(len/1.7)),W=len/n
    for(let j=0;j<n;j++){
      const low=gate?2.85:.16
      if(j)part(j*W,.064,low,4.75-low,.112,metal)
      part((j+.5)*W,W-.052,low,4.75-low,.048,'glass',!gate)
      part((j+.5)*W,W,2.79,.08,.142,silver)
      if(!gate)part((j+.5)*W,W,0,.16,.16,metal,true)
    }
  }
  box(-1,18.42,6.7,.48,2.7,.15,metal)
  // Operator locates the podium on the visitor's left. All casework,
  // products, lighting positions and display groupings are estimates.
  box(-4.65,15.4,1.05,.76,0,1.06,blue,0,'desk')
  box(-4.65,15.4,1.13,.82,1.06,.065,paper)
  box(-4.65,15.4,.08,.08,1.125,.2,metal)
  box(-4.65,15.4,.45,.07,1.30,.26,metal)
  box(-4.65,15.44,.4,.02,1.33,.2,'#73a6ae')
  for(let i=0;i<8;i++)box(-4.19-i*.13,15.785,.018,.04,.1,.87,silver)
  const inks=[blue,paper,'#ba472d',metal,'#7da78f']
  for(const [x,z] of [[6,13],[-8,11],[12,5],[-13,2],[12,-4],[-13.8,-5],[5,-13],[-4,-14]]){
    box(x,z,1.6,1.25,0,.16,metal)
    box(x,z,1.45,1.14,.16,.66,wood)
    for(let j=-4;j<=4;j++)box(x+j*.15,z,.008,1.15,.16,.66,'#93572e')
    box(x,z,1.62,1.27,.82,.07,paper)
    for(let j=0;j<3;j++)for(let l=0;l<4;l++)
      box(x+(j-1)*.46,z+.26,.39,.45,.89+l*.061,.06,inks[(l+j)%5])
    for(let j=-2;j<=2;j++){
      box(x+j*.27,z-.28,.17,.17,.89,.05,metal)
      box(x+j*.27,z-.28,.034,.034,.94,.25,silver)
      box(x+j*.27,z-.28,.152,.152,1.19,.04,blue)
      box(x+j*.27,z-.28,.024,.024,1.23,.09,silver)
    }
    box(x,z,1.62,1.27,0,1.32,null,0,'desk')
  }
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,x=13.8*Math.sin(a)-.55,z=13.8*Math.cos(a)-.6
    box(x,z,3.65,.19,5.05,.15,metal,a)
    box(x,z,2.94,.109,5,.05,'lamp',a)
    if(i%3===0)lights.push([x,4.98,z])
  }
  let base,ground,offset,time=0
  const leaves=[-1,1].map(side=>({side,open:0,x:-1+.8*side,row:[0,0,18.52,1.6,2.7,.094]}))
  function update(mount=false){
    if(!offset)return
    const now=performance.now(),step=Math.min(.065,(now-time)/1000)*2.6
    time=now
    const p=G.player?.pos
    const [x,z]=p?local(p.x-offset.x,p.z-offset.z):[100,100]
    const here=p&&p.y-offset.y-base<2.7&&p.y-offset.y-base> -1.9
    for(const l of leaves){
      const u=(x+1)*l.side,v=z-18.52
      // The stopping pose stays parked when a visitor is in the pocket.
      const swept=(a,b)=>here&&Math.abs(v)<.46&&u>Math.min(a,b)-.41&&u<Math.max(a,b)+2.01
      if(mount&&swept(l.open,l.open))l.open=swept(0,0)?2.46:0
      const open=here&&Math.abs(x+1)<2.12&&Math.abs(v)<3.56
      const next=open?(l.open>1.67?Math.max(1.67,l.open-step):Math.min(1.67,l.open+step)):Math.max(0,l.open-step)
      if(!swept(l.open,next)||u<l.open&&next>l.open)l.open=next
      l.x=l.row[0]=-1+l.side*(.8+l.open)
      if(l.hit)l.hit.x=offset.x+X+k*l.x
      if(l.mesh)l.mesh.position.x=l.x
    }
  }
  const floor=(x,z)=>inside(outer,x,z)&&!inside(inner,x,z)&&!feet.some(r=>inside(r,x,z))
  let landing
  function lip(x,z){
    if(z<=18.52)return base
    const t=(z-18.52)/2.71,u=Math.max(0,Math.min(4,(x+2.6)/.8))
    const i=Math.min(3,Math.floor(u)),f=u-i
    // Diagonal from the left sill to the next toe sample.
    return base+Math.max(0,t-f)*(landing[i]-base)+Math.min(t,f)*(landing[i+1]-base)
  }
  const quiet={splitContact:()=>true,wall(){},drawElevation:()=>true}
  const api={...quiet,id,door,plans,entryId:door.id,innerRingArt:quiet,approach:3,tickEntry:()=>update(),
    components:[{id:'curtain',glass:true,lightSource:false},...lights.map((position,i)=>({id:'rail-'+i,
      lightSource:true,glass:false,light:{position,groupId:id,floorId:'0',kind:'lamp',control:'always',color:'#ffe4bb'}}))],
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(Math.abs(x)>20||Math.abs(z)>20)return false
      if(leaves.some(l=>Math.abs(l.x-x)<.8&&Math.abs(z-18.52)<.047))return true
      return hits.some(p=>Math.abs((x-p.x)*p.c-(z-p.z)*p.s)<p.w/2&&Math.abs((z-p.z)*p.c+(x-p.x)*p.s)<p.d/2)
    },
    walkAt(a,b){
      if(base==null)return
      const [x,z]=local(a,b)
      if(Math.abs(x)>21||Math.abs(z)>22)return
      if(z>=18.3&&z<=21.23&&Math.abs(x+1)<=1.6)return lip(x,z)
      if(floor(x,z))return base
    },
    mapAt(a,b,h){
      if(base==null)return
      const [x,z]=local(a,b)
      if(!floor(x,z)||Math.abs(h+ground(dx,dz)-base)>2.1)return
      return {building:id,id:'0',name,plans,room:room.name,obstacles,x,z,planAngle:0,partial:true,estimated:true,trainingEligible:false}
    },
    roof(b){
      b.faces.length=0
      return {clipped:true,height:()=>base+H+.22,contactBounds:{underside:base+H,top:base+H+.22}}
    },
    interior(b,kit){
      ground=kit.ground;offset=kit.offset
      base=ground(dx,dz)+.085
      for(let x=-19;x<=19;x+=2)for(let z=-19;z<=19;z+=2)
        if(floor(x,z))base=Math.max(base,ground(...world([x,z]))+.06)
      landing=Array.from({length:5},(_,i)=>ground(...world([-2.6+.8*i,21.23]))+.024)
      b.doors.push({...door,y:base})
      if(!kit.store)return
      const Y=base+offset.y
      for(const p of hits){
        const [a,v]=world([p.x,p.z])
        kit.store.add(kit.solid(a+offset.x,v+offset.z,k*p.w/2,k*p.d/2,p.yaw,Y+p.y,Y+p.y+p.h,'smooth',{noGrip:true}))
      }
      for(const l of leaves)l.hit=null
      update(true)
      for(const l of leaves){
        const [a,v]=world([l.x,18.52])
        l.hit=kit.solid(offset.x+a,offset.z+v,.8*k,.047*k,0,Y,Y+2.7,'smooth',{noGrip:true,sweepRadius:3.4*k})
        kit.store.add(l.hit)
        if(!obstacles.includes(l.row))obstacles.push(l.row)
      }
    },
    drawElevation(b,{i,T,parent}){
      if(i||base==null)return true
      const root=new T.Group(),dispose=[]
      root.position.set(X,base,Z);root.scale.set(k,1,k);parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      const bands=[]
      for(let z=-19;z<18;z++){
        let start
        for(let x=-19;x<=19;x++){
          if(inside(outer,x,z)){start??=x;continue}
          if(start!=null){bands.push({x:(start+x-1)/2,z,w:x-start,t:1,bottom:-.2,top:H});start=undefined}
        }
      }
      rain.set(root,bands)
      const ring=r=>r.map(([x,z])=>new T.Vector2(x,z))
      const pts=outer.concat(inner),verts=[],colors=[]
      function tri(a,b,c,col){
        const color=new T.Color(col)
        for(const p of [a,b,c]){verts.push(...p);colors.push(color.r,color.g,color.b)}
      }
      for(const f of T.ShapeUtils.triangulateShape(ring(outer),[ring(inner)])){
        for(const h of [0,H,H+.22]){
          const p=f.map(j=>[pts[j][0],h,pts[j][1]])
          tri(...p,h===0?'#aa9b89':h===H?'#dedbd1':silver)
        }
      }
      for(let j=0;j<outer.length;j++){
        const [x,z]=outer[j],[a,b]=outer[(j+1)%outer.length]
        for(const [l,h] of [[H,H+.22],...j===outer.length-1?[]:[[-2,0]]]){
          tri([x,l,z],[x,h,z],[a,h,b],metal);tri([x,l,z],[a,h,b],[a,l,b],metal)
        }
      }
      const p=[-2.6,0,18.3],q=[.6,0,18.3]
      const a=[-2.6,0,18.52],c=[.6,0,18.52]
      tri(p,q,c,silver);tri(p,c,a,silver);
      for(let i=0;i<4;i++){
        const x=-2.6+i*.8,l=[x,0,18.52],u=[x+.8,0,18.52]
        const r=[x+.8,landing[i+1]-base,21.23],s=[x,landing[i]-base,21.23]
        tri(l,u,r,silver);tri(l,r,s,silver)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
      // Aggregate and expansion joints on the floor only.
      const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
      const mat=new T.MeshLambertMaterial(),glass=new T.MeshPhongMaterial({color:'#92c8de',opacity:.24,transparent:true,depthWrite:false})
      const lamp=new T.MeshBasicMaterial({color:'#ffe8c5'}),cube=new T.BoxGeometry()
      // Local falloff in model space for eight sections of the track.
      for(const surface of [mat,stone]){
        surface.customProgramCacheKey=()=>'spaceBase-'+(surface===mat?'case':'stone')
        surface.onBeforeCompile=shader=>{
          shader.uniforms.rails={value:lights.map(p=>new T.Vector3(...p))}
          shader.vertexShader='varying vec3 lobbyPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n lobbyPos='+(surface===mat?'(instanceMatrix*vec4(position,1.)).xyz':'position')+';')
          shader.fragmentShader='varying vec3 lobbyPos; uniform vec3 rails[8];\n'+shader.fragmentShader
            .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
              if(abs(lobbyPos.y)<.001){
                vec2 uvM=lobbyPos.xz;
                vec2 grout=abs(fract(uvM/1.22+.5)-.5);
                float fleck=fract(sin(dot(floor(uvM*48.),vec2(12.9898,78.233)))*43758.5453);
                diffuseColor.rgb*=mix(.95,1.05,fleck)*mix(.81,1.,smoothstep(.002,.009,min(grout.x,grout.y)));
              }
              for(int j=0;j<8;j++){
                vec3 q=rails[j]-lobbyPos;
                float d=dot(q,q);
                reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.81,.58)*6.*max(0.,1.-d/64.)/(2.+d);
              }`)
        }
      }
      root.add(new T.Mesh(geo,stone))
      dispose.push(cube,mat,glass,lamp,stone,geo)
      for(const type of ['glass','lamp','case']){
        const batch=rows.filter(p=>p.col&&(['glass','lamp'].includes(p.col)?p.col:'case')===type)
        const mesh=new T.InstancedMesh(cube,type==='glass'?glass:type==='lamp'?lamp:mat,batch.length)
        const pose=new T.Object3D()
        batch.forEach((p,i)=>{
          pose.position.set(p.x,p.y+p.h/2,p.z);pose.rotation.y=p.yaw
          pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
          if(type==='case')mesh.setColorAt(i,new T.Color(p.col))
        })
        mesh.userData.glass=type==='glass';mesh.userData.lightSource=type==='lamp'
        root.add(mesh);dispose.push(mesh)
      }
      const trim=new T.MeshLambertMaterial({color:metal});dispose.push(trim)
      for(const l of leaves){
        const m=l.mesh=new T.Group()
        root.add(m);m.position.set(l.x,0,18.52)
        const strip=(x,y,w,h,d,material)=>{
          const o=new T.Mesh(cube,material)
          o.position.set(x,y,0);o.scale.set(w,h,d);o.userData.glass=material===glass;m.add(o)
        }
        strip(0,1.35,1.48,2.54,.028,glass)
        for(const a of [-1,1]){
          strip(a*.77,1.35,.06,2.7,.094,trim)
          strip(0,1.35+a*1.31,1.48,.08,.094,trim)
        }
      }
      parent.addEventListener('removed',function clear(){
        parent.removeEventListener('removed',clear);rain.delete(root)
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        for(const item of dispose)item.dispose()
      })
      return true
    }}
  const rim=rings.map(r=>r.map(world))
  const cell=cells.find(c=>c.houses.includes(core))
  cell.houses.push({...handmade,x:X,z:Z,rim,size:835*k*k,radius:21*k,height:H+.305,lift:0,shape:'flat',
    pitched:false,unknown:false,colour:silver,tile:metal,name,anchor:door,campusArt:api})
  // Subsequent supplemental building outlines can otherwise re-fill the lobby.
  ;(data.artFootprints??=[]).push((x,z)=>inside(outer,...local(x,z)))
}
