// OSM ways 306071491 and 669472491. Google aerial and 2025 Haste/Dwight panoramas.
// Inferred side bays, heights, porch depths, planting and roof equipment.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [306071491,[[654097,625039],[654328,623234],[647569,621848],[647338,623654]]],
 [669472491,[[654000,626641],[654111,625711],[653295,625555],[653184,626485]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,anchors] of sites){
  const hall=id===306071491,H=hall?12.4:5.45
  const [a,b,c,d]=anchors.map(([u,v])=>frame.position(37.8+u/1e7,-122.2-v/1e7))
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),C=(b[0]-a[0])/L,S=(b[1]-a[1])/L
  const local=([x,z])=>[(x-a[0])*C+(z-a[1])*S,(z-a[1])*C-(x-a[0])*S]
  const D=local(d)[1],matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(!r||![a,b,c,d].every(([u,v])=>r.some(([x,z])=>Math.hypot(x-u,z-v)<1.05)))continue
   if(r.map(local).every(([x,z])=>x>=-3.6&&x<=L+2.5&&z>=-1.1&&z<=D+1.1))matches.push({cell,h})
  }
  if(matches.length!==1)continue
  const [{cell,h}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
    h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.entry||h.claimed||h.reserved||h.reconstruction||h.arrivalDoor||h.front?.entrance!=null||
    h.doors?.length||h.physicsDoors?.length||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rim.length!==1)continue
  const door=hall?L/2:L*.29,gap=hall?1.16:.67
  function blockedAt(x,z){
   const [u,v]=local([x,z])
   if(u<-.15||u>L+.15||v<-.15||v>D+.15)return false
   return u<.15||u>L-.15||(v<.15&&Math.abs(u-door)>gap)||(v>D-.15&&(!hall||Math.abs(u-door)>gap))
  }
  function draw(B,{box,tri,ground}){
   const base=B.base??ground(B.x,B.z),yaw=-Math.atan2(S,C)
   const pt=(x,y,z)=>[a[0]+x*C-z*S,base+y,a[1]+x*S+z*C]
   const put=(x,y,z,w,t,r,col,ang=0)=>box(...pt(x,y,z),w,t,r,yaw+ang,col)
   const wall=hall?'#ded7c6':'#30313d',trim='#eeeae0',metal='#494a51',glass='#536475'
   put(L/2,-.09,D/2,L,.18,D,'#948e86')
   for(const side of [0,L]){
    put(side,H/2-.38,D/2,.22,H+.76,D,wall)
    for(let k=1;k<=(hall?22:3);k++)for(let f=0;f<(hall?4:2);f++){
     const z=D*(k-.5)/(hall?22:3),y=1.55+f*(hall?3.1:2.58)
     put(side,y,z,.29,1.56,1.47,trim)
     put(side,y,z,.32,1.4,1.31,glass)
     put(side,y,z,.35,.055,1.35,metal)
    }
   }
   for(const back of [false,true]){
    const face=(x,y,q,w,t,r,col)=>put(x,y,back?D+q:-q,w,t,r,col)
    const band=(l,r,y,t)=>face((l+r)/2,y,0,r-l,t,.23,wall)
    const pane=(x,y,w,n)=>{
     face(x,y,.14,w,1.53,.09,trim)
     face(x,y,.2,w-.14,1.39,.045,glass)
     for(let k=1;k<n;k++)face(x-w/2+w*k/n,y,.24,.07,1.43,.055,trim)
     face(x,y,.24,w,.06,.05,trim)
    }
    // Sample grade along both approaches to keep the path and planting on the slope.
    if(hall||!back){
     const yard=(x,q,y,w,t,r,col)=>{
      const z=back?D+q:-q,[u,,v]=pt(x,0,z)
      const grade=ground(u,v)-base
      put(x,grade+y,z,w,t,r,col)
     }
     for(let k=0;k<8;k++)yard(door,1.2+k*.42,-.025,2*gap+.35,.09,.44,'#b3aaa0')
     if(hall){
      for(const side of [-1,1]){
       const x=door+side*4.7
       for(let k=0;k<8;k++)yard(x,.5+k*.5,-.05,5.8,.12,.51,back?'#a39b64':'#78804d')
       const tree=back?side>0:side<0
       const size=tree?(back?1.42:1.12):.34
       const center=back?D+2.6:-2.6,[tx,,tz]=pt(x,0,center)
       const foot=ground(tx,tz)-base
       const at=(u,y,v)=>pt(x+size*u,foot+size*y,center+size*v)
       // Tapered limbs with staggered attachments and a flared base.
       function wood(p,q,r,t){
        const [a,b,c]=p,[d,e,f]=q
        const ring=(u,y,v,w,i)=>at(u+w*Math.cos(i),y,v+w*Math.sin(i))
        for(let k=0;k<5;k++){
         const i=k*Math.PI*.4,j=(k+1)*Math.PI*.4
         const A=ring(a,b,c,r,i),B=ring(a,b,c,r,j),E=ring(d,e,f,t,i),F=ring(d,e,f,t,j)
         tri(A,E,B,'#55463c');tri(B,E,F,'#55463c')
        }
       }
       wood([0,-.14,0],[0,.34,0],.31,.17)
       wood([0,.34,0],[0,2.55,0],.17,.105)
       wood([0,2.55,0],[.11,4.5,.07],.105,.026)
       for(let k=0;k<12;k++){
        const angle=k*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
        const h=1.52+.17*k,joint=[dx*.81,h+.69,dz*.81]
        wood([0,h,0],joint,.082,.055)
        for(const sign of [-1,1]){
         const reach=k<9?1.44:.39,u=dx*reach-sign*dz*.36,v=dz*reach+sign*dx*.36
         const tip=[u,h+1.07+.16*sign,v]
         wood(joint,tip,.055,.018)
         for(let n=0;n<3;n++){
          const a=angle+n*2.1,r=.62+.12*Math.sin(k+n)
          const cx=u+.34*Math.cos(a),cz=v+.34*Math.sin(a),y=tip[1]+.16*n
          const color=['#526a40','#6e8248','#415b39'][(k+n)%3]
          for(let m=0;m<6;m++){
           const b=a+m*Math.PI/3,c=b+Math.PI/3
           tri(at(cx,y+.33,cz),at(cx+r*Math.cos(c),y-.15,cz+r*Math.sin(c)),
            at(cx+r*Math.cos(b),y-.15,cz+r*Math.sin(b)),color)
          }
         }
        }
       }
      }
     }
    }
    if(back&&!hall)band(0,L,H/2-.35,H+.7)
    else{
     band(0,door-gap,H/2-.35,H+.7);band(door+gap,L,H/2-.35,H+.7)
     const lintel=hall?3.23:H
     band(door-gap,door+gap,(lintel+2.38)/2,lintel-2.38)
     for(const s of [-1,1])face(door+s*gap,1.19,-.36,.12,2.38,.95,metal)
     face(door,2.52,.72,2*gap+.8,.13,1.66,'#837f76')
     for(let k=0;k<3;k++)face(door,.035*(3-k),.26+.34*k,2*gap+.2,.07*(3-k),.35,'#989185')
    }
    if(hall){
     face(door,12.03,-.52,2.44,.74,1.53,wall)
     for(let f=1;f<=3;f++){
      const y=f*3.04+1.48
      for(const s of [-1,1]){pane(door+s*2.17,y,1,1);pane(door+s*5.25,y,3.28,3)}
      face(door,y+.16,-1.23,2.35,3.04,.15,'#756e62')
      face(door,y-.1,-1.13,1.54,2.32,.055,glass)
      face(door,y-.1,-1.08,.07,2.32,.06,trim)
      for(const side of [-1,1])face(door+side*gap,y+.16,-.58,.14,3.04,1.25,wall)
      face(door,y-1.27,-.52,2.44,.18,1.53,wall)
      for(let k=0;k<=8;k++)face(door-1.1+k*.275,y-.75,.12,.035,1,.04,trim)
      for(const dy of [-.85,-.51,-.23])face(door,y+dy,.12,2.28,.045,.05,trim)
     }
    }else{
     pane(L*.74,1.52,2.27,3);pane(L*.38,4.15,1.15,2);pane(L*.77,4.15,.78,1)
     const z=back?D:0
     tri(pt(back?L:0,H,z),pt(L/2,H+2.19,z),pt(back?0:L,H,z),wall)
     // White rake boards and shallow eave returns on the Haste gable.
     for(const end of [-.45,L+.45]){
      const outside=back?D+.44:-.44
      const a=pt(end,H-.2,outside),b=pt(L/2,H+2.19,outside)
      const c=pt(end,H-.36,outside),d=pt(L/2,H+2.03,outside)
      if((end<0)!==back){tri(a,b,c,trim);tri(c,b,d,trim)}
      else{tri(c,b,a,trim);tri(d,b,c,trim)}
     }
    }
   }
   if(hall){
    put(L/2,H,D/2,L+.95,.29,D+.94,'#c6c1b6')
    for(const z of [3,17,53,68])for(let k=0;k<6;k++){
     put(2+k*2.25,H+.62,z,2.16,.11,4,'#303d50')
     put(2+k*2.25,H+.35,z,.12,.55,3.85,metal)
    }
   }else{
    for(const x of [-.45,L+.45]){
     const p=pt(x,H-.2,-.44),q=pt(x,H-.2,D+.44),r=pt(L/2,H+2.19,D+.44),s=pt(L/2,H+2.19,-.44)
     if(x<0){tri(p,q,r,metal);tri(p,r,s,metal)}
     else{tri(p,r,q,metal);tri(p,s,r,metal)}
     put(x,H-.23,D/2,.16,.2,D+.9,trim)
    }
   }
  }
  replaceDefault(cell,h,{id:'haste-dwight-'+id,height:H,draw,blockedAt})
 }
}
