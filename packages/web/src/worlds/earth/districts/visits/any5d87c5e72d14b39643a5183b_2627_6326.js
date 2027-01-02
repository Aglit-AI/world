// Hilgard Ave. OSM contributors ways 826243166/7, March 2025 street view.
// Side and back windows, heights, passage depths and roof equipment inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [number,lat,lon,width,depth] of [
    [2355,37.8783711,-122.2636827,13.75,29],
    [2339,37.8783407,-122.2638581,14.5,24]
  ]){
    const [ox,oz]=frame.position(lat,lon),hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const ring=h.rim[0]
      for(let k=0;k<ring.length;k++){
        const [x,z]=ring[k]
        if(Math.hypot(x-ox,z-oz)>1.6)continue
        for(const step of [-1,1]){
          const p=ring.map((_,n)=>ring[(k+n*step+ring.length)%ring.length])
          const [u,v]=p[1],L=Math.hypot(u-x,v-z)
          if(u<x||Math.abs(L-width)>1.6||Math.abs(Math.max(...p.map(([a,b])=>z-b))-depth)>3)continue
          hits.push({cell,h,p})
        }
      }
    }
    if(hits.length!==1)continue
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
      h.front?.entrance!=null||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    build(cell,h,p,number)
  }
}
function build(cell,h,p,number){
  const east=number===2355, plaster=east?'#e5d2be':'#e5e2d5', skirt=east?'#d79f83':'#b47e60'
  const trim=east?'#685144':'#716d62', ivory='#f1e9d7'
  const edges=p.map(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,a,b,L,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
  })
  const W=edges[0].L,door=east?W*.16:W*.5,pass=east?W-1.55:1.85
  function blockedAt(x,z){
    return edges.some(({x:u,z:v,a,b,L},i)=>{
      const s=(x-u)*a+(z-v)*b,d=(z-v)*a-(x-u)*b
      if(i)return s>-.09&&s<L+.09&&Math.abs(d)<.15
      if(Math.abs(s-door)<.88||Math.abs(s-pass)<1.38)return false
      return s>-.1&&s<W+.1&&Math.abs(d)<.18
    })
  }
  function draw(B,{box,tri,ground,glassSheet}){
    const top=B.eave,base=B.base
    // Split the inset plan at every vertex so the roof follows both light wells.
    const zs=[...new Set(p.map(q=>q[1]))].sort((a,b)=>a-b)
    zs.slice(1).forEach((z,i)=>{
      const y=zs[i],mid=(y+z)/2
      const cuts=edges.filter(e=>e.b&&(mid-e.z)/e.b>0&&(mid-e.z)/e.b<e.L)
        .map(e=>t=>[e.x+(t-e.z)*e.a/e.b,top-.34,t]).sort((a,b)=>a(mid)[0]-b(mid)[0])
      for(let n=1;n<cuts.length;n+=2){
        const a=cuts[n-1],b=cuts[n],c=east?'#c5c6c8':'#dcd8c9'
        for(const level of [base,base+2.87,base+5.87,base+8.87,top-.34]){
          const row=[a(y),a(z),b(z),b(y)].map(([x,,v])=>[x,level,v])
          const shade=level===top-.34?c:'#bba993'
          tri(row[0],row[1],row[2],shade,true)
          tri(row[0],row[2],row[3],shade,true)
        }
      }
    })
    edges.forEach(({at,a,b,L},i)=>{
      function put(s,d,y,w,r,t,c,turn=0){
        const [x,z]=at(s,d)
        box(x,y+r/2,z,w,r,t,Math.atan2(-b,a)+turn,c)
      }
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.35
      // Use the same local tangent for jambs, wall cuts and glass endpoints.
      function span(s,d,y,width,height,angle=0){
        const dx=Math.cos(angle),dz=-Math.sin(angle)
        const point=t=>at(s+t*dx,d+t*dz)
        const [x,z]=point(-width/2),[u,v]=point(width/2)
        glassSheet([x,y,z],[u,y,v],height)
      }
      function panel(s,d,len,width,angle=0){
        const dx=Math.cos(angle),dz=-Math.sin(angle)
        function strip(t,y,w,h,color,depth=.2){
          if(w>.001&&h>.001)put(s+t*dx,d+t*dz,y,w,h,depth,color,angle)
        }
        let bottom=base+2.81
        for(let f=0;f<3;f++){
          const sill=base+3.52+3*f,side=(len-width)/2
          strip(0,bottom,len,sill-bottom,plaster)
          for(const k of [-1,1]){
            strip(k*(width+side)/2,sill,side,1.66,plaster)
            strip(k*(width-.065)/2,sill,.065,1.66,trim,.13)
          }
          for(const h of [0,.9,1.59])strip(0,sill+h,width,.07,trim,.115)
          strip(0,sill-.1,width+.16,.1,ivory,.29)
          if(east)strip(0,sill,.042,1.66,trim,.105)
          span(s,d,sill+.07,width-.13,1.52,angle)
          bottom=sill+1.66
        }
        strip(0,bottom,len,top-bottom,plaster)
      }
      put(L/2,0,top-.08,L+.1,.11,.3,ivory)
      if(i){
        const count=Math.floor(L/3)
        if(!count)put(L/2,0,low,L+.04,top-low,.2,plaster)
        else{
          put(L/2,0,low,L+.04,base+2.81-low,.2,plaster)
          for(let n=0;n<count;n++)panel((n+.5)*L/count,0,L/count,1.15)
        }
        return
      }
      const m=W/2
      const gaps=[[door,1],[pass,1.42]].sort((a,b)=>a[0]-b[0])
      let start=0
      for(const [s,r] of [...gaps,[W,0]]){
        const end=s-r
        if(end>start)put((start+end)/2,0,low,end-start,base+2.81-low,.24,skirt)
        start=s+r
      }
      for(const sign of [-1,1]){
        put(pass+sign*1.42,-2,low,.14,base+2.83-low,4,plaster)
        put(door+sign,-.52,low,.15,base+2.82-low,1.1,trim)
        const jamb=door+sign*.77
        put(jamb,-1,base,.42,.91,.11,'#503426')
        put(jamb,-1,base+2.08,.42,.36,.11,'#503426')
        for(const k of [-1,1])put(jamb+k*.185,-1,base+.91,.05,1.17,.11,trim)
        span(jamb,-1,base+.91,.32,1.17)
      }
      put(pass,-2,base+2.75,2.85,.12,4,trim)
      put(door,-.5,base+2.47,2,.36,1.1,trim)
      for(let n=0;n<16;n++){
        const u=(n-7.5)/8
        put(door+u,.03,base+2.05+.42*Math.sqrt(1-u*u),.13,.76,.24,plaster)
      }
      for(const s of east?[W*.33,m,W*.67]:[W-2]){
        put(s,.14,base,2.08,2.42,.09,'#c9bda6')
        for(let n=0;n<4;n++)for(const dx of [-.49,.49])put(s+dx,.2,base+.12+n*.57,.89,.47,.06,ivory)
      }
      if(!east)for(const q of [.03,.275,.725,.97]){
        put(W*q,.12,base+2.78,.39,9.46,.16,skirt)
        for(let n=0;n<45;n++)put(W*q,.21,base+2.85+n*.206,.39,.016,.015,'#d3ad8e')
      }
      put(m,.13,top-1,W,.18,.43,ivory)
      // Three-sided bays flank three sash windows at 2339 and four at 2355.
      const bay=W*.155,half=1.7,projection=.68
      const corner=bay-half
      for(const s of [corner/2,W-corner/2])put(s,0,base+2.81,corner,top-base-2.81,.2,plaster)
      for(const s of [bay,W-bay]){
        panel(s,projection,2,1.31)
        for(const k of [-1,1])panel(s+k*1.35,projection/2,Math.hypot(.7,projection),.69,k*Math.atan2(projection,.7))
        for(const y of [base+2.81,base+5.87,base+8.87,top-.34]){
          put(s,.34,y,2,.09,.68,plaster)
          for(const k of [-1,1]){
            const pt=(u,d)=>{const [x,z]=at(u,d);return [x,y,z]}
            tri(pt(s+k,0),pt(s+k,.68),pt(s+k*half,0),plaster,true)
          }
        }
        put(s,.36,top-.12,3.28,.16,1.13,'#995740')
      }
      const count=east?4:3,pitch=(W-2*(bay+half))/count
      for(let n=0;n<count;n++)panel(bay+half+(n+.5)*pitch,0,pitch,Math.min(1.15,pitch-.2))
      for(let f=0;f<3;f++){
        const y=base+3.52+3*f
        put(m,.85,y-.52,3.6,.09,1.39,ivory)
        put(m,1.51,y+.4,3.6,.056,.06,ivory)
        for(let n=-9;n<=9;n++)put(m+n*.195,1.51,y-.5,.028,.91,.03,ivory)
        if(f<2)for(let n=0;n<13;n++)put(m+.72-n*.12,.88,y-.45+n*.23,.22,.057,.79,ivory)
      }
      put(m,-11,top-.34,3,1.12,3.4,plaster)
      put(m,-11,top+.78,3.2,.13,3.6,'#ada99f')
      for(const k of [-1,1]){
        const s=door+k*1.65
        for(let n=0;n<4;n++){
          const d=.55+n*.52,g=ground(...at(s,d))
          put(s,d,g-.04,1.19,.09,.54,'#66533b')
          for(let l=0;l<12;l++){
            const angle=l*2.4,x=s+.45*Math.cos(angle),z=d+.29*Math.sin(angle)
            const r=(east?1.64:1.05)-.105*n+.14*Math.sin(l*3)
            put(x,z,g,.38,r,.31,l%2?'#536638':'#637943',angle)
            if(!east&&n>1)put(x,z,g+r,.11,.09,.11,'#ad4742')
          }
        }
      }
    })
  }
  replaceDefault(cell,h,{id:'hilgard'+number,height:12.65,draw,blockedAt})
}
