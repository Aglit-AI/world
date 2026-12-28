// Gwanghwamun 광화문, public ground passages only. 2026-12-28 review.
// https://royal.khs.go.kr/ROYAL/contents/R701000000.do
// https://royal.khs.go.kr/afile/previewThumbnail/23101048063hheEg
// KHS visitor plan 2023-10-10, Heungnyemun forecourt and east tickets.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13970/6344.pbf
// Building 193619820 under the elevated gatehouse, paths 3819569282,
// 3819569370, 3819569322 and connectors 3819569142/9242. Ticket 6098714942.
// https://image.fnnews.com/resource/media/image/2026/02/27/202602271457064121_e.jpg
// https://shaunchng.com/photos/_data/i/upload/2023/03/29/20230329230022-585d53be-la.jpg
// https://i0.wp.com/mytravelnote.com/wp-content/uploads/2023/02/IMG_7361.webp
// Archive dates, capture dates uncertain. High confidence in axes and layout.
// Estimate voussoir radii, ceiling ornament, wall returns and ticket bays.
// Daytime open state only. Access can vary for ceremonies. No upper floor,
// ticket staff space, paid gate entry or assumption of a surveyed Woldae rise.
import {handmade} from '../handmade.js'

import {LANTERN} from '../../anime/look/palette.js'

const id='gwanghwamun-193619820'
const pale='#d7cfc1',dark='#444546',red='#8c392d',jade='#396b5c'
const yaw=-.025,c=Math.cos(yaw),s=Math.sin(yaw)
const bays=[[-11.91,1.88],[-3.14,2.31],[5.13,1.88]]

export function apply(data,frame,key,i,j){
  if(i!==13970||j!==6344)return
  const [ox,oz]=frame.position(37.57588,126.97687)
  const matches=(b,points)=>b.rim?.[0]&&points.every(([u,v])=>
    b.rim[0].some(([x,z])=>Math.hypot(x-ox-u,z-oz-v)<.85))
  let gate,tickets
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.lift||b.residence||b.part)continue
    if(matches(b,[[-19.01,-11.31],[9.86,-10.36],[9.39,.52],[-19.48,.05]]))gate=b
    if(matches(b,[[48.2,-59.59],[56.72,-59.12],[55.77,-37.82],[47.25,-38.29]]))tickets=b
  }
  if(!gate)return
  const art=passages(ox,oz,tickets)
  Object.assign(gate,handmade,{name:'Gwanghwamun · 광화문',anchor:art.door,
    campusArt:art,height:7,shape:'flat',pitched:false,unknown:false,colour:pale,tile:dark})
  const fits=data.treeFits,old=data.mask?.paving
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
  if(data.mask)data.mask.paving=(x,z)=>art.paved(x,z)||!!old?.(x,z)
}

