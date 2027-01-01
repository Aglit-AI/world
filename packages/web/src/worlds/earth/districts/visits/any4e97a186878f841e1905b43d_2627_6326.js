// OSM contributors, ways 622978038 and 622978041. Coordinates are interior
// probes, not doors. The former school name is historical, not current signage.
// Street doors, partitions and stairs are inferred from the footprint.
import {stockPlan} from '../stockPlan.js'
import {introductions} from '../guide.js'
import {G} from '../../../../core.js'
import {preserved} from '../handmade.js'

const buildings = [
  {way:622978038,address:'1712 Euclid Avenue',use:'university',
    probes:[[37.87710,-122.26082],[37.87726,-122.26090]]},
  {way:622978041,address:'2479 Le Conte Avenue',use:'dormitory',levels:3,
    probes:[[37.87707,-122.26112],[37.87725,-122.26115]]}
]

function contains(ring,[x,z]){
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i], [c,d]=ring[j]
    if((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) inside=!inside
  }
  return inside
}

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  const sites=buildings.map(b=>({...b,points:b.probes.map(p=>frame.position(...p)),hits:new Set()}))
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.rim?.length||h.part)continue
    for(const s of sites)if(s.points.every(p=>contains(h.rim[0],p)&&
      !h.rim.slice(1).some(r=>contains(r,p))))s.hits.add(h)
  }
  for(const s of sites){
    if(s.hits.size!==1)continue
    const [h]=s.hits
    if(sites.some(other=>other!==s&&other.hits.has(h))||
      preserved(h)||h.authored||h.edited||h.campusArt||h.mountedFloor||
      h.interiorDoors||h.entryId||h.outlets?.length||h.tenants?.length||
      h.reviewedShell||h.custom||h.listing||h.booked)continue
    if(h.metadata?.use && !['unknown',s.use].includes(h.metadata.use))continue
    h.metadata={...h.metadata,use:s.use}
    if(!h.name)h.name=s.address
    if(s.levels&&!h.levels)h.levels=s.levels
    // Let nearby local guides use the address only when it is the active
    // building name. Never replace an authored introduction or a tenant.
    if(h.name===s.address&&!introductions.has(h.name)){
      const text=s.use==='university'
        ? 'This Euclid Avenue building used to house the Franciscan School of Theology. The residence next door faces Le Conte Avenue.'
        : 'You\'re on Le Conte Avenue. This three-story residence is just west of the former Franciscan School of Theology on Euclid.'
      introductions.set(h.name,{title:h.name,text,url:'https://www.openstreetmap.org/way/'+s.way})
    }
    mount(h,s)
  }
}

// Inferred teaching wing and residence. No surveyed plan or lift evidence.
// Choose a street-facing edge and fit a clear rectangle inside the actual ring.
// Local +z points indoors. Map, solids and drawing share this transform.
function fit(h,s){
  const ring=h.rim[0],home=s.use==='dormitory'
  if(h.rim.length!==1||h.residence||h.model||h.lift||h.profile||h.draw||h.entry||h.reconstruction)return
  let best
  ring.forEach(([a,b],i)=>{
    const [c,d]=ring[(i+1)%ring.length],l=Math.hypot(c-a,d-b)
    if(l<9)return
    let C=(c-a)/l,S=(d-b)/l
    const X=(a+c)/2,Z=(b+d)/2
    if(!contains(ring,[X-S*.4,Z+C*.4])){C=-C;S=-S}
    if((home?-C:S)<.78)return
    const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
    const local=(x,z)=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S]
    const layout=stockPlan([ring.map(p=>local(...p).map(v=>Math.abs(v)<1e-5?0:v))],2,s.use,s.way)
    if(!layout||layout.half<4.2||layout.depth<14)return
    const score=layout.half*layout.depth
    if(!best||score>best.score)best={score,world,local,i,C,S,X,Z,layout}
  })
  return best
}

