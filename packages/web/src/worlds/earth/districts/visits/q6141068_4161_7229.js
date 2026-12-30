// Templo de los Guerreros, Chichén Itzá. West stair faces the great plaza.
// © OpenStreetMap contributors https://www.openstreetmap.org/way/99995083
// Adjacent northwestern and north colonnades https://www.openstreetmap.org/way/161293691
// https://www.chichenitza.com/temple-of-the-warriors
// https://www.artehistoria.com/monumentos/templo-de-los-guerreros-en-chichen-itza-mexico
// https://commons.wikimedia.org/wiki/File:Templo_de_los_Guerreros.jpg
// https://archisto.info/images/tom-1-449-ris-24-e.jpg
// Dimensions of individual courses, missing masonry, rooms and pillar spacing are estimates.
// West stairs split over the lower passage. Summit open to the sky.
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'

const id='q6141068',theta=Math.atan2(.354,.935)
const c=Math.cos(theta),s=Math.sin(theta),sides=[-1,1]

export function apply(data,frame,key,i,j){
  if(i!==4161||j!==7229)return
  const [x,z]=frame.position(20.683138675,-88.567112675)
  const k=frame.span/2288.336317577
  const anchors=[[-25.45,11.04],[-12.04,-24.72],[25.39,-10.75],[11.98,25]]
  let owner
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length!==4||!anchors.every(([u,v])=>r.some(([a,b])=>Math.hypot(a-x-u*k,b-z-v*k)<.72)))continue
    if(owner||preserved(h)||h.authored||h.campusArt||h.profile||h.measured||h.model||
      h.lift||h.part||h.entryId||h.residence||h.edited||h.outlets?.length)return
    owner={cell,h}
  }
  if(!owner)return
  const {cell,h}=owner
  const local=(a,b)=>[((a-x)*c+(b-z)*s)/k,((b-z)*c-(a-x)*s)/k]
  const inside=(u,v)=>Math.abs(u)<20&&Math.abs(v)<19.15||
    u>-30&&u<=-20&&Math.abs(v)<5.22
  const arcade=(u,v)=>u>=-36.4&&u<=-24&&v>=-26&&v<=25.6||
    u>=-24&&u<39.5&&v>=26&&v<41.4
  // The mapped 2D7 ruin immediately north is a connected twelve-point
  // footprint. Do not allow an ordinary apartment extrusion over this site.
  const tables=[]
  for(const section of data.cells.values())for(const b of section.houses){
    const r=b.rim?.[0]
    if(r?.length!==12||preserved(b)||b.authored||b.campusArt||b.model||b.measured||
      b.profile||b.lift||b.part||b.residence||b.outlets?.length)continue
    if([[-8.13,-97.35],[15.33,-88.41],[23.71,-69.97],[1.92,-31.98],[-16.51,-39.24],[-20.42,-66.62]]
      .every(([u,v])=>r.some(([a,b])=>Math.hypot(a-x-u*k,b-z-v*k)<.82)))tables.push(b)
  }
  if(tables.length===1){
    const X=x+k*(-19.4*c+42.65*s),Z=z+k*(-19.4*s-42.65*c)
    const datum={x:X-13*k*c,z:Z-13*k*s}
    Object.assign(tables[0],handmade,{name:'Templo de las Grandes Mesas',height:.48,anchor:datum,
      levels:2,shape:'flat',fittings:null,pitched:false,unknown:false,colour:'#958f80',tile:'#867f72',
      campusArt:visit(X,Z,k,datum,true)})
    cell.sites.push({...handmade,kind:'monument',id:'w49475774',x:X,z:Z,k,anchor:datum,draw})
  }
  const blockedAt=(a,b)=>inside(...local(a,b))
  const restricted=(a,b)=>blockedAt(a,b)||arcade(...local(a,b))
  const anchor={x:x-36*k*c,z:z-36*k*s}
  Object.assign(h,handmade,{name:'Templo de los Guerreros',height:1.05,anchor,levels:2,
    shape:'flat',fittings:null,pitched:false,unknown:false,colour:'#b3ab99',tile:'#918b7d',
    campusArt:visit(x,z,k,anchor,false)})
  cell.sites.push({...handmade,kind:'monument',id,x,z,k,anchor,draw})
  ;(data.artFootprints??=[]).push(restricted)
  function keep([a,b,kind]){return kind==='mapped'||!restricted(a,b)}
  for(const p of data.cells.values())if(p.trees?.some(t=>!keep(t))){
    p.trees=p.trees.filter(keep)
    ;(p.artTreeChecks??=[]).push(keep)
  }
}


