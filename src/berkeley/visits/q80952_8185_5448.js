// Buckingham Palace, public East Front. Q80952. Exterior only.
// OSM contributors, building part 1226754902 (24 m, four mapped levels).
// https://tiles.openfreemap.org/planet/20261227_080001_pt/14/8185/5448.pbf
// https://historicengland.org.uk/listing/the-list/list-entry/1239087
// https://commons.wikimedia.org/wiki/File:Buckingham_Palace_-_east_front_2023.jpg
// https://commons.wikimedia.org/wiki/File:Buckingham_Palace_east_front_facade.jpg
// Estimated relief, glazing, forecourt finish and parapet heights.
import {handmade} from '../handmade.js'
import {pave} from '../pavement.js'

const ashlar='#d9d0bd',light='#ece4d0',warm='#c7bca5',joint='#aa9e87',
  recess='#827666',iron='#302f32',brass='#bb9145',slate='#666865'
const both=[-1,1],pi=Math.PI
// Ring in metres east and south of 51.501,-0.142. Use the snapped edges
// after matching, including each of the shallow offsets between ranges.
const plan=[[-32.4,-72.8],[-13.9,-85],[-6.4,-73.9],[-7.9,-73.1],
  [9.2,-47.5],[11,-49],[21.5,-33],[19.2,-31.9],[36.7,-5.5],[37.8,-6.2],
  [45.2,4.9],[25.5,17.9],[18.1,6.4],[24.8,2],[7.7,-24.1],[6.6,-23],
  [4.7,-25.9],[3.6,-25.2],[-2.7,-35.2],[-1.6,-36],[-3.8,-38.9],
  [-2.7,-40.1],[-19.4,-65.3],[-26.5,-60.9],[-33.6,-72]]
export function apply(data,frame,key,i,j){
  if(i!==8185||j!==5448)return
  const [X,Z]=frame.position(51.501,-.142),found=new Set()
  for(const part of data.cells.values())for(const h of part.houses){
    if(h.rim?.length!==1||h.rim[0].length!==plan.length||Math.hypot(h.x-X,h.z-Z)>65)continue
    if(plan.every(([a,c])=>h.rim[0].some(([x,z])=>Math.hypot(x-X-a,z-Z-c)<.46)))found.add(h)
  }
  if(found.size!==1)return
  const [h]=found
  if(h.height!==24||h.levels&&h.levels!==4||h.lift||h.part||h.tiered||h.campusArt||
    h.model||h.profile||h.protected||h.authored||h.edited||h.measured||h.draw||
    h.entryId||h.residence||h.shape&&h.shape!=='flat'||h.roofHeight)return
  const r=h.rim[0],index=plan.map(([a,c])=>r.findIndex(([x,z])=>Math.hypot(x-X-a,z-Z-c)<.46))
  if(index.some((v,k)=>v!==(index[0]+k)%r.length))return
  const art=eastFront(index)
  Object.assign(h,handmade,{name:'Buckingham Palace · East Front',campusArt:art,
    shape:'flat',pitched:false,levels:4,colour:h.colour||ashlar,tile:h.tile||slate})
}

