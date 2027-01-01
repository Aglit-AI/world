// Walnut at Cedar. OSM 309370996 / 309371006, March 2025 street view.
// Rear fenestration, porch depths and planting heights inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame){
  for(const [way,lat,lon,red] of [[309370996,37.8783232,-122.2682127,false],
                                   [309371006,37.8784165,-122.268223,true]]){
    const [cx,cz]=frame.position(lat,lon), hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r||!r.some(([x,z])=>Math.hypot(x-cx,z-cz)<11))continue
      const xs=r.map(p=>p[0]),zs=r.map(p=>p[1])
      const l=Math.min(...xs),u=Math.max(...xs),n=Math.min(...zs),s=Math.max(...zs)
      if(Math.abs((l+u)/2-cx)<2.1&&Math.abs((n+s)/2-cz)<1.4&&
         u-l>11&&u-l<19&&s-n>6&&s-n<11)hits.push([cell,h])
    }
    if(hits.length!==1)continue
    const [[cell,h]]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.edited||h.planOnly||
      h.profile||h.draw||h.model||h.entry||h.entryId||h.residence||h.outlets?.length||
      h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
    const yaw=red?.064:.085,c=Math.cos(yaw),s=Math.sin(yaw)
    const local=(x,z)=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
    const ring=h.rim[0].map(p=>local(...p))
    const front=Math.max(...ring.map(p=>p[0])),rear=Math.min(...ring.map(p=>p[0]))
    const w=(Math.max(...ring.map(p=>p[1]))-Math.min(...ring.map(p=>p[1])))/2
    const door=-w*.55, height=7.1
    function blockedAt(x,z){
      const [a,b]=local(x,z),gap=Math.abs(b-door)<.79
      if(red&&Math.abs(a-front-4.8)<.16&&Math.abs(b)<w&&!gap)return true
      if(Math.abs(b)>w+.09||a<rear-.1||a>front+.1)return false
      if(a>front-1.25&&gap)return false
      return a<rear+.14||a>front-.15||Math.abs(b)>w-.14||
        a>front-1.45&&a<=front-1.25&&gap
    }
    function draw(b,{box,tri,quad,ground}){
      const base=b.base,H=b.eave-base
      const wall=red?0xb54637:0x77503b,trim=red?0xffefd6:0x496454
      const dark=0x382c28,wood=0x915d43,ivory=0xf5e7c9
      const pos=(x,y,z)=>[cx+c*x+s*z,base+y,cz-s*x+c*z]
      function block(x,y,z,a,d,e,col,turn=0){box(...pos(x,y,z),a,d,e,yaw+turn,col)}
      function grade(x,z){const [u,,v]=pos(x,0,z);return ground(u,v)-base}
      const mid=(front+rear)/2,len=front-rear
      block(mid,.05,0,len,.22,2*w,0x897968)
      block(mid,H-.1,0,len,.2,2*w,dark)
      block(rear,H/2-.45,0,.22,H+.9,w*2,wall)
      for(const z of [-w*.55,w*.55])for(const y of [2,5.4]){
        block(rear-.09,y,z,.14,1.7,1.35,trim)
        block(rear-.17,y,z,.05,1.49,1.15,0x596c77)
        block(rear-.21,y+.13,z,.07,.07,1.18,ivory)
      }
      for(const side of [-1,1]){
        block(mid,H/2-.45,side*(w-.1),len,H+.9,.2,wall)
        for(let i=0;i<31;i++)block(mid,.38+i*.215,side*(w+.009),len,.027,.03,red?0x983b32:0x5c3f31)
        for(let i=1;i<5;i++)for(const y of [2,5.4]){
          const x=rear+i*len/5,z=side*w
          block(x,y,z,1.24,1.77,.11,trim)
          block(x,y,z+side*.07,1.05,1.57,.06,0x546879)
          block(x,y+.23,z+side*.11,1.09,.06,.06,ivory)
        }
        block(mid,.05,side*w,len,.32,.15,dark)
      }
      const face=(lo,hi,y,h,x=front)=>block(x-.11,y,(lo+hi)/2,.22,h,hi-lo,wall)
      face(-w,door-.82,1.35,4.5);face(door+.82,w,1.35,4.5)
      face(door-.82,door+.82,3.17,.86)
      face(-w,w,(H+3.55)/2,H-3.55,front+.36)
      block(front+.12,3.55,0,.8,.19,2*w+.15,dark)
      for(let j=-3;j<=3;j++)block(front+.13,3.37,j*w/3,.72,.19,.12,trim)
      for(let j=0;j<32;j++){
        const y=.32+j*.21,x=front+(y>3.55?.38:.02)
        const strip=(l,r)=>block(x,y,(l+r)/2,.045,.035,r-l,red?0x95372d:0x4f362b)
        if(y<2.76){strip(-w,door-.83);strip(door+.83,w)}else strip(-w,w)
        if(!red&&y>3.65)for(let k=0;k<13;k++){
          block(x+.008,y+.11,-w+(k+.25+(j%2)*.5)*2*w/13,.036,.19,.025,dark)
        }
      }
      function sash(x,y,z,width){
        block(x,y,z,.13,1.77,width,trim)
        block(x+.08,y,z,.065,1.56,width-.17,0x475968)
        block(x+.13,y+.17,z,.06,.075,width-.12,ivory)
        block(x+.12,y-.89,z,.24,.085,width+.14,trim)
        block(x+.13,y-.25,z,.055,.88,.055,ivory)
      }
      for(const z of [-w*.57,w*.57])sash(front+.43,5.38,z,1.5)
      block(front+.18,1.65,1.28,.52,2.63,3.06,wall)
      for(const k of [-1,0,1])sash(front+.47,1.96,1.28+k*.97,.97)
      block(front-1.32,1.49,door,.12,2.84,1.68,trim)
      block(front-1.24,1.5,door,.08,2.49,1.32,dark)
      block(front-1.18,1.81,door,.05,1.3,.91,0x526b70)
      for(const sign of [-1,1]){
        block(front-.67,1.47,door+sign*.85,1.36,2.8,.11,trim)
        block(front+.13,1.55,door+sign*.89,.23,3.18,.21,trim)
      }
      block(front+.22,3,door,1.13,.15,2.23,dark)
      const low=grade(front+1.5,door)
      for(const [l,r] of [[-w,door-.88],[door+.88,w]]){
        for(let i=0;i<6;i++){
          const x=front+.93+i*.82,z=(l+r)/2
          block(x,grade(x,z)-.065,z,.84,.16,r-l,red?0x716044:0x62783e)
        }
      }
      for(let i=0;i<4;i++){
        const t=(i+1)/4,level=.18+(low-.16)*t
        block(front+.18+.36*i,level-.1,door,.37,.2,1.7,0xb5a28d)
      }
      for(let i=0;i<9;i++){
        const x=front+1.55+i*.53
        block(x,grade(x,door)-.055,door,.54,.17,1.63,0xc6baa3)
      }
      for(const sign of [-1,1]){
        for(let i=0;i<5;i++){
          const x=front+.12+i*.34,z=door+sign*.84
          block(x,.48+low*i/4,z,.07,.95,.07,dark)
          block(x,.97+low*i/4,z,.38,.07,.09,wood)
        }
      }
      // Hipped main roof and smaller hipped attic vent.
      function hip(x,y,z,a,d,rise){
        const p=(u,v)=>pos(x+u,y,z+v)
        const A=p(-a,-d),B=p(a,-d),C=p(a,d),D=p(-a,d)
        const L=pos(x-a+d,y+rise,z),R=pos(x+a-d,y+rise,z)
        quad(A,L,R,B,0x957469);quad(D,C,R,L,0xab8873)
        tri(B,R,C,0xb99880,true);tri(A,D,L,0x886859,true)
        block(x,y-.09,z,2*a,.18,2*d,0x59443b)
        block(x,y+rise,z,Math.max(.12,2*(a-d)),.1,.13,0xc09e87)
      }
      hip(mid,H,0,len/2+.55,w+.53,2.17)
      block(front-2.1,H+1.24,0,2.2,1.44,2.55,wall)
      for(let i=-2;i<=2;i++)block(front-.97,H+1.63,i*.4,.11,.53,.29,ivory)
      hip(front-2.1,H+1.97,0,1.68,1.58,.53)
      if(red){
        for(const [lo,hi] of [[-w,door-.87],[door+.87,w]]){
          const x=front+4.8,z=(lo+hi)/2,y=grade(x,z)
          for(let k=0;k<11;k++)block(x,y+.1+k*.166,z,.095,.15,hi-lo,k%3?wood:0x704636)
          for(const end of [lo,hi])block(x,y+.97,end,.16,2,.15,dark)
        }
        block(front+4.8,grade(front+4.8,door)+2.1,door,.34,.18,2.33,wood)
      }
      // Staggered clumps of low evergreen planting with separate leaf fans.
      function shrub(x,z,r){
        const y=grade(x,z)
        for(let k=0;k<19;k++){
          const a=k*2.4,d=r*Math.sqrt(k/19),u=x+d*Math.cos(a),v=z+d*Math.sin(a)
          const top=pos(u,y+1.7*r-.77*d,v)
          for(let j=0;j<5;j++){
            const leaf=t=>pos(u+.48*r*Math.cos(t),y+.16*r,v+.48*r*Math.sin(t))
            tri(leaf(a+j*1.257),top,leaf(a+(j+1)*1.257),[0x496340,0x627946,0x81904f][(k+j)%3])
          }
        }
      }
      for(let i=0;i<5;i++)shrub(front+(red?5.3:3.7),-.65+i*.98,red?.48:.82)
      if(!red)for(let i=0;i<4;i++)shrub(front+1+i*.95,-w+.1,.52)
    }
    replaceDefault(cell,h,{id:'walnut-'+way,height,draw,blockedAt})
    // Tree positions from the Walnut street view and overhead crowns.
    // Route through street planting for ground contact, seasons and clearance.
    const sites=red?[[front+3.4,-w+.85]]:[[front+3.7,w-.65],[front+5.6,.35]]
    for(const [u,v] of sites){
      const x=cx+c*u+s*v,z=cz-s*u+c*v
      const owner=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
      if(!owner?.trees)continue
      let occupied=false
      for(const part of data.cells.values()){
        if(part.trees?.some(([a,b])=>Math.hypot(x-a,z-b)<3.2)){occupied=true;break}
      }
      if(!occupied)owner.trees.push([x,z,'street'])
    }
  }
}
