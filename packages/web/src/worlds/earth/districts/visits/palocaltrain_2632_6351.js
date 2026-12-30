// map-ref: OSM n12790892755 · Caltrain Palo Alto, Alma side
// https://www.caltrain.com/rider-information/restrooms
// https://graphics.stanford.edu/~nick/throne-cell-toilet/ (both photos, Aug 2025)
// https://www.southpasadenaca.gov/files/assets/public/v/1/boards-and-commissions/documents/community-srvcs-commission/2025-agendas/00-may-agenda-packet.pdf#page=19
// Metro equipment sheet, straight option observed here. Approximate fit.
// This is the freestanding public unit, not the historic depot or bicycle station.
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'

const id='osm-n12790892755',name='Palo Alto Caltrain · Restroom'
const yaw=Math.atan2(40,32),s=Math.sin(yaw),c=Math.cos(yaw)
const blue='#15659a',white='#edf2f5',steel='#a6b3ba',dark='#2d3941'
const face=1.22,landing=2.744,end=4.574,mid=.30,span=1.524
const entry=.35,width=.90,travel=.89,track=1.113
const room=(x,z)=>Math.abs(x)<=1.08&&Math.abs(z)<=face
const ramp=(x,z)=>Math.abs(x-mid)<=span/2&&z>=face&&z<=end
const paved=(x,z)=>room(x,z)||ramp(x,z)
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6351)return
  const [X,Z]=frame.position(37.4440333,-122.1653395)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  // POI only in OFM 20261220. Defer to any subsequently mapped structure.
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id===id||Math.hypot(h.x-X,h.z-Z)<3)return
    const ring=h.rim?.[0]
    if(!ring)continue
    let inside=false
    for(let n=0,m=ring.length-1;n<ring.length;m=n++){
      const [a,b]=local(...ring[m]),[u,v]=local(...ring[n])
      if((b>0)!==(v>0)&&a+(u-a)*b/(b-v)>0)inside=!inside
      let lo=0,hi=1
      for(const [p,q,l,r] of [[a,u,-1.1,1.1],[b,v,-face,end]]){
        if(p===q){if(p<l||p>r)hi=-1;continue}
        const t=(l-p)/(q-p),d=(r-p)/(q-p)
        lo=Math.max(lo,Math.min(t,d));hi=Math.min(hi,Math.max(t,d))
      }
      if(lo<=hi)return
    }
    if(inside)return
  }
  // Only suppress supplemental footprints centered inside this POI host.
  // The ramp, station, nearby shelter and both platforms stay independent.
  ;(data.artFootprints??=[]).push((x,z)=>room(...local(x,z)))
  const art=unit(world,local),k=key(X,Z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  data.cells.get(k).houses.push({...handmade,name,x:X,z:Z,size:2.16*2.44,lift:0,
    rim:[[[-1.08,-face],[1.08,-face],[1.08,face],[-1.08,face]].map(p=>world(...p))],
    height:2.56,levels:1,shape:'flat',pitched:false,unknown:false,
    colour:white,tile:steel,anchor:art.door,campusArt:art})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>old?.call(data.mask,x,z)||paved(...local(x,z))
  }
}

