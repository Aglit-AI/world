// Hillegass, OSM contributors (ODbL). March 2025 west views and Esri aerial.
// Heights, hidden returns, planting depths and internal roof slopes inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const campus of [false,true]){
  const [lat,lon,id,W,D]=campus?[37.864897,-122.2563009,819915490,29,52]:[37.8641034,-122.2561919,819915040,19,9.9]
  const [X,Z]=frame.position(lat,lon),[E,S]=frame.position(lat+.000006,lon+.0001)
  const angle=Math.atan2(S-Z,E-X),c=Math.cos(angle),s=Math.sin(angle)
  const at=(u,v)=>[X+c*u-s*v,Z+s*u+c*v]
  const local=([x,z])=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
  const hits=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const p=h.rim[0].map(local),u=p.map(q=>q[0]),v=p.map(q=>q[1])
   if(Math.max(Math.abs(Math.min(...u)),Math.abs(Math.min(...v)),Math.abs(Math.max(...u)-W),Math.abs(Math.max(...v)-D))<1.65)hits.set(h,cell)
  }
  if(hits.size!==1)continue
  const [[h,cell]]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.plan||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.claimed||h.owner||h.reserved||h.hold||h.doors?.length||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const walls=[],rails=[]
  const wing=(x,z,w,d,H,entry)=>{
   walls.push([x,z,x,z+d,H,entry],[x+w,z,x+w,z+d,H],[x,z,x+w,z,H],[x,z+d,x+w,z+d,H])
  }
  if(campus){
   wing(0,0,15.6,25.8,13.1)
   wing(2,32,25,20,6.6)
   walls.push([7.5,25.8,7.5,32,5,29],[14,25.8,14,32,5])
   rails.push([-1,25.9,7,25.9],[-1,31.9,7,31.9])
  }else{
   wing(0,0,W,D,8.1,1.65)
   rails.push([-8,0,-8,1],[-8,2.4,-8,6.4])
  }
  function blockedAt(x,z){
   const [a,b]=local([x,z])
   if(!campus&&a>=-.92&&a<=0&&[4.2,8.32].some(v=>Math.abs(b-v)<1.32))return true
   return [...walls,...rails].some(([l,t,r,f,,door])=>a>=l-.14&&a<=r+.14&&b>=t-.14&&b<=f+.14&&!(door&&Math.abs(b-door)<.64))
  }
  function draw(B,{box,quad,tri,ground}){
   const y=B.base,trim=campus?'#756654':'#fffdf0',skin=campus?'#ba7760':'#e7e7df',glass='#405667',roof=campus?'#615a50':'#807865'
   function put(a,b,H,w,d,L,color){
    const [x,z]=at(a,b)
    box(x,y+H,z,w,L,d,-angle,color)
   }
   const pt=(u,v,H)=>{const [x,z]=at(u,v);return [x,y+H,z]}
   const grade=(u,v)=>ground(...at(u,v))-y
   function hip(x,z,w,d,H,rise){
    put(x+w/2,z+d/2,H,w,d,.19,trim)
    const a=pt(x,z,H+.1),b=pt(x+w,z,H+.1),e=pt(x+w,z+d,H+.1),f=pt(x,z+d,H+.1)
    const m=Math.min(w,d)/2,p=pt(x+m,z+m,H+rise),q=pt(x+w-m,z+d-m,H+rise)
    if(w>=d){
     quad(a,p,q,b,roof);quad(f,e,q,p,roof);tri(a,f,p,roof);tri(b,q,e,roof)
    }else{
     quad(a,f,q,p,roof);quad(b,p,q,e,roof);tri(a,p,b,roof);tri(f,e,q,roof)
    }
   }
   function windowAt(a,b,H,side,w=1.5,L=1.65){
    function layer(off,dz,h,width,height,depth,col){
     if(side)put(a+dz,b+off,H+h,width,depth,height,col)
     else put(a+off,b+dz,H+h,depth,width,height,col)
    }
    layer(0,0,0,w+.18,L+.2,.21,trim)
    layer(0,0,0,w,L,.24,glass)
    layer(0,0,0,.057,L,.27,trim)
    layer(0,0,.22,w,.055,.27,trim)
    layer(0,0,-L/2-.08,w+.31,.11,.37,trim)
   }
   for(const [l,t,r,f,H,door] of walls){
    const side=l!==r,len=side?r-l:f-t
    function strip(a,b,low,high,depth,color){
     const mid=(a+b)/2
     put(l+(side?mid:0),t+(side?0:mid),(low+high)/2,side?b-a:depth,side?depth:b-a,high-low,color)
    }
    if(door){
     strip(0,door-t-.68,-1,H,.18,skin);strip(door-t+.68,len,-1,H,.18,skin)
     strip(door-t-.68,door-t+.68,2.48,H,.18,skin)
     for(const k of [-1,1])put(l+.36,door+k*.71,1.25,.86,.13,2.5,trim)
     put(l-.6,door,2.65,1.9,2.5,.17,trim)
    }else strip(0,len,-1,H,.18,skin)
    strip(0,len,H-.26,H-.1,.31,trim)
    if(!campus)for(let k=1;k<38;k++)strip(0,len,2.55+k*.14,2.57+k*.14,.203,'#d1d2cd')
    if(!side&&l===0){
     if(campus){
      for(const v of [1.1,23.2,24.9])for(let k=0;k<4;k++)windowAt(0,v,1.25+3.29*k,false,1.42,2.54)
      for(let k=0;k<79;k++)put(-.1,12.3,.17+k*.16,.018,19,.015,'#d79e88')
     }else{
      for(const v of [1.6,2.72,7.3,8.42])windowAt(0,v,6.65,false,.88,1.62)
      for(const v of [4.2,8.32]){
       put(-.42,v,2.55,.85,2.53,5.1,skin)
       windowAt(-.87,v,3.66,false,1.57,1.91)
       windowAt(-.87,v,1,false,1.15,.72)
       hip(-1.1,v-1.46,1.4,2.92,5.1,.55)
      }
     }
    }else if(!door){
     const count=Math.floor(len/3.3)
     for(let k=0;k<count;k++)for(let n=0;n<(campus?Math.round(H/3.3):2);n++){
      const a=(k+.5)*len/count
      windowAt(l+(side?a:0),t+(side?0:a),(campus?1.55:3.5)+n*3.15,side)
     }
    }
   }
   if(campus){
    hip(-.46,-.46,16.52,26.72,13.1,1.15)
    put(14.5,42,6.61,25.8,20.8,.29,roof)
    put(10.75,28.9,5,7.3,6.4,.28,roof)
    put(4.5,29,4.6,6.3,6.4,.24,trim)
   }else{
    hip(-.55,-.55,20.1,11,8.1,2.17)
    put(.8,4.95,8.72,1.9,2.84,1.18,skin)
    windowAt(-.18,4.95,8.76,false,2.14,.68)
    hip(-.45,3.29,2.9,3.32,9.31,.73)
   }
   const v=campus?29:1.65
   for(const [l,t,r,f] of rails){
    const len=r-l+f-t,N=Math.ceil(len/.18)
    for(let k=0;k<=N;k++){
     const a=l+(r-l)*k/N,b=t+(f-t)*k/N
     put(a,b,grade(a,b)+.55,.076,.076,1.1,trim)
    }
    for(const H of [.3,.98])put((l+r)/2,(t+f)/2,grade(l,t)+H,r-l+.07,f-t+.07,.07,trim)
   }
   function patch(a,b,w,d,col){
    const p=(x,z)=>pt(x,z,grade(x,z)+.036)
    quad(p(a,b),p(a,b+d),p(a+w,b+d),p(a+w,b),col)
   }
   for(let u=-8;u<(campus?7:0);u++)patch(u,v-(campus?1.65:.65),1,campus?3.3:1.3,'#baac96')
   for(let k=0;k<4;k++){
    const a=(campus?7.5:0)-1.085+k*.31
    put(a,v,grade(a,v)+.056*(k+1),.32,campus?3:1.45,.112*(k+1),'#a39787')
   }
   if(!campus)patch(-8,7,8,3.2,'#aea493')
   for(const [b,d] of campus?[[4,19],[32.5,12]]:[[0,.8],[2.6,3.9]]){
    patch(-7.9,b,6.65,d,campus?'#91684e':'#869150')
    for(let k=0;k<d;k++){
     const a=-6.9+.29*Math.sin(k*3),z=b+k+.32,H=campus?.64+.35*Math.cos(k):1.65+.32*Math.sin(k)
     for(let n=0;n<3;n++)put(a+.1*Math.sin(k+n),z,grade(a,z)+H*(.24+n*.27),1.22-.19*n,1.06-.13*n,.46*H,['#41542d','#637e38','#84964b'][n])
    }
   }
  }
  replaceDefault(cell,h,{id:'hillegass'+id,height:campus?14.25:10.27,draw,blockedAt})
 }
}
