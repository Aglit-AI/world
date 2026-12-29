// 坤宁宫 · Kunninggong · one mounted museum display, south veranda.
// Palace Museum 236487, 225719 and 225964. 故宫博物院院刊 2017/4 figs 1–5.
// OFM 20261220_080001_pt 14/13489/6207. Fitted timbers and exhibit sizes.
import {handmade} from '../handmade.js'
import {miniature} from '../miniatures.js'
import {sheet} from '../glazing.js'
const id='kunninggong',name='坤宁宫 · Palace of Earthly Tranquility'
const angle=Math.atan2(.92,49.47),c=Math.cos(angle),s=Math.sin(angle)
const red=0xab3226,oxblood=0x72221e,jade=0x246459,blue=0x1a425c,
  gold=0xf3c366,stone=0xd5ccc0,ink=0x37241e,walnut=0x623321,cloth=0x942127
const sides=[-1,1],bay=4.96,front=6.48,half=3.5*bay,edge=11.68
export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6207)return
  const [a,b]=frame.position(39.9158956,116.3908139)
  const cx=a-14.556,cz=b-386.821
  const world=(x,z)=>[cx+c*x+s*z,cz+c*z-s*x]
  const local=(x,z)=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
  const near=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.abs(h.x-cx)<29&&Math.abs(h.z-cz)<44&&h.rim?.length)near.push(h)
  }
  function match(lo,hi,points){
    const hits=near.filter(h=>(h.lift||0)===lo&&h.height===hi&&h.rim.length===1&&
      h.rim[0].length===points.length&&points.every(([x,z])=>
        h.rim[0].some(([u,v])=>Math.hypot(u-a-x,v-b-z)<.39)))
    return hits.length===1?hits[0]:null
  }
  const out=[[-39.06,-374.68],[-39.52,-398.04],[9.95,-398.96],[10.41,-375.6]]
  const top=[[-34.48,-380.18],[-34.48,-393],[4.91,-393.92],[5.37,-380.64]]
  const deck=match(0,3,out)
  const body=match(0,9,[[-37.23,-395.75],[7.66,-396.21],[7.66,-378.35],[-36.77,-377.43]])
  const belt=match(0,13,top)
  const crown=match(13,22,[[-36.31,-394.84],[6.28,-395.29],[6.74,-379.26],[-35.85,-378.35]])
  const skirts=out.map((p,k)=>match(9,12,[p,out[(k+1)%4],top[k],top[(k+1)%4]]))
  const owners=[deck,body,belt,crown,...skirts]
  if(new Set(owners).size!==8||owners.some(h=>!h||h.edited||h.model||h.authored||
    h.protected||h.campusArt||h.detailTier===1||h.profile||h.inferred||h.colonnade||h.steps))return
  // Borrow the datum only. The connecting court remains owned by the
  // 32-vertex 88543070 polygon, including its opening for Jiaotaidian.
  const court=near.find(h=>h.height===3&&!h.lift&&h.rim[0].length===32&&
    Math.hypot(h.x-a+13.225,h.z-b+345.499)<.45)
  if(!court)return
  const anchor=court.anchor||{x:court.x,z:court.z}
  const open={wall(){},splitContact(){return true},blockedAt(){return false},drawElevation(){return true}}
  function attach(h,lift,height,art,colour){
    Object.assign(h,handmade,{lift,height,anchor,east:null,fittings:null,shape:'flat',pitched:false,unknown:false,
      campusArt:{...open,...art},publicEntrances:[],colour,tile:colour})
  }
  attach(deck,0,3,{drawElevation(h,{x,z,u,v,base,box}){
    box((x+u)/2,base+.97,(z+v)/2,Math.hypot(u-x,v-z),4.06,.08,-Math.atan2(v-z,u-x),'#b6a897')
    return true
  }},'#d5ccc0')
  body.name=name
  attach(body,3,9,veranda(world,local), '#8d2921')
  attach(belt,12,13,{drawElevation(h,{i,box}){
    if(i===0){
      box(cx,h.base+.38,cz,39.86,.76,13.15,angle,'#9b2e21')
      box(cx,h.base+.84,cz,40.38,.16,13.62,angle,'#245e59')
      box(cx,h.base+.96,cz,40.52,.08,13.74,angle,'#f0b84c')
    }
    return true
  }},'#69261b')
  // Existing four lower hip facets in west, north, east, south order.
  function hip(which){
    const upper=which===4,w=upper?21.5:24.74,d=upper?8.25:edge,
      run=upper?d:5.1,rise=upper?9:3
    function lift(r){return rise*r*(.52+.48*r)}
    return {roof(h,y,{quad,box}){
      for(const k of upper?[0,1,2,3]:[which]){
        const across=k%2===1,sign=k<2?-1:1,n=across?66:28
        function at(t,r){
          const u=w-r*run,v=d-r*run
          const [X,Z]=world(across?t*u:sign*u,across?sign*v:t*v)
          return [X,y+lift(r),Z]
        }
        for(let j=0;j<n;j++)for(let m=0;m<5;m++){
          const p=2*j/n-1,q=p+2/n,r=m/5,t=(m+1)/5
          const vs=[at(p,r),at(q,r),at(q,t),at(p,t)]
          quad(...(k===1||k===2?vs.reverse():vs),j%3===0?'#f2ad33':'#d48b1a')
        }
      }
      if(upper){
        box(cx,y+rise+.09,cz,2*(w-run)+.38,.24,.48,angle,'#d89724')
        for(const side of sides)for(let j=0;j<4;j++){
          const [X,Z]=world(side*(w-run+.16*j),0)
          box(X,y+rise+.3+j*.21,Z,.72-.09*j,.23,.48,angle,'#f5b53d')
        }
      }
      return {clipped:true,contactBounds:{underside:y-.12,top:y+rise},height(X,Z){
        const [x,z]=local(X,Z)
        return y+lift(Math.max(0,Math.min(1,(w-Math.abs(x))/run,(d-Math.abs(z))/run)))
      }}
    }}
  }
  skirts.forEach((h,k)=>attach(h,8.88,9,hip(k),'#956128'))
  attach(crown,12.88,13,hip(4),'#b77d22')
}

