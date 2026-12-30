import {miniature} from './miniatures.js'
import {sheet} from './glazing.js'
import {LANTERN} from '../../../characters/look/palette.js'

// OSM contributors, OpenFreeMap 20261220_080001_pt 14/2620/6333.
// Building feature 207001030, address 826, writing center node 1609600152,
// bicycle parking node 14385065390. East edge on Valencia, north to south.
// https://commons.wikimedia.org/wiki/File:826_Valencia_sign.jpg
// https://en.wikipedia.org/wiki/826_Valencia (sign and mural caption)
// Gold on charcoal, wine trim, framed pale mural. Original chart motif.
// Estimated door, glazing, rack profile, heights and sign proportions.
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const north=frame.position(37.75959981,-122.42152333)
  const south=frame.position(37.75953195,-122.42151797)
  const rear=frame.position(37.75951923,-122.42174327)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.65
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const r=b.rim?.[0]
    if(!r?.some(p=>near(p,rear)))continue
    const edge=r.findIndex((p,n)=>{
      const q=r[(n+1)%r.length]
      return near(p,north)&&near(q,south)||near(p,south)&&near(q,north)
    })
    if(edge<0)continue
    // https://www.openstreetmap.org/way/260123559 (2017, high confidence
    // address and 6 m tagged height, ~7.6 m east edge). Tile ID above is not a way.
    // https://www.openstreetmap.org/node/14385065390 (2026 lookup, mapped rack)
    // https://commons.wikimedia.org/wiki/File:826_Valencia_sign.jpg (2005,
    // high confidence awning, lamp row and trim, not a full doorway view).
    // https://www.shop826valencia.org/ hero-banner-3 (undated, seen 2026):
    // wood shop floor, aisle between cabinets, rear curtain. Layout, grade,
    // bay divisions and clear width are draft estimates, no surveyed plan.
    const p=r[edge],q=r[(edge+1)%r.length]
    const [x,z]=near(p,north)?p:q,[u,v]=near(p,north)?q:p
    const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,m=l/2
    const at=(s,d=0)=>[x+s*dx+d*dz,z+s*dz-d*dx]
    const id='sf26-12-valencia-826',half=.8
    const rack=frame.position(37.7595718,-122.4215106)
    // Floor coordinates: x along Valencia from the sill centre, z into shop.
    const room={id:id+'/shop',name:'Pirate Supply Store',kind:'hall',x:-m+.09,z:0,w:l-.18,d:7}
    const furniture=[-1,1].map(side=>({id:id+'/counter/'+side,
      kind:'counter',x:side*1.91-.56,z:1.75,w:1.12,d:2.3}))
    const plan={building:id,id:'1',y:0,estimated:true,trainingEligible:false,
      rooms:[room],doors:[[0,0,2*half,0]],furniture,features:[],footprints:[]}
    const site={id,plan,edge,at,l,half,rack,a:-Math.atan2(dz,dx),normal:Math.atan2(dz,-dx)}
    b.campusArt={id,entryId:id,plans:[plan],streetEdges:new Set([edge]),
      splitContact(i,wall){
        if(i!==edge)return false
        wall(x,z,...at(m-half))
        wall(...at(m+half),u,v)
        return true
      },
      interior(building,{ground,store,offset,solid}){
        site.grade=ground(...at(m))
        if(!store)return
        const contact=(s,d,w,t,h,type)=>{
          const [cx,cz]=at(s,d),y=offset.y+site.grade
          store.add(solid(offset.x+cx,offset.z+cz,w/2,t/2,site.a,y-.1,y+h,type))
        }
        contact(m,-room.d/2,room.w,room.d,.045,'floor')
        for(const c of furniture)contact(m+c.x+c.w/2,-c.z-c.d/2,c.w,c.d,1.065,'wall')
        contact(m,-6.94,l,.12,3,'wall')
      },
      drawElevation(building,k){
        if(k.i!==edge)return false
        front(building,k,site)
        return true
      },
      wall(building,k){
        if(k.i===edge&&!k.courtyard)front(building,{...k,top:k.wall},site)
      }
    }
    return
  }
}

