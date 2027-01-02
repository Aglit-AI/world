// Benvenue Avenue, west side. March 2025 Street View looking west from
// 37.86256,-122.25493 and overhead imagery. Rear openings, heights,
// planting and concealed entries inferred. Keep the shared drive open.
import {installed,replaceDefault} from "../outline.js"

export function apply(data,frame,key,i,j){
  if(i!==2628||j!==6327)return
  for(const [id,lon,lat,length,width,yaw] of [
    [473222257,-122.25517555,37.86249575,19.8,10.4,.098],
    [473222260,-122.25523275,37.86263505,25.8,11.7,.08]
  ]){
    const X=((180+lon)*16384/360-frame.ox)*frame.span
    const Z=((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192-frame.oz)*frame.span
    const c=Math.cos(yaw),s=Math.sin(yaw),matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||!h.rim[0].length)continue
      const r=h.rim[0],xs=r.map(p=>p[0]),zs=r.map(p=>p[1])
      const x=(Math.max(...xs)+Math.min(...xs))/2,z=(Math.max(...zs)+Math.min(...zs))/2
      if(Math.hypot(x-X,z-Z)>1.65)continue
      const u=r.map(([a,b])=>c*(a-x)-s*(b-z)),v=r.map(([a,b])=>s*(a-x)+c*(b-z))
      const L=Math.max(...u)-Math.min(...u),W=Math.max(...v)-Math.min(...v)
      if(Math.abs(L-length)<2&&Math.abs(W-width)<1.6)
        matches.push({cell,h,x,z,front:Math.max(...u),back:Math.min(...u),north:Math.min(...v),south:Math.max(...v)})
    }
    if(matches.length!==1)continue
    const {cell,h,x,z,front:F,back:B,north:N,south:S}=matches[0]
    if(installed(h)||h.doors?.length||h.outlets?.length||
      [h.coverageTier,h.detailTier].some(t=>t!=null&&t!==4)||
      "protected part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor".split(" ").some(k=>h[k]))continue
    const bay=id===473222260,H=bay?7.35:6.95
    const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
    const rear=B+(bay?5.2:3.1),face=F-(bay?1.15:0),door=bay?S-1.4:N+1.45
    const walls=[]
    function wall(a,b,windows=[],entry=false){
      const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
      walls.push({a,len,du:dx/len,dv:dz/len,windows,entry})
    }
    const side=(a,b)=>Array.from({length:4},(_,k)=>(b-a)*(k+.5)/4)
    wall([rear,N],[face,N],side(rear,face))
    wall([rear,S],[face,S],side(rear,face))
    const n=N+(bay?3.1:1.2),m=S-(bay?2.1:1.2)
    wall([rear,N],[rear,n])
    wall([rear,m],[rear,S])
    wall([B,n],[rear,n],[(rear-B)/2])
    wall([B,m],[rear,m],[(rear-B)/2])
    wall([B,n],[B,m],[(m-n)*.27,(m-n)*.73])
    if(bay){
      wall([face,N],[face,-1.8],[1.85])
      wall([face,-1.8],[F,-.8],[.76])
      wall([F,-.8],[F,1.75],[1.275])
      wall([F,1.75],[face,2.75],[.76])
      wall([face,2.75],[face,S],[],true)
    }else wall([face,N],[face,S],[3.55,6.55,7.95],true)
    function blockedAt(a,b){
      const u=c*(a-x)-s*(b-z),v=s*(a-x)+c*(b-z)
      return walls.some(w=>{
        const p=u-w.a[0],q=v-w.a[1],t=p*w.du+q*w.dv
        return t>=-.1&&t<=w.len+.1&&Math.abs(p*w.dv-q*w.du)<.14&&
          !(w.entry&&Math.abs(v-door)<.6)
      })
    }
    function draw(b,{box,tri,glassSheet,ground}){
      const y=b.base,paint=bay?"#754839":"#51494b",trim="#e4d9c6",roof=bay?"#775c56":"#956a53"
      function block(u,v,h,w,d,l,color,angle=yaw){
        const [a,k]=point(u,v)
        box(a,y+h,k,w,d,l,angle,color)
      }
      function p(u,v,h){const [a,k]=point(u,v);return [a,y+h,k]}
      for(const w of walls){
        const at=t=>[w.a[0]+t*w.du,w.a[1]+t*w.dv]
        const angle=yaw-Math.atan2(w.dv,w.du)
        function strip(a,b,lo,hi,depth=.19,color=paint){
          if(b-a>.001&&hi>lo)block(...at((a+b)/2),(hi+lo)/2,b-a,hi-lo,depth,color,angle)
        }
        for(let floor=0;floor<2;floor++){
          const base=floor*H/2,end=base+H/2
          let cursor=0
          const cuts=w.windows.map(t=>[t,Math.min(1.17,w.len*.63),false])
          if(w.entry)cuts.push([door-w.a[1],1.28,!floor])
          for(const [t,width,open] of cuts.sort((a,b)=>a[0]-b[0])){
            const a=t-width/2,k=t+width/2,sill=base+.87,top=base+2.54
            strip(cursor,a,base,end)
            strip(a,k,top,end)
            if(!open){
              strip(a,k,base,sill)
              glassSheet(p(...at(a),sill),p(...at(k),sill),top-sill)
              strip(a,k,sill-.06,sill+.04,.3,trim)
              strip(a,k,top-.47,top-.42,.11,trim)
              strip(t-.023,t+.023,top-.45,top,.11,trim)
            }
            for(const edge of [a,k])strip(edge-.046,edge+.046,open?base:sill,top,.25,trim)
            strip(a-.09,k+.09,top,top+.09,.26,trim)
            cursor=k
          }
          strip(cursor,w.len,base,end)
          strip(0,w.len,end-.15,end,.27,bay?trim:"#40383a")
        }
        strip(0,w.len,-.75,0,.2,"#807970")
      }
      for(const h of [-.06,H/2-.06,H-.06]){
        block((rear+face)/2,(N+S)/2,h,face-rear,.12,S-N,"#a68b71")
        block((B+rear)/2,(n+m)/2,h,rear-B,.12,m-n,"#987c64")
        if(bay){
          block((F+face)/2,.475,h,F-face,.12,2.55,"#a68b71")
          for(const [v,dir] of [[-.8,-1],[1.75,1]]){
            const A=p(face,v,h+.06),C=p(F,v,h+.06),D=p(face,v+dir,h+.06)
            tri(A,C,D,"#a68b71")
            tri(A,D,C,"#a68b71")
          }
        }
      }
      function hip(a,b,n,m,h,rise){
        const v=(n+m)/2,d=Math.min((m-n)/2,(b-a)*.48)
        const A=p(a,n,h),C=p(b,n,h),D=p(b,m,h),E=p(a,m,h)
        const L=p(a+d,v,h+rise),R=p(b-d,v,h+rise)
        for(const [i,j,k] of [[A,L,C],[L,R,C],[C,R,D],[D,R,E],[R,L,E],[E,L,A]])tri(i,j,k,roof,true)
        block((a+b)/2,v,h-.075,b-a,.15,m-n,"#54443c")
      }
      hip(rear-.46,F+.54,N-.5,S+.5,H,bay?3.25:2.18)
      hip(B-.3,rear+1,n-.27,m+.27,H,1.05)
      // Shingle shadow courses follow the solid portions of each street wall.
      for(const w of walls){
        if(w.a[0]<face-.01||w.dv<.1)continue
        for(let floor=0;floor<2;floor++)for(let row=1;row<19;row++){
          const offset=row*H/40
          if(offset>=H/2-.16)continue
          const gaps=w.windows.map(t=>[t,Math.min(1.17,w.len*.63)/2+.05])
          if(w.entry)gaps.push([door-w.a[1],.69])
          let start=0
          const course=end=>{
            if(end-start>.04){
              const t=(start+end)/2
              block(w.a[0]+w.du*t+.1*w.dv,w.a[1]+w.dv*t-.1*w.du,
                floor*H/2+offset,end-start,.027,.033,bay?"#59352a":"#393539",yaw-Math.atan2(w.dv,w.du))
            }
          }
          for(const [t,r] of gaps.sort((a,b)=>a[0]-b[0])){
            if(offset>2.59||offset<.81&&!(w.entry&&!floor&&r===.69))continue
            course(t-r)
            start=t+r
          }
          course(w.len)
        }
      }
      // Broad front gable with twin attic lights and projecting bargeboards.
      if(bay){
        const apex=H+3.58,base=H+.03,front=F+.25
        const span=3.97
        const edge=t=>span*(1-t/3.55)
        for(let i=0;i<71;i++){
          const dy=i*.05,half=edge(dy+.025)
          const board=(a,b)=>block(front,(a+b)/2,base+dy+.025,.16,.051,b-a,"#653d2c")
          if(i>=14&&i<39){
            board(-half,-1.07);board(-.14,.14);board(1.07,half)
          }else board(-half,half)
        }
        for(const sign of [-1,1]){
          const a=sign*.14,b=sign*1.07
          glassSheet(p(front,a,base+.7),p(front,b,base+.7),1.25)
          for(const z of [a,b])block(front+.09,z,base+1.325,.13,1.3,.08,trim)
          for(const y of [.7,1.6,1.95])block(front+.09,sign*.605,base+y,.14,.074,1.06,trim)
          const peak=p(front+.35,0,apex+.11),foot=p(front+.35,sign*4.36,H-.18)
          const backPeak=p(F-6,0,apex+.11),backFoot=p(F-6,sign*4.36,H-.18)
          const panel=(a,b,c,color)=>{tri(a,b,c,color,true);tri(c,b,a,color,true)}
          panel(peak,foot,backPeak,roof)
          panel(backPeak,foot,backFoot,roof)
          const low=p(front+.35,sign*4.36,H-.35),tip=p(front+.35,0,apex-.06)
          panel(peak,foot,low,trim);panel(peak,low,tip,trim)
        }
      }
      const u=F-.91,v=0
      if(!bay){
        for(const sign of [-1,1])block(u-1.05,v+sign*1.31,H+.89,2.15,1.78,.14,paint)
        block(u,v,H+.43,.18,.86,2.65,paint)
        for(let k=0;k<3;k++){
          const z=v-1.26+k*.84
          glassSheet(p(u,z,H+.86),p(u,z+.84,H+.86),.88)
          block(u,z,H+1.3,.17,.92,.07,trim)
        }
        block(u,v+1.26,H+1.3,.17,.92,.07,trim)
        hip(u-2.4,u+.3,v-1.59,v+1.59,H+1.76,bay?.96:.45)
      }
      function garden(u,v,h,w,d,l,color){
        const [a,k]=point(u,v)
        block(u,v,ground(a,k)-y+h,w,d,l,color)
      }
      const run=bay?9.78:8.05
      for(let k=0;k<10;k++)garden(face+(k+.5)*run/10,door,.052,run/10-.009,.115,1.4,"#ae9e8a")
      // Existing rear lane continues between both front gardens to Benvenue.
      if(!bay)for(let k=0;k<14;k++){
        const u=F-1.6+k*.72
        garden(u,N-1.98,.049,.715,.11,2.94,k%3?"#958e83":"#928a7e")
      }
      if(bay)for(let i=0;i<16;i++){
        const v=N+.68+i*.53
        for(let j=0;j<5;j++){
          const angle=2.4*j+i,h=.25+.22*(1+Math.cos(i*2+j))+.09*j
          garden(F+3.65+.42*Math.sin(angle),v+.3*Math.cos(angle),h/2,.38,h,.38,
            ["#485c2d","#677937","#78853a","#505e23","#805034"][j])
        }
      }
      for(let k=0;k<15;k++){
        const v=N+.4+k*(S-N-.8)/14
        if(Math.abs(v-door)<1.32)continue
        garden(F+2.15,v,.02,2.1,.09,.72,"#564637")
        for(let j=0;j<3;j++){
          const h=.43+.21*Math.sin(k*4+j)+.28*j
          garden(F+1.5+j*.56,v+.12*Math.sin(j+k),h/2,.69,h,.72,["#405433","#68783a","#526334"][(j+k)%3])
        }
      }
      if(!bay)for(let k=0;k<19;k++){
        const v=N+3.1+k*.36
        garden(F+3.61,v,.81,.1,1.62,.345,k%2?"#503c36":"#59413a")
      }
    }
    replaceDefault(cell,h,{id:"benvenue-"+id,height:H,draw,blockedAt})
  }
}
