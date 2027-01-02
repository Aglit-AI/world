// OSM contributors, ODbL. Coordinates relative to 37.867, -122.264.
// Bancroft and Durant Street View March 2025 and Esri aerial. Heights, rear bays,
// Founder's east door, roof plant and courtyard planting are estimates.
import {plantStand} from '../treeForms.js'
import {installed,replaceDefault} from '../outline.js'

const plans=[
  [109192949,[[9148,-6369],[8188,-6182],[8325,-5047],[9286,-5234]]],
  [24025444,[[7374,-7628],[7777,-4527],[9513,-4888],[9912,-1819],
    [2743,-325],[2344,-3398],[5856,-4128],[5454,-7228]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,points] of plans){
    const clinic=way===24025444
    const ring=points.map(([a,b])=>frame.position(37.867+a/1e7,-122.264+b/1e7))
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(r&&ring.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<1.65)))
        matches.push([cell,h])
    }
    if(matches.length!==1)continue
    const [cell,h]=matches[0]
    if(installed(h)||h.rim.length!==1||h.hidden||h.lift||h.tiered||h.part||
       h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||
       h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
       h.mountedFloor||h.reconstruction||h.anchor||h.doors?.length||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const edges=ring.map(([x,z],k)=>{
      const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z)
      const c=(u-x)/L,s=(v-z)/L,n=clinic?1:-1
      const at=(t,d=0)=>[x+c*t+n*s*d,z+s*t-n*c*d]
      return {x,z,L,c,s,at,yaw:-Math.atan2(s,c)}
    })
    const entry=edges[clinic?0:2],door=entry.L-(clinic?3.2:2),gap=clinic?1.6:.86
    const H=clinic?12.4:3.28
    // Courtyard and west walk. Keep existing surveyed trees in preference
    // to inferred additions, including trees in the adjacent cell.
    const trees=[]
    if(clinic){
      const existing=Array.from(data.cells.values()).flatMap(c=>c.trees||[])
      for(const [t,d,w,h] of [[27,13,1.5,1.08],[20,7,.86,.88],[7,5,.72,.77]]){
        const [x,z]=edges[5].at(t,d)
        if(!existing.some(p=>Math.hypot((p.x??p[0])-x,(p.z??p[1])-z)<3))
          trees.push({x,z,w,h})
      }
    }
    function blockedAt(x,z){
      if(clinic){
        const e=edges[5],a=x-e.x,b=z-e.z,t=a*e.c+b*e.s,d=a*e.s-b*e.c
        if(t>=1&&t<=17&&Math.abs(d-4)<.16)return true
        if(trees.some(p=>Math.hypot(x-p.x,z-p.z)<.3*p.w))return true
      }
      return edges.some(e=>{
        const a=x-e.x,b=z-e.z,t=a*e.c+b*e.s
        if(t<-.12||t>e.L+.12)return false
        const d=(a*e.s-b*e.c)*(clinic?1:-1)
        if(e===entry&&Math.abs(t-door)<gap)
          return d<0&&d>-.95&&Math.abs(t-door)>gap-.14
        return Math.abs(d)<.19
      })
    }
    function draw(b,{box,tri,glassSheet,ground,parent}){
      const y=ground(...entry.at(door)),metal='#253c46'
      const wall=clinic?'#cf9472':'#e1d4bf'
      function block(e,t,d,a,h,w,depth,col){
        const [x,z]=e.at(t,d)
        box(x,y+a+h/2,z,w,h,depth,e.yaw,col)
      }
      for(const [k,e] of edges.entries()){
        const {L,at}=e
        const part=(...args)=>block(e,...args)
        // Each clear sheet sits behind the outer edge of the jamb.
        function light(t,width,sill,head){
          const rail=.055,depth=-.045
          const end=side=>{
            const [x,z]=at(t+side*(width/2-rail),depth)
            return [x,y+sill+rail,z]
          }
          glassSheet(end(-1),end(1),head-sill-2*rail)
          for(const sign of [-1,1])
            part(t+sign*(width-rail)/2,0,sill,head-sill,rail,.15,metal)
          for(const h of [sill,head-rail])
            part(t,0,h,rail,width,.15,metal)
          const panes=Math.max(2,Math.round(width/1.16))
          for(let p=1;p<panes;p++)
            part(t+width*(p/panes-.5),0,sill,head-sill,.043,.12,metal)
          part(t,0,sill+(head-sill)*.68,.042,width,.12,metal)
          part(t,.085,sill-.055,.055,width+.04,.27,metal)
        }
        function bay(t,w,base,overDoor){
          let bottom=base
          for(let f=0;f<(clinic?3:1);f++){
            const sill=f?4.03*f+.12:overDoor?2.91:clinic?1.12:.82
            const head=f?sill+3.61:overDoor?3.86:sill+1.83
            const width=w*(f||overDoor?.969:clinic?.66:.80)
            const jamb=(w-width)/2
            const deep=clinic&&!f&&!overDoor
            const d=deep?.09:0,thick=deep?.46:.28
            part(t,d,bottom,sill-bottom,w,thick,wall)
            for(const side of [-1,1])
              part(t+side*(width+jamb)/2,d,sill,head-sill,jamb,thick,f?metal:wall)
            light(t,width,sill,head)
            bottom=head
          }
          part(t,0,bottom,H-bottom,w,.28,wall)
        }
        const segments=e===entry?[[0,door-gap],[door+gap,L]]:[[0,L]]
        for(const [a,b] of segments){
          const count=Math.max(1,Math.round((b-a)/(clinic?3.4:1.65))),w=(b-a)/count
          for(let m=0;m<count;m++){
            const t=a+(m+.5)*w
            const base=Math.min(0,ground(...at(t-w/2))-y,ground(...at(t+w/2))-y)-.38
            const pier=clinic&&((k===2&&m===0)||(k===4&&m===count-1)||
              (k===5&&m===0)||(k===1&&m===count-1))
            if(w<1.2||pier)part(t,0,base,H-base,w,.28,wall)
            else bay(t,w,base,false)
          }
        }
        if(e===entry){
          if(clinic)bay(door,2*gap,2.85,true)
          else part(door,0,2.85,H-2.85,2*gap,.28,wall)
          for(const side of [-1,1]){
            part(door+side*gap,-.42,0,2.85,.15,1,metal)
            part(door+side*(gap-.08),-.88,0,2.85,.12,.14,metal)
          }
          part(door,-.36,2.78,.12,2*gap,1.22,metal)
        }
        part(L/2,0,H-.15,.2,L+.48,clinic?1.9:.85,clinic?metal:'#85513f')
        if(clinic){
          part(L/2,0,H,.38,L,.23,'#b8b3a8')
          for(let t=2;t<L;t+=6.8)part(t,.52,H-.36,.19,.14,1.54,metal)
        }
      }
      const top=(p,r=H)=>[p[0],y+r,p[1]]
      function face(a,b,c,color){
        if((b[0]-a[0])*(c[2]-a[2])>(c[0]-a[0])*(b[2]-a[2]))tri(a,c,b,color)
        else tri(a,b,c,color)
      }
      // Separate slab faces keep the future plan empty and the ceilings opaque.
      const footprint=clinic?[[0,1,6],[0,6,7],[2,3,4],[2,4,5]]:[[0,1,2],[0,2,3]]
      for(const [a,b,c] of footprint){
        for(const h of clinic?[0,4.03,8.06]:[0])
          face(top(ring[a],h),top(ring[b],h),top(ring[c],h),'#b6a999')
        for(const h of clinic?[3.91,7.94,H-.12]:[H-.12]){
          const p=top(ring[a],h),q=top(ring[b],h),r=top(ring[c],h)
          if((q[0]-p[0])*(r[2]-p[2])>(r[0]-p[0])*(q[2]-p[2]))tri(p,q,r,'#e1dbcf')
          else tri(p,r,q,'#e1dbcf')
        }
      }
      if(!clinic){
        const crown=top(edges[3].at(edges[3].L/2,-edges[0].L/2),H+1.85)
        for(const e of edges){
          const p=top(e.at(-.4,.4)),q=top(e.at(e.L+.4,.4))
          face(p,q,crown,'#97513a')
          for(let t=0;t<e.L+.8;t+=.24){
            const ridge=top(e.at(t-.4,.4),H+.025)
            face(ridge,top(e.at(t-.32,.4)),crown,'#bc7453')
          }
        }
        const e=edges[3]
        for(let k=0;k<13;k++){
          const t=(k+.5)*e.L/13
          block(e,t,1,ground(...e.at(t,1))-y,.87+.08*Math.sin(k),.84,.76,k%3?'#566039':'#495637')
        }
      }else{
        for(const [a,b,c] of [[0,1,6],[0,6,7],[2,3,4],[2,4,5]])
          face(top(ring[a]),top(ring[b]),top(ring[c]),'#d7d4c8')
        for(const [e,n] of [[edges[3],2],[edges[0],1]]){
          for(let k=0;k<n;k++){
            const t=(k+.5)*e.L/n,d=n===2?-13:-10
            block(e,t,d,H,1.17,n===2?25:11,9,'#adafa8')
            for(let r=-1;r<=1;r++){
              block(e,t+r*3.3,d,H+1.17,.58,2.8,5.8,'#d5d6ce')
              block(e,t+r*3.3,d,H+1.75,.05,2,3,'#828e8d')
            }
          }
        }
        const walk=edges[5],level=(t,d)=>ground(...walk.at(t,d))-y
        for(let i=0;i<18;i++){
          const t=i+.5,g=level(t,2)
          block(walk,t,2,g-.06,.09,1,3.45,'#bcb4a6')
          if(i<1||i>=17)continue
          const base=level(t,4)
          block(walk,t,4,base-.15,.69,1.01,.32,'#a29c8b')
          for(const h of [.63,1.94])block(walk,t,4,base+h,.06,1.02,.06,metal)
          for(let j=0;j<6;j++)block(walk,i+(j+.5)/6,4,base+.53,1.49,.035,.035,metal)
        }
        // Vine arbor spans the walkway, leaving the center clear.
        const arbor=level(1,4)+3.1
        block(walk,1.25,4,level(1,4)-.12,3.22,.52,.54,'#a6a18e')
        for(const t of [1,1.65])block(walk,t,2,arbor,.14,.12,4.1,metal)
        for(let i=0;i<15;i++){
          const d=.16+i*.27
          block(walk,1.3,d,arbor-.15+.08*Math.sin(i),.42,.91,.34,i%2?'#515c2d':'#637036')
          for(let j=0;j<4;j++)
            block(walk,.85,d+.08*Math.cos(i+j),arbor-.29+.095*j,.14,.23,.19,
              (i*4+j)%11?'#435327':'#ae503e')
        }
        if(parent&&typeof document!=='undefined'&&trees.length){
          const stands=new Map()
          trees.forEach(({x,z,w,h},i)=>{
            stands.set('broadleaf/'+i,[[x,ground(x,z)-.035,z,way+i,w,h]])
          })
          plantStand(parent,stands)
        }
        const e=edges[6]
        for(let k=0;k<6;k++){
          const t=2+3.8*k
          block(e,t,10,ground(...e.at(t,10))-y-.09,.12,3.82,16,'#788054')
          block(e,t,1,ground(...e.at(t,1))-y-.065,.09,3.81,1.85,'#b6ab97')
        }
      }
    }
    const shell=replaceDefault(cell,h,{id:'berkeley/bancroft/'+way,height:H,draw,blockedAt})
    Object.assign(shell,{rim:[ring],levels:clinic?3:1,pitched:!clinic,roofHeight:clinic?0:1.85})
  }
}
