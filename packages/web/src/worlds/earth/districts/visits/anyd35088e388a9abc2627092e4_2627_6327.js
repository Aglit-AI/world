// Telegraph–Dwight. OSM contributors (ODbL), March/May 2025 street views.
// Heights, rear windows, roof slopes and planting depths inferred. Esri mosaic
// crosses a date seam here; retain the two extant homes visible from Regent.
import {installed,replaceDefault} from '../outline.js'

const sites=[
 [819914654,8.3,'#7894af',0,[.32],[[49220,83471],[50758,83458],[50996,81151],[50617,81118],[50643,80809],[49405,80668],[49313,82044]]],
 [819914655,11.1,'#e8bda1',2,[.27,.53,.82],[[49313,82044],[48034,81922],[47949,83351],[49220,83471]]],
 [819914658,7.5,'#ddcd99',1,[.76],[[49092,80387],[49180,79046],[48285,78952],[48198,80293]]],
 [819914659,7.9,'#7d93a0',0,[.68],[[50808,80554],[50883,79327],[49528,79193],[49452,80420]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,height,paint,front,doors,points] of sites){
  const rim=points.map(([a,b])=>frame.position(37.86+a/1e7,-122.25-b/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const ring=h.rim?.[0]
   if(ring?.length&&rim.every(([x,z])=>ring.some(([a,b])=>Math.hypot(a-x,b-z)<1.5)))matches.push({cell,h})
  }
  if(matches.length!==1)continue
  const {cell,h}=matches[0]
  if(installed(h)||h.rim.length!==1||h.hidden||h.lift||h.tiered||h.owner||h.claimed||
   h.reserved||h.protected||h.entry||h.entryId||h.arrivalDoor||h.doors?.length||
   h.plan||h.part||h.planOnly||h.model||h.draw||h.profile||h.edited||h.reviewedShell||
   h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.reconstruction||
   [h.coverageTier,h.detailTier].some(t=>t!=null&&t!==4))continue
  const shops=id<819914658,soda=id===819914655,yellow=id===819914658
  const walls=rim.map(([x,z],k)=>{
   const [a,b]=rim[(k+1)%rim.length],L=Math.hypot(a-x,b-z)
   return {x,z,L,c:(a-x)/L,s:(b-z)/L}
  })
  const width=shops?1.02:.86
  function blockedAt(x,z){
   const w=walls[front],u=(x-w.x)*w.c+(z-w.z)*w.s,v=(z-w.z)*w.c-(x-w.x)*w.s
   if(doors.some(f=>Math.abs(u-f*w.L)<width-.08)&&v<1.1&&v>=-.4)return false
   if(!shops&&v<0&&v> -2.85&&u>0&&u<w.L&&Math.abs(u-doors[0]*w.L)>1.08)return true
   let inside=false
   for(const {x:a,z:b,c,s,L} of walls){
    if((b>z)!==(b+L*s>z)&&x<a+(z-b)*c/s)inside=!inside
   }
   return inside
  }
  function draw(b,{box,tri,ground,signs}){
   // March 2025 lettering on the display glass. Leave the other bays unlabelled.
   if(shops&&Array.isArray(signs)){
    const {x,z,c,s,L}=walls[front]
    const label=(f,y,l,name)=>{
     signs.push({name,engraved:true,light:true,projection:.212,letterHeight:.225,
      plaque:b.base+y,theme:{tint:'#28363f'},
      front:{a:x+c*L*f,c:z+s*L*f,nx:s,nz:-c,l},
      paint(ctx){
       ctx.font='bold 49px Georgia, serif'
       ctx.fillStyle='#fff6e4'
       ctx.textAlign='center'
       ctx.textBaseline='middle'
       ctx.fillText(name,256,32,486)
      }})
    }
    if(soda)for(const f of [.697,.93]){
     label(f,2.18,1.34,'SLEEPY CAT')
     label(f,1.95,1.12,'BOOKS')
    }
    else label(.118,2.1,2.12,'TEXTURES')
   }
   const Y=b.base,H=b.eave-Y,ivory='#f1ead7',metal='#33363b',pane='#344954',roof='#564e4d'
   const P=(i,y=H)=>[rim[i][0],Y+y,rim[i][1]]
   const mid=(a,b,y)=>[(rim[a][0]+rim[b][0])/2,Y+y,(rim[a][1]+rim[b][1])/2]
   if(shops){
    const faces=soda?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3],[0,3,6],[6,3,5],[3,4,5]]
    for(const [a,b,c] of faces)tri(P(a),P(c),P(b),soda?'#755e54':'#b8b9b6',true)
   }else{
    const f=front,r=(f+2)%4,A=mid(f,f+1,H+2.1),B=mid(r,(r+1)%4,H+2.1)
    for(const [i,j] of [[f,(r+1)%4],[f+1,r]]){
     tri(P(i),A,B,roof,true);tri(P(i),B,P(j),roof,true)
    }
    tri(P(f),A,P(f+1),paint,true);tri(P(r),B,P((r+1)%4),paint,true)
   }
   walls.forEach(({x,z,c,s,L},k)=>{
    const main=k===front,yaw=-Math.atan2(s,c)
    const pt=(u,y,v)=>[x+c*u-s*v,Y+y,z+s*u+c*v]
    const part=(u,y,v,w,t,d,col)=>box(...pt(u,y,v),w,t,d,yaw,col)
    const grade=(u,v)=>ground(x+c*u-s*v,z+s*u+c*v)-Y
    const low=Math.min(-.25,grade(0,0)-.28,grade(L,0)-.28)
    const finish=shops?ivory:yellow?'#756253':'#394851'
    const trim=soda&&main?'#e9dfcc':finish
    const portal=shops?3.2:2.65
    const threshold=shops?0:yellow?.84:1.25
    const top=threshold+portal
    function wall(a,b){
     part((a+b)/2,(low+top)/2,.13,b-a,top-low,.26,shops?trim:paint)
    }
    let last=0
    if(main)for(const f of doors){
     const u=f*L
     wall(last,u-width);last=u+width
     for(const side of [-1,1]){
      part(u+side*width,top/2,.6,.12,top,1.24,finish)
      part(u+side*.62,threshold+1.15,1.12,.1,2.3,.14,ivory)
     }
     part(u,threshold+portal/2,1.24,2*width,portal,.16,metal)
     part(u,threshold+1.35,1.13,1.12,1.7,.05,pane)
     part(u,threshold+1.05,1.08,.045,2.1,.06,ivory)
     part(u,threshold+1.07,1.01,.22,.05,.06,'#bf9258')
     part(u,threshold-.09,.57,width*2,.18,1.35,shops?'#a16856':'#94867b')
     if(!shops){
      const g=grade(u,-2.7),steps=Math.max(1,Math.ceil((threshold-g)/.175))
      part(u,(low+threshold)/2,.6,2*width,threshold-low,1.2,paint)
      for(let n=0;n<steps;n++){
       const y=threshold-(threshold-g)*n/steps,v=-(n+.5)*2.4/steps
       part(u,(low+y)/2,v,1.8,y-low,2.4/steps+.01,'#aaa69c')
       for(const side of [-1,1]){
        part(u+side*.86,y+.43,v,.055,.86,.055,finish)
        part(u+side*.86,y+.87,v,.08,.08,2.4/steps+.02,finish)
       }
      }
      part(u,g-.035,-2.8,1.85,.08,.83,'#b3aca1')
      if(yellow){
       for(const a of [-1,1]){
        part(u+a,2.18,-1.22,.14,2.8,.14,ivory)
        tri(pt(u,4.42,-1.45),pt(u+a*1.5,3.55,-1.45),pt(u,3.55,-1.45),paint,true)
        tri(pt(u,4.42,-1.45),pt(u+a*1.5,3.55,-1.45),pt(u,4.42,0),roof,true)
        tri(pt(u,4.42,0),pt(u+a*1.5,3.55,-1.45),pt(u+a*1.5,3.55,0),roof,true)
       }
      }
     }
    }
    wall(last,L)
    part(L/2,(top+H)/2,.13,L,H-top,.26,paint)
    part(L/2,H-.07,-.07,L+.2,.18,.43,finish)
    part(L/2,H-.27,-.03,L,.09,.2,trim)
    if(shops)part(L/2,H+.16,.1,L,.36,.24,trim)
    if(main||(!shops&&k===1)||(!soda&&shops&&k===1)){
     for(let y=top+.16;y<H-.3;y+=.21)part(L/2,y,-.009,L,.019,.022,yellow?'#bcae86':soda?'#c59c80':'#627a8b')
     for(let u=.24;u<L;u+=.72)part(u,H-.24,-.11,.075,.26,.29,trim)
    }
    function windowAt(u,y,w,t,v=0,color=ivory){
     part(u,y,v-.055,w+.16,t+.15,.12,color)
     part(u,y,v-.13,w,t,.055,pane)
     part(u,y+.12*t,v-.17,w,.05,.04,color)
     if(w>1.2)part(u,y,v-.17,.05,t,.05,color)
     part(u,y-t/2-.08,v-.11,w+.28,.1,.26,color)
    }
    function bay(u,y,w){
     part(u,y,-.31,w,2.58,.66,paint)
     for(const a of [-1,0,1])windowAt(u+a*w*.31,y,w*.255,1.78,-.66,trim)
     part(u,y+1.33,-.4,w+.36,.16,.99,finish)
     part(u,y-1.31,-.36,w+.14,.17,.81,trim)
     for(const a of [-1,1])part(u+a*w*.34,y-1.52,-.26,.18,.38,.45,finish)
    }
    if(shops&&main){
     const bays=soda?[[.112,.165],[.406,.136],[.697,.115],[.93,.102]]:[[.118,.17],[.527,.224],[.795,.24]]
     for(const [f,w] of bays)windowAt(f*L,1.61,w*L,2.09,0,soda&&f<.5?metal:ivory)
     for(let n=0;n<8;n++)windowAt((n+.5)*L/8,3.22,L/8-.18,.58,0,finish)
     part(L/2,3.76,-.12,L,.16,.38,finish)
     if(soda){
      for(const f of [.19,.79]){bay(f*L,5.61,3.02);windowAt(f*L,8.96,1.46,1.74)}
      for(const y of [5.61,8.96]){
       const u=L*.5
       windowAt(u,y,1.64,1.88)
       part(u,y-1.09,-.62,2.48,.1,1.23,metal)
       part(u,y-.17,-1.2,2.48,.055,.05,metal)
       for(let n=-6;n<=6;n++)part(u+n*.2,y-.62,-1.2,.03,.9,.03,metal)
      }
      for(let n=0;n<15;n++)part(L*.5-.97+n*.136,4.52+n*.223,-.82,.19,.055,.66,metal)
      for(const side of [-1,1])part(L*.5+side*.29,9.64,-1.2,.05,3.97,.055,metal)
      for(let n=0;n<12;n++)part(L*.5,7.79+n*.32,-1.2,.61,.04,.04,metal)
     }else{
      bay(.14*L,5.95,3.28)
      for(const f of [.39,.62,.86])windowAt(f*L,5.95,1.78,1.94)
     }
    }else if(!shops&&main){
     if(yellow){bay(.34*L,5.46,3.8);windowAt(.34*L,2.18,2.68,1.86);windowAt(.76*L,5.4,1.21,1.42)}
     else for(const f of [.17,.39,.79])windowAt(f*L,5.57,1.36,1.79)
     for(let n=0;n<Math.floor(L/.165);n++){
      const u=.08+n*.165
      if(Math.abs(u-L*doors[0])<1.09)continue
      const g=grade(u,-2.7)
      part(u,g+.82,-2.7,.036,1.64,.036,metal)
      for(const y of [.21,1.48])part(u,g+y,-2.7,.17,.046,.05,metal)
      if(n%4===1){
       part(u,g+.13,-2.12,.75,.3,.88,'#695344')
       for(let j=0;j<3;j++)part(u+.12*(j-1),g+.5+j*.23,-2.14,.8-j*.14,.47,.79-j*.14,['#34492e','#496136','#607641'][j])
      }
     }
     part(L*.16,H-.31,2,.77,3.08,.92,'#955847')
     part(L*.16,H+1.26,2,.93,.18,1.09,'#774139')
    }else if(L>4&&!(shops&&(soda?k===3:k>=5))){
     const count=Math.floor(L/3.25)
     for(let n=0;n<count;n++){
      const u=(n+.5)*L/count
      if(!shops&&k===1&&n===1)bay(u,5.56,2.54)
      else windowAt(u,5.54,1.25,1.72)
      if(soda)windowAt(u,8.85,1.2,1.73)
      windowAt(u,1.81,1.22,1.35)
     }
    }
   })
  }
  replaceDefault(cell,h,{id:'telegraph-dwight-'+id,height,draw,blockedAt})
 }
}