function visit(X,Z,k,anchor,small){
  const building=small?'w49475774':id,name=small?'Templo de las Grandes Mesas':'Templo de los Guerreros'
  const lower=small?3.92:6.12,upper=small?8:12.2,start=small?-16.3:-30,run=small?.35:18/44
  const at=(u,v)=>({x:X+k*(u*c-v*s),z:Z+k*(u*s+v*c)})
  const local=(a,b)=>[((a-X)*c+(b-Z)*s)/k,((b-Z)*c-(a-X)*s)/k]
  const door={...at(small?-8.95:-17.3,0),normal:-theta-Math.PI/2,length:2.24,width:2.24,primary:true}
  const catalog=small?[
    ['T','Cámara abovedada',lower,[['Pasaje',-11.05,-1.12,7.15,2.24],['Cámara abovedada',-3.9,-5.1,7.8,10.2]],[[-8.95,0,2.24,Math.PI/2]]],
    ['S','Altares',upper,[['Plataforma de los altares',-6.1,-8.39,12.2,16.78]],[]]
  ]:[
    ['T','Templo del Chac Mool',lower,[['Pasaje',-21.82,-1.12,16.32,2.24],['Vestíbulo',-5.5,-5.3,5.65,10.6],['Santuario',.15,-5.3,5.65,10.6]],[[-17.3,0,2.24,Math.PI/2],[-5.15,0,2.32,Math.PI/2],[.5,0,2.32,Math.PI/2]]],
    ['S','Templo superior',upper,[['Pórtico',-12,-5,3,10],['Vestíbulo',-9,-9.5,10.4,19],['Santuario',1.4,-9.5,9.6,19]],[[-8.5,0,1.98,Math.PI/2],[1.4,0,3.2,Math.PI/2]]]
  ]
  const plans=catalog.map(([id,floorLabel,y,rects,doors],n)=>({
    id,building,floorLabel,y,revision:2,rooms:rects.map(([name,x,z,w,d],i)=>({name,id:id+i,kind:'hall',x,z,w,d})),
    doors,windows:[],footprints:[],furniture:[],features:[{id:building+'-'+id,kind:'stairs',name:'Escalinata',
      x:rects[0][1],z:0,to:[n?'T':'S']}]
  }))
  let base,ground
  return {id:building,plans,door,entryId:building+'-T',wall(){},splitContact:()=>true,
    interior(h,kit){
      ground=kit.ground
      base=ground(anchor.x,anchor.z)
      h.doors.push({...door,y:base+lower})
    },
    roof(h,cap){
      if(Array.isArray(h.faces))h.faces.length=0
      return {clipped:true,height:()=>cap}
    },
    drawElevation(){return true},
    blockedAt(){return false},
    walkAt(a,b){
      if(base==null)return
      const [u,v]=local(a,b),z=Math.abs(v)
      if(!small&&z<(u< -36.4?3.05:4)&&u>=-37.84&&u< -30)return base+(u< -36.4?.195*(1+Math.floor((u+37.84)/.36)):.78)
      if(z>(small?3.35:4))return
      const j=Math.floor((u-start)/run)
      if(j<0||j>=(small?30:44))return
      if(z<1.12&&j>=(small?15:20))return base+lower
      return base+(small?(j+1)*8/30:.78+(j+1)*11.42/44)
    },
    mapAt(a,b,y){
      if(base==null)return
      const [x,z]=local(a,b),height=y+ground(door.x,door.z)-base
      const plan=plans.find(p=>height>=p.y-.42&&height<p.y+3.2)
      const room=plan?.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(room)return {name,plans,id:plan.id,room:room.name,x,z,planAngle:theta,obstacles:[],outline:true}
    }}
}

