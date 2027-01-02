// OSM contributors, 1355013759 and 440425826. Spruce St aerial and April 2011 street photo.
// Rear outbuilding use, openings, apartment south bays, yard depths and heights inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [[37.8781409,-122.2660507],[37.8781086,-122.2660469],[37.878098,-122.2661936],[37.8781303,-122.2661974]],
 [[37.8780083,-122.2658186],[37.8779208,-122.2658095],[37.8779109,-122.2659628],[37.8779303,-122.2659648],[37.8779289,-122.2659871],[37.8779969,-122.2659941]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 sites.forEach((points,n)=>{
  const corners=points.map(([a,b])=>frame.position(a,b)),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const ring=h.rim?.[0]
   if(h.rim?.length!==1||ring.length!==points.length)continue
   const p=corners.map(([x,z])=>ring.find(([u,v])=>Math.hypot(u-x,v-z)<.83))
   if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
   h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
   h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],i)=>{
   const [u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {L,a,b,x,z,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  const W=edges[0].L,D=edges.at(-1).L,door=n?W*.21:W/2
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,a,b,L},k)=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(!k&&Math.abs(s-door)<.66)return d<-.72&&d>-1.06
    return s>-.1&&s<L+.1&&Math.abs(d)<.19
   })
  }
  function draw(B,{box,tri,ground}){
   const base=B.base,top=B.eave-(n?1.48:.14),trim='#ede3ce',wood='#503b31',wall=n?'#948d79':'#b8afa0'
   edges.forEach(({L,a,b,at},k)=>{
    const yaw=Math.atan2(-b,a)
    function put(s,d,y,w,h,t,c){
     const [x,z]=at(s,d)
     if(h>0&&w>0)box(x,y+h/2,z,w,h,t,yaw,c)
    }
    const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.4
    const sill=n?Math.max(base+.82,ground(...at(door,1.9))+.68):base+.05
    if(k)put(L/2,0,low,L+.03,top-low,.16,wall)
    else{
     for(const [l,r] of [[0,door-.7],[door+.7,W]])put((l+r)/2,0,low,r-l,top-low,.17,wall)
     put(door,0,low,1.4,sill-low,.18,'#756c60')
     put(door,0,sill+2.24,1.4,top-sill-2.24,.18,wall)
     put(door,-.4,sill-.12,1.42,.12,.95,wood)
     put(door,-.4,sill+2.21,1.42,.12,.95,wood)
     for(const side of [-1,1])put(door+side*.7,-.39,sill,.11,2.25,.95,trim)
     put(door,-.86,sill,1.4,2.24,.11,wood)
     put(door,-.79,sill+1,.91,.96,.04,'#3b5052')
     put(door+.43,-.73,sill+.87,.08,.12,.09,'#bc9857')
    }
    put(L/2,0,top-.16,L+.42,.17,.44,trim)
    if(L>3){
     const bays=k===0?(n?[.4,.78]:[]):Array.from({length:Math.floor(L/3)},(_,m)=>(m+.5)/Math.floor(L/3))
     for(const f of bays)for(let level=0;level<=n;level++){
      const s=f*L,y=base+(n?1.32:.97)+level*3.03,w=n?1.22:1.04,h=n?1.64:.74
      put(s,.1,y,w+.15,h+.12,.11,trim)
      put(s,.17,y+.07,w,h-.03,.05,level?'#39494a':'#56676a')
      put(s,.207,y+.07,.045,h,.035,trim)
      put(s,.21,y+h*.72,w,.052,.04,trim)
      put(s,.16,y-.03,w+.27,.1,.29,wood)
     }
    }
    if(k)return
    if(!n){
     put(W/2,-D/2,top-.04,W+.26,.18,D+.24,'#55585a')
     for(const s of [0,W])put(s,-D/2,top+.08,.14,.14,D+.3,trim)
     for(const d of [0,-D])put(W/2,d,top+.08,W,.14,.14,trim)
     return
    }
    const pt=(s,d,y)=>{const [x,z]=at(s,d);return [x,y,z]}
    const peak=B.eave
    for(const d of [0,-D])tri(pt(0,d,top),pt(W,d,top),pt(W/2,d,peak),wall,true)
    for(const s of [-.38,W+.38]){
     const r=pt(W/2,.52,peak),q=pt(W/2,-D-.4,peak),u=pt(s,.52,top-.11),v=pt(s,-D-.4,top-.11)
     tri(r,q,u,'#797b79',true);tri(q,v,u,'#797b79',true)
     for(let t=0;t<25;t++)put(s+(W/2-s)*t/25,.5,top-.23+(peak-top+.11)*t/25,.24,.16,.14,trim)
    }
    put(W*.565,.19,low,1.04,peak+.65-low,.56,wall)
    put(W*.565,.19,peak+.57,1.2,.18,.72,trim)
    put(door,.42,top-.34,2.85,.18,1.55,wood)
    for(let t=-3;t<=3;t++)put(door+t*.39,.48,top-.49,.12,.16,1.75,trim)
    for(let t=0;t<4;t++)put(door+(t-1.5)*.48,.14,base+4.1,.42,1.56,.14,'#384548')
    const grade=ground(...at(door,2.1)),count=Math.max(3,Math.ceil((sill-grade)/.17))
    for(let r=0;r<count;r++){
     const d=(r+.5)*2.1/count,y=sill-(sill-grade)*r/count
     put(door,d,grade-.28,1.65,y-grade+.28,2.1/count+.01,'#805644')
     for(const side of [-1,1]){
      put(door+side*.8,d,y,.055,.83,.055,wood)
      put(door+side*.8,d,y+.82,.09,.07,2.1/count+.03,wood)
     }
    }
    // Short yard ends inside the street setback. Sample each strip independently.
    for(let t=0;t<10;t++){
     const d=2.24+t*.28
     put(door,d,ground(...at(door,d))-.06,1.51,.08,.28,'#b6ac9d')
     for(let s=door+1.06;s<W-.32;s+=.56)
      put(s,d,ground(...at(s,d))-.068,.565,.08,.285,'#76894e')
    }
    for(let t=0;t<15;t++){
     const s=door+1.25+.38*t,d=.67+.08*Math.sin(t),y=ground(...at(s,d))
     put(s,d,y-.1,.51,.64+.08*Math.sin(t),.67,t%2?'#445e33':'#516e3e')
    }
   })
  }
  replaceDefault(cell,h,{id:n?'spruce1622':'spruce1355013759',height:n?8.24:2.92,draw,blockedAt})
 })
}
