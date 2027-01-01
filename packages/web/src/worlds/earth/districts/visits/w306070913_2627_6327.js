// OSM contributors ODbL ways 306070913 and 306070908. Esri World Imagery,
// Google Street View 2312 Durant March 2025. Rear fenestration, levels,
// porch depths and planting heights estimated. Local coordinates east/south.
import {replaceDefault,installed} from '../outline.js'
function eligible(h){
  return !installed(h)&&!h.hidden&&!h.lift&&!h.tiered&&
    !h.owner&&!h.reserved&&!h.claimed&&!h.entry&&!h.entryId&&!h.arrivalDoor&&
    !h.doors?.length&&!h.plan&&!h.part&&!h.planOnly&&!h.model&&!h.draw&&
    !h.profile&&!h.edited&&!h.reviewedShell&&!h.surveyHeight&&!h.colonnade&&
    !h.mappedCanopy&&!h.mappedPost&&!h.reconstruction&&!h.roofHeight&&
    (!h.shape||h.shape==='flat')&&h.rim?.length===1&&
    [h.coverageTier,h.detailTier].every(t=>t==null||t===4)
}

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,W,D] of [[306070913,37.8671058,-122.262976,11.9,17.9],[306070908,37.8671756,-122.2628146,11.58,21.7]]){
  const [x,z]=frame.position(lat,lon),E=way===306070908,C=.9893,S=-.146
  const local=([a,b])=>[(a-x)*C+(b-z)*S,(b-z)*C-(a-x)*S]
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(!eligible(h))continue
   const r=h.rim[0].map(local),xs=r.map(p=>p[0]),ds=r.map(p=>p[1])
   if(Math.abs(Math.max(...xs)-W)<1.6&&Math.abs(Math.min(...xs)-(E?0:-3.8))<1.7&&
      Math.abs(Math.min(...ds)+(E?0:2.3))<1.6&&Math.abs(Math.max(...ds)-(E?D:25.2))<2)
     matches.push({cell,h,r})
  }
  if(matches.length!==1)continue
  const {cell,h,r}=matches[0],door=E?1.05:3.2,H=E?8.35:9.15
  function blockedAt(a,b){
   const [u,v]=local([a,b])
   if(Math.abs(u-door)<.81&&v<2.15)return false
   let hit=false
   for(let k=0,l=r.length-1;k<r.length;l=k++){
    const [p,q]=r[k],[m,n]=r[l]
    if((q>v)!==(n>v)&&u<p+(m-p)*(v-q)/(n-q))hit=!hit
   }
   return hit
  }
  const host=replaceDefault(cell,h,{id:'durant-homes/'+way,height:H,draw,blockedAt})
  host.pitched=true
  host.levels=2
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(x,z),yaw=-Math.atan2(S,C)
   const wall=E?'#49352f':'#e6e0ce',trim=E?'#e4d6b8':'#faf0da',band=E?'#302624':'#853c36'
   const glass='#3d515b',roof=E?'#544f4a':'#565761',stone='#89837c'
   const pt=(u,v,y)=>[x+C*u-S*v,Y+y,z+S*u+C*v]
   const B=(u,v,y,w,d,h,c,a=0)=>box(...pt(u,v,y),w,h,d,yaw+a,c)
   function span(l,t,v,y,h,c=wall,d=.16){if(t>l)B((t+l)/2,v,y,(t-l),d,h,c)}
   function windowAt(u,v,y,w,h,a=0){
    const f=(s,q,k,width,depth,height,col)=>B(u+s*Math.cos(a)+q*Math.sin(a),v-s*Math.sin(a)+q*Math.cos(a),y+k,width,depth,height,col,a)
    f(0,0,0,w+.17,.15,h+.18,trim)
    f(0,-.084,0,w,.07,h,glass)
    f(0,-.13,.08,w,.07,.065,trim)
    f(0,-.14,-h/2,w+.29,.22,.095,trim)
    for(let k=-1;k<=1;k++)f(k*w/4,-.13,h*.3,.032,.05,h*.4,trim)
   }
   function hip(l,t,v,d,y,h){
    const a=pt(l,v,y),b=pt(t,v,y),c=pt(t,d,y),e=pt(l,d,y)
    const inset=Math.min((t-l)*.44,(d-v)*.43)
    const p=pt((l+t)/2,v+inset,y+h),q=pt((l+t)/2,d-inset,y+h)
    tri(a,p,b,roof,true);quad(b,p,q,c,'#494952',true)
    tri(c,q,e,roof,true);quad(e,q,p,a,'#66656a',true)
    B((l+t)/2,(v+d)/2,y-.09,t-l,d-v,.18,trim)
   }
   const end=E?D:17.8
   for(const side of [0,W]){
    B(side,end/2,H/2,.18,end,H,wall)
    const a=side? -Math.PI/2:Math.PI/2
    for(let n=0;n<5;n++)for(const y of [3,H-1.84])
      windowAt(side+(side?.12:-.12),3+n*(end-5)/5,y,1.03,1.65,a)
   }
   span(0,W,end,H/2,H)
   for(const y of [3,H-1.84])for(const u of [2,5.9,9.7])windowAt(u,end+.13,y,1.25,1.64,Math.PI)
   span(0,door-.88,0,2.3,4.6);span(door+.88,W,0,2.3,4.6)
   span(0,W,0,(H+4.6)/2,H-4.6)
   for(const s of [-1,1]){
    B(door+s*.89,.84,2.3,.12,1.8,4.6,wall)
    B(door+s*1.02,-.82,3.06,.17,.17,3.13,trim)
    B(door+s*1.02,-1.79,1.05,.17,1.9,.43,trim)
   }
   B(door,1.8,2.96,1.65,.18,2.96,'#492f24')
   B(door,1.68,3.19,.84,.09,1.47,glass)
   B(door,.49,1.44,2.05,2.82,.15,stone)
   for(let k=0;k<9;k++)B(door,-2.99+k*.26,(k+1)*.084,1.9,.27,(k+1)*.168,trim)
   B(door,-.71,4.6,2.65,1.65,.25,band)
   for(const y of [4.65,H-.34])B(W/2,-.1,y,W+.15,.23,.15,band)
   hip(-.42,W+.42,-.46,end+.34,H,E?3.04:3.75)
   if(E){
    // Narrow shadow lines at the laps, interrupted by the porch.
    for(let k=1;k<35;k++){
     const y=k*.235
     span(y<4.6?2.05:0,W,-.097,y,.035,'#765445',.05)
    }
    for(const u of [3.02,8.84])windowAt(u,-.16,6.53,1.46,1.93)
    for(const u of [2.96,4.77,8.68,9.48,10.28])windowAt(u,-.15,3.08,.64,1.53)
    windowAt(3.87,-.16,3.08,1.05,1.52)
    B(5.85,1.53,H+.78,3,2.34,1.52,wall)
    windowAt(5.85,.28,H+.8,2.18,.92)
    hip(4.13,7.57,.06,3.34,H+1.53,.59)
    B(9.38,6,H+1.5,.73,.86,3.7,'#814938')
    for(let k=0;k<20;k++)B(.17+k*.59,-.29,H-.28,.09,.59,.21,trim)
   }else{
    B(2.83,.62,H+1,5.58,1.46,2.03,wall)
    const p=pt(2.83,-.34,H+4.72),l=pt(-.39,-.34,H+1.85),t=pt(6.05,-.34,H+1.85)
    tri(l,p,t,wall,true)
    for(const side of [-1,1]){
     const rake=(dx,dy,w,c)=>quad(pt(2.83,-.39,H+dy),pt(2.83+side*dx,-.39,H+1.86),
       pt(2.83+side*dx,-.39,H+1.86-w),pt(2.83,-.39,H+dy-w),c,true)
     rake(3.25,4.75,.23,roof)
     rake(2.74,4.29,.13,band)
     rake(2.45,4.02,.16,trim)
    }
    B(2.83,-.43,H+1.88,5.7,.19,.14,band)
    B(2.83,-.43,H+2.71,.48,.13,.48,band)
    B(2.83,-.52,H+2.71,.28,.08,.28,glass)
    for(const [a,u] of [[l,-.39],[t,6.05]])quad(a,p,pt(2.83,6,H+4.72),pt(u,6,H+1.85),roof,true)
    for(const u of [2,2.84,3.68])windowAt(u,-.21,H+.91,.69,1.43)
    for(const u of [2.81,5.3])windowAt(u,-.14,7.22,.98,1.97)
    for(const u of [.62,1.36,5.39,11.34])windowAt(u,-.14,3.06,.66,1.85)
    for(let k=0;k<40;k++)if(k*.22>4.65)B(W/2,-.09,k*.22,W,.035,.023,'#bfb6a7')
    const bay=(k,y,R=2.55)=>pt(8.67+R*Math.cos(k*Math.PI/12),-.03-R*Math.sin(k*Math.PI/12),y)
    for(let k=0;k<12;k++){
     const strip=(y,h,r,c)=>quad(bay(k,y,r),bay(k+1,y,r),bay(k+1,y+h,r),bay(k,y+h,r),c,true)
     strip(0,H,2.55,wall)
     for(const y of [1.31,4.64,8.48,8.86])strip(y,.15,2.64,band)
     tri(bay(k,H,2.82),bay(k+1,H,2.82),pt(8.67,0,H+2.56),roof,true)
    }
    for(const k of [2,6,10]){
     const a=k*Math.PI/12
     for(const y of [3.05,6.86])windowAt(8.67+2.59*Math.cos(a),-2.59*Math.sin(a),y,.93,2.16,a-Math.PI/2)
    }
    B(.79,21.44,1.93,9.07,7.29,3.86,wall)
    B(.79,21.44,3.98,9.38,7.5,.24,roof)
    B(8.7,13,H+.81,1.27,5.8,1.16,stone)
   }
   function bed(u,v,w,d,c){
    const [a,,b]=pt(u,v,0)
    box(a,ground(a,b)-.02,b,w,.14,d,yaw,c)
   }
   const depth=E?5.36:10.4
   bed(W/2,-depth/2,W-.06,depth,'#93834f')
   bed(door,-(depth+3)/2,1.67,depth-3,'#b8aca0')
   if(E){
    bed(-1.47,5,2.66,20.75,'#938d86')
    for(let k=0;k<45;k++){
     const u=k*.255
     if(Math.abs(u-door)>1)B(u,-5.23,.83,.039,.045,1.66,'#302e2e')
    }
    for(const y of [.18,1.45])span(2.08,W,-5.23,y,.052,'#302e2e',.07)
   }
   function shrub(u,v,h){
    const [a,,b]=pt(u,v,0),y=ground(a,b)-Y
    for(let k=0;k<9;k++){
     const leaf=j=>pt(u+.59*Math.cos(j*.698),v+.54*Math.sin(j*.698),y+h*(.56+.1*Math.sin(j*4)))
     const col=['#465831','#344729','#65713c'][k%3]
     quad(leaf(k),leaf(k+1),pt(u+.31,v,y+h),pt(u-.25,v,y+h*.92),col,true)
     tri(leaf(k),leaf(k+1),pt(u,v,y),col,true)
    }
   }
   for(let k=0;k<9;k++)shrub(E?6+k*.65:5+k*.72,E?-1.03:-3.22,1.1+.31*Math.sin(k*4))
   if(!E){
    for(let k=0;k<11;k++)shrub(-.87,k-9,1.52)
    for(const u of [.6,9.35,9.96]){
     const h=u===.6?5.9:u<9.5?4.85:4.1
     B(u,-3.5,h/2,.13,.13,h,'#624630')
     for(let k=0;k<32;k++){
      const a=k*2.4,R=.52+.36*Math.sin(k)
      tri(pt(u,-3.5,h),pt(u+.19*Math.cos(a+.8),-3.5+.19*Math.sin(a+.8),h+.39),pt(u+R*Math.cos(a),-3.5+R*Math.sin(a),h+.94*Math.cos(k*3)),k%2?'#48552b':'#778042',true)
     }
    }
   }
  }
 }
}
