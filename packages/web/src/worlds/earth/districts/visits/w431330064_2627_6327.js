// © OpenStreetMap contributors, ODbL. Durant Avenue, north side.
// Esri World Imagery 37.868275,-122.25758. March 2025 Google Street View
// RpWQkAM5vBOpwaXgD-yeEQ and _SQrxhlk93BA3BtCzKxQ6A, heading 350.
// Storey heights, side/rear rhythm, roof lights and vestibule depth inferred.
import {replaceDefault} from '../outline.js'
import {wallWithGlass} from '../../../../buildings/architecture/glassOpenings.js'
import {preserved} from '../handmade.js'
import {G} from '../../../../core.js'

const rows=[
  [431330064,2525,3,10.25,'#f5efdf',8,10913,12041,11013,12857],
  [431330065,2533,4,12.95,'#f2eee4',6,11151,14031,11410,15996],
  [431330068,2539,3,10.7,'#c9aa87',4,11848,16348,12045,17753]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const houses=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses)houses.set(h,cell)
  const pos=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [id,address,levels,height,colour,n,a,b,c,d] of rows){
    const west=pos(a,b),east=pos(c,d)
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.38
    const matches=[]
    for(const [h,cell] of houses){
      const r=h.rim?.[0]
      if(r?.length!==n||h.rim.length!==1||h.direct&&h.id!=null&&Number(h.id)!==id)continue
      const edge=r.findIndex((p,k)=>near(p,east)&&near(r[(k+1)%n],west))
      if(edge>=0)matches.push({h,edge,cell})
    }
    if(matches.length!==1)continue
    const {h,edge,cell}=matches[0]
    if((h.detailTier!=null&&h.detailTier!==4)||(h.coverageTier!=null&&h.coverageTier!==4)||
      h.planOnly||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      preserved(h)||h.authored||h.claimed||h.reserved||h.owner||h.edited||
      h.part||h.lift||h.hidden||h.plan||h.profile||h.draw||h.model||h.campusArt||
      h.entry||h.anchor||h.entryId||h.arrivalDoor||h.mappedEntry||h.doors?.length||
      h.residence||h.tiered||h.heritage||h.tenants?.length||h.outlets?.length)continue
    const art=exterior(h.rim[0],edge,address,levels,colour)
    const shell=replaceDefault(cell,h,{id:art.id,height,draw:art.draw,blockedAt:art.blockedAt})
    Object.assign(shell,{levels,unknown:false,shape:'flat',pitched:false,anchor:art.door})
    Object.assign(shell.campusArt,{door:art.door,entryId:art.door.id,tickEntry:art.tickEntry})
  }
}
function exterior(ring,edge,address,levels,coat){
  const deco=address===2525,classic=address===2533
  const id='durant-'+address
  const [X,Z]=ring[edge],[U,V]=ring[(edge+1)%ring.length]
  const L=Math.hypot(X-U,Z-V),C=(X-U)/L,S=(Z-V)/L,yaw=-Math.atan2(S,C)
  const world=(a,d)=>[(X+U)/2+C*a-S*d,(Z+V)/2+S*a+C*d]
  const local=(x,z)=>[(x-(X+U)/2)*C+(z-(Z+V)/2)*S,(z-(Z+V)/2)*C-(x-(X+U)/2)*S]
  const sill=-1.05,[x,z]=world(0,sill)
  const door={x,z,normal:yaw,length:1.96,thresholdDepth:0,primary:true,id:id+'-entry'}
  const leaves=[{sign:-1},{sign:1}]
  let progress=0
  function pose(){
    for(const p of leaves){
      const [a,b]=world(p.sign*(.49+progress*1.03),sill)
      if(p.node){p.node.position.x=a;p.node.position.z=b}
    }
  }
  function blockedAt(px,pz){
    const [a,d]=local(px,pz)
    if(Math.abs(a)<=1.2&&d>=sill-.18&&d<=.18){
      if(Math.abs(a)>=1.03)return true
      return Math.abs(d-sill)<.09&&Math.abs(Math.abs(a)-(.49+progress*1.03))<=.49
    }
    for(let i=0;i<ring.length;i++){
      if(i===edge)continue
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
      const t=Math.min(1,Math.max(0,((px-x)*(u-x)+(pz-z)*(v-z))/((u-x)**2+(v-z)**2)))
      if(Math.hypot(px-x-t*(u-x),pz-z-t*(v-z))<.16)return true
    }
    return Math.abs(d)<.16&&Math.abs(a)<L/2
  }
  function draw(b,k){
    const {T,tri,quad}=k,r=b.rim[0],base=b.base,wall=b.eave
    const roof=r.map(([x,z])=>[x,wall,z])
    const faces=T.ShapeUtils.triangulateShape(r.map(([x,z])=>new T.Vector2(x,z)),[])
    for(const [a,c,d] of faces){
      tri(roof[a],roof[d],roof[c],deco?'#bab4aa':'#dedbd0')
      // The underside is visible from the landing through the glazed openings.
      tri(roof[a],roof[c],roof[d],'#e2dace')
    }
    for(let i=0;i<r.length;i++){
      const [x,z]=r[i],[u,v]=r[(i+1)%r.length],l=Math.hypot(x-u,z-v)
      const openings=[]
      elevation(b,{...k,i,x,z,u,v,l,base,wall,openings})
      wallWithGlass(roof[i],roof[(i+1)%r.length],base-3,openings,
        (A,B,C,D)=>quad(A,B,C,D,coat))
    }
  }
  return {id,door,blockedAt,draw,
    tickEntry(px,pz){
      const [a,d]=local(px,pz)
      const open=Math.abs(a)<2.45&&Math.abs(d-sill)<2.85
      const next=Math.max(0,Math.min(1,progress+(open?1:-1)*Math.min(.08,G.time.dt||0)*3))
      if(next===progress)return
      const r=G.player?.shape?.r??.42
      if(!open&&Math.abs(d-sill)<r+.08&&Math.abs(a)>Math.min(next,progress)*1.03-r&&
        Math.abs(a)<.98+Math.max(next,progress)*1.03+r)return
      progress=next
      pose()
    }
  }
  function elevation(b,k){
      const {parent,T,i,x,z,u,v,l,base,wall,box,tri,openings}=k
      const front=i===edge,dx=(x-u)/l,dz=(z-v)/l,angle=-Math.atan2(dz,dx)
      const point=(a,y,d)=>[(x+u)/2+dx*a-dz*d,base+y,(z+v)/2+dz*a+dx*d]
      const H=wall-base,step=H/levels
      const ivory='#eee5d4',metal='#47443f',frame=deco?'#ba926a':classic?'#d7cbb7':'#544f46'
      const piece=(a,y,d,w,h,t,color)=>box(...point(a,y,d),w,h,t,angle,color)
      const cut=(a,y,w,h)=>{
        const [x,lo,z]=point(a,y,0)
        openings.push({x,z,nx:-dz,nz:dx,w,lo,hi:lo+h})
      }
      const panes=[]
      function pane(a,y,w,h,d,parts){
        const A=point(a-w/2,y,d),B=point(a+w/2,y,d)
        panes.push(...A,...B,B[0],B[1]+h,B[2],...A,B[0],B[1]+h,B[2],A[0],A[1]+h,A[2])
        for(let j=0;j<=parts;j++)piece(a-w/2+w*j/parts,y+h/2,d+.025,.075,h,.115,frame)
        for(const q of [0,.63,1])piece(a,y+q*h,d+.03,w+.1,q===.63?.045:.095,.13,frame)
        piece(a,y-.09,d+.055,w+.24,.105,.26,ivory)
      }
      function window(a,y,w,h,parts=2,d=-.07){
        cut(a,y,w,h)
        pane(a,y,w,h,d,parts)
        for(const s of [-1,1])piece(a+s*w/2,y+h/2,d/2,.10,h,Math.abs(d)+.12,frame)
      }
      function rail(a,y,d,w){
        piece(a,y+.9,d,w,.07,.075,metal)
        const m=Math.ceil(w/.19)
        for(let j=0;j<=m;j++)piece(a+w*(j/m-.5),y+.45,d,.032,.9,.035,metal)
      }
      piece(0,H-.09,.045,l+.02,.18,.28,ivory)
      piece(0,H+.09,.025,l,.2,.16,coat)
      if(front){
        // Street View, March 2025. Keep the central walk and garage aprons clear.
        const brick=deco?'#c09c73':'#98694e'
        const depth=classic?1.35:2.18
        piece(0,-.055,depth/2,2.32,.13,depth,'#c6b7a0')
        for(const side of [-1,1]){
          const inside=classic?1.46:1.28
          const span=classic?Math.min(1.54,l*.23-inside):l/2-inside-.18
          if(span<.45)continue
          const mid=side*(inside+span/2),top=classic?.15:deco?.31:.59
          piece(mid,top/2-.14,depth*.53,span,top+.28,depth*.86,brick)
          piece(mid,top,depth*.53,span+.04,.085,depth*.87,'#bf9973')
          piece(mid,top+.05,depth*.53,span-.13,.07,depth*.74,'#71543c')
          const count=Math.max(1,Math.floor(span/(deco?.8:1.25)))
          for(let j=0;j<count;j++){
            const a=side*(inside+(j+.5)*span/count)
            const width=span/count*(deco?1:.81)
            const h=deco?.74:classic?.46:.54+.19*(j%2)
            piece(a,top+h*.42,depth*.54,width,h*.82,.79,'#536333')
            piece(a,top+h*.86,depth*.54,width*.82,h*.38,.64,j%2?'#778440':'#83904a')
            piece(a+side*.08,top+h*1.04,depth*.54,width*.51,h*.22,.43,'#939e56')
          }
          if(deco){
            for(const y of [.45,1.47])piece(mid,y,depth,span,.055,.065,'#262930')
            const bars=Math.ceil(span/.165)
            for(let j=0;j<=bars;j++)piece(side*(inside+span*j/bars),.94,depth,.029,1.32,.035,'#262930')
            piece(side*inside,.82,depth,.11,1.75,.11,'#272830')
          }else if(!classic){
            rail(mid,top,depth*.96,span)
            for(let j=0;j<5;j++)piece(side*1.19,top*(1-j/5)/2,depth*(j+.5)/5,.16,top*(1-j/5),depth/5,brick)
          }
        }
        cut(0,-.25,2.1,classic||deco?2.9:3.31)
        for(const s of [-1,1])piece(s*1.11,1.23,-.57,.16,2.86,1.22,coat)
        piece(0,classic||deco?2.66:3.09,-.54,2.25,.14,1.23,ivory)
        if(!classic&&!deco)piece(0,2.8,sill,2.1,.51,.14,frame)
        piece(0,-.09,-.55,2.16,.16,1.35,'#ad9a84')
        b.doors.push({...door,y:base})
        const cube=new T.BoxGeometry(.98,2.6,.11)
        const timber=new T.MeshStandardMaterial({color:deco?0x805638:0x513e30})
        for(const p of leaves){
          const mesh=new T.Mesh(cube,timber)
          mesh.rotation.y=yaw
          mesh.position.set(...point(p.sign*(.49+progress*1.03),1.29,sill))
          parent.add(mesh)
          if(!k.visualOnly)p.node=mesh
        }
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          for(const p of leaves)if(p.node?.geometry===cube)p.node=null
          cube.dispose();timber.dispose()
        })
      }
      if(deco&&front){
        for(let f=1;f<3;f++){
          const w=f===1?2.68:4.66
          window(0,f*step+.85,w,1.62,f===1?2:3,-.32)
          for(let j=0;j<Math.round(w/.34);j++)piece(.17-w/2+j*.34,f*step+.38,.06,.29,.8,.22,frame)
        }
        for(const s of [-1,1])piece(s*1.76,2.44,.15,.34,.95,.29,frame)
        piece(0,H-.63,.85,5.45,.14,1.98,ivory)
        for(let j=-10;j<=10;j++)piece(j*.255,H-.72,.87,.055,.12,1.96,frame)
      }else if(front){
        const center=l*(classic?.361:.305),bw=l*(classic?.214:.222)
        for(const s of [-1,1]){
          const a=s*center
          for(let f=classic?1:0;f<levels;f++){
            const y=f*step,h=step*.54
            cut(a,y+.73,bw,h)
            pane(a,y+.73,bw,h,.68,classic?3:1)
            for(const t of [-1,1]){
              const p=a+t*(bw/2+.24),r=angle+t*.94
              const A=point(a+t*bw/2,y+.73,.68),B=point(a+t*(bw/2+.48),y+.73,.02)
              panes.push(...A,...B,B[0],B[1]+h,B[2],...A,B[0],B[1]+h,B[2],A[0],A[1]+h,A[2])
              box(...point(p,y+.73+h,.35),.84,.1,.1,r,frame)
              piece(a+t*(bw/2+.48),y+step/2,.025,.12,step,.14,ivory)
              for(const [lo,hi] of [[0,.73],[.73+h,step]])
                box(...point(p,y+(lo+hi)/2,.35),.85,hi-lo,.14,r,coat)
            }
            piece(a,y+.35,.64,bw,.73,.17,coat)
            piece(a,y+(step+.73+h)/2,.64,bw,step-.73-h,.17,coat)
            piece(a,y+.03,.32,bw+.48,.12,.92,ivory)
          }
          if(classic){
            piece(a,1.19,.045,bw,2.38,.16,'#dedbd2')
            for(let j=0;j<6;j++)piece(a,.26+j*.39,.134,bw,.027,.03,'#aaa59a')
            piece(a,2.52,.24,bw+.46,.23,.52,ivory)
            for(let f=0;f<4;f++)window(s*l*.153,f*step+.8,1.56,f?1.69:1.34)
            const r=bw/2+.61,peak=point(a,H+1.65,.96)
            tri(point(a-r,H,.96),point(a+r,H,.96),peak,ivory)
            for(const t of [-1,1]){
              const A=point(a+t*r,H,.98),B=point(a+t*r,H,-3.4),D=point(a,H+1.65,-3.4)
              k.quad(...(t>0?[peak,A,B,D]:[A,peak,D,B]),'#796958')
            }
          }
        }
        if(classic){
          for(const s of [-1,1])piece(s*1.55,1.55,1.05,.31,3.1,.32,ivory)
          piece(0,3.14,.57,3.76,.36,1.65,ivory)
          for(const f of [1,2,3]){
            window(0,f*step+.14,1.23,2.32,2,-.3)
            if(f!==2){
              piece(0,f*step+.06,.6,3.51,.13,1.35,frame)
              rail(0,f*step+.13,1.24,3.48)
            }
          }
          for(const s of [-1,1])piece(.94+s*.31,H*.64,1.04,.041,H*.78,.05,metal)
          for(let j=0;j<30;j++)piece(.94,3.44+j*.32,1.04,.67,.03,.04,metal)
          for(const s of [-1,1])k.quad(point(-l/2,H+.04,-1.9+s*2.45),point(l/2,H+.04,-1.9+s*2.45),
            point(l/2,H+1.08,-1.9),point(-l/2,H+1.08,-1.9),'#8d7969')
        }else{
          for(const f of [1,2]){
            const y=f*step
            window(0,y+.2,3.34,2.27,3,-.85)
            piece(0,y+.06,.48,3.95,.22,1.32,coat)
            piece(0,y+.39,1.07,3.94,.59,.19,coat)
            rail(0,y+.52,1.07,3.84)
          }
          for(let j=-9;j<=9;j++){
            const top=2.5+.55*Math.sqrt(1-(j/9.5)**2)
            piece(j*.115,(top+3.31)/2,.085,.119,3.31-top,.24,coat)
          }
          piece(0,H,.53,l+.8,.19,1.56,ivory)
          for(let j=-9;j<=9;j++)piece(j*.64,H-.19,.61,.115,.22,1.42,metal)
        }
      }else if(l>2.4){
        const wing=deco&&dx>.92&&l<4.5
        const bays=wing?1:Math.max(1,Math.floor(l/3.85))
        for(let f=0;f<levels;f++)for(let j=0;j<bays;j++){
          window(l*((j+.5)/bays-.5),f*step+.92,wing?2.28:Math.min(1.48,l/bays*.52),1.5,wing?3:2)
        }
        if(wing)for(let j=0;j<10;j++)piece((j-4.5)*.3,H-.53,.07,.25,.72,.19,frame)
      }
      if(front){
        const lights=deco?[[-2.4,10],[1.8,10],[-2.4,24],[1.8,24]]:
          classic?[[-4,13],[4,13],[-4,22],[4,24],[-4,27]]:[[0,8]]
        for(const [a,d] of lights){
          piece(a,H+.12,-d,2.62,.26,1.68,'#958e82')
          for(let j=-1;j<=1;j++)piece(a+j*.81,H+.27,-d,.76,.08,1.46,'#53595b')
        }
      }
      if(panes.length){
        const geo=new T.BufferGeometry()
        geo.setAttribute('position',new T.Float32BufferAttribute(panes,3))
        const mat=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,
          depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
        const mesh=new T.Mesh(geo,mat)
        mesh.userData.glass=true
        parent.add(mesh)
        parent.addEventListener('removed',function dispose(){
          parent.removeEventListener('removed',dispose)
          geo.dispose();mat.dispose()
        })
      }
  }
}
