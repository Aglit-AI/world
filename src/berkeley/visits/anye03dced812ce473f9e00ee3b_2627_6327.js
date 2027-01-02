// Rochdale Village. OSM contributors (ODbL), Esri World Imagery and BSC
// rochdale-profile.jpg. Estimated openings, courtyard planting and heights.
import {ShapeUtils,Vector2} from 'three'
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [183689093,3,[[5516,2930],[4415,3163],[4754,5744],[5856,5511]]],
 [183690577,4,[[8026,7399],[5016,7997],[4763,5958],[5554,5800],[5648,6556],[7867,6115],[7887,6279],[8135,6228],[8200,6765],[7954,6824]].reverse()]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,front,coords] of plans){
  const ring=coords.map(([a,b])=>frame.position(37.865+a/1e7,-122.26+b/1e7))
  const fits=(a,b)=>a.every(([x,z])=>b.some(([p,q])=>Math.hypot(x-p,z-q)<1.65))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(r?.length&&fits(r,ring)&&fits(ring,r))hits.push([cell,h])
  }
  if(hits.length!==1)continue
  const [cell,h]=hits[0]
  if(installed(h)||h.rim.length!==1||h.doors?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId mountedFloor reconstruction anchor claimed owner reserved plan'.split(' ').some(k=>h[k]))continue
  const edges=ring.map(([x,z],k)=>{
   const [p,q]=ring[(k+1)%ring.length],l=Math.hypot(p-x,q-z)
   const c=(p-x)/l,s=(q-z)/l
   return {x,z,l,c,s,point:(t,d)=>[x+c*t-s*d,z+s*t+c*d]}
  })
  const H=9.45
  function blockedAt(X,Z){
   return edges.some(({x,z,c,s,l},k)=>{
    const t=(X-x)*c+(Z-z)*s,d=(Z-z)*c-(X-x)*s
    if(k===front&&Math.abs(t-l/2)<1.12)
     return Math.abs(t-l/2)>.94&&d>-.9&&d<.14
    return t>-.12&&t<l+.12&&Math.abs(d)<.16
   })
  }
  function draw(b,{box,tri,ground,glassSheet}){
   const f=edges[front],y=ground(...f.point(f.l/2,0)),roof=y+H
   const v=(k,h)=>[ring[k][0],h,ring[k][1]]
   for(const [a,b,c] of ShapeUtils.triangulateShape(ring.map(p=>new Vector2(...p)),[])){
    tri(v(a,roof),v(c,roof),v(b,roof),front===3?'#ddd9cd':'#555650')
    tri(v(a,roof-.15),v(b,roof-.15),v(c,roof-.15),'#d5c7b1')
    for(const floor of [y+.015,y+3.1,y+6.2]){
     tri(v(a,floor),v(c,floor),v(b,floor),'#aa9179')
     tri(v(a,floor-.14),v(b,floor-.14),v(c,floor-.14),'#ded4c7')
    }
   }
   edges.forEach(({l,c,s,point},k)=>{
    const yaw=-Math.atan2(s,c),m=l/2,entry=k===front
    function put(t,h,d,w,a,r,color){
     const [x,z]=point(t,d)
     box(x,y+h,z,w,a,r,yaw,color)
    }
    const bottom=Math.min(-.3,ground(...point(0,0))-y-.35,ground(...point(l,0))-y-.35)
    const wood='#815a42',trim='#e0d3b7',iron='#444843'
    // South garden elevation, December 2015. Projecting shingle band and paired sashes.
    const garden=front===3?k===1:k===7
    function wall(a,b,lo,hi){
     const overhang=garden&&lo>=6.2?.37:0
     put((a+b)/2,(lo+hi)/2,overhang/2,b-a,hi-lo,.22+overhang,overhang?'#684533':wood)
     for(let h=Math.ceil((lo+.025)/.24)*.24;h<hi-.02;h+=.24)
      put((a+b)/2,h,.115+overhang,b-a,.022,.035,'#624331')
    }
    if(entry){
     for(const side of [-1,1]){
      put(m+side*1.05,1.28,-.42,.15,2.56,1.05,trim)
      put(m+side*.99,1.2,-.54,.07,2.4,.82,'#503727')
     }
     put(m,2.63,.36,2.7,.16,1.65,iron)
     put(m,-.06,.16,2.18,.12,1.84,'#c5b9a2')
     for(let n=0;n<5;n++){
      const d=1.25+n*.46
      put(m,ground(...point(m,d))-y+.012,d,1.95,.05,.445,'#bdb19b')
     }
    }
    put(m,H+.12,0,l+.14,.31,.31,trim)
    put(m,H-.14,.13,l,.18,.16,iron)
    if(l<4){wall(0,l,bottom,H);return}
    const count=Math.max(1,Math.floor(l/3.55)),pitch=l/count
    for(let level=0;level<3;level++){
     const base=level*3.1,lo=level?base:bottom,hi=level===2?H:base+3.1
     let cursor=0
     function fill(end){
      if(entry&&!level&&cursor<m&&end>m){
       wall(cursor,m-1.1,lo,hi)
       wall(m-1.1,m+1.1,2.55,hi)
       cursor=m+1.1
      }
      if(end>cursor)wall(cursor,end,lo,hi)
     }
     for(let n=0;n<count;n++){
      const t=(n+.5)*pitch
      if(entry&&!level&&Math.abs(t-m)<2.3)continue
      const balcony=!garden&&level===1&&l>14&&n%3!==0
      const w=garden?pitch*.71:balcony?2.46:1.7,h=garden?1.26:balcony?2.19:1.42
      const left=t-w/2,right=t+w/2,head=base+2.46,sill=head-h
      fill(left)
      wall(left,right,lo,sill)
      wall(left,right,head,hi)
      cursor=right
      const jamb=u=>{
       const [x,z]=point(u,-.025)
       return [x,y+sill,z]
      }
      glassSheet(jamb(left),jamb(right),h)
      const reveal=garden&&level===2?.37:0
      for(const u of [left-.035,right+.035])put(u,sill+h/2,.04+reveal/2,.07,h+.14,.21+reveal,trim)
      for(const height of [sill-.035,head+.035])put(t,height,.055+reveal/2,w,.07,.23+reveal,trim)
      put(t,sill+h/2,0,.045,h,.085,trim)
      if(garden){
       for(const side of [-1,1])put(t+side*w*.25,sill+h/2,0,.04,h,.08,trim)
       if(level===2)put(t,base+.03,.24,pitch,.14,.54,'#594439')
      }
      if(!balcony)continue
      put(t,base+.12,.61,pitch,.18,1.26,'#716253')
      put(t,base+1.15,1.21,pitch,.075,.075,iron)
      for(let a=0;a<=16;a++)put(t+pitch*(a/16-.5),base+.66,1.21,.034,.96,.04,iron)
      for(const side of [-1,1])put(t+side*(pitch/2-.04),base+.67,.7,.065,.98,1.03,iron)
     }
     fill(l)
    }
    if(front===3&&k===1)for(const d of [-2.25,-9.35])for(let n=0;n<14;n++){
     const t=m+(n-6.5)*1.55
     put(t,H+.23,d,1.51,.18,3.05,'#526877')
     put(t,H+.33,d,.035,.025,3.05,'#bfc5bd')
    }
    if(entry)for(const side of [-1,1]){
     for(let n=0;n<6;n++){
      const t=m+side*(2.1+n*.85),d=1.05+.15*(n%2)
      const g=ground(...point(t,d))-y
      put(t,g+.04,d,.9,.1,1.55,'#71834a')
      put(t,g+.31,d,.83,.54,.75,n%2?'#506633':'#63793d')
      put(t,g+.61,d,.62,.19,.54,'#78894a')
     }
    }
   })
  }
  const shell=replaceDefault(cell,h,{id:'rochdale/'+way,height:H,draw,blockedAt})
  Object.assign(shell,{rim:[ring],levels:3,shape:'flat',pitched:false,roofHeight:0})
 }
}
