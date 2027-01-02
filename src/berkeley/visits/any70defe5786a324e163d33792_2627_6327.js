// Parker St, Berkeley. OSM contributors (ODbL), Google Street View March 2025
// and Airbus overhead imagery. Concealed returns, sill heights, planting and
// stair dimensions inferred. The lower gated opening at 2322 stays closed.
import {installed,replaceDefault} from '../outline.js'

const sites=[
  [819914880,37.862805,-122.261382,37.862816,-122.261283,17.1],
  [819915253,37.862788,-122.261519,37.862801,-122.261410,16]
]
const protectedKeys='hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry plan owner claimed reserved arrivalDoor reconstruction'.split(' ')

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,lat,lon,endLat,endLon,D] of sites){
    const [X,Z]=frame.position(lat,lon),[ex,ez]=frame.position(endLat,endLon)
    const W=Math.hypot(ex-X,ez-Z),C=(ex-X)/W,S=(ez-Z)/W,yaw=-Math.atan2(S,C)
    const local=(x,z)=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S]
    const world=(u,v)=>[X+C*u-S*v,Z+S*u+C*v]
    const hits=[]
    for(const cell of new Set(data.cells.values()))for(const h of cell.houses){
      if(!h.rim?.[0]?.length||Math.hypot(h.x-X,h.z-Z)>24)continue
      const ring=h.rim[0].map(p=>local(...p))
      if([[0,0],[W,0],[0,D],[W,D]].every(([u,v])=>
        ring.some(([a,b])=>Math.hypot(a-u,b-v)<1.35)))hits.push({h,cell})
    }
    if(hits.length!==1)continue
    const {h,cell}=hits[0]
    if(installed(h)||h.rim.length!==1||protectedKeys.some(k=>h[k])||h.doors?.length||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const sage=way===819914880,H=sage?7.65:5.92,rise=sage?1.8:2.04
    const door=sage?2.62:7.22,level=sage?1.02:2.64
    const wall=sage?'#98a394':'#e1e3dc',trim=sage?'#f3e8ce':'#484b47'
    const roof=sage?'#57575b':'#766458',wood='#483e38',stone='#a59b89'
    const edges=[]
    // Wall paths are shared by collision, framing and the shell.
    function edge(x,z,u,v,windows=[],base=-.65,top=H){
      edges.push({x,z,u,v,windows,base,top})
    }
    const stack=(x,w)=>[[x,w,level+.68,level+2.6],...(sage?[[x,w,4.88,6.88]]:[])]
    const L=door-.98,R=door+.98
    edge(0,0,L,0,sage?[]:[...stack(1.16,1),...stack(2.85,1.46),...stack(4.52,1),
      [2.84,2.8,0,2.36,'gate']])
    edge(L,0,L,1.22,[],level-.18,level+2.7)
    edge(R,0,R,1.22,[],level-.18,level+2.7)
    edge(L,1.22,R,1.22,[[.98,1.04,level,level+2.32,'door']],level-.18,level+2.7)
    edge(L,0,R,0,sage?[[.98,1.02,4.88,6.88]]:[],level+2.7,H)
    edge(L,0,R,0,[],-.65,level)
    if(sage){
      edge(R,0,4.26,0)
      edge(4.26,0,5.11,-.79,stack(.58,.78))
      edge(5.11,-.79,7.14,-.79,stack(1.015,1.37))
      edge(7.14,-.79,7.99,0,stack(.58,.78))
      edge(7.99,0,W,0)
    }else edge(R,0,W,0)
    for(const x of [0,W])edge(x,0,x,D,[2.1,5.05,8.42,10.1,13.6].flatMap(t=>stack(t,1.03)))
    edge(0,D,W,D,[1.7,W/2,W-1.7].flatMap(t=>stack(t,1.19)))
    function blockedAt(x,z){
      const [a,b]=local(x,z)
      if(sage&&Math.hypot(a-6.04,b+3.12)<.21)return true
      if(!sage&&Math.hypot(a-5.12,b+4.95)<.26)return true
      return edges.some(({x,z,u,v,base,top})=>{
        if(base>level||top<=level&&z===0&&v===0)return false
        const dx=u-x,dz=v-z,t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)))
        return Math.hypot(a-x-t*dx,b-z-t*dz)<.16
      })
    }
    function draw(b,{box,tri,ground,glassSheet}){
      const Y=b.base??ground(h.x,h.z)
      const point=(x,y,z)=>{const [a,c]=world(x,z);return [a,Y+y,c]}
      const block=(x,y,z,w,t,d,color,angle=0)=>box(...point(x,y,z),w,t,d,yaw-angle,color)
      const grade=(x,z)=>ground(...world(x,z))-Y
      function face(a,b,c,color){tri(point(...a),point(...b),point(...c),color,true)}
      function panel(a,b,c,d,color){face(a,b,c,color);face(a,c,d,color)}
      for(const {x,z,u,v,windows,base,top} of edges){
        const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),angle=Math.atan2(dz,dx)
        const pos=(s,y)=>point(x+dx*s/len,y,z+dz*s/len)
        const bar=(s,y,w,t,d,color)=>box(...pos(s,y),w,t,d,yaw-angle,color)
        const fill=(l,r,lo,hi)=>{
          if(r-l<.001||hi-lo<.001)return
          bar((l+r)/2,(lo+hi)/2,r-l,hi-lo,.19,wall)
          if(z<=0&&v<=0)for(let y=Math.ceil(lo/.227)*.227;y<hi;y+=.227)
            bar((l+r)/2,y,r-l,.018,.213,sage?'#818e81':'#c5cbc6')
        }
        const cuts=[...new Set([base,top,...windows.flatMap(([, ,a,b])=>[a,b])])].sort((a,b)=>a-b)
        for(let n=1;n<cuts.length;n++){
          const lo=cuts[n-1],hi=cuts[n]
          let l=0
          for(const [s,w,a,b] of windows)if(lo>=a&&hi<=b){
            fill(l,s-w/2,lo,hi)
            l=s+w/2
          }
          fill(l,len,lo,hi)
        }
        for(const [s,w,a,b,type] of windows){
          const m=(a+b)/2
          for(const k of [-1,1])bar(s+k*w/2,m,.105,b-a,.28,trim)
          for(const y of [a,b])bar(s,y,w+.24,.11,.31,trim)
          if(type==='door'){
            bar(s,m,w,b-a,.12,wood)
            for(const y of [a+.56,a+1.62])bar(s,y,w-.22,.81,.15,'#64483a')
          }else{
            glassSheet(pos(s-w/2,a),pos(s+w/2,a),b-a)
            bar(s,m,w,.065,.135,trim)
            if(type==='gate'){
              bar(s,a+.54,w,1.08,.105,'#a4ada9')
              for(let k=-5;k<=5;k++)bar(s+k*.245,m,.045,b-a,.17,'#313739')
            }
          }
        }
      }
      for(const y of [level-.1,H-.09,...(sage?[4.12]:[])])
        block(W/2,y,D/2,W,.16,D,'#90796a')
      if(sage)for(const y of [level-.1,4.12])block(6.12,y,-.37,2.12,.16,.78,wood)
      block(W/2,H,D/2,W+.77,.19,D+.83,trim)
      const A=[-.46,H+.1,-.46],B=[W+.46,H+.1,-.46],E=[W+.46,H+.1,D+.46],F=[-.46,H+.1,D+.46]
      const p=[W/2,H+rise,W*.45],q=[W/2,H+rise,D-W*.45]
      face(A,p,B,roof);face(F,E,q,roof)
      panel(A,F,q,p,sage?'#494c53':'#655851');panel(B,p,q,E,roof)
      if(sage){
        block(6.12,H,-.48,4.55,.22,1.46,trim)
        const a=[3.82,H,-1.21],c=[8.42,H,-1.21],r=[6.12,H+1.41,-1.21],t=[6.12,H+1.41,3.13]
        face(a,r,c,wall)
        panel(a,[3.82,H,3.13],t,r,roof);panel(c,r,t,[8.42,H,3.13],roof)
        for(const k of [-1,1])panel(r,[6.12+2.32*k,H,-1.22],[6.12+2.32*k,H+.17,-1.22],[6.12,H+1.58,-1.22],trim)
        block(6.12,H+.32,-1.23,3.51,.1,.13,trim)
      }else{
        block(W/2,H+.91,1.85,1.9,1.18,1.32,wall)
        for(let k=-2;k<=2;k++)block(W/2+k*.31,H+1.14,1.17,.26,.55,.09,trim)
        block(W/2,H+1.56,1.86,2.32,.16,1.86,roof)
        block(1.16,H+.48,8,.6,2.21,.74,'#814e40')
        block(W/2,2.58,0,W,.12,.32,trim)
      }
      // Treads descend toward the measured sidewalk grade. Keep both side paths clear.
      const count=sage?6:15,run=.289*count,foot=grade(door,-run)
      for(let k=0;k<count;k++){
        const z=-run+.289*(k+.5),y=foot+(level-foot)*(k+1)/count
        block(door,y-.12,z,1.72,.24,.299,stone)
        for(const side of [-1,1]){
          const x=door+side*.82
          block(x,y+.42,z,.044,.87,.044,trim)
          block(x,y+.86,z,.07,.076,.32,trim)
        }
      }
      const yard=(x,z,w,d,t,color)=>block(x,grade(x,z)+t/2-.07,z,w,t+.14,d,color)
      yard(door,-(run+5.6)/2,1.64,5.6-run,.044,stone)
      if(!sage)for(let i=0;i<6;i++)yard(2.84,-i-.5,2.86,.98,.055,'#bdb4a8')
      for(const [a,b] of sage?[[0,L],[R,W]]:[[0,1.4],[4.3,L],[R,W]]){
        yard((a+b)/2,-2.37,b-a,4.44,.26,'#73844b')
        yard((a+b)/2,-4.62,b-a,.18,.34,stone)
      }
      // Low polygon leaf clusters and tapered, branching stems.
      function stem(a,b,r,t,color){
        for(let k=0;k<7;k++){
          const at=([x,y,z],radius,n)=>[x+radius*Math.cos(n*2*Math.PI/7),y,z+radius*Math.sin(n*2*Math.PI/7)]
          const v=[at(a,r,k),at(b,t,k),at(b,t,k+1),at(a,r,k+1)]
          tri(...v.slice(0,3).map(p=>point(...p)),color)
          tri(point(...v[0]),point(...v[2]),point(...v[3]),color)
        }
      }
      function crown(x,y,z,r,color){
        stem([x,y-r*.74,z],[x,y,z],r*.28,r,color)
        stem([x,y,z],[x+.12*r,y+r*.83,z],r,0,color)
      }
      function tree(x,z,size,colors){
        const y=grade(x,z)
        stem([x,y-.23,z],[x-.18,y+size*.72,z],size*.035,.092,'#75604b')
        for(let k=0;k<9;k++){
          const a=k*2.4,r=size*(.18-.012*k),u=x+Math.cos(a)*r,v=z+Math.sin(a)*r
          const top=y+size*(.55+.046*k)
          stem([x-.09,top-size*.29,z],[u,top,v],.086,.035,'#70624e')
          crown(u,top,v,size*.127,colors[k%3])
          for(let j=0;j<4;j++){
            const angle=a+j*1.56
            crown(u+Math.sin(angle)*size*.093,top+size*(j-.9)*.041,v+Math.cos(angle)*size*.089,size*.076,colors[(j+k)%3])
          }
        }
      }
      if(sage)tree(6.04,-3.12,3.57,['#523b43','#683f46','#61484e'])
      else tree(5.12,-4.95,7.38,['#526838','#607739','#86944b'])
      const shrubs=sage?[[1,-2,.88],[4.62,-3.4,.85],[7.26,-2.43,.67]]:
        [[.79,-3.1,.91],[5,-1.8,1.41],[5.48,-3.46,.81],[8.49,-2.3,1.36],[8.62,-4,.88]]
      for(const [x,z,r] of shrubs)for(let k=0;k<6;k++){
        const u=x+.48*r*Math.cos(k*2.4),v=z+.48*r*Math.sin(k*2.4)
        crown(u,grade(u,v)+.26+r*(.43+k*.08),v,r*.49,['#42582c','#657d36','#859240'][k%3])
        if(!sage)crown(u,grade(u,v)+.33+r*(.84+k*.08),v,.17,x<2?'#daba54':x>8?'#a44f53':'#9892c2')
      }
    }
    replaceDefault(cell,h,{id:'berkeley/parker/'+way,height:H+rise,draw,blockedAt})
  }
}
