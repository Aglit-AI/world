// Hilgard Ave. OSM contributors ways 826243033/4. Red Oak Realty (2605)
// and Zillow (2597) listing views. Heights, secondary elevations, grades,
// planting and roof pitches inferred. No business signage identified.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  build(false,[[3506,3120],[3499,3121],[3497,3105],[3498,3105],[3496,3093],[3515,3090],[3517,3103],[3514,3103],[3516,3117],[3505,3118]])
  build(true,[[3488,3093],[3489,3099],[3492,3099],[3495,3118],[3476,3121],[3472,3095]])
  function build(dark,points){
    const ref=points.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.part||h.planOnly)continue
      const ring=h.rim[0]
      const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.92
      if(ref.every(p=>ring.some(q=>near(p,q)))&&ring.every(q=>ref.some(p=>near(p,q))))hits.push({cell,h})
    }
    if(hits.length!==1)return
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.model||h.profile||h.draw||h.edited||
      h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
      h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
      h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const ring=h.rim[0].slice()
    if(ring.reduce((sum,[x,z],k)=>sum+x*ring[(k+1)%ring.length][1]-z*ring[(k+1)%ring.length][0],0)<0)ring.reverse()
    const edges=ring.map(([x,z],k)=>{
      const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z)
      const a=(u-x)/L,b=(v-z)/L
      return {x,z,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
    }).filter(e=>e.L>.01)
    const front=edges.filter(e=>e.a<-.85).sort((a,b)=>b.L-a.L)[0]
    if(!front||front.L<(dark?7:4))return
    const door=dark?front.L*.45:1
    function blockedAt(x,z){
      return edges.some(e=>{
        const {a,b,L}=e,s=(x-e.x)*a+(z-e.z)*b,d=(x-e.x)*b-(z-e.z)*a
        return s>-.12&&s<L+.12&&Math.abs(d)<.17&&(e!==front||Math.abs(s-door)>.57)
      })
    }
    function draw(B,{box,tri,ground,T,glassSheet}){
      const wall=dark?'#464951':'#e4c594',foot=dark?'#ad6146':'#b99871'
      const trim=dark?'#27282d':'#805234',sill=dark?'#b1afa5':'#f3dbab'
      const top=B.eave-(dark?1.65:.54),base=B.base
      // Triangulate the stepped stucco parapet without bridging its setbacks.
      const [cx,cz]=front.at(front.L*.53,-5.4)
      {
        const outline=ring.map(([x,z])=>new T.Vector2(x,z))
        const deck=ring.map(([x,z])=>[x,top,z])
        for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[]))
        {
          const face=(h,color)=>tri(...[c,b,a].map(k=>[deck[k][0],h,deck[k][2]]),color,true)
          face(base,'#a58c73')
          face(base+2.45,'#b7a38a')
          if(top-base>7.55)face(base+5.22,'#b7a38a')
          face(top,dark?'#d1c6b3':'#b39877')
        }
      }
      for(const e of edges){
        const {L,a,b,at}=e,m=L/2,F=e===front
        function put(s,d,y,w,H,t,c){
          if(w<=0||H<=0)return
          const [x,z]=at(s,d)
          box(x,y+H/2,z,w,H,t,Math.atan2(-b,a),c)
        }
        const vertex=s=>{const [x,z]=at(s,0);return [x,top,z]}
        if(dark)tri(vertex(L),vertex(0),[cx,B.eave,cz],'#514b47',true)
        else{
          put(m,0,top,L+.03,.43,.2,wall)
          put(m,0,top+.43,L+.16,.11,.34,'#a6754f')
        }
        const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.25
        const floor=F?Math.max(base,ground(...at(door,.25))):base
        put(m,0,low,L+.03,floor-low,.21,foot)
        if(F){
          put((door-.63)/2,0,floor,door-.63,2.45,.2,foot)
          put((L+door+.63)/2,0,floor,L-door-.63,2.45,.2,foot)
          for(const side of [-1,1])put(door+side*.63,-.17,floor,.1,2.35,.56,trim)
          put(door,0,floor+2.25,1.3,.2,.48,trim)
          put(door,-.2,floor-.07,1.24,.08,.78,sill)
        }else put(m,0,floor,L+.03,2.45,.2,foot)
        const y=floor+2.45
        put(m,0,top-.16,L+.35,.2,.54,trim)
        put(m,0,y,L+.1,.12,.34,trim)

        // The same spans define both wall openings and the recessed sashes.
        function facade(left,right,d,centers,width){
          const strip=(lo,hi,bottom,head)=>{
            if(hi<=lo||head<=bottom)return
            const mid=(lo+hi)/2
            put(mid,d,bottom,hi-lo,head-bottom,.2,wall)
            if(dark)for(let k=1;y+k*.24<top-.18;k++){
              const level=y+k*.24
              if(level>=bottom&&level+.025<=head)
                put(mid,d+.104,level,hi-lo,.025,.036,'#37393e')
            }
          }
          let bottom=y
          for(const sillY of [y+.53,y+3.33]){
            const head=sillY+1.65
            if(head>top-.17||!centers.length)break
            strip(left,right,bottom,sillY)
            let edge=left
            for(const s of centers){
              const lo=s-width/2,hi=s+width/2
              strip(edge,lo,sillY,head)
              edge=hi
              for(const jamb of [lo+.04,hi-.04])put(jamb,d+.02,sillY,.08,1.65,.17,trim)
              for(const rail of [sillY+.04,head-.04])put(s,d+.02,rail-.04,width,.08,.17,trim)
              const corner=u=>{const [x,z]=at(u,d-.025);return [x,sillY+.08,z]}
              glassSheet(corner(lo+.08),corner(hi-.08),head-sillY-.16)
              put(s,d+.025,sillY+.08,.044,1.49,.07,sill)
              put(s,d+.025,sillY+1.15,width-.16,.045,.07,trim)
              put(s,d+.08,sillY-.07,width+.12,.08,.28,sill)
            }
            strip(edge,right,sillY,head)
            bottom=head
          }
          strip(left,right,bottom,top)
        }
        function flat(lo,hi){
          const length=hi-lo,count=Math.floor(length/2.18)
          const centers=Array.from({length:count},(_,k)=>lo+length*(k+.5)/count)
          facade(lo,hi,0,centers,Math.min(1.65,length/Math.max(1,count)-.5))
        }
        if(F&&dark){
          flat(0,m-1.56)
          flat(m+1.56,L)
          facade(m-1.56,m+1.56,.85,[m-1,m,m+1],.94)
          for(const side of [-1,1])put(m+side*1.56,.425,y,.15,top-y,.85,wall)
          put(m,.43,top-.2,3.5,.22,1.23,trim)
          put(m,.46,y-.12,3.35,.2,1.12,trim)
          if(y+5<top)put(m,.42,y+2.75,3.12,.12,.85,wall)
        }else flat(0,L)
        if(!F)continue
        const garage=L-(dark?1.74:1.31),w=dark?2.95:2.24
        put(garage,.15,floor,w,2.22,.16,trim)
        for(let k=0;k<9;k++)put(garage,.25,floor+k*.235,w-.18,.22,.05,dark?'#525152':'#c6a473')
        const street=ground(...at(door,2.4)),rise=floor-street
        if(rise>.08){
          const n=Math.max(2,Math.ceil(rise/.17))
          for(let k=0;k<n;k++){
            const H=rise*(n-k)/n
            put(door,(k+.5)*2.4/n,street-.1,1.28,H+.1,2.4/n,'#aaa090')
            for(const side of [-1,1])put(door+side*.68,(k+.5)*2.4/n,street+H,.055,.88,.055,trim)
          }
        }
        for(let k=0;k<5;k++){
          const s=.29,d=.65+k*.39,g=ground(...at(s,d))
          put(s,d,g-.08,.54,.53+.12*(k%3),.51,['#53633a','#687c45','#435738'][k%3])
        }
      }
    }
    replaceDefault(cell,h,{id:dark?'hilgard2597':'hilgard2605',height:dark?10.1:8.45,draw,blockedAt})
  }
}
