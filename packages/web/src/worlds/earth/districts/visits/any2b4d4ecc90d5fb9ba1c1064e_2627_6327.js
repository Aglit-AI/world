// OSM contributors (ODbL) way 320914062. Channing, March 2025 street and aerial.
// Inferred heights, side and rear sash spacing, roof vents and planting.
// Leave the adjacent Logan Park phases and public street layer intact.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const hits=[], unit=frame.span/4096
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const u=h.rim[0].map(([x])=>x/unit+(frame.ox-i)*4096)
    const v=h.rim[0].map(([,z])=>z/unit+(frame.oz-j)*4096)
    if(Math.max(Math.abs(Math.min(...u)-1749),Math.abs(Math.max(...u)-1790),
      Math.abs(Math.min(...v)-2070),Math.abs(Math.max(...v)-2143))<2.2)hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.front?.entrance!=null||h.styleInfo?.spec||h.doors?.length||
    h.outlets?.length||h.physicsDoors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'hidden lift tiered owner claimed reserved entry entryId arrivalDoor plan part planOnly model draw profile edited reviewedShell surveyHeight colonnade mappedPost mappedCanopy reconstruction residence anchor mappedEntry'.split(' ').some(k=>h[k]))return
  const yaw=.146,c=Math.cos(yaw),s=Math.sin(yaw)
  const xs=h.rim[0].map(([x,z])=>c*x-s*z),zs=h.rim[0].map(([x,z])=>s*x+c*z)
  const L=Math.min(...xs),F=Math.max(...zs),W=Math.max(...xs)-L,D=F-Math.min(...zs)
  if(W<13||W>17||D<31||D>37)return
  const m=W/2,H=12.4,r=W/5,half=r/2
  const strips=[[0,10.4,0],[10.4,12.3,3.4],[12.3,D-11.1,0],[D-11.1,D-9.1,3.4],[D-9.1,D,0]]
  function blockedAt(x,z){
    const a=c*x-s*z-L,d=F-s*x-c*z,t=Math.abs(a-m)
    if(Math.hypot(a-W+.65,d+4.18)<.28||Math.hypot(a+1,d-1)<.27)return true
    if(d<0)return d> -2.8&&Math.abs(t-1.24)<.16
    if(d>D+.1||t>m+.1)return false
    if(t<half)return (Math.abs(d-1.85)<.14&&t>.78)||(d<1.9&&t>half-.15)||Math.abs(d-D)<.14
    if(d<.9)return d>.12+.68*Math.pow((a%r-half)/half,2)
    return strips.some(([p,q,k])=>d>=p-.1&&d<=q+.1&&t>=m-k-.14&&
      (t<=m-k+.14||k>0&&(Math.abs(d-p)<.14||Math.abs(d-q)<.14)||Math.abs(d-D)<.14))
  }
  function draw(b,{box,ground,tri,quad,glassSheet}){
    const X=L*c+F*s,Z=F*c-L*s,Y=b.base??ground(X,Z)
    const P=(x,y,d)=>[X+x*c-d*s,Y+y,Z-x*s-d*c]
    const put=(x,y,d,w,h,l,col,angle=0)=>box(...P(x,y,d),w,h,l,yaw+angle,col)
    const trim='#f5f0dd',wall='#b7bfc1',blue='#425569',red='#542f38',iron='#303339'
    // Facade-local coordinates along a straight run, including each bow facet.
    function run(x,d,angle){
      const ca=Math.cos(angle),sa=Math.sin(angle)
      const at=(u,y)=>P(x+u*ca,y,d+u*sa)
      function strip(lo,hi,bottom,top,color=wall,depth=.18){
        if(hi-lo<.001||top-bottom<.001)return
        const u=(lo+hi)/2
        put(x+u*ca,(bottom+top)/2,d+u*sa,hi-lo,top-bottom,depth,color,angle)
      }
      function sash(lo,hi,sill,head,edge=.06){
        strip(lo,lo+edge,sill,head,trim,.23)
        strip(hi-edge,hi,sill,head,trim,.23)
        const l=lo+edge,h=hi-edge
        strip(l,h,sill,sill+.075,trim,.25)
        strip(l,h,head-.075,head,trim,.22)
        strip(l,h,(sill+head)/2,(sill+head)/2+.045,trim,.09)
        glassSheet(at(l,sill+.075),at(h,sill+.075),head-sill-.15)
      }
      return {strip,sash}
    }
    function elevation(x,d,angle,length,step,first){
      const {strip,sash}=run(x,d,angle)
      let left=0
      for(let u=first;u+.71<length;u+=step){
        strip(left,u-.64,-1.2,H)
        let bottom=-1.2
        for(const center of [3.15,6.57,9.99]){
          strip(u-.64,u+.64,bottom,center-.96)
          sash(u-.64,u+.64,center-.96,center+.96)
          bottom=center+.96
        }
        strip(u-.64,u+.64,bottom,H)
        left=u+.64
      }
      strip(left,length,-1.2,H)
    }
    for(const [p,q,k] of strips){
      const a=p||.79
      put(m,H,(a+q)/2,W-2*k,.25,q-a,'#878991')
      for(const level of [0,1.62,5.04,8.46]){
        const start=!p&&level<=1.62?1.85:a
        put(m,level-.09,(start+q)/2,W-2*k,.18,q-start,'#ad9981')
      }
      for(const side of [0,W]){
        const x=side?W-k:k
        elevation(x,a,Math.PI/2,q-a,3.2,1.45)
        put(x,H+.16,(a+q)/2,.22,.4,q-a,trim)
        if(k)for(const d of [p,q])put(side?W-k/2:k/2,5.6,d,k,13.6,.16,wall)
      }
    }
    elevation(0,D,0,W,2.7,1.3)
    for(const d of [6,17,25])put(m,H+.31,d,2.4,.45,1.45,'#c6c6bc')
    put(m,11.9,.58,W,1.05,.68,wall)
    for(const [y,h,d,col] of [[11.65,.2,.1,blue],[12.14,.19,0,red],[12.39,.16,-.12,trim]])put(m,y,d,W+.38,h,.58,col)
    for(let x=.12;x<W;x+=.42)put(x,12.1,-.12,.15,.31,.39,trim)
    for(const n of [0,1,3,4]){
      const center=(n+.5)*r
      const cuts=[-1,-.85,-.29,.29,.85,1]
      for(let k=-2;k<=2;k++){
        const lo=cuts[k+2],hi=cuts[k+3],u=(lo+hi)/2,span=half*(hi-lo)
        const x=center+half*u,d=.13+.33*(lo*lo+hi*hi),angle=Math.atan(1.32*u/half)
        const width=span/Math.cos(angle)
        const {sash}=run(x,d,angle)
        const panel=(y,h,col,out=0,w=width+.08+out*.45)=>put(x+out*Math.sin(angle),y,d-out*Math.cos(angle),w,h,.16,col,angle)
        panel(.21,2.86,blue)
        if(k===0)panel(.65,.55,iron,.04,width*.8)
        for(let f=0;f<3;f++){
          const y=1.62+3.42*f
          if(Math.abs(k)!==1)panel(y+1.71,3.42,wall)
          else{
            panel(y+.41,.82,wall)
            panel(y+3.21,.42,wall)
            sash(-width/2,width/2,y+.82,y+3,.072)
          }
          panel(y+.37,.66,blue,.045)
          panel(y+.14,.12,red,.08)
          panel(y+.76,.12,trim,.1)
          panel(y+3.14,.25,red,.05)
          panel(y+3.34,.19,trim,.15)
          panel(y+3.45,.08,trim,.2)
          put(x,y-.09,(d+1.9)/2,span,.18,1.9-d,'#ad9981')
          if(f===2)put(x,H-.1,(d+1)/2,span,.2,1-d,'#878991')
        }
      }
    }
    for(const side of [-1,1]){
      put(m+side*half,5.4,1.24,.17,12.8,1.5,wall)
      put(m+side*(half+.78)/2,2.1,1.85,half-.78,4.5,.18,blue)
      put(m+side*.81,2.84,1.73,.11,2.64,.18,red)
    }
    const centerRun=run(m,.84,0)
    for(const [l,h] of [[-half,-1.17],[-.11,.11],[1.17,half]])centerRun.strip(l,h,4.38,11.58)
    for(const dx of [-.64,.64]){
      const l=dx-.53,h=dx+.53
      centerRun.strip(l,h,4.38,5.15)
      centerRun.strip(l,h,7.32,8.57)
      centerRun.strip(l,h,10.74,11.58)
      for(const sill of [5.15,8.57])centerRun.sash(l,h,sill,sill+2.17)
    }
    put(m,4.36,1.28,r,.39,1.28,blue)
    put(m,1.48,1.06,r,.29,2.22,'#adaba4')
    put(m-.72,2.83,2.52,1.53,2.5,.12,red,1.48)
    for(let n=0;n<10;n++){
      const d=-2.72+n*.28,y=.162*(n+1)
      put(m,y-.1,d,2.36,.2,.29,'#bfbcb5')
      for(const side of [-1,1]){
        put(m+side*1.25,y-.5,d,.28,2.04,.29,red)
        put(m+side*1.1,y+.45,d,.045,.91,.055,iron)
        put(m+side*1.1,y+.92,d,.065,.08,.32,iron)
      }
    }
    for(const y of [5,8.42]){
      put(m,y,.12,r,.14,1.45,y===5?trim:iron)
      for(let x=-half;x<=half;x+=.155)put(m+x,y+.51,-.59,.036,1,.04,iron)
      put(m,y+1,-.59,r,.06,.07,iron)
      for(const side of [-1,1])put(m+side*half,y+1,.1,.05,.05,1.4,iron)
    }
    for(let n=0;n<14;n++)put(m-.58,5+n*.25,-.22,.58,.05,.14,iron)
    // Small painted address above the entry, confirmed on the lintel.
    const strokes=[[0,1,1,0],[1,.5,0,1],[1,-.5,0,1],[0,-1,1,0],[-1,-.5,0,1],[-1,.5,0,1],[0,0,1,0]]
    ;['01643','012345','01623','05623'].forEach((digits,n)=>{
      for(const k of digits){
        const [x,y,w,h]=strokes[k]
        put(m+(n-1.5)*.19+x*.06,4.56+y*.115,.66,w*.12+.025,h*.115+.025,.04,iron)
      }
    })
    const grade=(x,d)=>{const [a,,z]=P(x,0,d);return ground(a,z)-Y}
    for(let x=.5;x<W;x++)put(x,grade(x,-2.2)+.035,-2.2,1.01,.075,4.55,'#b9b6a8')
    // Two curb silhouettes, scale and branching inferred from the street photo.
    function streetTree(x,d,evergreen){
      const y=grade(x,d)
      const point=(a,k,r)=>P(a[0]+r*Math.cos(k),a[1],a[2]+r*Math.sin(k))
      function limb(a,b,r,t){
        for(let j=0;j<7;j++){
          const k=j*2*Math.PI/7,l=(j+1)*2*Math.PI/7
          quad(point(a,k,r),point(a,l,r),point(b,l,t),point(b,k,t),j%2?'#614f40':'#524539',true)
        }
      }
      const foot=[x,y-.16,d],base=[x,y+.47,d],fork=[x+.16,y+2.35,d]
      limb(foot,base,.41,.24);limb(base,fork,.24,.18)
      const palette=evergreen?['#41542c','#596e36','#6a8041']:['#594a33','#725a39','#697038']
      for(let n=0;n<13;n++){
        const a=n*2.4,u=Math.cos(a),v=Math.sin(a),r=evergreen?1.6-.08*n:2.34-.09*n
        const joint=[x+.16+u*r*.5,y+3.05+n*(evergreen?.54:.22),d+v*r*.5]
        limb(fork,joint,.094,.052)
        for(let j=-1;j<=1;j++){
          const tip=[joint[0]+u*r*.55-v*j*.61,joint[1]+.7+.28*j,joint[2]+v*r*.55+u*j*.61]
          limb(joint,tip,.049,.015)
          for(let k=0;k<18;k++){
            const angle=k*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
            const [a,b,e]=tip,h=b+(k%5)*.3
            tri(P(a-.36*dz,h-.32,e+.36*dx),P(a+.36*dz,h-.32,e-.36*dx),
              P(a+dx*(.66+k%4*.14),h+(evergreen?.72:.24),e+dz*.85),palette[(k+n)%3],true)
          }
        }
      }
    }
    streetTree(-1,1,true)
    streetTree(W-.65,-4.18,false)
    for(const x of [1.7,W-1.3]){
      const d=-3.04,y=grade(x,d)
      put(x,y+.1,d,1.6,.21,.73,'#675743')
      for(let n=0;n<84;n++){
        const a=n*2.4,u=x+.71*Math.sin(a),v=d+.29*Math.cos(n*.74)
        tri(P(u-.055,y+.2,v),P(u+.055,y+.2,v),P(u+.14*Math.cos(a),y+.45+n%7*.056,v+.13*Math.sin(a)),['#637336','#829349','#495d34','#925733'][n%4],true)
      }
    }
  }
  replaceDefault(cell,h,{id:'channing/320914062',height:H,draw,blockedAt})
}
