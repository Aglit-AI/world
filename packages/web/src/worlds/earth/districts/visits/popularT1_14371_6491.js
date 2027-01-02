// Yamato-kaido, east side. OSM contributors via OpenFreeMap, arrival outlines.
// https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/18/229937/103863.jpg
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=34.96738,135.77094&heading=66
// Same July 2025 panorama heading 117. Rear elevations and heights estimated.
import {replaceDefault,installed} from '../outline.js'

const outlines=[
  [[-122,-32],[-109,-32],[-109,-26],[-122,-26]],
  [[-108,-38],[-99,-38],[-99,-33],[-123,-33],[-123,-37]]
]
export function apply(data,frame,key,i,j){
  if(i!==14371||j!==6491)return
  const [x,z]=frame.position(34.96711483,135.77232414)
  for(const [n,points] of outlines.entries()){
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(h.rim?.length===1&&ring.length===points.length&&points.every(([u,v])=>
        ring.some(([a,b])=>Math.hypot(a-x-u,b-z-v)<.85)))hits.push([cell,h])
    }
    if(hits.length!==1)continue
    const [cell,h]=hits[0]
    if(installed(h)||h.reserved||h.residence||h.reconstruction||
      ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited',
       'reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId'].some(k=>h[k])||
      [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
    const ring=h.rim[0],front=Math.min(...ring.map(p=>p[0]))
    const edge=ring.filter(p=>p[0]<front+.85).map(p=>p[1])
    if(edge.length!==2)continue
    const center=(edge[0]+edge[1])/2,w=Math.abs(edge[0]-edge[1])
    const door=n?-.45:.64,depth=n?.42:.86
    const beds=[-.69,w/2-.43]
    function blockedAt(a,b){
      const u=a-front,v=b-center
      if(!n&&beds.some(t=>Math.hypot(u+.52,v-t)<.43))return true
      if(u<depth&&Math.abs(v-door)<.54)return false
      let inside=false
      for(let k=0;k<ring.length;k++){
        const [l,m]=ring[k],[r,s]=ring[(k+1)%ring.length]
        if((m>b)!==(s>b)&&a<l+(r-l)*(b-m)/(s-m))inside=!inside
      }
      return inside
    }
    function draw(b,{box,glassSheet,tri}){
      const wall=n?'#c7aa85':'#d7c9b0',dark='#393333',wood='#846043'
      const H=b.eave-b.base
      const put=(u,y,v,d,h,l,c)=>box(front+u,b.base+y,center+v,d,h,l,0,c)
      // Coordinates along the west elevation, relative to the entry sill.
      const pane=(u,y,v,l,h)=>{
        const a=v-l/2,bay=v+l/2,sill=y-h/2
        for(const t of [a+.032,bay-.032])put(u,y,t,.115,h,.064,dark)
        for(const t of [sill+.032,sill+h-.032])put(u,t,v,.115,.064,l,dark)
        glassSheet([front+u,b.base+sill+.064,center+a+.064],
          [front+u,b.base+sill+.064,center+bay-.064],h-.128)
        put(u-.028,y,v,.055,h-.12,.043,wood)
      }
      // Each cut spans the full wall thickness, including the inner face.
      function course(left,right,low,high,cuts){
        let cursor=left
        const strip=(a,c,y,t)=>{
          if(c>a&&t>y)put(.08,(y+t)/2,(a+c)/2,.18,t-y,c-a,wall)
        }
        for(const [a,c,y,t] of cuts){
          strip(cursor,a,low,high)
          strip(a,c,low,y)
          strip(a,c,t,high)
          pane(.112,(y+t)/2,(a+c)/2,c-a,t-y)
          cursor=c
        }
        strip(cursor,right,low,high)
      }
      // Extrude each party wall along its surveyed edge, leaving the west bay open.
      for(let k=0;k<ring.length;k++){
        const [a,c]=ring[k],[r,s]=ring[(k+1)%ring.length]
        if(Math.max(a,r)<front+.85)continue
        box((a+r)/2,b.base+H/2-.12,(c+s)/2,Math.hypot(r-a,s-c)+.05,H+.24,.14,-Math.atan2(s-c,r-a),wall)
      }
      const length=Math.max(...b.rim[0].map(p=>p[0]))-front
      const lo=Math.min(...ring.map(p=>p[1]))-center
      const hi=Math.max(...ring.map(p=>p[1]))-center
      // Shallow tiled double pitch, ridge parallel to street.
      for(let k=0;k<32;k++){
        const u=(k+.5)*length/32,rise=Math.min(u,length-u)*(n?.13:.16)
        put(u,H+rise/2,(hi+lo)/2,length/32+.01,rise+.05,hi-lo,wall)
        put(u,H+rise+.06,(hi+lo)/2,length/32+.07,.14,hi-lo+.22,k%2?'#464343':'#514e4a')
      }
      put(-.18,H,0,.55,.15,w+.35,dark)
      // A fan from the southwest corner stays inside both surveyed rings.
      const pivot=ring.reduce((p,q)=>q[0]<front+.85&&q[1]>p[1]?q:p,
        ring.find(p=>p[0]<front+.85))
      for(const y of [0,2.94,H]){
        const at=(p,t)=>[p[0],b.base+t,p[1]]
        for(let k=0;k<ring.length;k++){
          const a=ring[k],c=ring[(k+1)%ring.length]
          if(a===pivot||c===pivot)continue
          const cross=(a[0]-pivot[0])*(c[1]-pivot[1])-(c[0]-pivot[0])*(a[1]-pivot[1])
          const [first,last]=cross<0?[a,c]:[c,a]
          tri(at(pivot,y),at(first,y),at(last,y),y===H?wall:'#a78d72')
          tri(at(pivot,y-.11),at(last,y-.11),at(first,y-.11),'#e0d8c9')
        }
      }
      course(-w/2,w/2,2.35,H,n?[[-w*.39,w*.39,3.68,4.94]]:
        [[-1.93,-1.17,3.44,4.36],[-.16,1.4,3.395,4.425]])
      course(-w/2,door-.61,-.2,2.35,n?[[-w/2+.12,door-.69,.12,2.28]]:[])
      course(door+.61,w/2,-.2,2.35,[])
      for(const side of [-1,1]){
        const v=door+side*.61
        put(depth/2,1.17,v,depth,.01+2.35,.12,wood)
      }
      put(depth/2,2.32,door,depth,.09,1.2,dark)
      put(depth/2,.01,door,depth,.05,1.18,'#bfb6aa')
      pane(depth+.024,1.16,door,1.2,2.32)
      if(n){
        for(let k=-8;k<=8;k++)if(Math.abs(k)>1)put(-.11,4.31,k*w*.043,.06,1.18,w*.041,'#988c78')
        for(let k=0;k<5;k++)put(-.12-k*.16,2.9-k*.065,0,.2,.11,w+.22,'#494846')
        for(let k=0;k<24;k++)put(-.09,2.44,(k-11.5)*w/24,.1,.24,.055,wood)
        put(-.07,1.15,w/2-.56,.12,2.3,1.02,dark)
        put(-.15,.83,w/2-.56,.05,.18,.43,'#57765c')
        put(-.14,1.2,.55,.05,2.12,.69,'#eadac8')
        for(const y of [.47,.85,1.82,2.04])put(-.18,y,.55,.04,.16,.48,'#b63742')
        put(-.28,3.22,-1,.51,.55,.87,'#ded5c3')
      }else{
        put(-.57,2.65,0,1.25,.17,w-.22,wall)
        put(-1.14,3.23,0,.13,1.13,w-.22,wall)
        for(const side of [-1,1])put(-.6,3.23,side*(w/2-.18),1.1,1.13,.14,wall)
        for(let k=0;k<9;k++)put(-1.215,2.77+k*.121,0,.016,.012,w-.24,'#ad9e89')
        put(-.48,.07,door,.97,.14,1.38,'#b3aa9c')
        for(const t of beds){
          put(-.52,.57,t,.08,1.14,.08,wood)
          for(let k=0;k<15;k++){
            const a=k*2.4,r=.4*(1-k/16)
            put(-.52+r*Math.sin(a),.2+.085*k,t+r*Math.cos(a),.25,.31,.27,['#627238','#435c32','#849244'][k%3])
          }
        }
        put(-.29,.86,-w/2+.68,.13,1.53,1.25,'#927958')
        for(let k=0;k<4;k++)put(-.37,1.2,-w/2+.24+k*.29,.025,.45,.25,k%2?'#dfded4':'#adbcca')
      }
    }
    replaceDefault(cell,h,{id:n?'inari-daifuku-west-face':'inari-pale-balcony',height:n?5.72:6.17,draw,blockedAt})
  }
}
