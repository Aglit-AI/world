// OSM contributors. Le Roy Ave, March 2025 street views and aerial.
// Rear bays, porch depth, roofing, grade and planting extents inferred.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  build(826209420,3,[[3561,3653],[3542,3656],[3540,3641],[3558,3638]])
  build(826209422,3,[[3663,3581],[3650,3583],[3649,3575],[3617,3580],[3613,3555],[3657,3548]])
  function build(id,front,outline){
    const hall=id===826209422, hits=[]
    const points=outline.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==points.length)continue
      const p=points.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.85))
      if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
    }
    if(hits.length!==1)return
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
      h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
      h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
      h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const edges=p.map(([x,z],n)=>{
      const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
      return {x,z,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
    })
    const door=edges[front].L*(hall?.72:.5)
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,L,a,b},n)=>{
        const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
        return s>-.1&&s<L+.1&&Math.abs(d)<.16&&(n!==front||Math.abs(s-door)>.65)
      })
    }
    function draw(B,{box,tri,ground,glassSheet}){
      const base=B.base,top=B.eave-(hall?1.65:1.25),iron='#423d39',tile=hall?'#605b58':'#99553d'
      // Split the Hall at the inside corner so its roof never spans the notch.
      const seam=hall?p[4].map((v,k)=>v+(p[5][k]-v)*.72):null
      const roofs=hall?[[p[2],p[3],p[4],seam],[seam,p[5],p[0],p[1],p[2]]]:[p]
      for(const roof of roofs){
        const center=k=>roof.reduce((t,q)=>t+q[k],0)/roof.length
        const peak=[center(0),B.eave,center(1)]
        roof.forEach(([x,z],i)=>{
          const [u,v]=roof[(i+1)%roof.length]
          tri([u,top,v],[x,top,z],peak,tile,true)
          // Horizontal floor and ceiling pairs follow the two convex roof sections.
          for(let floor=0;floor<(hall?4:1);floor++){
            const y=base+3*floor,ceiling=hall?y+2.88:top-.14
            tri([u,y,v],[x,y,z],[peak[0],y,peak[2]],'#94765d',true)
            tri([x,ceiling,z],[u,ceiling,v],[peak[0],ceiling,peak[2]],'#dbd2bf',true)
          }
        })
      }
      edges.forEach(({L,a,b,at},n)=>{
        const m=L/2,f=n===front
        function put(s,d,y,w,r,t,c){
          const [x,z]=at(s,d)
          if(r>0&&w>0)box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
        }
        const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.32
        put(m,0,top-.15,L+.38,.18,.46,iron)
        function pane(s,width,sill,height,grid){
          const point=t=>{const [x,z]=at(t,-.025);return [x,sill,z]}
          glassSheet(point(s-width/2),point(s+width/2),height)
          for(const side of [-1,1])put(s+side*(width-.055)/2,0,sill,.055,height,.14,iron)
          for(const y of [sill,sill+height-.055])put(s,0,y,width,.055,.14,iron)
          for(let col=1;col<grid;col++)
            put(s+width*(col/grid-.5),.012,sill,.026,height,.045,iron)
          for(let row=1;row<(grid===4?4:2);row++)
            put(s,.012,sill+height*row/(grid===4?4:2),width,.027,.045,iron)
        }
        const bays=Math.max(1,Math.floor(L/2.85))
        for(let k=0;k<(hall?4:1);k++){
          const level=base+3*k,start=k?level:low,end=hall?level+3:top
          const coat=hall?(k<2?'#895d4c':'#db967e'):'#a3957c'
          const openings=[]
          if(f&&!k)openings.push({s:door,w:1.3,sill:start,head:base+2.35,entry:true})
          if(f&&hall&&k)openings.push({s:m-.82+(k%2?-2.44:2.44),w:1.04,sill:level,head:level+2.24,leaf:true})
          // The west elevation has paired steel sash north of the fire escape.
          const paired=f&&hall&&k>=2
          const centers=paired?[L*.74,L*.74+1.25]:Array.from({length:bays},(_,q)=>L*(q+.5)/bays)
          for(const s of centers){
            const w=paired?1.14:1.31
            if(s-w/2<.16||s+w/2>L-.16||openings.some(o=>Math.abs(o.s-s)<(o.w+w)/2+.085))continue
            openings.push({s,w,sill:level+.83,head:level+2.12})
          }
          let cursor=-.03
          for(const {s,w,sill,head,entry,leaf} of openings.sort((a,b)=>a.s-b.s)){
            const left=s-w/2
            put((cursor+left)/2,0,start,left-cursor,end-start,.22,coat)
            put(s,0,start,w,sill-start,.22,coat)
            put(s,0,head,w,end-head,.22,coat)
            cursor=s+w/2
            if(entry)continue
            if(leaf){
              // Closed stair doors have a glazed upper light and a solid kick panel.
              put(s,0,sill,w,.96,.1,'#58483d')
              put(s,0,head-.2,w,.2,.1,'#58483d')
              for(const side of [-1,1])put(s+side*.46,0,sill+.96,.12,1.08,.1,'#58483d')
              pane(s,.8,sill+.96,1.08,1)
            }else{
              pane(s,w,sill,head-sill,paired?4:2)
              put(s,.075,sill-.09,w+.08,.09,.27,'#d0c0a9')
            }
          }
          put((cursor+L+.03)/2,0,start,L+.03-cursor,end-start,.22,coat)
        }
        if(hall)put(m,0,base+5.94,L,.12,.31,'#b58269')
        if(!f)return
        for(const side of [-1,1])put(door+side*.7,-.21,base,.13,2.4,.62,iron)
        put(door,0,base+2.32,1.6,.15,.55,iron)
        put(door+.57,-.85,base,.09,2.26,1.18,'#644738')
        if(hall){
          put(m,0,top,1.65,1.92,1.3,'#ce8a70')
          put(m,0,top+1.92,1.84,.14,1.48,'#c5b49e')
          for(let k=0;k<3;k++){
            const dir=k%2?1:-1
            // The top landing also starts the return flight. Keep the entry clear.
            const mid=m-.82,landing=mid+dir*2.44,level=base+3*(k+1)
            put(landing,.91,level-.15,1.16,.15,1.66,iron)
            for(const offset of [-.54,0,.54])
              put(landing+offset,1.72,level,.045,1,.045,iron)
            put(landing,1.72,level+.96,1.14,.055,.055,iron)
            put(landing+dir*.54,.93,level+.96,.055,.055,1.62,iron)
            for(let r=0;r<18;r++){
              const s=mid+dir*(r-8.5)*.22,y=base+3*k+r/6
              put(s,1,y,.24,1/6,1.06,'#735746')
              if(r%2===0)put(s,1.52,y,.045,1.15,.045,iron)
            }
            const rail=(s,y)=>{const [x,z]=at(s,1.52);return [x,y,z]}
            const start=rail(mid-dir*1.98,level-2),end=rail(mid+dir*1.98,level+1)
            const below=([x,y,z])=>[x,y-.065,z]
            tri(start,end,below(end),iron,true)
            tri(start,below(end),below(start),iron,true)
          }
        }else{
          for(const side of [-1,1])put(m+side*1.48,2,low,.32,base+2.9-low,.34,'#95856e')
          for(let r=0;r<14;r++)put(m,.18*r,base+3.13-r*.036,3.93,.13,.23,tile)
        }
        for(let r=0;r<9;r++){
          const d=2.6+r*.48,g=ground(...at(door,d))
          put(door,d,g-.11,2.3,.13,.51,'#aa9e8b')
          const s=hall?L-.7:.7,[x,z]=at(s,d),y=ground(x,z)
          put(s,d,y-.17,1.24,.44,.51,'#865b47')
          for(let l=0;l<19;l++){
            const u=x+.61*Math.sin(5*l),v=z+.34*Math.cos(l)
            tri([u-.19,y+.23,v],[u+.2,y+.24,v+.16],[u+.13,y+.83+.24*Math.cos(l*4+r),v-.17],['#475935','#657442','#394c32'][l%3],true)
          }
        }
      })
    }
    replaceDefault(cell,h,{id:'leroy-'+id,height:hall?13.65:5.2,draw,blockedAt})
  }
}
