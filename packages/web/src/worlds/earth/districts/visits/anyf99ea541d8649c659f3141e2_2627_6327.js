// 2375–2399 Telegraph, OSM 37061305. Dev Overture z14 outline.
// Esri World Imagery and LoopNet 2505 Channing corner photo.
// Inferred heights, back walls, door spacing and roof equipment. CREAM only, Google Maps April 2025, 37.866938,-122.258898.
// Channing 431330587: March 2025 Google Street View at 37.866944,-122.257842.
// Rear openings, planting species and tile slope inferred.
import {installed,replaceDefault} from '../outline.js'

const plan=[[3549,1769],[3611,1759],[3613,1773],[3611,1773],
  [3613,1787],[3608,1787],[3618,1845],[3563,1854]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const footprint of [plan,[[3708,1825],[3749,1818],[3737,1746],[3696,1752]]])
    install(data,frame,i,j,footprint)
}
function install(data,frame,i,j,footprint){
  const ring=footprint.map(([u,v])=>frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,
    (i+u/4096)*360/16384-180))
  const matches=[]
  for(const cell of new Set(data.cells.values()))for(const h of cell.houses){
    if(h.rim?.length===1&&ring.every(([x,z])=>h.rim[0].some(
      ([p,q])=>Math.hypot(x-p,z-q)<.8)))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const {cell,h}=matches[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    ['hidden','lift','tiered','owner','reserved','claimed','entry','entryId','arrivalDoor',
     'plan','part','planOnly','model','draw','profile','edited','reviewedShell','surveyHeight',
     'colonnade','mappedCanopy','mappedPost','anchor','reconstruction'].some(k=>h[k]))return
  if(footprint!==plan){
    channing(cell,h,ring)
    // March panorama: street tree left of the entry. Inferred curb position.
    // Preserve surveyed trees. Generated street candidates can be culled on paving.
    const [[x,z],[u,v]]=ring,L=Math.hypot(u-x,v-z)
    const east=(u-x)/L,south=(v-z)/L
    const px=x+2.1*east-3.7*south,pz=z+2.1*south+3.7*east
    for(const part of data.cells.values())
      if(part.trees?.some(([a,b,kind])=>kind==='mapped'&&Math.hypot(a-px,b-pz)<2))return
    h.channingSapling=[px,pz]
    return
  }
  const height=6.65
  const inset=([x,z])=>{
    const [u,v]=ring[7],scale=2.65/Math.hypot(x-u,z-v)
    return [u+(x-u)*scale,v+(z-v)*scale]
  }
  const shell=[...ring.slice(0,7),inset(ring[6]),inset(ring[0])]
  const walls=shell.map(([x,z],k)=>{
    const [u,v]=shell[(k+1)%shell.length],L=Math.hypot(u-x,v-z)
    const a=(u-x)/L,b=(v-z)/L
    if(k===7)return {x,z,a,b,L,k:8,n:1,doors:[0],W:L}
    if(k===8)k=7
    const n=k===7?8:k===6?5:1
    const doors=k===7?[0,2,4,6,7]:k===6?[0]:[]
    return {x,z,a,b,L,k,n,doors,W:L/n}
  })
  function blockedAt(px,pz){
    return walls.some(({x,z,a,b,L,W,doors})=>{
      const t=(px-x)*a+(pz-z)*b,d=(px-x)*b-(pz-z)*a
      if(t<-.14||t>L+.14)return false
      for(const m of doors){
        const gap=Math.abs(t-(m+.5)*W)
        if(gap<.88)return false
        if(gap<1.06&&d>=-.75&&d<=.12)return true
      }
      return Math.abs(d)<.2
    })
  }
  function draw(B,{box,tri,ground,signs}){
    const y=B.base??ground(h.x,h.z),H=(B.eave??y+height)-y
    const stucco='#d5ad62',cream='#f1d69b',wood='#463b32',tile='#a55739'
    for(const {x,z,a,b,L,k,n,doors,W} of walls){
      const put=(t,d,bottom,top,w,depth,col)=>box(x+a*t+b*d,y+(bottom+top)/2,
        z+b*t-a*d,w,top-bottom,depth,Math.atan2(-b,a),col)
      const edge=(t,d)=>[x+a*t+b*d,z+b*t-a*d]
      const grade=t=>ground(...edge(t,0))-y
      put(L/2,0,H-.15,H+.29,L+.1,.28,cream)
      if(k<6){
        put(L/2,0,Math.min(-.4,grade(0)-.2,grade(L)-.2),H,L+.05,.3,'#bd915b')
        continue
      }
      put(L/2,.14,H-.96,H-.78,L,.52,wood)
      put(L/2,.22,H-.78,H-.56,L,.75,tile)
      for(let m=0;m<L/.32;m++)put(m*.32,.48,H-.73,H-.53,.13,.31,'#c17750')
      for(let m=0;m<n;m++){
        const t=(m+.5)*W,g=grade(t),door=doors.includes(m)
        const front=k>=7||m===4
        const bottom=Math.min(g,grade(t-W/2),grade(t+W/2))-.24
        put(t,0,3.47,H,W,.28,stucco)
        put(t,.16,3.48,3.64,W,.28,cream)
        for(const side of [-1,1]){
          put(t+side*(W/2-.14),0,bottom,3.5,.28,.4,stucco)
          put(t+side*(W/2-.14),.04,bottom,g+.4,.3,.43,wood)
        }
        if(!front&&!door){
          put(t,0,bottom,3.5,W-.54,.28,stucco)
          continue
        }
        const r=door ? .94 : 0
        for(const side of [-1,1]){
          const w=W/2-.28-r,c=t+side*(r+w/2)
          put(c,.01,bottom,g+.52,w,.28,wood)
          put(c,.01,g+.52,3.48,w,.1,m%2?'#395255':'#30474b')
          put(c,.11,g+.49,g+.59,w,.24,cream)
          put(c,.1,g+.55,3.48,.064,.11,wood)
          if(door)put(t+side*.97,-.32,g-.1,3.5,.12,.85,wood)
        }
        put(t,.1,2.76,2.9,W-.52,.17,wood)
        if(door){
          put(t,-.32,g-.12,g+.015,1.86,.92,'#918778')
          put(t,0,2.86,3.48,1.88,.15,'#324449')
          put(t-.77,-.64,g,2.85,.22,.1,'#48626a')
        }else put(t,.12,g+.5,3.48,.09,.12,wood)
        if(front){
          put(t,.16,3.79,H-1.24,W-.61,.12,wood)
          for(let q=-1;q<=1;q++)put(t+q*(W-.74)/3,.24,3.92,H-1.36,
            (W-.74)/3-.085,.06,'#484e45')
          put(t,.2,3.71,3.82,W-.49,.45,cream)
        }
      }
      // A shallow tiled hip wraps the clipped street corner.
      for(let r=0;r<12;r++){
        const run=r*.24,level=H+.18+r*.095
        const trim=k===8?run*.4:0
        put(L/2,-run+.42,level,level+.16,L+.4-2*trim,.32,
          ['#874b36','#a36146','#97523c'][r%3])
      }
      if(k===8){
        put(L/2,.36,3.13,3.99,L-.35,.25,'#253445')
        // CREAM, raised lettering on the diagonal face. Positive t runs left.
        const letters=[
          [15,16,16,16,16,16,15],
          [30,17,17,30,20,18,17],
          [31,16,16,30,16,16,31],
          [14,17,17,31,17,17,17],
          [17,27,21,21,17,17,17]
        ]
        letters.forEach((rows,i)=>rows.forEach((bits,j)=>{
          const bottom=3.56+(.5*5-j)*.08
          for(let col=0;col<5;){
            if(!(bits&(16>>col))){col++;continue}
            const start=col++
            while(col<5&&(bits&(16>>col)))col++
            put(L/2+(2-i)*.55+(2.5-(start+col)/2)*.08,.51,
              bottom,bottom+.081,(col-start)*.08,.06,'#fff9e6')
          }
        }))
      }
      if(k===7)for(let m=0;m<5;m++){
        const t=(m+.5)*L/5
        put(t,-12,H-.04,H+.24,5.8,9,'#dbd6c8')
        put(t,-11,H+.24,H+.57,1.2,1.6,'#a6a49b')
        put(t,-11,H+.57,H+.62,.89,1.28,'#686965')
      }
    }
    // Fan from the inner elbow to keep the recessed east edge clear.
    const roof=shell.map(([x,z])=>[x,y+H,z])
    for(const [a,b,c] of [[0,1,3],[1,2,3],[0,3,5],[3,4,5],[0,5,8],[5,7,8],[5,6,7]])
      tri(roof[a],roof[c],roof[b],'#eee7d8',true)
  }
  replaceDefault(cell,h,{id:'southside/telegraph/37061305',height,draw,blockedAt})
}

