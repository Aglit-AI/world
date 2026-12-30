// Seattle Regrade. OpenFreeMap 14/2624/5721 (20261220), local east/south metres.
// Heights fitted from USGS WA_KingCo_1_2021 EPT roof and class 2 ground returns.
// Preserve the tile rings, contacts, entrances of other owners and shop names.
import {G} from '../../../../../core.js'
import {t} from '../../../../../i18n.js'
import {bindVisitSlab} from '../../../../../berkeley/terrain.js'
import {handmade} from '../../../../../berkeley/handmade.js'

// district.box culls untagged thin details beyond the block's trim radius.
// Keep full-height curtain strips, mullions and continuous floor bands.
// Never redirect structural boxes or override explicit author roles.
function facadeRole(w,h,d){
  if(Math.min(w,h,d)>=.2)return
  if(d<.2&&w>.35&&h>1.5)return 'pane'
  if(h>1.5||w>1.5)return 'windowFrame'
}

export function install(data,frame,id,name,datum,parts,draw,cores={}){
  const [cx,cz]=frame.position(47.6157,-122.3395)
  const scale=frame.span/1648.9
  const point=([a,b])=>[cx+a*scale,cz+b*scale]
  const [ax,az]=point(datum),anchor={x:ax,z:az}
  const houses=[...data.cells.values()].flatMap(c=>c.houses)
  for(const [key,height,levels,tile,...pins] of parts){
    // re:Invent's podium wraps the projecting wings and shares all
    // four of their vertices. Only the wings have four edges.
    const wing=id==='reinvent'&&(key==='east'||key==='west')
    const matches=houses.filter(h=>h.rim?.length===1&&(!wing||h.rim[0].length===4)&&pins.every(p=>{
      const [a,b]=point(p)
      return h.rim[0].some(([x,z])=>Math.hypot(x-a,z-b)<.93)
    }))
    if(matches.length!==1)continue
    const h=matches[0]
    if(h.campusArt||h.authored||h.protected||h.lift||h.model||h.part||h.residence)continue
    const part=id+'-'+key
    Object.assign(h,handmade,{height,anchor,name,levels,tile,unknown:false,shape:'flat',
      pitched:false,fittings:null,campusArt:{id:part,wall(){},
        components:['glazing','frame','deck'].map(k=>({id:part+'-'+k,glass:k==='glazing',lightSource:false})),
        roof(b,cap,{box}){
          const core=cores[key]
          if(!core)return false
          const [center,w,d,rise,yaw]=core,[x,z]=point(center)
          box(x,cap+rise/2,z,w,rise,d,yaw,'#626d71')
          for(let k=1;k<rise/.48;k++)
            box(x,cap+k*.48,z,w+.12,.12,d+.12,yaw,'#424e54')
          box(x,cap+rise-.09,z,w+.22,.18,d+.22,yaw,'#a4adae')
          return {x,z,w:w/2,d:d/2,top:cap+rise,yaw,solid:true}
        },
        drawElevation(b,kit){
          const {x,z,u,v,l,base,box}=kit
          const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
          // Positive depth runs outwards, normal to the actual facade.
          function bar(a,y,w,t,d,color,out=0,role=facadeRole(w,t,d)){
            box(x+a*dx+out*dz,base+y,z+a*dz-out*dx,w,t,d,yaw,color,role)
          }
          function along(p){
            const [a,b]=point(p)
            return (a-x)*dx+(b-z)*dz
          }
          const midpoint=[((x+u)/2-cx)/scale,((v+z)/2-cz)/scale]
          draw({bar,along,midpoint,key,height,levels,dx,dz,...kit})
          return true
        }
      }})
    foyer(h,cx,cz,scale)
  }
}

