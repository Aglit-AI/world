// 1634 and 1636 Walnut, looking west. OSM outlines, Google aerial and
// March/July 2025 panoramas. Rear fenestration, heights, planting species,
// grades and the tree-screened southern entry are inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,width,length] of [
    ['309371009',37.8772578,-122.26798435,8.65,17.35],
    ['309371013',37.87714565,-122.26797405,8.72,18.0]
  ]){
    const blue=id==='309371009',r=width/2,H=blue?7.55:7.25
    const [X,Z]=frame.position(lat,lon),yaw=Math.atan(.087)
    const a=Math.cos(yaw),b=Math.sin(yaw)
    // s north along the frontage, d west into the parcel
    const at=(s,d)=>[X-b*s-a*d,Z-a*s+b*d]
    const local=([x,z])=>[(X-x)*b+(Z-z)*a,(X-x)*a-(Z-z)*b]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||!h.rim[0].length)continue
      const points=h.rim[0].map(local),s=points.map(p=>p[0]),d=points.map(p=>p[1])
      if(Math.abs(Math.min(...s)+r)<1.45&&Math.abs(Math.max(...s)-r)<1.45&&
         Math.abs(Math.min(...d))<1.5&&Math.abs(Math.max(...d)-length)<2.15)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.protected||h.authored||h.part||h.lift||h.tiered||h.planOnly||
       h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
       h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.residence||h.heritage||
       h.reconstruction||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
       h.front?.entrance!=null||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const door=blue?-2.22:2.12,gate=blue?-1.14:door
    const cut=blue?3.65:4.25,rearEdge=blue?-r+.83:-.55
    function blockedAt(x,z){
      const [s,d]=local([x,z])
      if(Math.abs(s)>r+.12)return false
      if(d<-.13){
        if(blue&&(Math.abs(d+4.45)<.12&&Math.abs(s-gate)>.86||
          d>-4.45&&Math.abs(s+r)<.1))return true
        return d>-2.1&&Math.abs(Math.abs(s-door)-.91)<.08
      }
      if(d>length+.12)return false
      if(d>length-cut+.12&&s<rearEdge-.12)return false
      if(Math.abs(s)>r-.12||d>length-.12)return true
      const edge=blue?-r+.83:-.55
      if(d>length-cut-.12&&s<edge+.12)return true
      if(Math.abs(s-door)<.86)return false
      return Math.abs(s-door)<1.16?d<1.24:d<.13
    }
    function draw(B,{box,tri,ground,T,parent}){
      const paint=blue?'#b3d7dc':'#aca28e',trim='#f6f1df',pane='#40505a'
      const roof=blue?'#8a939d':'#716b63',wood='#985a39',iron='#44474a'
      const grade=(s,d)=>ground(...at(s,d))-B.base
      function block(s,d,y,w,t,h,c){
        const [x,z]=at(s,d)
        box(x,B.base+y+h/2,z,t,h,w,yaw,c)
      }
      function span(l,u,d,y,h,c,t=.18){block((l+u)/2,d,y,u-l,t,h,c)}
      function point(s,d,y){const [x,z]=at(s,d);return [x,B.base+y,z]}
      function hip(l,u,f,k,y,rise,c){
        const m=(l+u)/2,q=Math.min((u-l)*.44,(k-f)*.47)
        const A=point(l,f,y),C=point(u,f,y),D=point(u,k,y),E=point(l,k,y)
        const F=point(m,f+q,y+rise),G=point(m,k-q,y+rise)
        for(const face of [[A,C,F],[C,D,F],[D,G,F],[D,E,G],[E,A,G],[A,F,G]])tri(...face,c,true)
      }
      const edge=blue?-r+.83:-.55,L=length-cut
      for(const [s,d,k] of [[-r,0,L],[edge,L,length],[r,0,length]])
        block(s,(d+k)/2,-.65,.18,k-d,H+.65,paint)
      span(-r,edge,L,-.65,H+.65,paint)
      span(edge,r,length,-.65,H+.65,paint)
      for(const [l,u] of [[-r,door-1.15],[door+1.15,r]]){
        span(l,u,0,-.65,4.78,paint)
        span(l,u,-.08,0,1.05,blue?'#d3ddda':'#897f70')
      }
      span(-r,r,0,4.13,H-4.13,paint)
      for(const k of [-1,1]){
        block(door+k*1.1,.56,1,.13,1.25,3.13,paint)
        block(door+k*.88,1.15,1,.45,.19,2.48,trim)
        block(door+k*1.04,-.22,1,.21,.22,3.1,trim)
        block(door+k*1.04,-.22,1,.32,.34,.52,trim)
      }
      block(door,1.15,3.4,2.2,.2,.74,trim)
      block(door-.75,1.72,1,.08,1.15,2.36,'#604536')
      block(door-.69,1.72,2.14,.05,.86,.94,pane)
      block(door,.43,.8,2.34,1.65,.2,trim)
      for(let n=0;n<7;n++){
        const d=-2+n*.25,y=grade(door,d),top=y+(1-y)*(n+1)/7
        block(door,d,y-.16,1.86,.26,top-y+.16,'#bab3a5')
        for(const k of [-1,1]){
          block(door+k*.91,d,top,.045,.045,.85,iron)
          block(door+k*.91,d,top+.83,.068,.27,.065,iron)
        }
      }
      for(let y=1.2;y<H;y+=blue?.175:.24){
        const tint=blue?'#91b6bf':'#928976'
        if(y<4.13){
          span(-r,door-1.15,-.098,y,.019,tint,.025)
          span(door+1.15,r,-.098,y,.019,tint,.025)
        }else span(-r,r,-.098,y,.019,tint,.025)
      }
      function sash(s,d,y,w,h,side=0){
        function plate(o,v,dw,dh,t,c){
          if(side)block(s+side*t,d,y+v,.065,dw,dh,c)
          else block(s+o,d+(d>0?t:-t),y+v,dw,.065,dh,c)
        }
        plate(0,0,w+.21,h+.23,.125,trim)
        plate(0,.12,w,h,.17,pane)
        plate(0,h*.56,w,.065,.213,trim)
        plate(0,0,w+.34,.085,.23,trim)
      }
      for(const s of [-1.7,1.65])sash(s,0,4.79,1.32,1.63)
      for(const s of blue?[.22,1.66,3.1]:[-3.03,-1.69,-.35])sash(s,0,1.68,1.15,1.83)
      for(const y of [1.75,4.83]){
        for(const k of [-1,1])for(const d of [2.1,5.1,8.8,12])sash(k*r,d,y,1.23,1.52,k)
        for(const s of [1,3])sash(s,length,y,1.14,1.48)
        if(!blue)sash(-2,L,y,1.16,1.48)
      }
      block(0,.12,4.04,width+.88,1.46,.17,trim)
      block(0,.12,4.21,width+.92,1.52,.1,roof)
      block(0,L/2,H-.18,width+.82,L+1,.2,trim)
      block((edge+r)/2,L+cut/2,H-.18,r-edge+.82,cut+.98,.2,trim)
      for(let s=-r;s<=r;s+=.53)block(s,-.24,H-.34,.09,.6,.19,trim)
      hip(-r-.45,r+.45,-.52,blue?length+.38:L+.38,H,2.44,roof)
      if(!blue)hip(edge-.38,r+.38,L-3,length+.45,H,1.62,roof)
      block(.16,1.93,H,2.28,2.42,1.54,trim)
      block(.16,.66,H+.43,1.71,.09,.89,pane)
      block(.16,.58,H+.43,.07,.07,.89,trim)
      hip(-1.22,1.54,.39,3.49,H+1.54,.57,roof)
      block(3.28,5.6,H,.66,.85,2.33,'#985940')
      block(3.28,5.6,H+2.33,.83,1,.13,'#694736')
      for(let n=0;n<12;n++){
        const t=n/11,s=gate+(door-gate)*Math.min(1,t*1.5),d=-5.22+t*3.1
        block(s,d,grade(s,d)-.065,1.64,.32,.095,'#c1b7a5')
      }
      if(blue){
        for(const [l,u] of [[-r,gate-.91],[gate+.91,r]]){
          for(let n=0;n<6;n++)span(l,u,-4.45,grade((l+u)/2,-4.45)+.09+n*.21,.155,wood,.085)
          for(const s of [l,(l+u)/2,u])block(s,-4.45,grade(s,-4.45),.13,.15,Math.abs(s-gate)<1?2.46:1.36,wood)
        }
        for(let n=0;n<6;n++)block(-r,-2.24,grade(-r,-2.24)+.09+n*.21,.09,4.45,.15,wood)
        const top=grade(gate,-4.45)+2.4
        block(gate,-4.45,top,2.53,.22,.15,wood)
        for(let n=-5;n<=5;n++)block(gate+n*.23,-4.45,top+.15,.09,.81,.095,wood)
      }else for(let n=0;n<9;n++){
        const d=-1.02-n*.46
        block(-1.46,d,grade(-1.46,d)-.075,5.1,.47,.1,'#77834a')
      }
      if(!T||!parent)return
      const leaf=new T.DodecahedronGeometry(1,0)
      const palette=['#485c31','#617436','#82914b','#35452c'].map(color=>new T.MeshLambertMaterial({color}))
      function shrub(s,d,h,size,n){
        const [x,z]=at(s,d),m=new T.Mesh(leaf,palette[n%4])
        m.position.set(x,ground(x,z)+h,z)
        m.scale.set(size,.81*size,size*.94)
        m.rotation.y=n*2.4
        parent.add(m)
      }
      for(let n=0;n<12;n++)shrub(blue?.2+n*.32:-3.65+n*.37,blue?-3.72:-4.44,.34+.13*Math.sin(n),blue?.4:.64,n)
      if(!blue){
        const [x,z]=at(.13,-3.56),y=ground(x,z)
        const bark=new T.MeshLambertMaterial({color:'#695444'})
        function limb(p,q,w,v){
          const delta=q.clone().sub(p),mesh=new T.Mesh(new T.CylinderGeometry(v,w,delta.length(),7),bark)
          mesh.position.copy(p).lerp(q,.5)
          mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
          parent.add(mesh)
        }
        const base=new T.Vector3(x,y-.14,z),fork=new T.Vector3(x+.11,y+1.64,z-.12)
        limb(base,new T.Vector3(x,y+.34,z),.35,.18)
        limb(base,fork,.2,.135)
        for(let n=0;n<8;n++){
          const ang=n*2.4,c=Math.cos(ang),s=Math.sin(ang)
          const p=fork.clone().add(new T.Vector3(.78*c,.35+n*.27,.78*s))
          limb(fork.clone().lerp(base,(7-n)*.045),p,.1,.059)
          for(const k of [-1,1]){
            const q=p.clone().add(new T.Vector3(c*.83-k*s*.44,.84,k*c*.44+s*.83))
            limb(p,q,.06,.019)
            const [u,v]=local([q.x,q.z])
            for(let j=0;j<3;j++)shrub(u+.43*Math.cos(j*2.1),v+.42*Math.sin(j*2.1),q.y-ground(q.x,q.z)+j*.39,.86+j*.09,n+j)
          }
        }
      }
    }
    replaceDefault(cell,h,{id,height:H+2.44,draw,blockedAt})
  }
}