function passages(ox,oz,tickets){
  // x is easting at the midplane. z runs south from that plane.
  const world=(x,z)=>[ox-4.8+(x+4.8)*c+z*s,oz-5.28+z*c-(x+4.8)*s]
  const local=(x,z)=>[(x-ox+4.8)*c-(z-oz+5.28)*s-4.8,
    (z-oz+5.28)*c+(x-ox+4.8)*s]
  const entries=[]
  const pieces=[],blocks=[]
  function put(x,y,z,w,h,d,color,hit=false){
    const p={x,y,z,w,h,d,color}
    pieces.push(p)
    if(hit)blocks.push(p)
  }
  let edge=-19.25
  for(const [x,r] of [...bays,[9.65,0]]){
    const width=x-r-edge,mid=edge+width/2
    put(mid,3.15,0,width,7.7,11.05,'#afa89d',true)
    // Stagger the granite joints and continue courses into the reveals.
    for(let row=0;row<11;row++){
      const n=Math.ceil(width/1.45)+row%2
      for(const side of [-1,1])for(let k=0;k<n;k++)
        put(edge+(k+.5)*width/n,(row+.5)*7/11,side*5.55,width/n-.018,7/11-.017,.09,
          [pale,'#d1c8ba','#dcd6ca'][(k+row*2)%3])
    }
    if(!r)break
    edge=x+r
    for(const side of [-1,1]){
      const [dx,dz]=world(x,side*5.53)
      entries.push({x:dx,z:dz,length:r*2-.36,normal:yaw+(side<0?Math.PI:0),
        primary:x===5.13&&side>0})
      for(let row=0;row<8;row++)for(let k=0;k<6;k++)
        put(x+side*r,(row+.5)*.65,(k-2.5)*1.8,.045,.632,1.78,
          (row+k)%3?'#b7ac98':'#c9bda7')
      // Recessed leaves stand open against the jambs, including their contacts.
      const u=x+side*(r-.105)
      put(u,2.18,-.7,.15,4.3,2*r,red,true)
      for(let k=0;k<5;k++){
        put(u-side*.082,.34+k*.87,-.7,.025,.076,2*r,dark)
        for(let j=0;j<9;j++)put(u-side*.11,.34+k*.87,-.7+r*(j-4)/4.5,
          .055,.067,.067,'#272625')
      }
    }
    put(x,6.26,0,2*r,1.48,9.2,jade,true)
    // Two stone arches. The flat painted ceiling between them is higher.
    for(let k=0;k<24;k++){
      const w=2*r/24,t=(k+.5)*w-r,h=2.92+Math.sqrt(r*r-t*t)
      for(const side of [-1,1])put(x+t,(7+h)/2,side*5.05,w,7-h,1,
        k%4?'#cdc2af':pale,true)
    }
    for(const side of [-1,1]){
      put(x+side*(r-.18),5.44,0,.32,.16,9.1,red)
      put(x+side*(r-.38),5.48,0,.08,.08,9.1,'#ddad65')
    }
    for(const z of [-2.22,2.22])for(let k=0;k<12;k++){
      const a=k*Math.PI/6
      put(x+Math.cos(a)*.95,5.49,z+Math.sin(a)*.95,.32,.07,.32,k%2?'#d79e53':red)
      put(x+Math.cos(a)*.59,5.49,z+Math.sin(a)*.59,.21,.07,.21,'#78ae9b')
    }
  }
  let terrain,floor
  const door=entries.find(e=>e.primary)
  const at=(x,z)=>terrain(...world(x,z))
  const level=(x,z)=>{
    const ground=at(x,z)
    return ground+Math.max(.025,floor-ground)*Math.min(1,Math.max(0,(10.6-Math.abs(z))/5))
  }
  const near=(x,z,r=0)=>Math.abs(x+4.5)<14.4+r&&Math.abs(z)<10.6+r
  const contains=(p,x,z)=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2
  // Short tile-capped returns beyond the existing wing masonry. Stop
  // short of adjacent buildings and the circulation inside the enclosure.
  for(const [x,z] of [[-38.5,-3.12],[29,-3.12]]){
    put(x,1.43,z,18.5,4.24,1.27,pale,true)
    put(x,3.62,z,18.6,.16,1.58,dark)
    put(x,3.8,z,18.6,.22,.65,'#5b5b5e')
    for(let k=0;k<23;k++)put(x-8.8+k*.8,3.76,z,.091,.15,1.6,'#626368')
  }
  // West-facing service elevation. Keep the existing closed back office.
  const counters=[]
  if(tickets)for(let k=-2;k<=2;k++){
    const z=oz-48.94+3.25*k,x=ox+47.725-.0446*(z-oz+48.94)
    counters.push({x,z})
  }
  return {
    id,door,entryId:id+'-east',approach:8,pitch:-.04,
    wall(){},roof(){return false},splitContact:()=>true,
    // Registered for grade sampling only. All passages open to the court.
    mapAt(){return undefined},
    paved(px,pz,r=0){
      const [x,z]=local(px,pz)
      return near(x,z,r)||(z>0&&z<47.6+r&&Math.abs(x+4)<14+r)||
        (z<0&&z> -104-r&&Math.abs(x+3+.03*z)<4+r)||
        (z< -32&&z> -57&&x>40-r&&x<47+r)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(near(x,z)&&bays.some(([u,r])=>Math.abs(x-u)<r))return level(x,z)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>55||Math.abs(z)>60)return false
      return blocks.some(p=>p.y-p.h/2<2&&contains(p,x,z))||
        counters.some(q=>Math.abs(pz-q.z)<1.625&&Math.abs(px-q.x+.24)<.3)
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=b.base
      for(const [u,r] of bays)for(const side of [-1,0,1])for(const z of [-5,0,5])
        floor=Math.max(floor,at(u+side*r,z))
      floor+=.045
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=offset.y+b.base+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,y-p.h/2,y+p.h/2,'wall'))
      }
      for(const q of counters){
        const y=ground(q.x,q.z)+offset.y
        store.add(solid(q.x+offset.x-.24,q.z+offset.z,.30,1.625,-.0446,y-.25,y+1,'wall'))
      }
    },
    drawElevation(b,{i,box,quad,signs,T,parent}){
      if(i)return true
      for(const [n,e] of entries.entries())b.doors.push({...e,id:id+'-'+n,y:floor??b.base})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,b.base+p.y,z,p.w,p.h,p.d,yaw,p.color)
      }
      if(!terrain)return true
      const pt=(x,z)=>{const [u,v]=world(x,z);return [u,level(x,z)+.015,v]}
      for(const [x,r] of bays)for(let n=0;n<26;n++)for(let k=0;k<4;k++){
        const l=x-r+k*r/2,h=l+r/2,z=-10.6+n*21.2/26,t=z+21.2/26
        quad(pt(l,z),pt(l,t),pt(h,t),pt(h,z),(n+k)%2?'#b6ada1':'#bcb4a9')
      }
      for(const {x,z} of counters){
        const y=terrain(x,z)
        const add=(u,v,w,h,d,col)=>box(x-u,y+v,z-u*.0446,w,h,d,-.0446,col)
        add(.16,.34,.36,1.24,3.25,'#965744')
        add(.25,.98,.58,.08,3.25,'#b48a69')
        add(.14,1.64,.14,1.24,3.22,'#425a62')
        add(.24,2.14,.08,.47,3.21,'#354047')
        add(.24,1.48,.09,.92,.07,dark)
        add(.88,2.58,1.92,.18,3.25,'#c5b69d')
        add(1.53,2.47,.21,.045,.21,LANTERN)
        if(z===counters[2].z){
          const light=new T.PointLight(0xffe2b9,9,6,2)
          light.position.set(x-1.53,y+2.35,z-.068)
          parent.add(light)
        }
      }
      if(counters.length){
        const {x,z}=counters[2]
        signs.push({name:'매표소 · Tickets',engraved:true,theme:{tint:'#f8e6bc'},
          plaque:terrain(x,z)+2.14,letterHeight:.2,projection:.04,
          front:{a:x-.29,c:z,nx:-.999,nz:-.0446,l:3.2}})
      }
      return true
    }
  }
}