function draw({x,z,k,anchor,id:siteId},ground,{box,quad},store,offset){
  let seed=6141068
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const chalk=['#d6ccb4','#c3bca8','#cbc1ab','#aba596','#e1d5bc']
  const aged=['#958e80','#ada597','#91897a','#82796c','#a29784','#b3a892']
  const pick=(colors=chalk)=>colors[Math.floor(rand()*colors.length)]
  const shadow='#5e574e',stone='#b9b19f',joint='#766e62'
  const Y=ground(anchor.x,anchor.z)
  const pt=(u,y,v)=>[x+k*(u*c-v*s),Y+y,z+k*(u*s+v*c)]
  function slab(u,y,v,w,h,d,t){
    box(...pt(u,y,v),k*w,h,k*d,-theta,t)
  }
  function contact(u,v,w,d,lo,hi,kind='thing'){
    if(!store||!offset)return
    const [a,,b]=pt(u,0,v)
    store.add(solid(a+offset.x,b+offset.z,k*w/2,k*d/2,-theta,
      offset.y+Y+lo,offset.y+Y+hi,kind,{noGrip:true,stair:kind==='roof'}))
  }
  // Corbelled masonry beside the earlier vaulted chambers. Floor bounds
  // inferred. Keep a continuous stone barrier around the buried structure.
  function shell(u,v,A,B,y,H,a,b){
    const l=A-a
    for(const side of sides){
      if(side<0&&y<(siteId==='w49475774'?6.5:8.95)){
        for(const dir of sides)slab(u-a-l/2,y,v+dir*(B+1.12)/2,l,H,B-1.12,joint)
      }else slab(u+side*(a+l/2),y,v,l,H,2*B,joint)
      slab(u,y,v+side*(B+b)/2,2*a,H,B-b,joint)
    }
  }
  function tread(u,h,w,d,j,small){
    const low=small?3.92:6.12,bifurcation=small?15:20
    if(j<bifurcation){
      slab(u,(h-2)/2,0,w+.002,h+2,d,pick(aged))
      contact(u,0,w,d,-2,h,'roof')
      return
    }
    for(const side of sides){
      const v=side*(d/2+1.12)/2
      slab(u,(h-2)/2,v,w+.002,h+2,d/2-1.12,pick(aged))
      contact(u,v,w,d/2-1.12,-2,h,'roof')
    }
    if(h>low+2.48){
      slab(u,h-.08,0,w+.002,.16,2.24,pick(aged))
      contact(u,0,w,2.24,h-.16,h,'roof')
    }
  }
  function passage(a,b,y){
    slab((a+b)/2,y-.12,0,b-a,.24,2.24,stone)
    contact((a+b)/2,0,b-a,2.24,y-.24,y,'roof')
    for(const side of sides)contact((a+b)/2,1.2*side,b-a,.16,y,y+2.34)
  }
  function vault(u,v,w,d,y){
    for(let j=0;j<7;j++)for(const side of sides){
      const l=(j+1)*w/14
      slab(u+side*(w-l)/2,y+j*.19,v,l,.194,d,pick(aged))
    }
  }
  if(siteId==='w49475774'){
    // OSM 49475774, Templo de las Grandes Mesas. West stair, four tiers.
    // https://www.hmdb.org/m.asp?m=101884
    // https://commons.wikimedia.org/wiki/File:Chichén_Itzá_-_Templo_de_las_Grandes_Mesas_1.jpg
    // The irregular northern return is rendered as low foundation masonry.
    for(const [u,v,w,d] of [[-2.2,-19.5,11.3,15.2],[-9.4,-29.1,26,29.5],[7.7,-28.1,7.9,14.6]]){
      slab(u,-1.3,v,w,3.5,d,joint)
      for(let i=0;i<3;i++)slab(u,.57+i*.25,v,w-i*1.2,.25,d-i*1.14,pick(aged))
      contact(u,v,w,d,-3,1.32)
    }
    slab(0,-1.7,0,19.19,3.45,23.75,joint)
    for(let i=0;i<4;i++){
      const a=9.6-i*1.14,b=11.9-i*1.15
      if(i<2)slab(0,i*2+.98,0,a*2,1.96,b*2,shadow)
      else shell(0,0,a,b,i*2+.98,1.96,3.9,5.1)
      if(i<2)contact(0,0,a*2,b*2,2*i,i===1?3.92:2,'roof')
      else for(const aSide of sides){
        contact(0,aSide*(b+5.1)/2,2*a,b-5.1,2*i,2*i+2)
        if(aSide>0)contact((a+3.9)/2,0,a-3.9,10.2,2*i,2*i+2)
        else for(const side of sides)contact(-(a+3.9)/2,side*3.11,a-3.9,3.98,2*i,2*i+2)
      }
      for(const side of sides){
        for(let j=0;j<4;j++){
          const y=i*2+j*.46+.23
          for(let n=0;n<19;n++){
            const v=(n-9)*2*b/19
            if(side>0||Math.abs(v)>3.7)slab(side*(a+.03),y,v,.15,.452,2*b/19-.009,pick(rand()>.68?chalk:aged))
            slab((n-9)*2*a/19,y,side*(b+.03),2*a/19-.008,.452,.15,pick(aged))
          }
        }
        if(side===-1&&i===2){
          for(const a of sides)slab(-7.32,5.91,a*(b+1.31)/2,.49,.25,b-.93,joint)
        }else slab(side*a,i*2+1.91,0,.49,.25,b*2+.38,joint)
        slab(0,i*2+1.91,side*b,2*a+.38,.25,.49,joint)
      }
    }
    passage(-11.05,-3.9,3.92)
    contact(0,0,12.2,16.78,7.74,8,'roof')
    vault(0,0,7.8,10.2,6.37)
    for(const t of sides)for(const r of sides)pillar(t*1.91,r*2.42,3.92,2.78,.56)
    slab(0,7.87,0,12.2,.26,16.78,joint)
    for(let j=0;j<30;j++){
      const u=-16.3+(j+.5)*.35,h=(j+1)*8/30
      tread(u,h,.35,6.7,j,true)
      for(const a of sides)slab(u,h/2-.84,a*3.82,.355,h+2.32,.95,pick(aged))
      for(const a of sides)contact(u,a*3.82,.35,.95,-2,h+.32)
    }
    for(const side of sides){
      for(let j=0;j<12;j++){
        const h=.25+rand()*.58
        slab(-5+j*.9,8+h/2,side*7.16,.92,h,.92,pick(aged))
      }
      pillar(-5.12,side*2.09,8,2.56,.72)
      pillar(-4.92,side*5.68,8,1.9,.78)
      pillar(.6,side*2.23,8,1.78,.66)
      slab(3.9,8.38,side*3.21,1.56,.75,3.46,stone)
      slab(3.9,8.83,side*3.21,1.73,.19,3.7,pick())
      contact(3.9,side*3.21,1.56,3.46,8,8.755)
      contact(3.9,side*3.21,1.73,3.7,8.735,8.925)
    }
    return
  }
  // Four sloped taludes with projecting fillets and dark recessed panels.
  slab(0,-1.95,0,39.86,4.12,38.14,joint)
  for(let level=0;level<4;level++){
    const y=level*3.05,A=20-1.76*level,B=A-.85
    if(level<2)slab(0,y+1.51,0,2*A-1.42,3.02,2*B-1.42,joint)
    else shell(0,0,A-.71,B-.71,y+1.51,3.02,6.55,6.06)
    if(level===2)shell(0,0,A-.36,B-.36,y+2.97,.16,6.55,6.06)
    else slab(0,y+2.97,0,2*A-.72,.16,2*B-.72,stone)
    if(level<2)contact(0,0,2*A-.7,2*B-.7,y,y+3.05,'roof')
    else for(const a of sides){
      contact(0,a*(B+6.06)/2,2*A,B-6.06,y,y+3.05)
      if(a>0)contact((A+6.55)/2,0,A-6.55,12.12,y,y+3.05)
      else for(const b of sides)contact(-(A+6.55)/2,b*3.59,A-6.55,4.94,y,y+3.05)
    }
    for(const side of sides)for(const end of [true,false]){
      const half=end?B:A,R=end?A:B
      const P=(u,h,r)=>end?pt(side*r,y+h,side*u):pt(-side*u,y+h,side*r)
      for(let row=0;row<7;row++){
        const lo=row*.39,hi=lo+.38
        const r=R-.26*lo,H=half-.26*lo
        let a=-1
        while(a<1){
          const b=Math.min(1,a+(.78+.74*rand())/H)
          const d=r+rand()*.04
          if(!(end&&side===-1&&Math.abs((a+b)*H/2)<4.4)){
            quad(P(a*H,lo,d),P(a*(H-.10),hi,d-.1),
              P(b*(H-.10)-.016,hi,d-.1),P(b*H-.016,lo,d),pick(row===5?chalk:aged))
          }
          a=b
        }
      }
      for(const [h,t] of [[2.27,.12],[2.78,.21]]){
        if(end)slab(side*(R-.51),y+h,0,.42,t,2*half-.58,pick())
        else slab(0,y+h,side*(R-.51),2*half-.58,t,.42,pick())
      }
    }
  }
  // Broad central ascent and its pair of stepped stone balustrades.
  const rise=11.42/44,run=18/44
  for(let j=0;j<44;j++){
    const u=-30+(j+.5)*run,h=.78+(j+1)*rise
    tread(u,h,run,8,j,false)
    if(j<20||h>8.6)slab(u-run*.42,h-.05,0,.09,.095,8.04,pick())
    for(const a of sides){
      const top=h+.48+(j%11<3?.19:0)
      slab(u,(top-2)/2,a*4.57,run+.002,top+2,1.14,pick())
      slab(u,top+.06,a*4.57,run+.01,.12,1.23,stone)
    }
    for(const a of sides)contact(u,a*4.57,run,1.14,-1,h+.48)
  }
  passage(-30+20*run,-5.5,6.12)
  contact(0,0,29.8,28.1,12.04,12.2,'roof')
  slab(-10.3,12.09,0,3.47,.22,10.32,stone)
  for(let i=0;i<4;i++){
    const u=-37.84+(i+.5)*.36,y=.195*(i+1)
    slab(u,y-1,0,.361,2,6.1,pick())
    contact(u,0,.36,6.1,-2,y,'roof')
  }
  function pillar(u,v,y,h,w= .63){
    const n=Math.max(2,Math.ceil(h/.74))
    const H=(h-.32)/n
    slab(u,y+.09,v,w+.15,.18,w+.15,pick(aged))
    for(let j=0;j<n;j++){
      const t=y+.18+(j+.5)*H
      slab(u,t,v,w,H-.012,w,pick(aged))
      if(j%2===0)slab(u-w/2,t,v,.036,H*.78,w*.75,pick())
    }
    slab(u,y+h-.07,v,w+.19,.14,w+.19,pick())
    contact(u,v,w,w,y,y+h)
  }
  // Earlier Chac Mool temple, two four-column rooms. Estimated envelope.
  // https://vault.jeancharlot.org/book/jean-charlot_text-aa.pdf
  slab(.5,6.09,0,12,.06,12,stone)
  for(const side of sides){
    slab(.5,7.94,side*5.65,12,3.68,.7,pick(aged))
    contact(.5,side*5.65,12,.7,6.1,9.78)
    for(const u of [-5.15,.5]){
      slab(u,7.94,side*3.23,.7,3.68,4.14,pick(aged))
      contact(u,side*3.23,.7,4.14,6.1,9.78)
      slab(u,9.24,0,.7,1.08,2.32,pick())
      slab(u,7.41,side*1.25,.8,2.62,.21,pick())
    }
    for(const u of [-3.67,-1.12,1.98,4.58])pillar(u,side*2.31,6.12,3.19,.54)
  }
  slab(6.15,7.94,0,.7,3.68,10.6,pick(aged))
  contact(6.15,0,.7,10.6,6.1,9.78)
  vault(-2.325,0,4.95,10.6,8.96)
  vault(3.325,0,4.95,10.6,8.96)
  // Roofless upper sanctuary. Keep the two bays and west triple portal open.
  function wall(u,v,w,d){
    for(let j=0;j<8;j++){
      const span=Math.max(w,d),n=Math.ceil(span/1.18)
      for(let i=0;i<n;i++){
        const a=((i+.5)/n-.5)*span
        slab(u+(w>d?a:0),12.45+j*.5,v+(d>w?a:0),w>d?w/n-.011:w,
          .497,d>w?d/n-.011:d,pick(j<2?aged:chalk))
      }
    }
    slab(u,16.27,v,w+.14,.17,d+.14,stone)
    contact(u,v,w,d,12.2,16.36)
  }
  wall(11.5,0,1,21)
  for(const a of sides){
    wall(1,a*10,20,1)
    wall(-8.5,a*6.85,1,5.3)
    wall(1.4,a*5.55,1,7.9)
    pillar(-8.5,a*1.4,12.2,4.03,.74)
    slab(-9.23,12.6,a*1.4,1.31,.76,.85,stone)
    slab(-9.58,12.51,a*1.4,.71,.13,.87,shadow)
    slab(-9.37,12.9,a*1.4,.26,.29,1,pick())
    for(const x of [-5.2,-2.2])for(const b of [1.43,4.29,7.15])pillar(x,a*b,12.2,3.86)
    for(const x of [4.7,8.4])for(const b of [1.95,5.83])pillar(x,a*b,12.2,3.86)
    for(const x of [-5,1,7]){
      slab(x,14.81,a*10.51,.83,.89,.04,shadow)
      slab(x,14.81,a*10.55,.56,.62,.06,pick(aged))
    }
  }
  // Surviving west rows and first stretch of the northern gallery. Shared
  // axes follow the returns in 161293691, independent of El Castillo.
  function platform(u,v,w,d,top){
    slab(u,(top-3)/2,v,w,top+3,d,pick(aged))
    slab(u,top-.07,v,w+.09,.14,d+.09,stone)
    contact(u,v,w,d,-3,top,'roof')
  }
  platform(-30.2,-.2,12.4,51.6,.78)
  for(let i=0;i<4;i++)for(let j=0;j<17;j++){
    const u=-34.84+i*3.08,v=(j-8)*3.02
    if(u>-30&&Math.abs(v)<5.9)continue
    pillar(u,v,.78,2.88+.22*rand(),.67)
  }
  for(let i=0;i<20;i++){
    const u=-22.4+i*3.16
    const [a,,b]=pt(u,0,33.7),y=.53+ground(a,b)-Y
    platform(u,33.7,3.16,15.4,y)
    for(let j=0;j<5;j++)pillar(u,27.67+j*3.02,y,2.45+.55*rand(),.63)
  }
}
