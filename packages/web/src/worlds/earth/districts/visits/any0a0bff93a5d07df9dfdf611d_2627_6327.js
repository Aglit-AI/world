import * as T from 'three'
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

// OSM contributors, ways 185773038 and 185773041 (ODbL), clockwise in x,z.
// Esri World Imagery z19/202484/84095: brown hip north, pale stepped roof south,
// trees west, shared garden south. BSC hip-profile.jpg: rose plaster, dark
// cornice, red sash and projected bay. Attribution to main house inferred.
// Heights, sash layout, entrances, landscaping and rear elevations estimated.
const plans=[
  [185773038,[[8680,1595],[9666,1676],[9748,99],[8761,17]]],
  [185773041,[[7192,1703],[8323,1801],[8422,-51],[8207,-65],[8232,-688],
    [8455,-667],[8483,-1189],[7569,-1268],[7532,-584],[7316,-603]]]
]
const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b)
function free(h){
  return !preserved(h)&&[h.detailTier,h.coverageTier].every(v=>v==null||v===4)&&
    h.rim.length===1&&!h.doors?.length&&![
      'authored','campusArt','edited','reviewedShell','surveyHeight','part','planOnly',
      'model','profile','draw','claimed','owner','reserved','hidden','lift','tiered',
      'colonnade','mappedCanopy','mappedPost','entryId','mountedFloor','anchor',
      'reconstruction','plan','interior'
    ].some(k=>h[k])
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,points] of plans){
    const ring=points.map(([lat,lon])=>frame.position(37.863+lat/1e7,-122.256-lon/1e7))
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(r?.length&&ring.every(p=>r.some(q=>distance(p,q)<1.35))&&
         r.every(q=>ring.some(p=>distance(p,q)<1.35)))matches.push([cell,h])
    }
    if(matches.length!==1||!free(matches[0][1]))continue
    const [cell,h]=matches[0],main=way===185773041
    const H=main?9.65:10.05
    const edges=ring.map(([x,z],k)=>{
      const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z)
      const A=(u-x)/L,B=(v-z)/L
      return {x,z,L,A,B,yaw:-Math.atan2(B,A),at:(t,d)=>[x+A*t+B*d,z+B*t-A*d]}
    })
    const front=edges[0],door=front.L*(main?.24:.5)
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,A,B,L},k)=>{
        const t=(x-u)*A+(z-v)*B,d=(x-u)*B-(z-v)*A
        if(k===0&&Math.abs(t-door)<.91)return false
        return t>=-.09&&t<=L+.09&&Math.abs(d)<.15
      })
    }
    function draw(b,{box,ground,tri,glassSheet}){
      const Y=ground(...front.at(door,0)),top=Y+H
      const plaster=main?'#dcbfb6':'#dcccb1',wood=main?'#633e40':'#60483a'
      const sash=main?'#994c47':'#ece0c7',stone='#988779'
      const ridge='#725649'
      const mesh=ring.map(([x,z])=>new T.Vector2(x,z))
      for(const [a,c,d] of T.ShapeUtils.triangulateShape(mesh,[])){
        const p=(k,y)=>[ring[k][0],y,ring[k][1]]
        for(const y of [Y+.01,Y+3.11,Y+6.22,top]){
          tri(p(a,y),p(d,y),p(c,y),y===top?(main?'#c4c1b6':ridge):'#ab8766')
          tri(p(a,y-.12),p(c,y-.12),p(d,y-.12),'#eee4d6')
        }
      }
      if(!main){
        const [a,b,c,d]=ring.map(([x,z])=>[x,top,z])
        const peak=t=>[0,1,2].map(i=>i===1?top+2.18:
          ((a[i]+b[i])*(1-t)+(c[i]+d[i])*t)/2)
        const l=peak(.36),r=peak(.64)
        tri(a,l,b,ridge);tri(b,l,r,'#695044');tri(b,r,c,'#695044')
        tri(c,r,d,ridge);tri(d,r,l,'#866654');tri(d,l,a,'#866654')
      }
      edges.forEach(({at,L,yaw},k)=>{
        function part(t,o,y,w,h,d,color){
          const [x,z]=at(t,o)
          box(x,Y+y,z,w,h,d,yaw,color)
        }
        const low=Math.min(ground(...at(0,0)),ground(...at(L,0)),Y)-Y-.42
        function strip(a,b,lo,hi){
          if(b>a&&hi>lo)part((a+b)/2,0,(lo+hi)/2,b-a,hi-lo,.21,plaster)
        }
        function base(a,b){
          strip(a,b,low,.45)
          part((a+b)/2,.12,(low+.45)/2,b-a,.45-low,.04,stone)
        }
        if(k)base(0,L)
        else{
          base(0,door-.95);base(door+.95,L)
          for(const s of [-1,1]){
            part(door+s*.96,-.56,1.33,.12,2.66,1.3,wood)
            part(door+s*1.12,.38,1.33,.18,2.66,.18,wood)
          }
          part(door,.08,2.73,2.7,.16,1.85,wood)
          part(door,-.43,.015,1.9,.03,1.55,stone)
          for(let step=0;step<12;step++){
            const d=.48+step*.4,g=ground(...at(door,d))-Y
            part(door,d,g+.018,2,.046,.402,'#b4a897')
          }
        }
        part(L/2,.08,H-.22,L+.15,.23,.43,wood)
        part(L/2,.09,H,L+.25,.13,.57,main?'#73605a':ridge)
        if(main)part(L/2,0,H+.2,L,.35,.16,'#d8cfbe')
        // Each face uses the same sill endpoints for the opening and the sheet.
        function light(a,b,y,bow=false){
          const width=distance(a,b),ux=(b[0]-a[0])/width,uz=(b[1]-a[1])/width
          const point=(u,v,d=0)=>[a[0]+ux*u+uz*d,Y+y+v,a[1]+uz*u-ux*d]
          const bar=(u,v,w,h,d,depth,color)=>{
            const [x,cy,z]=point(u,v,d)
            box(x,cy,z,w,h,depth,-Math.atan2(uz,ux),color)
          }
          const jamb=.065,half=.895,mid=width/2
          glassSheet(point(jamb,-half,-.025),point(width-jamb,-half,-.025),2*half)
          for(const u of [jamb/2,width-jamb/2])bar(u,0,jamb,1.79,0,.22,wood)
          for(const v of [-1,1])bar(mid,v*(half+.045),width,.09,0,.22,wood)
          bar(mid,-1.01,width+.055,.075,.08,.29,wood)
          bar(mid,.36,width-2*jamb,.047,.008,.068,sash)
          bar(mid,0,.038,1.79,.008,.068,sash)
          if(main&&!bow)for(const u of [mid/2,mid*1.5]){
            const pane=(du,dv)=>point(u+du,.63+dv,.036)
            for(const dx of [-.30,.30])for(const dy of [-.25,.25]){
              const a=pane(dx,0),b=pane(0,dy),c=pane(dx*.87,0),d=pane(0,dy*.87)
              if(dx*dy<0){tri(a,b,c,sash);tri(c,b,d,sash)}
              else{tri(b,a,c,sash);tri(b,c,d,sash)}
            }
          }
        }
        const n=Math.floor(L/2.42)
        for(let level=0;level<3;level++){
          const y=1.66+level*3.11,lo=level?level*3.11:.45,hi=level===2?H:(level+1)*3.11
          const cuts=[]
          if(!k&&!level)cuts.push({left:door-.95,right:door+.95,sill:lo,head:2.65})
          for(let a=0;a<n;a++){
            const t=L*(a+.5)/n
            if(!k&&!level&&Math.abs(t-door)<1.82)continue
            const bow=main&&!k&&a===n-2&&level===1
            const span=bow?1.09:.725
            cuts.push({left:t-span,right:t+span,sill:y-.985,head:y+.985})
            if(!bow){
              light(at(t-span,0),at(t+span,0),y)
              continue
            }
            // Three faceted lights, with open space back to the room.
            const corners=[at(t-span,0),at(t-.44,.61),at(t+.44,.61),at(t+span,0)]
            for(let f=0;f<3;f++){
              const a=corners[f],b=corners[f+1]
              light(a,b,y,true)
              const yaw=-Math.atan2(b[1]-a[1],b[0]-a[0])
              for(const [bottom,upper] of [[lo,y-.985],[y+.985,hi]]){
                box((a[0]+b[0])/2,Y+(bottom+upper)/2,(a[1]+b[1])/2,
                  distance(a,b)+.07,upper-bottom,.21,yaw,plaster)
              }
              box((a[0]+b[0])/2,Y+hi-.06,(a[1]+b[1])/2,distance(a,b)+.13,.14,.33,yaw,wood)
            }
            for(const h of [lo,hi]){
              const v=i=>[corners[i][0],Y+h,corners[i][1]]
              for(const i of [1,2]){
                tri(v(0),v(i+1),v(i),wood)
                tri(v(0),v(i),v(i+1),wood)
              }
            }
          }
          let cursor=0
          for(const {left,right,sill,head} of cuts.sort((a,b)=>a.left-b.left)){
            strip(cursor,left,lo,hi)
            strip(left,right,lo,sill)
            strip(left,right,head,hi)
            cursor=right
          }
          strip(cursor,L,lo,hi)
        }
        if(!k){
          // Leave the central approach clear. Low clipped planting below existing crowns.
          for(let a=.45;a<L;a+=.7){
            if(Math.abs(a-door)<1.6)continue
            const [x,z]=at(a,2.14+.19*Math.sin(a*3)),g=ground(x,z)
            for(let m=0;m<3;m++){
              const h=.45+.16*Math.sin(a*7+m)+m*.09
              box(x+.12*m,g+h/2-.04,z,.68-m*.09,h,.76-m*.13,yaw+m*.54,
                ['#40553b','#536841','#6c7b4c'][m])
            }
          }
        }
      })
    }
    const shell=replaceDefault(cell,h,{id:'hillegass/'+way,height:H,draw,blockedAt})
    Object.assign(shell,{rim:[ring],levels:3,shape:main?'flat':'hipped',pitched:!main,roofHeight:main?0:2.18})
  }
}