function veranda(world,local){
  const kit=miniature(true),glass=miniature(),panes=[],blocks=[],obstacles=[]
  const box=(x,z,w,d,lo,hi,t)=>kit.box(t,x,(lo+hi)/2,z,w,hi-lo,d)
  function contact(x,z,w,d,hi){
    blocks.push([x,z,w,d,hi])
    obstacles.push([x,0,z,w,hi,d])
  }
  function pane(label,x,z,w,lo,hi){
    panes.push({id:id+'/'+label,first:6*panes.length,count:6,glass:true,lightSource:false,collision:'solid'})
    glass.surface(1,1,(u,v)=>[x+w*(u-.5),lo+v*(hi-lo),z,0xb5cfd1],false)
  }
  // Seven enclosed bays plus side verandas. The former centre entrance
  // became a window. The east-adjacent double plank door is held open.
  const step=bay/2
  function column(x,z){
    kit.rod(stone,[x,0,z],[x,.24,z],.4)
    kit.rod(oxblood,[x,.24,z],[x,.37,z],.34)
    kit.rod(red,[x,.37,z],[x,5.12,z],.29)
    contact(x,z,.8,.8,5.12)
    for(let n=0;n<3;n++)box(x,z,.72+n*.29,.68+.17*n,4.67+.15*n,4.82+.15*n,[blue,gold,jade][n])
  }
  for(const k of sides){
    box(k*half,0,.29,front*2+.32,0,5.84,red)
    contact(k*half,0,.29,front*2+.32,5.84)
    box(0,k*9,45.4,.5,5.12,5.6,blue)
    box(0,k*9,45.54,.58,5.6,5.71,gold)
    box(0,k*9,45.65,.74,5.71,5.95,jade)
    for(let j=0;j<=9;j++)column((j-4.5)*bay,k*9)
    // Three bays down each return, sharing the four corner posts.
    for(const side of sides)column(k*4.5*bay,side*3)
    box(k*4.5*bay,0,.46,17.5,5.12,5.6,blue)
    box(k*4.5*bay,0,.54,17.42,5.6,5.71,gold)
    box(k*4.5*bay,0,.68,17.26,5.71,5.95,jade)
  }
  box(0,-front,half*2-.29,.32,0,5.84,red)
  contact(0,-front,half*2-.29,.32,5.84)
  box(0,front,half*2-.29,.32,4.24,5.84,red)
  box(0,front+.19,half*2,.09,4.36,4.49,gold)
  box(0,0,45.6,18.76,5.95,5.986,oxblood)
  // Timber soffit under the lower skirt, stopping at the plate edge.
  for(const k of sides){
    box(0,k*10.5,49.4,2.24,5.85,6,oxblood)
    box(k*23.75,0,1.9,18.76,5.85,6,oxblood)
    box(0,k*11.66,49.4,.08,5.85,6,gold)
    for(let j=-44;j<=44;j++)
      box(j*.55,k*10.5,.105,2.24,5.74,5.85,j%2?blue:jade)
  }
  const windows=[]
  for(let j=-3;j<=3;j++){
    const x=j*bay,door=j===1,w=door?3.24:4.1
    const left=x-step+(j===-3?.145:0),right=x+step-(j===3?.145:0)
    for(const [a,b] of [[left,x-w/2],[x+w/2,right]])box((a+b)/2,front,b-a,.32,0,4.24,red)
    contact(x,front,bay,.32,4.24)
    if(door){
      for(const k of sides){
        const u=x+k*(w/2-.08)
        box(u,front-.94,.16,1.56,0,4.24,oxblood)
        box(u-k*.106,front-1.43,.052,.18,1.18,1.43,gold)
      }
      box(x,front,w,.34,0,.17,oxblood)
      pane('threshold',x,front,w,.17,4.24)
      continue
    }
    box(x,front,w,.32,0,.84,oxblood)
    box(x,front,w,.42,.84,.98,stone)
    // Straight hanging sashes. Only the exhibition sightline is clear.
    const view=j>=2
    const low=view?2.38:.98
    if(view){
      pane('east-'+j,x,front,w,.98,low)
      windows.push([x,front,w,0])
    }
    box(x,front,w,.05,low,4.24,0xd3bb91)
    for(let m=0;m<23;m++)box(x+(m-11)*w/23,front+.064,.051,.078,low,4.24,oxblood)
    for(const h of [low,3.34,4.15])box(x,front+.14,w,.11,h,h+.09,red)
  }
  // Reduced-column ceremonial room. No visitor seating or public stair.
  const west=-2.5*bay,east=1.5*bay
  for(const x of [west,east])box(x,0,.17,2*front-.32,0,5.82,walnut)
  box(west+.79,0,1.4,12.6,0,.62,walnut)
  for(const k of sides){
    box(-4.37,k*5.54,13.08,1.5,0,.62,walnut)
    box(-4.37,k*5.54,13.08,1.5,.62,.69,0xbe8351)
  }
  box(-4.48,0,10.9,8.45,.006,.032,cloth)
  for(const k of sides)box(-4.48,4*k,10.76,.1,.032,.041,gold)
  for(const x of [-8,-6,-4,-2]){
    box(x,-3.45,.76,.67,.032,.16,0xc48d44)
    box(x,-5.55,1.49,.76,.69,1.16,oxblood)
    kit.rod(gold,[x,1.16,-5.55],[x,1.45,-5.55],.14)
  }
  // West and north cabinet runs flank the separate worship settings
  // (museum journal fig. 4 and the 2001 display inventory).
  for(const k of sides){
    box(west+.76,k*4.38,1.13,1.44,.62,2.56,walnut)
    box(west+.76,k*4.38,1.21,1.54,2.56,2.67,oxblood)
    box(west+1.35,k*4.38,.05,1.23,.8,2.4,oxblood)
    box(west+1.39,k*4.38,.03,.04,.8,2.4,gold)
  }
  for(const x of [-9.82,-1.1]){
    box(x,-5.88,1.64,.78,.69,2.46,walnut)
    box(x,-5.88,1.73,.89,2.46,2.57,oxblood)
    box(x,-5.46,1.39,.06,.84,2.31,oxblood)
    box(x,-5.41,.05,.04,.84,2.31,gold)
  }
  box(west+.27,0,.13,5.7,1.54,3.74,cloth)
  box(west+.8,0,1.03,3.35,.62,1.19,oxblood)
  box(-5.56,-6.18,6.57,.14,1.62,3.73,cloth)
  // North stove and three cauldrons directly opposite the offset door.
  box(bay,-5.28,4.32,1.84,0,.83,0x675d51)
  for(const n of [-1,0,1]){
    const x=bay+n*1.37
    kit.rod(ink,[x,1.16,-5.28],[x,.83,-5.28],.56,true)
    kit.hoop(0x846c4c,x,1.16,-5.28,.52,Math.PI/2)
  }
  for(const k of sides){
    box(bay+k*2,-3.9,.2,.24,0,3.42,walnut)
    for(let m=0;m<5;m++)box(bay+k*(1.44+m*.1),-3.9,.045,.09,.3,3.25,oxblood)
  }
  box(bay,-3.9,4.2,.26,3.25,3.52,gold)
  box(bay,-2.45,2.6,.85,.79,.87,0x969087)
  for(const k of sides)box(bay+k*1.12,-2.45,.14,.72,0,.79,walnut)
  // Two-bay east chamber. Continuous south kang, bed in rear west
  // bay, raised seat in rear east bay and only the visible loft fascia.
  box(2.5*bay,5.54,2*bay-.24,1.48,0,.77,cloth)
  box(2.5*bay,-4.48,2*bay-.24,3.63,3.66,3.93,walnut)
  for(const j of [2,3]){
    const x=j*bay
    box(x,-4.49,4.32,3.52,0,.7,oxblood)
    box(x,-4.49,4.32,3.52,.7,.83,cloth)
    for(const k of sides){
      box(x+k*2,-2.86,.15,.16,.83,3.48,gold)
      box(x+k*1.66,-2.87,.51,.09,.83,3.48,cloth)
      box(x+k*2,-2.86,.16,.18,3.93,5.82,walnut)
    }
    box(x,-2.86,4.28,.19,3.48,3.66,gold)
    box(x,-2.86,4.18,.14,3.09,3.48,cloth)
    box(x,-5.86,4.3,.13,.83,3.65,cloth)
    if(j===3){
      box(x,-4.28,1.72,1.18,.83,1.34,walnut)
      box(x,-4.79,1.72,.16,1.34,2.47,gold)
      for(const k of sides)box(x+.78*k,-4.22,.15,.83,1.34,1.77,gold)
    }
  }
  // Only the visitor veranda activates the floor diagram. A display
  // threshold is not an operable exit, a toilet, or an upstairs route.
  const glazingLines=[[bay-1.62,front,bay+1.62,front],
    ...windows.map(([x,z,w])=>[x-w/2,z,x+w/2,z])]
  const rooms=[
    {name:'South veranda',kind:'hall',x:-24.73,z:front+.16,w:49.46,d:edge-front-.16},
    {name:'Ritual hall',kind:'room',x:west,z:-front,w:east-west,d:front*2},
    {name:'East chamber',kind:'room',x:east,z:-front,w:half-east,d:front*2},
    {name:'',kind:'room',x:-half,z:-front,w:half+west,d:2*front}
  ]
  const footprints=blocks.map(([x,z,w,d])=>({kind:'partition',points:[
    [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]}))
  const plans=[{building:id,id:'G',floorLabel:'G',revision:1,y:3,partial:true,
    estimated:true,trainingEligible:false,source:'https://www.dpm.org.cn/Uploads/File/2018/05/31/u5b0fc690afcd6.pdf#page=2',
    rooms,features:[],doors:[],windows:[],glazingLines,footprints,
    furniture:[[west+.79,0,1.4,12.6],[-4.37,5.54,13.08,1.5],[-4.37,-5.54,13.08,1.5],
      [bay,-5.28,4.32,1.84],[bay,-2.45,2.6,.85],[2.5*bay,5.54,2*bay-.24,1.48],
      [2*bay,-4.49,4.32,3.52],[3*bay,-4.49,4.32,3.52]]}]
  const [X,Z]=world(bay,front)
  const blocked=(x,z)=>Math.abs(x)<half+.145&&Math.abs(z)<front+.16||
    blocks.some(([u,v,w,d])=>Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)
  let floor,relative
  return {id,door:{x:X,z:Z,normal:angle,planOnly:true},
    blockedAt(x,z){return blocked(...local(x,z))},
    walkAt(X,Z){
      const [x,z]=local(X,Z)
      if(Math.abs(x)<=24.73&&Math.abs(z)<=edge&&!blocked(x,z))return floor
    },
    mapAt(X,Z,y){
      const [x,z]=local(X,Z)
      if(floor==null||Math.abs(y-relative)>2||Math.abs(x)>24.73||z<front+.16||z>edge||blocked(x,z))return
      return {name,id:'G',room:rooms[0].name,plans,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(h,{store,solid,offset,ground}){
      floor=h.base
      relative=floor-ground(X,Z)
      if(!store)return
      for(const [u,v,w,d,hi] of blocks){
        const [x,z]=world(u,v)
        store.add(solid(offset.x+x,offset.z+z,w/2,d/2,angle,offset.y+floor,
          offset.y+floor+hi,'wall',{noGrip:true}))
      }
    },
    drawElevation(h,{i,parent}){
      if(i!==0)return true
      const mesh=kit.mesh(parent),view=sheet(glass,parent,panes)
      const [x,z]=world(0,0)
      for(const m of [mesh,view]){
        m.position.set(x,h.base,z)
        m.rotation.y=angle
        m.userData.lightSource=false
      }
      mesh.name=name
      mesh.castShadow=true
      view.userData.glass=true
      view.userData.glazing.evidence='Kunninggong visitor viewing line, fitted'
      return true
    }}
}
