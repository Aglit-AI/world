// Spruce Street, OSM 826280251 and 826280257. March 2025 Street View
// 37.8795414,-122.2658195 facing 262 degrees and Google aerial at z20.
// Side openings, rear volumes, roof pitches, planting species and steps inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,width,length] of [
    ['826280251',37.879448,-122.265992,9.7,16.4],
    ['826280257',37.879602,-122.266017,9.6,17.1]
  ]){
    const blue=id==='826280257', yaw=.143, a=Math.cos(yaw), b=Math.sin(yaw)
    const [X,Z]=frame.position(lat,lon)
    // s north along street, d west from main facade
    const pos=(s,d)=>[X-b*s-a*d,Z-a*s+b*d]
    const local=([x,z])=>[(X-x)*b+(Z-z)*a,(X-x)*a-(Z-z)*b]
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const ring=h.rim[0].map(local), S=ring.map(p=>p[0]),D=ring.map(p=>p[1])
      const l=Math.min(...S),r=Math.max(...S),end=Math.max(...D)
      if(Math.abs(l+width/2)<1.3&&Math.abs(r-width/2)<1.3&&
         Math.abs(end-length)<1.65&&Math.abs(Math.min(...D)+1.55)<1.8)
        matches.push({cell,h,l,r,end})
    }
    if(matches.length!==1)continue
    const [{cell,h,l,r,end}]=matches
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||
       h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
       h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||
       h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
       h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const door=blue?2.1:.16, porch=blue?2.35:0, span=blue?1.8:2.18
    const H=blue?3.83:3.48, floor=blue ? .68:.38, rear=blue?end:end-2.85
    const posts=[porch-span,porch+span],tree=[8.48,-5.65]
    function blockedAt(x,z){
      const [s,d]=local([x,z])
      if(!blue&&Math.abs(d-2)<.1&&s>r+.1&&s<r+2.88)return true
      if(!blue&&Math.hypot(s-tree[0],d-tree[1])<.33)return true
      if(posts.some(u=>Math.abs(s-u)<(blue ? .31:.15)&&Math.abs(d+1.53)<.23))return true
      if(s<l-.12||s>r+.12||d<-.12||d>end+.12)return false
      if(Math.abs(d)<.12)return Math.abs(s-door)>.65
      if(d<rear-.12)return Math.min(s-l,r-s)<.12
      if(blue)return true
      if(Math.abs(d-rear)<.12)return s>-.8||s<l+.7
      return s>=l+.46&&s<=-.56&&(d>end-.12||s<l+.7||s>-.8)
    }
    function draw(B,{box,tri,ground}){
      const trim='#fbf6e9',wall=blue?'#b3d1d4':'#e6dcca',roof=blue?'#636467':'#887f71'
      const glass='#435761',concrete='#b6ad99',wood='#73543e'
      const point=(s,d,y)=>{const [x,z]=pos(s,d);return [x,B.base+y,z]}
      const grade=(s,d)=>ground(...pos(s,d))-B.base
      function block(s,d,y,w,t,h,c){
        if(w<=0||h<=0||t<=0)return
        const [x,z]=pos(s,d)
        box(x,B.base+y+h/2,z,t,h,w,yaw,c)
      }
      function panel(A,C,D,E,c){
        tri(A,C,D,c,true);tri(A,D,E,c,true)
      }
      function gable(u,v,start,stop,y,rise,across=false){
        const mid=(u+v)/2
        const p=(x,z,h)=>across?point(z,x,h):point(x,z,h)
        for(const [d,lip] of [[start,-.24],[stop,.24]]){
          tri(p(u,d,y),p(v,d,y),p(mid,d,y+rise),wall,true)
          for(const edge of [u,v]){
            const e=edge+(edge===u?-.27:.27)
            panel(p(e,d+lip,y-.08),p(mid,d+lip,y+rise+.05),
              p(mid,d+lip,y+rise-.12),p(e,d+lip,y-.25),trim)
          }
        }
        for(const edge of [u-.27,v+.27]){
          const a=start-.24,b=stop+.24
          panel(p(edge,a,y-.08),p(edge,b,y-.08),p(mid,b,y+rise+.05),p(mid,a,y+rise+.05),roof)
          for(let n=1;n<10;n++){
            const f=n/10,x=edge+(mid-edge)*f,h=y-.07+(rise+.13)*f
            panel(p(x,a,h),p(x,b,h),p(x,b,h+.022),p(x,a,h+.022),'#544f49')
          }
        }
      }
      const mid=(l+r)/2,w=r-l
      const front=(u,v,y,h,c)=>block((u+v)/2,0,y,v-u,.18,h,c)
      block(mid,rear/2,floor-.15,w,rear,.15,wood)
      front(l,r,-1.45,floor+1.45,concrete)
      front(l,door-.65,floor,H-floor,wall);front(door+.65,r,floor,H-floor,wall)
      front(door-.65,door+.65,floor+2.32,H-floor-2.32,wall)
      for(const s of [l,r]){
        block(s,rear/2,-1.45,.19,rear,H+1.45,wall)
        block(s,rear/2,H-.17,.46,rear,.18,trim)
        for(let d=2;d<rear-1;d+=3.18){
          block(s,d,1.27,.24,1.45,1.54,trim)
          block(s,d,1.36,.27,1.25,1.34,glass)
          block(s,d,1.36,.3,.055,1.34,trim)
        }
      }
      if(blue){
        block(mid,end,-1.45,w,.18,H+1.45,wall)
        gable(l,r,0,end,H,2.02)
        for(let n=0;n<5;n++)block(mid,-.04,H+.48+n*.085,.92,.16,.047,glass)
      }else{
        const left=l+.58,right=-.68
        block((right+r)/2,rear,-1.45,r-right,.18,H+1.45,wall)
        block(l+.29,rear,-1.45,.58,.18,H+1.45,wall)
        for(const s of [left,right])block(s,(end+rear)/2,-1.45,.18,end-rear,H+1.45,wall)
        block((left+right)/2,end,-1.45,right-left,.18,H+1.45,wall)
        gable(0,6.35,l,r,H,1.64,true)
        gable(l,r,3.18,rear,H,1.55)
        gable(left,right,rear,end,H,1.05)
        for(let n=0;n<7;n++){
          const d=6.39+n*.91
          panel(point(l+.74,d,H+.29),point(l+.74,d+.87,H+.29),
            point(mid-.35,d+.87,H+1.57),point(mid-.35,d,H+1.57),'#35425a')
        }
        block(r-.54,3.6,H, .53,.62,2.05,'#975d47')
        block(r-.54,3.6,H+2.05,.67,.76,.11,trim)
      }
      for(const s of [l+.11,r-.11,door-.69,door+.69])block(s,-.12,floor,.14,.19,H-floor,trim)
      for(let y=floor+.19;y<H-.18;y+=.19){
        for(const [u,v] of [[l,door-.69],[door+.69,r]])block((u+v)/2,-.096,y,v-u,.022,.018,blue?'#99babc':'#cbbfae')
      }
      for(const [s,size] of blue?[[-3.27,.76],[-1.59,2.3],[.12,.75]]:[[-3.6,.91],[-1.81,1.09],[1.94,1.19],[3.57,1.03]]){
        block(s,-.13,1.12,size+.19,.14,1.67,trim)
        block(s,-.22,1.22,size,.07,1.47,glass)
        block(s,-.25,1.08,size+.32,.21,.1,trim)
        if(!blue){
          block(s,-.27,2.08,size,.05,.065,trim)
          for(const k of [-1,0,1])block(s+k*size/4,-.27,2.12,.026,.04,.57,trim)
        }
      }
      // Inward-open door, clear walking line through the reveal.
      block(door+.58,.59,floor,.09,1.15,2.24,'#925d41')
      block(door+.52,.59,floor+1,.04,.91,1.04,glass)
      block(porch,-.88,floor-.24,span*2+.55,1.76,.23,concrete)
      for(const s of posts){
        block(s,-1.53,floor,blue ? .63:.32,.45,1.02,trim)
        block(s,-1.53,floor+1,.25,.26,2.14-floor,trim)
        block(s,-1.53,2.95,.44,.47,.18,trim)
        if(blue)block(s,-.84,floor,.39,1.63,.89,wall)
      }
      block(porch,-1.53,3.09,span*2+.62,.29,.22,trim)
      if(blue)gable(porch-span-.28,porch+span+.28,-1.83,.46,3.3,1.11)
      else panel(point(-2.54,-1.96,3.23),point(2.54,-1.96,3.23),point(2.54,.17,3.63),point(-2.54,.17,3.63),roof)
      const steps=blue?5:3,foot=-1.76-steps*.31,low=grade(door,foot)
      for(let n=0;n<steps;n++)block(door,foot+.155+.31*n,low-.23,1.95,.32,.23+(floor-low)*(n+1)/steps,concrete)
      function strip(s,d0,d1,width,color){
        for(let n=0;n<12;n++){
          const dz=(d1-d0)/12,d=d0+dz*(n+.5)
          block(s,d,grade(s,d)-.1,width,dz+.015,.13,color)
        }
      }
      strip(door,-6.12,foot,1.65,concrete)
      strip(blue?l-1.43:r+1.43,-6.24,9,2.7,'#aaa594')
      if(!blue)for(let n=0;n<19;n++)block(r+.18+n*.145,2,grade(r+1.5,2),.14,.105,1.7,wood)
      for(let n=0;n<42;n++){
        const s=l+.35+(w-.7)*((n*.618)%1),d=-5.91+3.57*((n*.371)%1)
        if(Math.abs(s-door)<1.24)continue
        const y=grade(s,d),size=(blue ? .43:.18)+.16*Math.cos(n*3)
        block(s,d,y-.075,.69,.72,.09,'#80694d')
        for(let k=0;k<5;k++){
          const h=size*(1+.47*Math.sin(n+k))
          block(s+.19*Math.cos(k*2.5),d+.18*Math.sin(k*2.5),y,.23,.25,h,['#687a43','#939960','#51683e'][k%3])
        }
      }
      if(!blue){
        const [s,d]=tree,y=grade(s,d)
        function limb(u,v,h,x,z,t,radius){
          const start=point(u,v,y+h),stop=point(x,z,y+t)
          const dx=stop[0]-start[0],dz=stop[2]-start[2]
          const ring=(P,r,k)=>[P[0]+r*Math.cos(k),P[1]-r*(dx*Math.cos(k)+dz*Math.sin(k))/(t-h),P[2]+r*Math.sin(k)]
          for(let k=0;k<7;k++){
            const j=k*Math.PI*2/7,m=(k+1)*Math.PI*2/7
            panel(ring(start,radius,j),ring(start,radius,m),ring(stop,radius*.55,m),ring(stop,radius*.55,j),'#76614b')
          }
        }
        limb(s,d,-.21,s+.06,d,2.72,.37)
        for(let n=0;n<8;n++){
          const c=Math.cos(n*2.4),q=Math.sin(n*2.4),top=4.45+n%4*.47
          limb(s+.06,d,2.15,s+c,d+q,top,.17)
          for(let k=0;k<4;k++){
            const x=s+c*1.74+.64*Math.sin(k*2),z=d+q*1.74+.61*Math.cos(k*2),h=top+.57+k*.36
            limb(s+c,d+q,top,x,z,h,.073)
            for(let m=0;m<7;m++){
              const u=x+.57*Math.cos(m*2.4),v=z+.57*Math.sin(m*2.4),t=h+.39*Math.sin(m*4)
              const P=point(u,v,y+t+.76),Q=point(u,v,y+t-.44)
              const edge=j=>point(u+.76*Math.cos(j),v+.69*Math.sin(j),y+t)
              const color=['#536a35','#78843b','#455e32','#82934b'][(m+n+k)%4]
              for(let f=0;f<5;f++){
                const A=edge(f*1.256637),C=edge((f+1)*1.256637)
                tri(A,C,P,color,true);tri(C,A,Q,color,true)
              }
            }
          }
        }
      }
    }
    replaceDefault(cell,h,{id,height:blue?5.94:5.66,draw,blockedAt})
  }
}