function eastFront(index){
  return {id:'buckingham-east-front',wall(b,{i,x,z,u,v,l,base,box,quad,tri,ground}){
    const edge=index.indexOf(i)
    if(![1,3,5,7,9].includes(edge))return
    // Positive local x runs to the viewer's right. +z faces the Mall.
    const c=(x-u)/l,s=(z-v)/l,X=(x+u)/2,Z=(z+v)/2,yaw=-Math.atan2(s,c)
    const pt=(a,y,d)=>[X+c*a-s*d,base+y,Z+s*a+c*d]
    const block=(a,y,d,w,h,t,col,role)=>box(...pt(a,y,d),w,h,t,yaw,col,role)
    const frame=(a,y,d,w,h,t,col)=>block(a,y,d,w,h,t,col,'windowFrame')
    const face=(a,y,d,w,h,col)=>quad(pt(a-w/2,y-h/2,d),pt(a+w/2,y-h/2,d),
      pt(a+w/2,y+h/2,d),pt(a-w/2,y+h/2,d),col)
    function stroke(a,y,b,v,d,w,col){
      const h=Math.hypot(a-b,y-v),dx=(y-v)*w/(2*h),dy=(b-a)*w/(2*h)
      quad(pt(a-dx,y-dy,d),pt(b-dx,v-dy,d),pt(b+dx,v+dy,d),pt(a+dx,y+dy,d),col)
    }
    function arch(a,y,d,r,t,col){
      for(let j=0;j<16;j++){
        const m=j*pi/16,n=(j+1)*pi/16
        const p=(q,k)=>pt(a+k*Math.cos(q),y+k*Math.sin(q),d)
        quad(p(m,r),p(m,r+t),p(n,r+t),p(n,r),col)
      }
    }
    function crown(a,y,d,k){
      for(const side of both){
        stroke(a,y+.13*k,a+side*.47*k,y+.53*k,d,.13*k,light)
        stroke(a+side*.47*k,y+.53*k,a+side*.34*k,y,d,.09*k,light)
      }
      face(a,y,d,.8*k,.15*k,light)
      face(a,y+.49*k,d,.12*k,.58*k,light)
      face(a,y+.67*k,d,.32*k,.08*k,light)
    }
    function pediment(a,y,d,w,h,large){
      tri(pt(a-w/2,y,d),pt(a+w/2,y,d),pt(a,y+h,d),warm)
      for(const sign of both){
        const end=a+sign*w*.5
        stroke(end,y,a,y+h,d+.03,large?.36:.16,light)
        stroke(end,y-.13,a,y+h-.13,d+.04,large?.12:.06,recess)
        if(large)for(let j=1;j<14;j++)
          face(a+(end-a)*j/14,y+h*(1-j/14)-.42,d+.07,.18,.22,ashlar)
      }
      if(!large)return
      // Low relief. A shield, paired supporters and a small crown.
      const k=w/18
      for(const sign of both){
        stroke(a+sign*.64*k,y+1.44*k,a+sign*.46*k,y+.56*k,d+.1,.22*k,light)
        stroke(a+sign*.46*k,y+.56*k,a,y+.3*k,d+.1,.2*k,light)
        stroke(a+sign*.88*k,y+.39*k,a+sign*1.93*k,y+1.36*k,d+.1,.44*k,ashlar)
        stroke(a+sign*1.72*k,y+1.18*k,a+sign*2.36*k,y+.39*k,d+.11,.24*k,light)
        stroke(a+sign*1.65*k,y+1.38*k,a+sign*1.14*k,y+1.53*k,d+.12,.28*k,light)
        stroke(a+sign*1.06*k,y+.26*k,a+sign*2.97*k,y+.31*k,d+.12,.16*k,light)
      }
      face(a,y+.93*k,d+.085,1.04*k,.91*k,ashlar)
      crown(a,y+1.5*k,d+.15,k)
    }
    function window(a,y,w,h,head){
      // Pane role routes to the normal cutout and shared clear-glass pass.
      block(a,y,.095,w,h,.04,'#87959a','pane')
      for(const side of both){
        frame(a+side*(w/2+.08),y,.12,.16,h+.22,.24,light)
        frame(a,y+side*(h/2+.08),.16,w+.35,.16,.3,light)
      }
      frame(a,y,.14,.055,h,.06,ashlar)
      if(h>1.4)frame(a,y+.1,.14,w,.063,.06,ashlar)
      if(head)block(a,y+h/2+.26,.25,w+.58,.17,.48,warm)
      if(head===2)pediment(a,y+h/2+.38,.33,w+.71,.6,false)
    }
    function column(a,round){
      const lo=7.95,hi=20.15
      block(a,7.68,.55,1.35,.52,1.13,light)
      block(a,8.01,.59,1.18,.18,1.16,warm)
      if(round){
        // Alternating radii make actual flutes on the projecting shafts.
        const p=(n,y,r)=>pt(a+r*Math.cos(n*pi/16),y,.73+r*Math.sin(n*pi/16))
        for(let n=0;n<32;n++){
          const r=n%2?.49:.55,t=n%2?.55:.49
          quad(p(n,lo,r),p(n,hi,r*.87),p(n+1,hi,t*.87),p(n+1,lo,t),n%2?light:ashlar)
        }
      }else{
        block(a,14.05,.15,.85,12.25,.33,ashlar)
        for(const side of both)frame(a+side*.33,14,.34,.05,11.75,.04,warm)
      }
      for(const side of both){
        stroke(a,20,a+side*.48,20.8,round?1.24:.42,.17,warm)
        block(a+side*.45,20.72,round?.8:.32,.33,.33,round?1.14:.43,light)
      }
      block(a,20.13,.47,1.04,.16,.91,warm)
      block(a,20.98,.58,1.35,.25,1.31,light)
    }
    function rail(a,width,y,d){
      block(a,y,d,width,.14,.39,warm)
      block(a,y+.84,d,width,.15,.42,light)
      const n=Math.round(width/.38)
      for(let j=0;j<n;j++){
        const t=a+width*((j+.5)/n-.5)
        block(t,y+.43,d,j%7===0?.26:.12,.77,.19,ashlar)
        face(t,y+.36,d+.11,.21,.25,light)
      }
    }
    function portal(a,w,arched){
      // Recessed shadow and inset ornamental grilles on a closed wall.
      const r=w/2,h=arched?3.55:3.32
      face(a,h/2,.23,w,h,iron)
      if(arched){
        for(let j=0;j<16;j++)tri(pt(a,h,.23),pt(a+r*Math.cos(j*pi/16),h+r*Math.sin(j*pi/16),.23),
          pt(a+r*Math.cos((j+1)*pi/16),h+r*Math.sin((j+1)*pi/16),.23),iron)
        arch(a,h,.25,r,.36,light)
        arch(a,h,.27,r-.24,.06,brass)
        block(a,h+r+.05,.36,.43,.61,.4,warm)
      }
      for(const side of both){
        block(a+side*(r+.15),h/2,.17,.3,h,.32,light)
        face(a+side*r*.53,h*.49,.25,.055,h*.95,brass)
        if(arched)crown(a+side*r*.5,2.19,.31,.72)
      }
      face(a,h*.9,.26,w,.065,brass)
      face(a,h*.13,.26,w,.07,brass)
    }
    const center=edge===5,end=edge===1||edge===9,pavilion=center||end
    const bays=pavilion?3:7,step=center?3.53:end?3.18:l/7
    const depth=center?1.85:pavilion?1.33:.76
    // Continuous courses and shadow lines across stepped ranges.
    for(const [y,h,t,col] of [[.35,.7,.31,warm],[6.33,.28,.48,warm],[6.64,.25,.7,light],
      [7.08,.4,depth,ashlar],[21.27,.3,depth,light],[21.88,.89,depth-.14,warm],
      [22.41,.22,depth+.2,light],[22.7,.19,depth+.38,ashlar]]){
      block(0,y,t/2-.04,l+.05,h,t,col)
    }
    for(let n=0;n<bays;n++){
      const a=step*(n-(bays-1)/2)
      if(center)portal(a,n===1?3.66:1.48,n===1)
      else if(!end&&n===3)portal(a,3.12,true)
      else if(end&&n===1)portal(a,2.17,false)
      else{
        window(a,2.37,1.47,2.26,0)
        window(a,5.1,1.35,.71,0)
      }
      window(a,9.95,1.58,3.76,2)
      window(a,15.97,1.51,2.82,1)
      window(a,19.37,1.32,.72,0)
      if(!pavilion&&n>0)column(a-step*.5,false)
      if(!pavilion||n<2){
        const jointX=a+step*.5
        for(let m=0;m<11;m++)face(jointX,.85+m*.49,.033,step*.38,.055,joint)
      }
    }
    if(pavilion){
      for(const side of both){
        column(side*step/2,true)
        column(side*step*1.5,false)
        if(center){
          column(side*(l/2-.85),false)
          const a=side*7.02
          arch(a,17.5,.39,.53,.14,joint)
          crown(a,18.22,.41,.79)
        }
      }
      block(0,24.52,.46,l-.7,3.65,1.05,ashlar)
      block(0,26.39,.53,l-.39,.27,1.19,warm)
      for(const side of both)block(side*(l/2-1.6),25.08,1.01,2.02,1.8,.12,warm)
      pediment(0,22.88,depth+.27,l+.6,center?3.58:2.79,true)
      if(center){
        block(0,7.12,1.24,10.92,.43,2.62,light)
        for(const a of [-4.78,-2.4,0,2.4,4.78])block(a,6.77,1.43,.45,.45,1.87,warm)
        rail(0,10.75,7.36,2.43)
        for(const side of both)block(side*5.28,8.17,1.6,.28,.17,1.7,light)
        block(0,30.41,-2.66,.12,12.82,.12,iron)
        block(0,36.92,-2.66,.23,.31,.23,brass)
      }else rail(0,l,7.27,1.19)
    }else{
      rail(0,l,7.27,.72)
      rail(0,l,22.86,.49)
    }
    if(center){
      // Warm forecourt gravel, stone margin and twin paths. Subdivide
      // against the existing grade, without raising the walking surface.
      function apron(left,right,near,far,lift,tint){
        const poly=[[left,near],[left,far],[right,far],[right,near]].map(([a,d])=>{
          const [x,,z]=pt(a,0,d)
          return [x,ground(x,z)+lift,z]
        })
        pave(poly,lift,tint,ground,tri)
      }
      apron(-52,52,1.9,35.8,.033,'#bca88c')
      for(const side of both){
        const a=side*49
        apron(a-1.35,a+1.35,1.9,35.8,.047,'#d1c6b1')
      }
      apron(-52,52,1.9,4.48,.054,'#d7cdba')
      apron(-52,52,34.92,35.8,.054,warm)
    }
  }}
}
