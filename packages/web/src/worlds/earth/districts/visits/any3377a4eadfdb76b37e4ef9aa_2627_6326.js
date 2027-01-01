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
    function draw(B,{box,tri,ground}){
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
        function wall(y,end,c){
          if(!f||y>=base+2.35)return put(m,0,y,L+.06,end-y,.22,c)
          put((door-.65)/2,0,y,door-.65,end-y,.22,c)
          put((L+door+.65)/2,0,y,L-door-.65,end-y,.22,c)
          put(door,0,base+2.35,1.3,end-base-2.35,.22,c)
        }
        wall(low,hall?base+6:top,hall?'#895d4c':'#a3957c')
        if(hall){
          wall(base+6,top,'#db967e')
          put(m,0,base+5.94,L,.12,.31,'#b58269')
        }
        const bays=Math.max(1,Math.floor(L/2.85))
        for(let k=0;k<(hall?4:1);k++)for(let q=0;q<bays;q++){
          const s=L*(q+.5)/bays,y=base+.83+3*k
          if(f&&!k&&Math.abs(s-door)<1.32)continue
          if(f&&hall&&k&&Math.abs(s-(m-.82+(k%2?-2.44:2.44)))<1.3)continue
          put(s,.13,y-.08,1.38,1.46,.1,iron)
          put(s,.2,y,1.21,1.29,.05,'#627377')
          put(s,.24,y,.055,1.29,.05,iron)
          put(s,.24,y+.77,1.21,.055,.05,iron)
          put(s,.2,y-.13,1.49,.1,.24,'#d0c0a9')
        }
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
            put(landing,.14,level,1.04,2.24,.08,'#58483d')
            put(landing,.19,level+.96,.8,1.08,.04,'#65777a')
            put(landing,.22,level+1.45,.8,.055,.04,iron)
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
