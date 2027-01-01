// EFTO-4508. OpenStreetMap contributors, OpenFreeMap 20261227.
// Google aerial and March 2025 Atherton imagery. Rear openings, heights,
// screened entry at 2412 and planting depths estimated.
import {installed,replaceDefault} from '../outline.js'
const lots=[
 [515314937,[[2441,2129],[2464,2125],[2467,2144],[2444,2148]],1,.21,'#d5cfc2','#474956'],
 [515314935,[[2429,2177],[2427,2167],[2430,2166],[2430,2164],[2434,2163],[2433,2157],[2435,2156],[2435,2154],[2462,2151],[2463,2157],[2469,2156],[2470,2164],[2464,2165],[2465,2171]],12,.5,'#bc9e83','#995e48'],
 [515314933,[[2435,2192],[2437,2192],[2436,2189],[2459,2184],[2460,2189],[2465,2188],[2467,2194],[2475,2192],[2479,2210],[2459,2215],[2458,2210],[2439,2214]],7,.81,'#8396a8','#414958']
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 lots.forEach(([way,points,front,ratio,wall,roof],n)=>{
  const ring=points.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length===1&&h.rim[0].length===ring.length&&ring.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(x-a,z-b)<.04)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.front?.entrance!=null||h.styleInfo?.spec||h.doors?.length||h.outlets?.length||h.physicsDoors?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'hidden lift tiered owner claimed reserved entry entryId arrivalDoor plan part planOnly model draw profile edited reviewedShell surveyHeight colonnade mappedPost mappedCanopy reconstruction residence anchor mappedEntry'.split(' ').some(k=>h[k]))return
  const edges=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],L=Math.hypot(a-x,b-z),c=(a-x)/L,s=(b-z)/L
   return {x,z,L,c,s,door:k===front?L*ratio:null}
  })
  const H=[7.1,7.55,7.4][n],height=H+[2.55,3.55,3.34][n]
  function blockedAt(a,b){
   return edges.some(({x,z,L,c,s,door})=>{
    const u=(a-x)*c+(b-z)*s,v=(a-x)*s-(b-z)*c
    return u>=-.1&&u<=L+.1&&Math.abs(v)<.15&&(door===null||Math.abs(u-door)>.72)
   })
  }
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(...ring[0]),trim='#f2eada',glass='#374857'
   const mid=ring.reduce(([x,z],[a,d])=>[x+a/ring.length,z+d/ring.length],[0,0])
   const apex=[mid[0],Y+height,mid[1]]
   edges.forEach(({x,z,L,c,s,door},k)=>{
    const p=(u,y,v)=>[x+c*u+s*v,Y+y,z+s*u-c*v]
    const put=(u,y,v,w,h,d,color)=>box(...p(u,y,v),w,h,d,-Math.atan2(s,c),color)
    const pane=(u,y,w=1.06,v=.11,h=1.58)=>{
     put(u,y,v,w+.2,h+.2,.14,trim)
     put(u,y,v+.09,w,h,.06,glass)
     put(u,y+.17,v+.135,w,.06,.05,trim)
     put(u,y-h/2-.09,v+.06,w+.3,.11,.27,trim)
    }
    if(door===null)put(L/2,H/2,0,L+.07,H,.17,wall)
    else{
     for(const [a,d] of [[0,door-.74],[door+.74,L]])put((a+d)/2,H/2,0,d-a,H,.17,wall)
     put(door,(H+3.1)/2,0,1.48,H-3.1,.17,wall)
     for(const side of [-1,1]){
      put(door+side*.8,1.55,-.4,.12,3.1,.85,trim)
      put(door+side*1.12,1.8,1.29,.2,3.6,.22,trim)
      put(door+side*1.12,.71,1.29,.39,1.42,.43,wall)
     }
     put(door,3.59,.8,2.74,.23,1.95,trim)
     put(door,3.77,.8,2.92,.17,2.03,roof)
     for(let t=0;t<6;t++)put(door,.07*(6-t),.19+t*.34,1.95,.14*(6-t),.35,'#958d85')
     put(door,.02,3.15,1.68,.05,2.31,'#b5afa4')
    }
    put(0,H/2,0,.19,H,.23,trim)
    for(const y of [1,3.83,H-.08]){
     if(y===1&&door!==null){
      for(const [a,d] of [[0,door-.74],[door+.74,L]])put((a+d)/2,y,.08,d-a,.14,.25,trim)
     }else put(L/2,y,.08,L+.1,.14,.25,trim)
    }
    const count=Math.floor(L/2.3)
    for(let f=0;f<2;f++)for(let t=0;t<count;t++){
     const u=L*(t+.5)/count
     if(!f&&door!==null&&Math.abs(u-door)<1.55)continue
     const pair=door!==null&&L>6
     if(pair){for(const d of [-.49,.49])pane(u+d,2.44+f*3.12,.81)}
     else pane(u,2.44+f*3.12)
    }
    tri(p(0,H,0),p(L,H,0),apex,roof,true)
    quad(p(0,H,0),p(L,H,0),p(L+.12,H-.14,.38),p(-.12,H-.14,.38),roof,true)
    put(L/2,H-.22,.23,L+.22,.16,.34,trim)
    if(k!==(n===1?10:front))return
    const W=[2.34,3.15,5.92][n],rise=[1.02,2.24,2.32][n],u=L*(n===2?.59:.5)
    put(u,H+rise/2,-1.58,W,rise,2.84,wall)
    put(u,H+rise,-1.52,W+.48,.18,3.22,roof)
    for(const d of (n===2?[-2,-.53,.53,2]:[-.54,.54]))pane(u+d,H+rise*.53,.81,-.11,rise*.58)
    const plant=(a,v,r,y)=>{
     put(a,y/2,v,.13,y,.14,'#645043')
     for(let m=0;m<38;m++){
      const theta=m*2.399,dy=1-2*(m+.5)/38,rad=Math.sqrt(1-dy*dy)
      const A=a+Math.sin(theta)*r*rad*.87,B=v+Math.cos(theta)*r*rad*.73,C=y+dy*r*.8
      for(let q=0;q<7;q++){
       const t=q*2.4+theta,w=r*(.18+.07*Math.sin(q+m)),dx=Math.cos(t)*w,dz=Math.sin(t)*w
       const l=p(A-dz,C-.13*w,B+dx),j=p(A+dz,C+.24*w,B-dx)
       const tip=p(A+dx*1.6,C+w*Math.sin(t*3),B+dz*1.6)
       tri(l,j,tip,['#456437','#58773d','#384f31','#63824a'][(m+q)%4],true)
       tri(j,l,p(A,C-w,B),'#34462c',true)
       if(n!==2&&q%3===0)tri(tip,p(A+dx*1.6+.08,C+w*Math.sin(t*3)+.08,B+dz*1.6),p(A+dx*1.6-.065,C+w*Math.sin(t*3)+.095,B+dz*1.6),q?'#e57c83':'#ba3751',true)
      }
     }
    }
    const a=n===0?L*.72:L*.32
    put(a,.026,1.86,n===1?L:L*.5,.06,3.36,'#708447')
    plant(a,2.1,n===2?.87:1.68,n===2?1.05:2.55)
    for(let m=0;m<4;m++)plant(a+(m-1.5)*.78,.86,.54,.55)
   })
  }
  const q=replaceDefault(cell,h,{id:'atherton/'+way,height,draw,blockedAt})
  q.levels=n?3:2
  q.pitched=false
 })
}