// South-facing stucco block. Local positive z faces the sidewalk.
function channing(cell,h,ring){
  const [[X,Z],[u,v],[p,q]]=ring
  const W=Math.hypot(u-X,v-Z),D=Math.hypot(p-u,q-v),A=W/2
  const c=(u-X)/W,s=(v-Z)/W,yaw=Math.atan2(-s,c)
  const pos=(x,z)=>[X+(x+A)*c-z*s,Z+(x+A)*s+z*c]
  const height=11.7
  function blockedAt(px,pz){
    const x=Math.abs((px-X)*c+(pz-Z)*s-A),z=(pz-Z)*c-(px-X)*s
    if(h.channingSapling&&Math.hypot(px-h.channingSapling[0],pz-h.channingSapling[1])<.21)return true
    return (x<=A+.16&&(Math.abs(z+D)<.18||Math.abs(z)<.18&&x>1.07))||
      (Math.abs(x-A)<.18&&z>=-D&&z<=0)||
      (Math.abs(x-1.19)<.13&&z>=-1&&z<.22)||
      (Math.abs(x-1.92)<.09&&z>0&&z<1.5)
  }
  function draw(B,{box,ground,tri}){
    const base=ground(...pos(0,0)),H=(B.eave??base+height)-base
    // Inferred winter silhouette of the small deciduous tree left of the steps.
    if(h.channingSapling&&tri){
      const [tx,tz]=h.channingSapling,ty=ground(tx,tz)
      const pt=(x,y,z)=>[tx+x,ty+y,tz+z]
      const shoot=([x,y,z],r,a,length,rise)=>pt(x-tx+length*Math.cos(a),y-ty+rise,z-tz+length*Math.sin(a))
      function limb(p,q,r,t,n=5){
        const unit=v=>v.map(k=>k/Math.hypot(...v))
        const axis=unit(q.map((k,i)=>k-p[i])),[a,b,d]=axis
        const u=unit([b,-a,0]),v=[-d*u[1],d*u[0],a*u[1]-b*u[0]]
        const edge=(o,w,j)=>o.map((k,i)=>k+w*(u[i]*Math.cos(j*2*Math.PI/n)+v[i]*Math.sin(j*2*Math.PI/n)))
        for(let j=0;j<n;j++){
          const l=edge(p,r,j),m=edge(p,r,j+1),s=edge(q,t,j),e=edge(q,t,j+1)
          const bark=j%2?'#705344':'#594539'
          tri(l,m,s,bark,true);tri(s,m,e,bark,true)
        }
      }
      const stem=[pt(0,-.12,0),pt(0,.28,0),pt(.06,2.1,.04),pt(-.08,3.37,.09),pt(.08,4.66,0),pt(-.12,5.86,.1),pt(.07,6.94,.05)]
      const widths=[.23,.114,.092,.066,.049,.029,.006]
      for(let i=1;i<stem.length;i++)limb(stem[i-1],stem[i],widths[i-1],widths[i],7)
      for(let j=0;j<10;j++){
        const i=2+Math.floor(j/3),angle=2.4*j
        const p=stem[i].map((k,m)=>k+(stem[i+1][m]-k)*(j%3)*.31)
        const elbow=shoot(p,0,angle,.58,.69),top=shoot(elbow,0,angle+.18,.62,1.02)
        limb(p,elbow,.043,.026);limb(elbow,top,.027,.012)
        for(let f=0;f<4;f++){
          const root=f<2?elbow:top,az=angle+(f%2?1:-1)*(.5+.13*f)
          const tip=shoot(root,0,az,.62,.48+.22*Math.sin(j+f))
          limb(root,tip,.016,.006,4)
          for(let g=-1;g<=1;g++)limb(tip,shoot(tip,0,az+g,.23,.31+.09*g),.007,.002,3)
        }
      }
    }
    const plaster='#eee9de',stone='#d8ccba',iron='#373638',glass='#566369'
    function part(x,z,y,w,d,l,col,angle=0){
      const [a,b]=pos(x,z)
      box(a,base+y,b,w,d,l,yaw+angle,col)
    }
    const surface=(x,z)=>ground(...pos(x,z))-base
    for(const side of [-1,1]){
      const low=Math.min(-.6,surface(side*A,0)-.25,surface(side*A,-D)-.25)
      part(side*A,-D/2,(H+low)/2,.25,H-low,D,plaster)
      part(side*(A+1.1)/2,0,(H+low)/2,A-1.1,H-low,.32,plaster)
      for(let n=0;n<8;n++)for(let f=0;f<3;f++){
        part(side*(A+.14),-(n+.5)*D/8,2.6+f*3.43,.07,1.58,1.22,glass)
      }
    }
    part(0,-D,H/2-1,W,H+2,.28,plaster)
    part(0,-D/2,H,W+.3,.25,D+.4,'#cfc7b9')
    part(0,-D/2,.43,W,.19,D,stone)
    for(let n=0;n<14;n++)part(0,-n*.31,H+.16+n*.053,W+.44,.15,.36,
      n%2?'#a95b40':'#b4694b')
    part(0,.18,H-.18,W+.48,.28,.59,stone)
    part(0,.22,H-.45,W+.32,.13,.44,plaster)
    for(let f=0;f<3;f++)for(let m=-2;m<=2;m++){
      if(!m&&!f)continue
      const x=m*W/5,y=2.67+3.42*f
      part(x,.18,y,1.62,1.88,.09,iron)
      for(const side of [-1,1])part(x+side*.38,.24,y,.69,1.73,.05,glass)
      part(x,.29,y+.36,1.58,.06,.07,stone)
      part(x,.27,y-.98,1.87,.14,.44,stone)
      part(x,.26,y+.99,1.8,.1,.36,stone)
      if(f!==1)continue
      const depth=m ? .72 : 1.04
      part(x,depth/2,y-1.12,1.94,.22,depth,plaster)
      for(const side of [-1,1]){
        part(x+side*.67,.29,y-1.34,.23,.31,.51,stone)
        part(x+side*.91,depth/2,y-.21,.055,.062,depth,iron)
      }
      part(x,depth,y-.21,1.9,.065,.058,iron)
      for(let r=-6;r<=6;r++)part(x+r*.15,depth,y-.61,.032,.83,.035,iron)
    }
    // Solid spandrels above a segmented arch, with a clear central passage.
    for(let n=0;n<24;n++){
      const a=(n+.5)*Math.PI/24,x=1.1*Math.cos(a),y=3+1.1*Math.sin(a)
      const w=1.1*(Math.cos(n*Math.PI/24)-Math.cos((n+1)*Math.PI/24))
      part(x,0,(H+y)/2,w+.014,H-y,.31,plaster)
      part(1.24*Math.cos(a),.23,3+1.24*Math.sin(a),.31,.18,.45,stone,a)
    }
    for(const side of [-1,1]){
      part(side*1.2,-.35,1.74,.22,2.58,1.14,stone)
      part(side*1.55,.26,2.53,.38,4.13,.51,plaster)
      for(let i=0;i<3;i++)part(side*1.55,.28,4.44+i*.14,.51+i*.13,.13,.59,stone)
      part(side*.93,-.86,1.76,.31,2.5,.13,'#673e28')
      part(side*1.92,.73,1.25,.06,.07,1.54,iron)
      for(const z of [.1,1.41])part(side*1.92,z,.77,.06,1,.06,iron)
    }
    for(let n=0;n<4;n++)part(0,1.51-.42*n,.076*n-.13,4.35,.42+.15*n,.44,'#934e39')
    // Open walnut leaves, fanlight and shaded vestibule behind the arch.
    part(0,-.36,3.22,2.15,.52,.14,'#423835')
    for(let n=0;n<9;n++){
      const x=(n-4)*.23,top=3+Math.sqrt(1.21-x*x)
      part(x,-.36,(3.4+top)/2,.24,top-3.4,.12,'#443d39')
    }
    for(const side of [-1,1]){
      part(side*.88,-1.34,1.74,.16,2.45,1.04,'#553223')
      part(side*.74,-.82,1.8,.11,2.36,.12,'#342622')
      part(side*.69,-.73,1.58,.06,.41,.08,'#b0955b')
    }
    part(0,-2,3,3.36,.14,3.2,'#604c40')
    part(0,2.4,surface(0,2.4)+.012,4.4,.055,1.45,'#c5bbab')
    for(const side of [-1,1]){
      part(side*5.8,1.12,surface(side*5.8,1.12),6.72,.09,1.94,'#72583f')
      for(let n=0;n<8;n++){
        const x=side*(2.95+n*.84),z=1+.24*Math.sin(n*4),y=surface(x,z)
        for(let j=0;j<3;j++)part(x+.19*Math.sin(j*3+n),z+.21*Math.cos(j*4),
          y+.25+j*.12,.81-j*.13,.46,.82-j*.09,['#4b6136','#657e42','#849450'][j],n+j)
      }
    }
    const y=surface(2.94,.71)
    part(2.94,.71,y+.41,.75,.83,.74,stone)
    for(let n=0;n<14;n++)part(2.94+.49*Math.cos(n*2),.71+.45*Math.sin(n*2),
      y+1.18+.3*Math.sin(n*5),.43,.45,.4,n%3?'#596c32':'#c15d62',n)
  }
  replaceDefault(cell,h,{id:'southside/channing/431330587',height,draw,blockedAt})
}
