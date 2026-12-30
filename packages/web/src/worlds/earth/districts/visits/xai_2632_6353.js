// map-ref: xai-palo-alto-1450
// STUDIOS 2017, Page Mill elevation, axial entry and aerial, OSM contributors
// 565259915 + open roof 1383094817, footway 1383094818. Exterior only.
// https://studios.com/stanford-research-park-1450-page-mill-road.html
// https://www.sec.gov/Archives/edgar/data/2079267/000089183626000001/primary_doc.xml
import {handmade} from '../handmade.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const id='xai-palo-alto-1450', name='xAI · Palo Alto'
const steel='#66737b', trim='#ced1cf', dark='#39454b', white='#e8e3d9'
const host=[[3421,1453],[3463,1389],[3624,1494],[3611,1515],[3644,1536],[3615,1581]]
const lid=[[3624,1494],[3657,1516],[3644,1536],[3611,1515]]
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6353)return
  const [a,b]=frame.position(37.41611605,-122.14856297),scale=frame.span/4096
  const list=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.rim||h.rim.length!==1||![4,6].includes(h.rim[0].length)||
       h.protected||h.authored||h.campusArt||h.edited||h.draw||h.model||h.profile||h.part||
       h.tiered||h.lift||h.entryId||h.measured||h.surveyHeight||h.residence||h.outlets?.length||
       Math.abs(h.height-10)>.5&&!(h.unknown&&!h.levels&&(h.rim[0].length===6
         ? h.estimate===4&&Math.abs(h.height-13.65)<.01
         : h.estimate===2&&Math.abs(h.height-7.25)<.01)))continue
    list.add(h)
  }
  function fit(ref){
    const found=[]
    for(const h of list){
      const r=h.rim[0]
      if(r.length!==ref.length)continue
      const order=ref.map(([x,z])=>r.findIndex(([u,v])=>
        Math.hypot(u-a-(x-3617.5)*scale,v-b-(z-1504.5)*scale)<.72))
      if(new Set(order).size===r.length&&order.every(n=>n>=0))
        found.push({h,points:order.map(n=>r[n])})
    }
    return found.length===1?found[0]:null
  }
  const main=fit(host),shade=fit(lid)
  if(!main||!shade)return

  // Local X is right toward the northeast, Z points back out toward the road.
  const [r,s]=main.points[2],[u,v]=main.points[3],w=Math.hypot(r-u,s-v)
  const c=(r-u)/w,d=(s-v)/w,yaw=-Math.atan2(d,c)
  const ox=(r+u)/2,oz=(s+v)/2
  const at=(x,z)=>[ox+x*c-z*d,oz+x*d+z*c]
  const length=Math.hypot(shade.points[1][0]-r,shade.points[1][1]-s)
  if(w<10.8||w>12.5||length<17.5||length>20)return
  const posts=[]
  for(const side of [-1,1])for(let k=0;k<4;k++)posts.push([side*(w/2-.44),.72+k*(length-1.55)/3])
  const door={id:id+'-front',x:ox,z:oz,length:1.84,normal:yaw,private:true,blocked:true,decorative:true}
  const appearance={glass:true,kind:'tinted',visibility:.55,transmission:.52,estimated:true,lightSource:false,collision:'fixed'}
  const kitFor=(kit,base)=>function(x,y,z,W,H,D,color,turn=0){
    const [X,Z]=at(x,z)
    kit.box(X,base+y,Z,W,H,D,yaw+turn,color)
  }

  // Keep both native outline rings. Only the office stays a closed volume.
  // A canopy with a solid shell would block the mapped pedestrian approach.
  const canopy={
    id:id+'-canopy',edgeHall:true,components:[{id:id+'-upper',...appearance},{id:id+'-lamps',glass:false,lightSource:true}],
    splitContact(){return true},
    blockedAt(x,z){
      const t=(x-ox)*c+(z-oz)*d,h=(z-oz)*c-(x-ox)*d
      return posts.some(([X,Z])=>Math.abs(t-X)<.16&&Math.abs(h-Z)<.16)
    },
    wall(){},drawElevation(){return true},
    interior(h,kit){
      const {ground,offset,store,solid}=kit,base=h.base,box=kitFor(kit,base)
      for(const [x,z] of posts){
        const [X,Z]=at(x,z),lo=ground(X,Z)-base-.12
        box(x,(lo+9.77)/2,z,.27,9.77-lo,.27,steel)
        if(offset&&store)store.add(solid(offset.x+X,offset.z+Z,.135,.135,yaw,offset.y+base+lo,offset.y+base+9.77,'wall'))
      }
      // Keep the native path grade. The light paving stops at the apron.
      const pt=(x,z)=>{const [X,Z]=at(x,z);return [X,ground(X,Z)+.065,Z]}
      for(let k=0;k<12;k++)for(let j=0;j<5;j++){
        const z=k*length/12,t=(k+1)*length/12,x=-4.65+1.86*j,y=x+1.86
        kit.tri(pt(x,z),pt(x,t),pt(y,t),'#cabda7')
        kit.tri(pt(x,z),pt(y,t),pt(y,z),'#cabda7')
      }
      // Narrow gravel margin and low ornamental grass beside the curtain.
      for(let k=0;k<12;k++){
        const x=-w/2+.35,z=.66+(k+.5)*(length-1.3)/12
        if(posts.some(([X,Z])=>Math.abs(z-Z)<.49))continue
        const [X,Z]=at(x,z),lo=ground(X,Z)-base
        box(x,lo+.057,z,.58,.13,.94,'#908e85')
        for(let n=-1;n<=1;n++)box(x+n*.105,lo+.2,z+n*.155,.1,.26+.05*n,.16,n?'#7e8651':'#ac9d67',n*.6)
      }
      box(0,5.28,1.52,w,.27,3.04,white)
      box(0,9.52,1.52,w,.27,3.04,white)
      for(const k of [-1,1])box(k*(w/2-.13),7.4,1.52,.26,4,3.04,white)
      // Opening through the cream frame, with a single tinted ribbon behind it.
      for(let j=-1;j<=1;j++)box(j*w*.155,7.4,3.07,.07,2.2,.09,dark)
      const {T,parent}=kit
      const mat=new T.MeshStandardMaterial({color:0x477891,roughness:.22,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false})
      mat.forceSinglePass=true
      const pane=new T.Mesh(new T.PlaneGeometry(w*.62,2.22),mat)
      const [X,Z]=at(0,3.08)
      pane.position.set(X,base+7.4,Z);pane.rotation.y=yaw;pane.userData.glass=true
      pane.name=id+'-upper';parent.add(pane)
      pane.geometry.addEventListener('dispose',()=>mat.dispose())
      for(const side of [-1,1])box(side*w*.405,7.4,3.29,w*.19,4.5,.58,white)
      for(const y of [5.72,9.08])box(0,y,3.29,w*.62,1.14,.58,white)
      if(store&&offset){
        const [X,Z]=at(0,1.79)
        store.add(solid(offset.x+X,offset.z+Z,w/2,1.79,yaw,offset.y+base+5.14,offset.y+base+9.66,'roof'))
      }
    },
    roof(h,cap,kit){
      const box=kitFor(kit,cap)
      for(const x of [-1,1])box(x*(w/2-.44),-.21,length/2,.24,.42,length,steel)
      for(let k=0;k<=6;k++)box(0,-.18,k*length/6,w,.34,.23,steel)
      for(let k=0;k<46;k++)box(0,.05,(k+.5)*length/46,w,.105,.17,trim)
      for(let k=1;k<=3;k++)box(0,-.38,k*length/4,.16,.06,.16,LANTERN)
      return true
    }
  }
  const art={
    id,edgeHall:true,fixtures:true,
    roof(h,cap,kit){
      const put=kitFor(kit,cap)
      // Aerial: dark divided photovoltaic runs around the central raised well.
      for(const x of [-24,0])for(let j=0;j<6;j++){
        const z=-8-14.7*j
        put(x,.14,z,8,.17,13.9,'#394455')
        for(const dx of [-2,0,2])put(x+dx,.231,z,.045,.025,13.9,trim)
      }
      for(const k of [-1,1]){
        put(-12+k*6,1.13,-49,.23,2.27,31,trim)
        put(-12,1.13,-49+15.5*k,12,2.27,.23,trim)
      }
      return false
    },
    components:[{id:id+'-fixed',...appearance}],
    wall(h,kit){if(kit.fixtureKit)this.drawElevation(h,{...kit,...kit.fixtureKit,top:kit.wall})},
    drawElevation(h,kit){
      if(kit.i!==0)return true
      const {parent,T,base,box}=kit
      const glass=[]
      const panel=(x,y,z,width,height,angle)=>{
        const matrix=new T.Matrix4().makeRotationY(angle)
        matrix.scale(new T.Vector3(width,height,1))
        matrix.setPosition(x,y,z);glass.push(matrix)
      }
      function facade([x,z],[X,Z],edge){
        const l=Math.hypot(X-x,Z-z),dx=(X-x)/l,dz=(Z-z)/l,angle=-Math.atan2(dz,dx)
        function beam(p,y,out,W,H,D,t){
          box(x+dx*p+dz*out,base+y,z+dz*p-dx*out,W,H,D,angle,t)
        }
        function pane(p,y,W,H,out=0){
          panel(x+dx*p+dz*out,base+y,z+dz*p-dx*out,W,H,angle)
        }
        beam(l/2,-.42,0,l,1.04,.26,steel)
        beam(l/2,9.73,0,l,.54,.42,trim)
        if(edge===2){
          const mid=l/2
          h.doors.push({...door,y:base})
          for(const sign of [-1,1]){
            beam(mid+sign*(l+5.54)/4,4.78,0,(l-5.54)/2,9.44,.32,steel)
            pane(mid+sign*1.845,1.52,1.79,2.88)
            pane(mid+sign*.46,1.31,.85,2.42)
            beam(mid+sign*.92,1.51,0,.075,2.96,.15,trim)
            beam(mid+sign*.112,1.21,.1,.035,.76,.06,trim)
          }
          beam(mid,1.32,0,.07,2.55,.14,trim)
          pane(mid,2.79,1.76,.35)
          beam(mid,2.58,0,1.86,.085,.13,trim)
          beam(mid,6.27,0,5.54,6.58,.25,dark)
          // Address on the fixed left sidelight, read from Page Mill.
          const glyph=['bc','fgbc','afgcd','abcdef']
          const bars={a:[0,.15],b:[.078,.075],c:[.078,-.075],d:[0,-.15],e:[-.078,-.075],f:[-.078,.075],g:[0,0]}
          for(let k=0;k<4;k++)for(const segment of glyph[k]){
            const [u,v]=bars[segment]
            beam(mid+2.16-k*.232-u,1.47+v,.044,u ? .025 : .16,u ? .15 : .026,.026,white)
          }
          return
        }
        const end=edge===4||edge===3,n=Math.max(3,Math.round(l/(end?1.85:2.55)))
        if(edge===1||edge===0){
          const fraction=edge===1 ? .66 : .25
          beam(l/2,2.36,0,l,4.62,.32,steel)
          beam(l/2,5.07,0,l,.84,.32,white)
          beam(l/2,8.94,0,l,1.12,.32,white)
          for(const s of [-1,1])beam(l/2+s*l*(1+fraction)/4,6.94,0,l*(1-fraction)/2,2.9,.32,white)
          pane(l/2,6.94,l*fraction,2.9,-.08)
          for(let k=1;k<Math.ceil(n*fraction);k++)beam(l*((1-fraction)/2+fraction*k/Math.ceil(n*fraction)),6.94,0,.067,2.9,.12,dark)
          return
        }
        pane(l/2,4.78,l,9.36)
        for(let k=0;k<=n;k++)beam(l*k/n,4.8,0,.075,9.5,.145,dark)
        for(const y of [3.1,4.59,6.1,7.58,9.36])beam(l/2,y,0,l,.078,.15,dark)
        if(edge!==3)for(const y of [4.65,6.14,7.65,9.14])beam(l/2,y,.36,l,.14,.74,steel)
      }
      main.points.forEach((p,k)=>facade(p,main.points[(k+1)%6],k))
      // Slab edge only, no invented private rooms or public floor plan.
      const put=kitFor(kit,base)
      put(-12,4.59,-45,36,.27,90,'#6f7574')
      const mat=new T.MeshStandardMaterial({color:0x5888a3,roughness:.22,transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false})
      mat.forceSinglePass=true
      const panes=new T.InstancedMesh(new T.PlaneGeometry(),mat,glass.length)
      glass.forEach((matrix,index)=>panes.setMatrixAt(index,matrix))
      panes.name=id+'-fixed';panes.userData.glass=true
      parent.add(panes)
      panes.geometry.addEventListener('dispose',()=>mat.dispose())
      return true
    }
  }
  for(const [h,part,title] of [[main.h,art,name],[shade.h,canopy,'']]){
    Object.assign(h,handmade,{campusArt:part,shape:'flat',height:10,levels:2,unknown:false,
      roofHeight:0,colour:steel,tile:trim,pitched:false,fittings:[],name:title})
  }
}
