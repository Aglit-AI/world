// Spruce Street, OSM contributors. May 2022 street imagery and aerial.
// 1729 screened by planting. Levels, rear bays, colors and stairs inferred.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [way,u,v,D,W] of [[826209363,2342.1,3717.5,27.2,9.6],[826209364,2347.5,3685.5,10,12.6]]){
  const apt=way===826209363,a=.078,c=Math.cos(a),s=Math.sin(a),H=apt?7.4:6.3
  const X=(i-frame.ox+u/4096)*frame.span,Z=(j-frame.oz+v/4096)*frame.span
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const r=h.rim[0].map(p=>local(...p)),x=r.map(p=>p[0]),z=r.map(p=>p[1])
   if(Math.abs(Math.min(...x))<1.4&&Math.abs(Math.min(...z))<1.4&&
      Math.abs(Math.max(...x)-D)<1.6&&Math.abs(Math.max(...z)-W)<1.6)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
     h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
     h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
     h.doors?.length||h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const door=apt?3.1:4.7
  const wings=apt?[[0,0,5.2,W],[5.2,0,13.5,5.8],[13.5,0,D,W]]:[[0,0,D,W]]
  function blockedAt(x,z){
   const [d,t]=local(x,z)
   if(d<0)return apt?d>=-6.7&&d<-.25&&t>=0&&t<=W:
    d>=-7.8&&d<-.45&&[3.45,5.95].some(k=>Math.abs(t-k)<.17)
   if(d<.76&&Math.abs(t-door)<.65)return false
   return wings.some(([l,n,r,b])=>d>=l&&d<=r&&t>=n&&t<=b)
  }
  function draw(b,{box,tri,ground}){
   const Y=b.base,wall=apt?'#e4d9c4':'#bba48b',trim='#f5ebd6',roof=apt?'#484955':'#804e40'
   const P=(d,y,t)=>[X+c*d+s*t,Y+y,Z-s*d+c*t]
   const grade=(d,t)=>{const [x,,z]=P(d,0,t);return ground(x,z)-Y}
   const B=(d,y,t,w,h,l,col)=>box(...P(d,y,t),w,h,l,a,col)
   for(let [l,n,r,end] of wings){
    l-=.32;r+=.32;n-=.32;end+=.32
    const span=Math.min(r-l,end-n)/2,peak=H+span*.34
    let A=P(l,H,n),F=P(r,H,n),C=P(r,H,end),E=P(l,H,end)
    let L=P(l+span,peak,n+span),R=P(r-span,peak,end-span)
    if(r-l<end-n){[A,F,C,E]=[E,A,F,C];[L,R]=[R,L]}
    tri(A,L,R,roof,true);tri(A,R,F,roof,true);tri(F,R,C,apt?'#55515a':'#754237',true)
    tri(C,R,L,roof,true);tri(C,L,E,roof,true);tri(E,L,A,apt?'#535562':'#935f49',true)
    B((l+r)/2,H-.09,(n+end)/2,r-l,.18,end-n,'#64574c')
   }
   function face(d,t,len,dir,out,entry=false){
    const slab=(p,y,w,h,col,offset=0,depth=.16)=>{
     if(dir)B(d+out*offset,y,t+p,depth,h,w,col)
     else B(d+p,y,t+out*offset,w,h,depth,col)
    }
    const low=Math.min(-.25,grade(d,t)-.25,grade(d+(dir?0:len),t+(dir?len:0))-.25)
    const panel=(start,end)=>slab((start+end)/2,(low+H)/2,end-start,H-low,wall)
    if(entry){
     panel(0,door-.76);panel(door+.76,len)
     slab(door,(H+2.45)/2,1.52,H-2.45,wall)
     slab(door,1.23,1.52,2.46,'#4a3930',-.76)
     for(const k of [-1,1])slab(door+k*.74,1.22,.08,2.44,trim,-.35,.78)
     slab(door,1.64,.98,1.12,'#43575b',-.65)
     slab(door,2.49,1.94,.12,trim,.24,.68)
    }else panel(0,len)
    const count=Math.max(1,Math.floor(len/2.7))
    for(let k=0;k<count;k++)for(let f=0;f<2;f++){
     const p=(k+.5)*len/count,y=(apt?1.96:1.62)+f*(apt?3.35:3.02)
     if(entry&&!f&&Math.abs(p-door)<1.55)continue
     slab(p,y,1.24,1.84,'#685f54',.1,.07)
     slab(p,y,1.1,1.69,(k+f)%2?'#687c82':'#536672',.15,.05)
     slab(p,y,.045,1.7,trim,.19,.04);slab(p,y+.49,1.1,.045,trim,.19,.04)
     slab(p,y-.94,1.39,.09,trim,.17,.25)
    }
    slab(len/2,H-.27,len,.13,trim,.11)
   }
   face(0,0,W,true,-1,true);face(D,0,W,true,1);face(0,0,D,false,-1)
   if(apt){
    face(0,W,5.2,false,1);face(5.2,5.8,8.3,false,1);face(13.5,W,D-13.5,false,1)
    face(5.2,5.8,W-5.8,true,1);face(13.5,5.8,W-5.8,true,-1)
    const street=grade(-6.7,W/2),deck=street+3.1
    B(-3.47,street+1.45,W/2,6.44,3.3,W,wall)
    for(const [t,width] of [[3.06,5.2],[8,2.65]]){
     B(-6.73,street+1.3,t,.12,2.62,width,'#6f6053')
     const bays=width>4?6:3
     for(let row=0;row<4;row++)for(let k=0;k<bays;k++){
      const q=t+width*((k+.5)/bays-.5)
      B(-6.82,street+.33+row*.62,q,.09,.59,width/bays-.025,'#c3b59e')
      B(-6.88,street+.33+row*.62,q,.05,.43,width/bays-.16,'#d7cab3')
     }
    }
    for(let k=0;k<=42;k++)B(-6.59,deck+.42,W*k/42,.095,.84,.08,'#95816c')
    B(-6.59,deck+.88,W/2,.18,.12,W,'#786452')
    for(let k=0;k<15;k++){
     const d=-6.6+.37*k,y=street+(k+1)*.19
     B(d,y-.09,W+.86,.38,.18,1.42,'#b7aa96')
     B(d,y+.8,W+1.51,.38,.06,.06,trim)
     if(k%3===0)B(d,y+.4,W+1.51,.06,.8,.06,trim)
    }
   }else{
    face(0,W,D,false,1)
    const start=grade(-7.7,door)
    for(let k=0;k<16;k++){
     const d=-7.5+k*.48,y=start*(1-(k+1)/16)
     B(d,y-.09,door,.49,.18,2.32,'#ad9d87')
     for(const t of [3.45,5.95])B(d,y+.14,t,.49,.83,.31,'#ac9077')
    }
    B(-5.2,grade(-5.2,1.4),1.4,5,.09,3.2,'#b9afa0')
    function tuft(d,y,t,r,k){
     const top=P(d,y+r,t),base=P(d,y-.4*r,t)
     for(let n=0;n<7;n++){
      const tip=q=>P(d+Math.cos(q)*r,y+.13*r*Math.sin(q*3),t+Math.sin(q)*r)
      const A=tip(n*2*Math.PI/7),C=tip((n+1)*2*Math.PI/7)
      tri(top,C,A,['#536834','#40592f','#687b42'][(n+k)%3]);tri(base,A,C,'#354627')
     }
    }
    for(let k=0;k<14;k++){
     const d=-7+.42*k,t=6.9+(k%3)*1.45
     tuft(d,grade(d,t)+.43,t,.83,k)
    }
    for(const [d,t,height] of [[-2.5,1.8,5.3],[-4,8.4,6.4],[-1.2,11,7.2]]){
     const g=grade(d,t)
     B(d,g+height*.37,t,.26,height*.8,.26,'#604934')
     for(let k=0;k<23;k++){
      const angle=k*2.4,r=1.72-.05*k
      const x=d+r*Math.cos(angle),z=t+r*Math.sin(angle),y=g+height*.53+k*.13
      tri(P(d-.09,y-1,t),P(d+.09,y-1,t),P(x,y,z),'#604934')
      tuft(x,y,z,1.12+.22*Math.sin(k),k)
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'spruce-'+way,height:H,draw,blockedAt})
 }
}