function front(b,{box,base,top,parent},{id,plan,at,l,half,a,normal,rack,grade=base}){
  const m=l/2,scale=Math.min(1,(top-grade)/5.8)
  const piece=(s,y,d,w,h,t,c)=>{
    const [x,z]=at(s,d)
    box(x,grade+y*scale,z,w,h*scale,t,a,c)
  }
  const wine='#632339',ink='#28242b',gold='#d6b477',paper='#e2e3dc'
  // Public shop only. Keep opposing fixtures clear of the threshold axis.
  const woods=['#815239','#744830','#895938','#794b34']
  const room=plan.rooms[0],board=room.d/28
  for(let n=0;n<28;n++)piece(m,-.005,-(n+.5)*board,room.w,.10,board,woods[(n*3)%4])
  piece(m,1.5,-6.94,l,3,.12,'#57312a')
  for(let n=-4;n<=4;n++)piece(m+n*.16,1.42,-6.84,.16,2.84,.09,n%2?wine:'#732238')
  for(const c of plan.furniture){
    const s=m+c.x+c.w/2,d=-c.z-c.d/2
    piece(s,.52,d,c.w,.96,c.d,'#492e25')
    piece(s,1.02,d,c.w+.06,.09,c.d+.06,'#925f39')
    for(const h of [.29,.57,.85]){
      piece(s,h,-1.73,1,.24,.05,'#735036')
      piece(s,h,-1.68,.16,.04,.06,gold)
    }
  }
  const [cx,cz]=at(m)
  b.doors.push({id,x:cx,z:cz,y:grade,normal,length:2*half,primary:true})
  // The shop is modeled open. Only the flush sill crosses the walk line.
  piece(m,.017,.12,2*half,.054,.24,'#ab9a80')
  const panes=miniature(),components=[]
  for(const side of [-1,1]){
    const jamb=m+side*(half+.08),width=m-half-.46,s=m+side*(half+.16+width/2)
    piece(jamb,1.5,0,.16,3,.34,ink)
    piece(jamb,1.51,.184,.055,2.98,.028,wine)
    piece(m+side*(m-.15),1.5,0,.3,3,.32,wine)
    piece(s,.275,0,width,.55,.22,wine)
    piece(s,.55,.05,width,.09,.34,ink)
    piece(s,.27,.12,width-.16,.33,.04,'#46202c')
    piece(s,1.79,.035,.065,2.4,.11,ink)
    piece(s,2.52,.035,width,.065,.11,ink)
    for(const col of [-1,1]){
      panes.surface(1,1,(u,v)=>{
        const [x,z]=at(s+col*width/4+(u-.5)*(width/2-.025),.025)
        return [x,grade+(.59+2.41*v)*scale,z,0xa6cedb]
      },false)
      components.push({id:id+'/display/'+side+'/'+col,first:components.length*6,count:6,collision:'wall'})
    }
  }
  const glass=sheet(panes,parent,components)
  glass.userData.glazing.evidence='https://commons.wikimedia.org/wiki/File:826_Valencia_sign.jpg'
  piece(m,2.83,0,2*half,.34,.25,ink)
  piece(m,3.53,.14,l,.85,.21,ink)
  piece(m,3.08,.26,l,.17,.35,wine)
  for(let n=0;n<18;n++)piece(l*(n+.5)/18,2.965,.16,.04,.07,.04,LANTERN)
  if(top>grade+5.8*scale)piece(m,(5.8+(top-grade)/scale)/2,0,l,(top-grade)/scale-5.8,.2,paper)
  // Hand-set strokes for 826 VALENCIA.
  const letters=['abcdefg','abdeg','acdefg','','hij','abcefg','def','adefg','efbcklg','adef','opq','abcefg']
  const strokes={a:[0,.22,.24,.032],b:[.12,.11,.03,.22],c:[.12,-.11,.03,.22],
    d:[0,-.22,.24,.032],e:[-.12,-.11,.03,.22],f:[-.12,.11,.03,.22],
    g:[0,0,.24,.032],h:[-.11,.06,.03,.34],i:[.11,.06,.03,.34],j:[0,-.14,.2,.05],
    k:[-.05,.06,.07,.09],l:[.05,-.06,.07,.09],
    o:[0,0,.03,.44],p:[0,.22,.16,.03],q:[0,-.22,.16,.03]}
  letters.forEach((glyph,n)=>{
    for(const stroke of glyph){
      const [s,y,w,h]=strokes[stroke]
      piece(m+(n-5.5)*.46+s,3.53+y,.265,w,h,.024,gold)
    }
  })
  piece(m,4.88,.1,l,1.83,.16,paper)
  for(const y of [4,5.72])piece(m,y,.21,l,.105,.2,'#989997')
  for(let n=0;n<13;n++){
    const s=m+(n-6)*.52,y=4.84+.34*Math.sin(n*1.31)
    piece(s,y,.195,.46,.025,.025,'#78888b')
    piece(s+.22,y+.12,.195,.025,.25,.025,'#78888b')
    if(n%3===0)piece(s,y+.11,.2,.105,.105,.03,gold)
  }
  // Estimated hoop alignment. Allow for tile snapping at the mapped node.
  const [nx,nz]=at(m-half-.15)
  const shift=Math.max(0,(rack[0]-nx)*Math.cos(a)-(rack[1]-nz)*Math.sin(a))
  const rx=rack[0]-shift*Math.cos(a),rz=rack[1]+shift*Math.sin(a)
  for(const end of [-1,1])box(rx+end*.42*Math.sin(normal),grade+.41,
    rz+end*.42*Math.cos(normal),.065,.82,.065,a,ink)
  box(rx,grade+.82,rz,.07,.07,.9,a,ink)
}