function mount(h,s){
  const fitResult=fit(h,s)
  if(!fitResult)return
  const {world,local,i,C,S,X,Z,layout:{half:w,depth:D}}=fitResult
  const home=s.use==='dormitory',id='w'+s.way,angle=Math.atan2(S,C)
  const count=h.levels||Math.max(1,Math.round(h.height/3.6))||1
  if(!Number.isInteger(count)||count>5||count<1||h.height<count*2.65)return
  const door={id:id+'-entry',x:X,z:Z,normal:Math.atan2(S,-C),width:2,length:2,primary:true}
  const plans=[],state={},end=count>1?D-6:D,aisle=1.25
  const bays=Math.max(2,Math.floor(end/(home?4:5))),step=end/bays
  const at=(x,z,y)=>{
    if(!state.pitch||Math.abs(x)>w||z<0||z>D||y<-.45||y>=count*state.pitch)return
    const f=plans[Math.min(count-1,Math.floor((y+.2)/state.pitch))]
    const room=f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
    return {name:h.name,building:id,id:f.id,room:room?.name||'Landing',plans,x,z,
      outline:true,estimated:true,trainingEligible:false,planAngle:angle,obstacles:[]}
  }
  const panes=[-1,1].map(side=>side*(w+aisle)/2)
  const art={id,entryId:door.id,door,plans,streetEdges:new Set([i]),
    mapAt(a,b,y){
      if(state.pitch&&state.ground)return at(...local(a,b),y+state.ground(X,Z)-state.Y)
    },
    walkAt(a,b){
      if(!state.pitch||!state.offset)return
      const [x,z]=local(a,b),y=G.player?.pos?.y-state.offset.y-state.Y
      if(!Number.isFinite(y)||Math.abs(x)>w||z<0||z>D)return
      let nearest
      for(const p of plans){
        let level=p.y
        if(z>end+1&&z<D-1&&Math.abs(x)<1.3&&count>1){
          const k=x<0?p.index:p.index-1
          if(k<0||k>=count-1)continue
          level=(k+(x<0?(z-end-1)/8:1-(z-end-1)/8))*state.pitch
        }else if(z>=D-1&&Math.abs(x)<1.3&&count>1){
          if(p.index===count-1)continue
          level+=state.pitch/2
        }
        if(Math.abs(y-level)<1.05&&(nearest==null||Math.abs(y-level)<Math.abs(y-nearest)))nearest=level
      }
      if(nearest!=null)return state.Y+nearest
    },
    splitContact(n,wall){
      if(n!==i||!state.pitch)return false
      const r=h.rim[0],a=r[i],b=r[(i+1)%r.length],sign=Math.sign(local(...a)[0])
      wall(...a,...world(sign,0));wall(...world(-sign,0),...b)
      return true
    },
    wall(b,{openings,ground,box}){
      const lo=ground(X,Z),pitch=(b.eave-lo-.15)/count
      if(!Number.isFinite(pitch)||pitch<2.45)return
      const frame=(x,y,z,width,height,depth,tint,role)=>{
        const [a,c]=world(x,z)
        box(a,lo+y,c,width,height,depth,-angle,tint,role)
      }
      for(const side of [-1,1])frame(side*1.07,1.18,-.04,.14,2.36,.22,'#795944')
      frame(0,2.43,-.04,2.28,.14,.22,'#795944')
      for(let k=0;k<count;k++)for(const x of panes){
        const sill=k*pitch+.86,H=Math.min(1.55,pitch-1.13)
        const [a,c]=world(x,0)
        openings.push({x:a,z:c,nx:S,nz:-C,w:2,lo:lo+sill,hi:lo+sill+H})
        frame(x,sill+H/2,0,2,H,.05,'#516676','pane')
        for(const dx of [-1,-.33,.33,1])frame(x+dx,sill+H/2,0,.065,H,.115,'#ebdec5','windowFrame')
        for(const dy of [0,H])frame(x,sill+dy,0,2.12,.085,.18,'#ebdec5','windowFrame')
      }
      openings.push({x:X,z:Z,nx:S,nz:-C,w:2,lo:lo-.12,hi:lo+2.36})
    },
    interior(b,{ground,offset,store,solid,box}){
      const Y=ground(X,Z),pitch=(b.eave-Y-.15)/count
      if(!Number.isFinite(pitch)||pitch<2.45){state.pitch=0;plans.length=0;return}
      Object.assign(state,{ground,offset,Y,pitch})
      b.doors.push({...door,y:Y})
      plans.length=0
      function block(x,y,z,width,height,depth,color,collide=true){
        const [a,c]=world(x,z)
        box(a,Y+y+height/2,c,width,height,depth,-angle,color)
        if(collide&&store&&offset)store.add(solid(offset.x+a,offset.z+c,width/2,depth/2,-angle,
          offset.y+Y+y,offset.y+Y+y+height,'smooth',{noGrip:true}))
      }
      const paint='#ded8c7',wood='#89694f',rail='#4e5754'
      for(let k=0;k<count;k++){
        const y=k*pitch,code='F'+(k+1),rooms=[],doors=[],features=[],furniture=[]
        const plan={id:code,index:k,y,building:id,estimated:true,trainingEligible:false,
          floorLabel:'Level '+(k+1)+' (inferred)',rooms,doors,features,furniture,windows:panes.map(x=>[x,0,2,0]),links:[],footprints:[]}
        plans.push(plan)
        function room(name,x,z,width,depth,kind='room'){
          rooms.push({id:code+'-'+rooms.length,name,x,z,w:width,d:depth,kind,
            visitRings:[[[x,z],[x+width,z],[x+width,z+depth],[x,z+depth]]]})
        }
        room('Hall',-aisle,0,2*aisle,end,'hall')
        if(!k){doors.push([0,0,2,0]);features.push({kind:'exit',name:'Outside',x:0,z:0,outdoors:true,to:[]})}
        const back=count>1?end+1:D
        block(0,y-.12,back/2,2*w,.12,back,home?'#b89b7b':'#bab7a9')
        block(0,y,D-.05,2*w,pitch,.1,paint)
        for(const side of [-1,1]){
          const x=side<0?-w:aisle,width=w-aisle
          block(side*(w-.05),y,D/2,.1,pitch,D,paint)
          for(let j=0;j<bays;j++){
            const z=j*step,mid=z+step/2
            const bath=side===1&&j===bays-1
            const name=bath?'Bathroom':!j&&side<0?(home?'Common room':'Reading room'):
              !k&&!j?'Reception':home?'Bedroom '+(100*(k+1)+2*j+(side<0?1:2)):'Seminar room '+(100*(k+1)+2*j+(side<0?1:2))
            room(name,x,z,width,step)
            doors.push([side*aisle,mid,0,1.1])
            block(x+width/2,y,z+step-.05,width,pitch,.1,paint)
            const run=(step-1.1)/2
            for(const dir of [-1,1])block(side*aisle,y,mid+dir*(run+1.1)/2,.1,pitch,run,paint)
            block(side*aisle,y+2.18,mid,.1,pitch-2.18,1.1,wood,false)
            const fx=side*(w-.85),fz=mid-.35
            if(bath){
              block(fx,y,fz,.56,.42,.72,'#f4f5f1')
              block(fx,y+.42,fz+.27,.56,.42,.18,'#e6ebe7')
              block(fx,y,mid+1,.6,.82,.55,'#edf3f1')
            }else if(name.startsWith('Bedroom')){
              block(fx,y,mid,1.05,.45,2.05,wood)
              block(fx,y+.45,mid,1,.14,2,'#738c99',false)
              block(fx,y+.59,mid-.72,.8,.11,.38,'#f6f0db',false)
            }else{
              block(fx,y+.7,mid,1.1,.08,1.8,wood)
              for(const dz of [-.7,.7])block(fx,y,mid+dz,.92,.7,.09,rail)
            }
          }
        }
        if(count===1)continue
        room('Landing',-w,end,2*w,1,'hall')
        room('Stairs',-1.3,end+1,2.6,5,'hall')
        for(const side of [-1,1]){
          const breadth=w-1.3
          block(side*(1.3+breadth/2),y-.12,end+3.5,breadth,.12,5,wood)
          block(side*1.35,y,end+3.5,.1,pitch,5,paint)
          room('Storage',side<0?-w:1.3,end+1,breadth,5)
          if(k+side>=0&&k+side<count)features.push({kind:'stairs',name:side>0?'Up':'Down',
            x:-side*.65,z:end+1,id:code+side,connectionId:id+'-'+Math.min(k,k+side),to:['F'+(k+side+1)]})
          else block(-side*.65,y,end+1,1.3,1.1,.1,rail)
        }
        if(k===count-1)continue
        const n=Math.ceil(pitch/.34),rise=pitch/(2*n)
        block(0,y+pitch/2-.14,D-.5,2.6,.14,1,wood)
        for(let t=0;t<n;t++)for(const dir of [-1,1]){
          const z=end+1+(t+.5)*4/n,top=dir<0?(t+1)*rise:pitch-t*rise
          block(dir*.65,y+top-.13,z,1.3,.13,4/n,wood)
          block(dir*.07,y+top,z,.07,.92,4/n,rail)
        }
      }
    }
  }
  h.campusArt=art
}