function unit(world,local){
  const [dx,dz]=world(entry,face)
  const door={id:id+'-ramp',x:dx,z:dz,length:width,width,normal:yaw,primary:true,gallery:true,thresholdDepth:1.5}
  const fixed=[],obstacles=[],leaf=[entry,0,track,width,2.06,.05]
  const plan={building:id,id:'G',floorLabel:'G',revision:2,partial:true,estimated:true,y:0,
    source:'https://graphics.stanford.edu/~nick/throne-cell-toilet/',
    rooms:[{id:'wc',name:'Restroom',x:-1.08,z:-face,w:2.16,d:2.44,kind:'room'}],
    doors:[[entry,face,width,0]],windows:[],furniture:[],footprints:[],
    features:[{id:door.id,x:entry,z:face,kind:'exit',name:'Platform approach',outdoors:true,publicEntry:true,to:[]}]}
  const plans=[plan]
  function add(x,y,z,w,h,d,color,furniture=false){
    const p=[x,y,z,w,h,d]
    fixed.push([...p,color])
    if(!furniture)return
    obstacles.push(p)
    plan.footprints.push({kind:'furniture',points:[
      [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  for(const a of [-1,1])add(a*1.04,0,-.04,.08,2.34,2.36,white)
  add(0,0,-1.18,2,2.34,.08,white)
  add(-.59,0,1.19,.98,2.34,.06,white)
  add(.94,0,1.19,.28,2.34,.06,white)
  add(entry,2.06,1.19,width,.28,.06,white)
  // Facing inward, WC against the right service chase. Basin recessed beside it.
  add(.86,0,-.62,.28,2.34,1.04,white,true)
  add(.46,.16,-.66,.52,.29,.38,null,true)
  add(.88,.73,.30,.24,.15,.69,null,true)
  add(-.936,.72,-.15,.128,.87,.66,white,true)
  add(-.20,.46,-1.034,.40,.27,.21,dark,true)
  obstacles.push(leaf)
  let terrain,base,toe,origin,mount,body,panel,last=0
  const slope=z=>base+(toe-base)*Math.min(1,Math.max(0,(z-landing)/(end-landing)))
  function place(x){
    leaf[0]=x
    if(panel)panel.position.x=x
    if(body){
      const [u,v]=world(x,track)
      body.x=u+origin.x;body.z=v+origin.z
    }
  }
  function tick(initial=false){
    if(!origin||!G.player?.pos)return
    const now=performance.now(),dt=Math.min(.07,Math.max(0,(now-last)/1000))
    last=now
    const p=G.player.pos,[x,z]=local(p.x-origin.x,p.z-origin.z),h=p.y-origin.y-base
    const active=h<2.06&&h> -1.8,r=(G.player.shape?.r??.4)+.020
    const open=active&&Math.abs(x-entry)<1.58&&z>-.25&&z<3.65
    const from=leaf[0],goal=open?entry-travel:entry
    const safe=(a,b)=>!active||Math.hypot(Math.max(0,Math.min(a,b)-width/2-x,x-Math.max(a,b)-width/2),
      Math.max(0,Math.abs(z-track)-.032))>r
    if(initial){
      for(const q of [goal,from,entry-travel,entry])if(safe(q,q)){place(q);break}
    }else{
      const to=from+Math.sign(goal-from)*Math.min(Math.abs(goal-from),dt*(open?2.1:1.3))
      if(to!==from&&safe(from,to))place(to)
    }
    if(room(x,z)&&h>-.34&&h<2.32)G.env.indoors=true
  }
  const rails=[[-.25,.84,-1.05,1.14,.042,.042],[.65,.84,-.65,.042,.042,.86],[0,.87,-1.05,.042,.62,.042]]
  const lights=[[-.51,2.24,-.72],[.46,2.24,-.72]]
  return {id,name,door,entryId:door.id,approach:5,pitch:-.09,paved,wall(){},splitContact:()=>true,
    tickEntry:()=>tick(),components:[{id:'privacy',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:'G',color:'#fff2d9',control:'always',groupId:id}}))],
    walkAt(px,pz){
      if(!terrain)return
      const [x,z]=local(px,pz)
      if(paved(x,z))return slope(z)
    },
    mapAt(px,pz,y){
      if(!terrain)return
      const [x,z]=local(px,pz),h=y+terrain(dx,dz)-base
      if(!room(x,z)||h<-.42||h>2.32)return
      return {name,plans,id:'G',room:'Restroom',x,z,planAngle:-yaw,obstacles,
        reviewObstacles:()=>[...obstacles.slice(0,-1),[entry-travel,...leaf.slice(1)]],outline:true}
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>1.15||z< -face||z>end)return false
      if(ramp(x,z)&&Math.abs(x-mid)>span/2-.05)return true
      return [...fixed,...rails,leaf].some(([u,y,v,w,h,d])=>y<1.85&&Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)
    },
    interior(b,{ground,offset,store,solid,parent}){
      terrain=ground;origin=offset;mount=parent;panel=body=null
      const high=z=>Math.max(...[-1,0,1].map(a=>ground(...world(z<=face?a*1.08:mid+a*span/2,z))))
      toe=high(end)+.025
      base=Math.max(toe+.145,high(-face)+.08,high(0)+.08,high(face)+.08,high(landing)+.08,high(landing+.915)+.05)
      tick(true)
      b.doors.push({...door,y:base})
      if(!store)return
      function hit(x,y,z,w,h,d,kind='smooth',opts={noGrip:true}){
        const [u,v]=world(x,z),Y=offset.y+base+y
        const q=solid(offset.x+u,offset.z+v,w/2,d/2,yaw,Y,Y+h,kind,opts),out=store.add(q)
        return out&&Number.isFinite(out.x)?out:q
      }
      for(const [x,y,z,w,h,d] of fixed)hit(x,y,z,w,h,d)
      body=hit(...leaf,'smooth',{noGrip:true,sweepRadius:1.7})
      hit(0,-.17,0,2.16,.17,2.44,'roof')
      hit(mid,toe-base-.06,(face+end)/2,span,base-toe+.06,end-face,'roof',{
        sampleTop:(x,z)=>offset.y+slope(local(x-offset.x,z-offset.z)[1])})
      for(const a of [-1,1]){
        const x=mid+a*(span/2-.025)
        for(const [u,v] of [[face,landing],[landing,end]]){
          for(const z of [u+.03,v-.03])hit(x,slope(z)-base,z,.05,.93,.05)
          for(const h of [.04,.46,.92]){
            const bottom=slope(v)-base+h-.04
            hit(x,bottom,(u+v)/2,.05,.08+slope(u)-slope(v),v-u,'smooth',{noGrip:true,crossbar:h>.1})
          }
        }
      }
      for(const [x,y,z,w,h,d] of rails)hit(x,y,z,w,h,d,'smooth',{noGrip:true,crossbar:true})
    },
    drawElevation(b,{i,box,tri,parent,T,top}){
      if(i!==0)return true
      const active=mount===parent&&!!origin,Y=base??b.base+.17
      const root=new T.Group(),leafRoot=new T.Group()
      root.position.set(...point(0,0,0));root.rotation.y=yaw;parent.add(root)
      leafRoot.position.set(leaf[0],0,track);root.add(leafRoot)
      if(active)panel=leafRoot
      function point(x,y,z){const [a,d]=world(x,z);return [a,Y+y,d]}
      function block(x,y,z,w,h,d,col){box(...point(x,y+h/2,z),w,h,d,yaw,col)}
      const cube=new T.BoxGeometry(),round=new T.SphereGeometry(.5,18,12)
      const pane=new T.PlaneGeometry()
      const assets=new Set([cube,round,pane])
      function material(color,opts={}){
        const m=new T.MeshStandardMaterial({color,...opts});assets.add(m);return m
      }
      const metal=material(steel,{metalness:.44,roughness:.29}),china=material(white,{roughness:.23})
      const bezel=material(dark),lamp=material('#fff3d5',{emissive:'#ffe6bd',emissiveIntensity:1.3})
      const glass=material('#293947',{transparent:true,opacity:.88,depthWrite:false,roughness:.42,side:T.DoubleSide})
      glass.forceSinglePass=true
      function part(group,m,x,y,z,w,h,d,g=cube){
        const o=new T.Mesh(g,m);o.scale.set(w,h,d);o.position.set(x,y,z);group.add(o);return o
      }
      function print(w,h,paint){
        const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
        paint(canvas.getContext('2d'))
        const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;assets.add(map)
        return material('#ffffff',{map})
      }
      for(const p of fixed)if(p[6])block(...p)
      for(const p of rails)block(...p,steel)
      for(const x of [-.78,.28])block(x,.84,-1.095,.036,.04,.09,steel)
      for(const z of [-1.04,-.26])block(.682,.84,z,.072,.04,.04,steel)
      block(0,-.17,0,2.16,.162,2.44,dark)
      const chips=print(384,384,g=>{
        g.fillStyle='#353137';g.fillRect(0,0,384,384)
        for(let n=0;n<5600;n++){
          g.fillStyle=['#8e8880','#cec1bd','#1d2427'][n%3]
          g.fillRect((n*47.37)%384,(n*n*23.71)%384,1.3,1.6)
        }
      })
      part(root,chips,0,-.004,0,2.16,.008,2.44)
      // Abstract botanical wall vinyl, original artwork.
      const vinyl=print(512,512,g=>{
        g.fillStyle='#1f3636';g.fillRect(0,0,512,512)
        for(let r=-1;r<6;r++)for(let n=-1;n<7;n++){
          g.save();g.translate(n*95+(r%2)*47,r*112);g.rotate(Math.sin(n+3*r)*.81)
          for(let t=0;t<15;t++){
            const w=4+33*Math.sin(Math.PI*t/15)
            for(const a of [-1,1]){
              g.fillStyle=['#9da792','#79978a','#475f58','#ccc7a8','#476960'][Math.abs(r+3*n+(a+1)/2)%5]
              g.beginPath();g.moveTo(0,-9*t);g.lineTo(a*w,-9*t-25);g.lineTo(a*w,-9*t-33);g.lineTo(0,-9*t-9);g.fill()
            }
          }
          g.restore()
        }
      })
      part(root,vinyl,0,1.17,-1.137,1.99,2.32,.005)
      for(const [x,z,d] of [[-.997,0,2.2],[.717,-.62,1.04],[.997,.49,1.18]]){
        part(root,vinyl,x,1.17,z,d,2.32,.005).rotation.y=Math.PI/2
      }
      part(root,vinyl,.853,1.17,-.097,.27,2.32,.005)
      for(const x of [-.986,.704])block(x,0,-1.128,.022,2.34,.022,white)
      // Ceramic pan, flush plate, folded changing station and wash recess.
      part(root,china,.46,.30,-.66,.52,.28,.38,round)
      part(root,china,.46,.43,-.66,.52,.07,.38,round)
      block(.644,.21,-.66,.14,.28,.35,white)
      block(.70,.95,-.56,.022,.11,.16,steel)
      block(.68,.985,-.56,.02,.04,.042,dark)
      block(-.866,1.23,-.15,.014,.034,.27,dark)
      block(.88,.73,.30,.24,.09,.69,white)
      for(const a of [-1,1])block(.88,.82,.30+a*.323,.24,.06,.044,white)
      block(.778,.82,.30,.036,.06,.603,white)
      block(.991,.82,.30,.018,.06,.603,white)
      block(.92,.821,.30,.028,.004,.028,dark)
      block(.93,.87,.29,.12,.025,.03,steel)
      block(.871,.85,.29,.024,.045,.03,steel)
      part(root,metal,.975,1.40,.30,.026,.93,.66)
      for(const y of [.92,1.88])part(root,lamp,.94,y,.30,.04,.025,.66)
      block(.881,1.18,.01,.136,.26,.084,dark)
      const ceiling=Math.max(2.34,top-Y)
      block(0,2.32,0,2.16,ceiling-2.32,2.44,white)
      block(0,2.29,.27,.51,.03,.42,steel)
      for(let n=-4;n<=4;n++)block(n*.048,2.282,.27,.022,.008,.34,dark)
      for(const [x,,z] of lights)part(root,lamp,x,2.313,z,.145,.026,.145,round)
      for(const x of [-.6,.6])for(const z of [-.93,.93])block(x,top-Y,z,.046,.28,.046,steel)
      block(0,top-Y+.28,0,2.05,.046,2.35,steel)
      for(let n=-1;n<=1;n++)for(let r=-2;r<=2;r++)block(.67*n,top-Y+.326,.46*r,.65,.012,.44,'#263854')
      // One translucent privacy insert. Reader and frame ride the same leaf.
      function slide(m,x,y,z,w,h,d){return part(leafRoot,m,x,y,z,w,h,d)}
      slide(china,0,.738,0,width,1.476,.05)
      slide(china,0,2.002,0,width,.116,.05)
      for(const side of [-1,1])slide(china,side*.40,1.71,0,.1,.468,.05)
      part(leafRoot,glass,0,1.71,0,.666,.432,1,pane)
      for(const a of [-1,1]){
        slide(bezel,a*.344,1.71,0,.022,.468,.035)
        slide(bezel,0,1.71+a*.225,0,.676,.018,.035)
      }
      slide(bezel,0,1.23,.032,.43,.23,.014)
      slide(lamp,.158,1.23,.041,.028,.028,.005)
      const sign=print(512,512,g=>{
        g.fillStyle=white;g.fillRect(0,0,512,512);g.fillStyle='#164061'
        g.font='bold 44px sans-serif';g.fillText('FREE BATHROOM',12,52)
        g.font='26px sans-serif';g.fillText('BAÑO GRATIS',13,91)
        g.fillStyle=blue;g.font='bold 68px sans-serif';g.fillText('throne',50,303)
      })
      part(root,sign,-.59,1.797,1.224,.96,.986,.006)
      block(-.59,.01,1.224,.98,.425,.008,blue)
      block(.94,.01,1.224,.28,.53,.008,blue)
      // Matched landing and inclined tread. No raised strip across either end.
      const y=z=>terrain?slope(z)-Y:z<=landing?0:-.145
      for(const [a,b] of [[face,landing],[landing,end]]){
        const l=mid-span/2,r=mid+span/2
        const A=point(l,y(a),a),B=point(r,y(a),a),C=point(r,y(b),b),D=point(l,y(b),b)
        tri(A,D,C,steel);tri(A,C,B,steel)
        for(const x of [l+.025,r-.025]){
          for(const h of [.04,.46,.92]){
            const dz=b-a,dy=y(b)-y(a)
            part(root,metal,x,h+(y(a)+y(b))/2,(a+b)/2,.05,h===.04?.08:.046,Math.hypot(dy,dz)).rotation.x=-Math.atan2(dy,dz)
          }
          block(x,y(a),a+.03,.05,.93,.05,steel)
          block(x,y(b),b-.03,.05,.93,.05,steel)
        }
      }
      if(active){
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,[{x:0,z:0,w:2.16,t:2.44,bottom:-.17,top:ceiling}])
        const lamps=lights.map(p=>{const l=new T.PointLight(0xfff2db,1.85,3,2);l.position.set(...p);root.add(l);return l})
        // streets.follow advances the moving contact once per update.
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release);covers.delete(root);for(const l of lamps)l.dispose?.()
          if(mount===parent){mount=panel=body=origin=terrain=null}
        })
      }
      cube.addEventListener('dispose',()=>{for(const resource of assets)if(resource!==cube)resource.dispose()})
      return true
    }}
}