// Entrance bays only. Public design plates for the three blocks:
// https://www.seattle.gov/dpd/AppDocs/GroupMeetings/DRProposal3013153AgendaID3754.pdf#page=13
// https://www.terramai.com/project/amazon-seattle/
// https://www.via6living.com/contact-us/
// Day 1 and Doppler use OSM door nodes. Other offsets, furniture and room
// depths are fitted to the public fronts. No access through office cores.
const entries={
  'doppler-1':[68.9,64.8,11,10,'#ad6840','#a95130',13],
  'day1-3':[-35,-15.3,10,4.8,'#b09168','#496875',55],
  'reinvent-plaza':[26,-82,8,3.7,'#935539','#2f595b',37],
  'via6-shops':[-67,27,7,6,'#bf8950','#615b47',0]
}
export function foyer(h,cx,cz,scale){
  const art=h.campusArt,id=art.id,record=entries[id]
  if(!record)return
  const [east,south,W,D,wood,accent,page]=record,ring=h.rim[0]
  const px=cx+east*scale,pz=cz+south*scale
  const edge=ring.findIndex(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z)
    const a=((px-x)*(u-x)+(pz-z)*(v-z))/l
    return a>W&&a<l-W&&Math.abs((px-x)*(v-z)-(pz-z)*(u-x))<l*.85
  })
  if(edge<0)return
  const [a,b]=ring[edge],[u,v]=ring[(edge+1)%ring.length]
  const yaw=Math.atan2(v-b,a-u),c=Math.cos(yaw),s=Math.sin(yaw)
  const right=(a-px)*c-(b-pz)*s,left=Math.hypot(a-u,v-b)-right
  const ox=a-c*right,oz=b+s*right
  const world=(x,z)=>[ox+x*c+z*s,oz-x*s+z*c]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={id:id+'-street',x:ox,z:oz,normal:yaw,primary:true,width:3,length:3,thresholdDepth:2.95}
  const lobby=t('sea45.foyer','Foyer'),pieces=[],obstacles=[],draw=art.drawElevation
  const fixed=[]
  const plans=[{building:id,id:'G',floorLabel:'G',revision:2,y:0,partial:true,estimated:true,trainingEligible:false,
    source:page?'https://www.seattle.gov/dpd/AppDocs/GroupMeetings/DRProposal3013153AgendaID3754.pdf#page='+page:'https://www.via6living.com/contact-us/',
    mapOrigin:'generated-collision',rooms:[{id:'foyer',kind:'hall',name:lobby,x:-W,z:-D,w:2*W,d:D}],
    doors:[[0,0,3,0]],windows:fixed,links:[],footprints:[],furniture:[],
    features:[{id:door.id,kind:'exit',name:h.name,x:0,z:0,outdoors:true,publicEntry:true,to:[]}]}]
  const dark='#27383c',pale='#e4dfd5'
  function piece(x,z,w,d,y,H,color,hit='wall',side=0){
    pieces.push({x,z,w,d,y,H,color,hit,side})
    if(hit==='wall')obstacles.push([x,y,z,w,H,d])
  }
  piece(0,-D/2,2*W,D,-.19,.19,pale,'roof')
  piece(0,-D/2,2*W,D,4.8,.19,pale,'roof')
  piece(0,-D,2*W,.2,0,4.8,dark)
  for(let j=-W*3;j<W*3;j++){
    const n=Math.abs(j)
    const H=page===13?2.8+1.5*Math.sin(n*.57)**2:4.55
    piece((j+.5)/3,.17-D,.28,.12,0,H,n%5?wood:accent,false)
  }
  for(const side of [-1,1]){
    const width=(side>0?right:left)-1.5
    // Keep the original continuous fixed collision and authored intercepts.
    piece(side*(1.5+width/2),0,width,.26,-5,9.8,'#284451','wall',side)
    piece(side*W,-D/2,.18,D,0,4.8,pale)
    piece(side*1.55,.12,.12,.35,0,3.25,wood,'wall',side)
    for(let j=2;j<width+1.5;j+=2.1)piece(side*j,.19,.12,.19,-1,6,dark,false,side)
    const x=side*(W-2.3)
    piece(x,-D*.52,2.7,.75,0,.45,accent)
    piece(x,-D*.52-.32,2.7,.16,.45,.48,accent)
    for(const delta of [-1,1])piece(x+delta*1.29,-D*.52,.12,.76,.45,.2,wood,false)
    piece(side*(W-.56),-.8,.66,.66,0,.78,wood)
    for(let j=-3;j<4;j++)piece(side*(W-.56)+j*.085,-.8+(j%2)*.13,.105,.11,.78,1.26-Math.abs(j)*.25,j%2?'#51815d':'#436852',false)
  }
  piece(0,0,3,.29,3.23,1.57,dark)
  piece(0,1,7,2.25,3.55,.16,accent)
  piece(0,-D+.98,4,.77,0,1,wood)
  piece(0,-D+.98,4.08,.83,1,.075,pale,false)
  for(let j=-1;j<=1;j++)piece(j*1.15,-D+.91,.45,.08,1.08,.33,dark,false)
  let base,origin,ground,last=0,open=0
  const leaves=[{k:-1},{k:1}]
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),now=performance.now()
    const near=Math.abs(x)<2.55&&Math.abs(z)<3.6&&Math.abs(p.y-origin.y-base)<3
    open=Math.max(0,Math.min(1,open+Math.min(100,now-last)*(near ? .004 : -.002)))
    last=now
    for(const leaf of leaves){
      const x=leaf.k*(.75+open*1.55),[a,b]=world(x,.24)
      if(leaf.mesh)leaf.mesh.position.set(x,0,.24)
      if(leaf.hit)Object.assign(leaf.hit,{x:a+origin.x,z:b+origin.z})
    }
  }
  Object.assign(art,{door,entryId:door.id,tickEntry:update,plans,splitContact:n=>n===edge,
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(z>0||z< -D||x< -left||x>right)return false
      update()
      return Math.abs(x)>W||z>-.15&&Math.abs(x)>=open*1.55
    },
    walkAt(u,v){
      const [x,z]=local(u,v)
      if(Math.abs(x)<=W&&z<=0&&z>=-D)return base
    },
    mapAt(u,v,y){
      const [x,z]=local(u,v)
      if(base==null||Math.abs(x)>W||z>=0||z< -D)return
      const feet=y+ground(ox,oz)-base
      if(feet<-.45||feet>4.8)return
      return {building:id,name:h.name,id:'G',room:lobby,x,z,plans,planAngle:-yaw,obstacles,outline:true,
        partial:true,estimated:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid}){
      ground=sample;base=sample(ox,oz)+.08
      if(!b.doors.some(d=>d.id===door.id))b.doors.push({...door,y:base})
      if(!store)return
      origin=offset
      const Y=base+offset.y
      for(const p of pieces)if(p.hit){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,Y+p.y,Y+p.y+p.H,p.hit,{noGrip:true}))
      }
      for(const leaf of leaves)leaf.hit=store.add(solid(ox+offset.x,oz+offset.z,.75,.05,yaw,Y,Y+3.23,'smooth',{noGrip:true,sweepRadius:3}))
      update()
    },
    drawElevation:function sharedFront(b,kit){
      // A site such as Doppler or re:Invent can wrap this callback to
      // replace the original 9.8 m panels, jambs and mullions itself.
      const ownGlass=art.drawElevation===sharedFront
      const {T,parent,box}=kit,Y=base??b.base,entry=kit.i===edge
      // Doppler and Day 1 supply their own bar() outside install().
      // Respect explicit roles even when clipping at the lobby head.
      const result=draw(b,{...kit,box:(x,y,z,w,h,d,a,color,role=facadeRole(w,h,d))=>{
        if(!entry)return box(x,y,z,w,h,d,a,color,role)
        const low=Math.max(Y+4.78,y-h/2),high=y+h/2
        if(high>low)box(x,(low+high)/2,z,w,high-low,d,a,color,role)
      }})
      if(!entry)return result
      fixed.length=0
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        if(ownGlass&&p.side){
          const localBox=(a,y,w,h,d,out,color,role)=>{
            const [X,Z]=world(p.side*a,out)
            box(X,Y+y,Z,w,h,d,yaw,color,role)
          }
          if(!p.hit){
            // Nearest fixed mullion ends at .177, behind the track at .19.
            localBox(Math.abs(p.x),2,p.w,p.H,p.d,Math.abs(p.x)<3.12 ? .082 : p.z,p.color,'windowFrame')
          }else if(p.y===0){
            localBox(1.555,1.705,.11,3.05,.26,0,wood,'windowFrame')
          }else{
            // Keep opaque wall outside the fitted room and below its sill.
            const end=1.5+p.w
            localBox((end+W)/2,-.1,end-W,9.8,.26,0,p.color)
            localBox((W+1.5)/2,-2.41,W-1.5,5.18,.26,0,p.color)
            localBox((W+1.5)/2,4.015,W-1.5,1.57,.26,0,p.color)
            localBox(W-.045,1.705,.09,3.05,.26,0,dark,'windowFrame')
            fixed.push({x:p.side*(W+1.52)/2,width:W-1.70})
          }
          continue
        }
        box(x,Y+p.y+p.H/2,z,p.w,p.H,p.d,yaw,p.color)
      }
      const root=new T.Group()
      root.position.set(ox,Y,oz);root.rotation.y=yaw;parent.add(root)
      const release=ground&&bindVisitSlab(ground,parent,[ox,oz,c,s],[[-W,W,0,D]])
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:-D/2,w:2*W,t:D,bottom:-.2,top:4.9}])
      const geo=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:0x9eafb4})
      const glass=new T.MeshStandardMaterial({color:0x8cafbd,transparent:true,opacity:.24,depthWrite:false})
      const glow=new T.MeshBasicMaterial({color:0xffedd3})
      function mesh(g,m,x,y,z,w,H,d){
        const obj=new T.Mesh(geo,m)
        obj.scale.set(w,H,d);obj.position.set(x,y,z);g.add(obj);return obj
      }
      for(const p of fixed){
        const pane=mesh(root,glass,p.x,1.705,0,p.width,3.05,.055)
        pane.userData.glazing={kind:'clear',collision:'fixed',transmission:.76}
        pane.userData.glass=true
      }
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        root.add(group)
        const pane=mesh(group,glass,0,1.615,0,1.42,3.13,.04)
        pane.userData.glazing={kind:'clear',collision:'moving',transmission:.78}
        pane.onBeforeRender=update
        for(const k of [-1,1]){
          mesh(group,metal,k*.73,1.615,0,.04,3.23,.1)
          mesh(group,metal,0,1.615+k*1.575,0,1.5,.08,.1)
        }
      }
      update()
      for(let i=-W+1;i<W;i+=2)mesh(root,glow,i,4.7,-D/2,.14,.09,D-.9)
      const lamp=new T.PointLight(0xffebcb,58,15,1.65)
      lamp.position.set(0,3.75,-D*.55);root.add(lamp)
      parent.addEventListener('removed',function remove(){
        parent.removeEventListener('removed',remove)
        rain.delete(root);release?.();geo.dispose();metal.dispose();glass.dispose();glow.dispose()
      })
      return true
    }
  })
}
