// map-ref: osm102879535-jaipur. Jantar Mantar, Jaipur. 2026-12-28.
// RHDMA visitor brochure reproduced in Context X:2 (2013), p143, #12
// https://www.dronah.org/wp-content/uploads/2017/03/context-18.pdf#page=145
// https://whc.unesco.org/document/105315#page=37 visitor facilities
// https://www.openstreetmap.org/way/102879535 (© OpenStreetMap contributors)
// 2026-07-29 nodes 13429965800 / 13429972602 entry / exit. Paths 170189411,
// 170189438, 170189446. Ticket node 11556748703 agrees with plan's NW corner.
// 11626517169 farther north is ambiguous. Don't duplicate the kiosk there.
// OpenFreeMap 20261220_080001_pt z14 11642/6918 has no shell at the gate.
// Leave Observer's room, City Palace, Hawa Mahal and five deccan works intact.
// https://i0.wp.com/awaywiththesteiners.com/wp-content/uploads/2024/09/IMG_3963.jpg?resize=1024%2C683&ssl=1
// https://pbs.twimg.com/media/EbMQ9E3U8AUG2p5.jpg
// https://www.inditales.com/wp-content/uploads/2017/08/laghu-samrat-yantra-jantar-mantar-jaipur.jpg
// https://upload.wikimedia.org/wikipedia/commons/4/4d/Laghu_samrat_yantra%2C_Jantar_Mantar%2C_Jaipur.jpg
// https://stat.ameba.jp/user_images/20260309/16/okyouhime2127/65/90/j/o1080081015758862192.jpg
// https://stat.ameba.jp/user_images/20260223/10/homediningroom/a3/53/j/o1080143215753946939.jpg
// Counter grille and shade, merlons, sandstone wings, scale and stair barrier.
// Estimate dial from plan relative to exit, Nadivalaya and north wall. Several
// metres uncertainty. No measured kiosk, gate section or surveyed levels.
// Public ground only. No interior map, ticket-office access or instrument route.
import * as T from 'three'
import {handmade} from '../handmade.js'
import {sculpture} from '../artGeometry.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'

const id='osm102879535',sand='#e7bd78',pink='#a55a43',rim='#ebd4b2',white='#faf3dc',iron='#383633'
const sides=[-1,1]
export function apply(data,frame,key,i,j){
 if(i!==11642||j!==6918)return
 const [ox,oz]=frame.position(26.925,75.824)
 function cell(x,z){
  const k=key(x,z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  return data.cells.get(k)
 }
 // https://whc.unesco.org/uploads/nominations/1338.pdf (two northern gates)
 // OSM 102879535, all 23 survey vertices, metres east and south. The ticket
 // queue is outside the enclosure. Do not extend the title into Jaleb Chowk.
 const grounds=[[153.3,-12.5],[152.6,-9.4],[146.6,16.6],[142.4,34.7],[127.8,97.6],
  [127.4,99.6],[-52.1,55.9],[-34.7,-20.5],[-.6,-12.8],[23.2,-7.6],[26.1,-7.1],
  [28.3,-7.2],[30.9,-7.8],[32.8,-9.1],[34.4,-10.6],[35.6,-12.5],[36.4,-14.8],
  [36.9,-17.4],[37.7,-21.1],[40.5,-35.4],[42.1,-38.1],[44.4,-39],[47.1,-38.6]]
 function contains(ring,x,z){
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j]
   if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
  }
  return inside
 }
 // The northwestern ticket awning uses ticket()'s rotation and width.
 function area(x,z,feet,ground){
  const u=x-ox,v=z-oz
  if(u< -52.1||u>153.3||v< -48||v>99.6)return
  const a=u-43.8,b=v+44.6,C=Math.cos(-.22),S=Math.sin(-.22)
  const counter=Math.abs(a*C-b*S+3)<=1.6&&Math.abs(a*S+b*C)<=2.2
  if((counter||contains(grounds,u,v))&&Math.abs(feet-ground(x,z))<.8)return 'Jantar Mantar'
 }
 for(let x=Math.floor((ox-53)/128);x<=Math.floor((ox+154)/128);x++)
  for(let z=Math.floor((oz-48)/128);z<=Math.floor((oz+100)/128);z++)
   (cell(x*128,z*128).outdoorAreas??=[]).push(area)

 // Overture Maps Foundation 2026-12-16.0, Open Buildings 2024-04-16,
 // tile 14/11642/6918. ODbL. These four predictions cross the mapped
 // wall, Laghu's two wings and open stone court (brochure 12 and photos).
 // Match the complete cyclic polygon. Do not drop a multipart neighbour,
 // the observer's room or the narrow building north of the entrance path.
 function replacePrediction(uuid,points){
  const ring=points.map(([x,z])=>[x+ox,z+oz])
  ;(data.authoredSpans??=[]).push({rim:[ring],matchesSpan(h){
   if(h.source!=='Overture'||h.geometrySource!=='Google Open Buildings'||
      h.id!=='overture-'+uuid||h.rim.length!==1||h.rim[0].length!==ring.length)return false
   const r=h.rim[0],n=r.length
   return r.some((_,start)=>sides.some(k=>ring.every(([x,z],j)=>{
    const [a,b]=r[(start+k*j+n)%n]
    return Math.hypot(x-a,z-b)<.32
   })))
  }})
 }
 replacePrediction('753e3b36-4022-4b77-9fd0-5a48432f423f',
  [[4.22,9.91],[4.22,-9.79],[10.08,-9.79],[10.08,9.91]])
 replacePrediction('992015d4-118c-43dc-bbe1-e1743e2bdafd',
  [[15.41,4.58],[15.41,.86],[18.6,.86],[18.6,4.58]])
 replacePrediction('84ca5c10-dce8-4890-86cd-56857cdcc446',
  [[38.3,9.91],[20.2,10.44],[20.2,-11.39],[37.77,-11.92],[37.77,-8.73],[41.49,-8.73],
   [41.49,-5.53],[37.77,-5.53],[37.77,-.21],[34.04,-.21],[34.04,8.84],[38.3,8.84]])
 replacePrediction('799e0d86-0b58-4ddd-85b9-e9ed2d72a593',
  [[35.11,7.78],[34.57,.32],[39.9,.32],[40.43,7.78]])
 // Each section belongs to its own streaming cell, including its contact store.
 function add(tag,u,v,build){
  const x=ox+u,z=oz+v
  cell(x,z).sites.push({...handmade,kind:'monument',id:id+'-'+tag,x,z,
   draw(site,ground,{parent},store,offset){
    const kit=sculpture(x,z,ground,store,offset)
    const {base,vertices,rgb,indices,point}=kit
    function hit(a,b,w,d,h,yaw=0,lo=-Infinity){
     if(!store)return
     const [dx,,dz]=point(a,0,b)
     store.add(solid(x+offset.x+dx,z+offset.z+dz,w/2,d/2,yaw,
       offset.y+base+lo,offset.y+base+h,'smooth',{fixed:true,noGrip:true}))
    }
    function sign(u,h,v,width,height,yaw,text){
     const cv=document.createElement('canvas')
     cv.width=512;cv.height=128
     const ctx=cv.getContext('2d')
     ctx.fillStyle='#392416'
     ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.font='bold 74px sans-serif'
     ctx.fillText(text,256,64,488)
     const map=new T.CanvasTexture(cv)
     const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
     const g=new T.PlaneGeometry(width,height),label=new T.Mesh(g,mat)
     const [a,y,b]=point(u,h,v)
     label.position.set(x+a,base+y,z+b);label.rotation.y=yaw
     parent.add(label)
     g.addEventListener('dispose',()=>{mat.dispose();map.dispose()})
    }
    build(kit,hit,sign)
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87})
    const mesh=new T.Mesh(geometry,mat)
    mesh.position.set(x,base,z)
    mesh.receiveShadow=mesh.castShadow=true
    geometry.addEventListener('dispose',()=>mat.dispose())
    parent.add(mesh)
   }})
 }
 // Chain cut back along the mapped wall for the two pedestrian crossings.
 // No leaf or overhead obstruction inferred. Stop before the other courts.
 const chains=[
  [[-11,-15.15],[-2.65,-13.26]],
  [[1.45,-12.34],[23.2,-7.6],[26.1,-7.1],[28.3,-7.2],[30.9,-7.8],
   [32.8,-9.1],[34.4,-10.6],[35.6,-12.5],[36.4,-14.8],[36.9,-17.4],[37.24,-19.0]],
  [[38.13,-23.2],[40.5,-35.4],[42.1,-38.1],[44.4,-39],[47.1,-38.6],[59,-35.7]]
 ]
 for(const [n,line] of chains.entries())for(let p=1;p<line.length;p++){
  const [x,z]=line[p-1],[a,b]=line[p]
  const len=Math.hypot(a-x,b-z),yaw=Math.atan2(z-b,a-x)
  add('wall-'+n+'-'+p,(x+a)/2,(z+b)/2,({frame,grade,block,face},hit)=>{
   frame(0,0,yaw)
   const count=Math.ceil(len/.8),w=len/count
   for(let k=0;k<count;k++){
    const t=(k+.5)*w-len/2,y=grade(t,0)
    block(t,y+1.34,0,w,3.52,.52,sand)
    block(t,y+.29,0,w,.55,.56,'#c8915d')
    hit(t,0,w,.56,y+3.55,yaw)
    block(t,y+3.22,0,w-.032,.24,.5,sand)
    for(const s of sides){
     face([[t-w*.48,y+3.34,s*.25],[t,y+3.62,s*.25],[t+w*.48,y+3.34,s*.25]],sand)
     face([[t+s*w*.48,y+3.34,-.25],[t,y+3.62,-.25],[t,y+3.62,.25],[t+s*w*.48,y+3.34,.25]],sand)
     block(t,y+3.23,s*.254,.073,.14,.01,'#885836')
    }
   }
  })
 }
 // Vrihat Samrat arrival. OSM 102879535 (perimeter), 1545722073,
 // 1545722076 and 631489024/5 (lawns), 170189418 (public circulation).
 // https://tiles.openfreemap.org/planet/20261220_080001_pt/14/11642/6918.pbf
 // https://whc.unesco.org/en/list/1338/maps/
 // https://c02.purpledshub.com/uploads/sites/48/2024/04/GettyImages-1522894609.jpg
 // https://images.squarespace-cdn.com/content/v1/594fd52fe6f2e1bb5896e1f3/1757759826984-GBWGMKEU740MG0GXEJLA/Janta%2BMantar-6.jpg
 // Gate wing above owns the NW arc. Leave a gap at its existing end
 // and stop the south wall before the mapped return path narrows.
 const [sx,sz]=frame.position(26.9244807,75.82489335)
 function band(tag,a,b,build){
  const dx=b[0]-a[0],dz=b[1]-a[1],size=Math.hypot(dx,dz)
  const yaw=Math.atan2(-dz,dx)
  add(tag,sx-ox+(a[0]+b[0])/2,sz-oz+(a[1]+b[1])/2,(kit,hit)=>{
   kit.frame(0,0,yaw)
   build(kit,hit,size,yaw)
  })
 }
 // Boundary follows the mapped polygon. Recesses face into the garden.
 // Depths and cadence estimated from the elevated view. No new gateways.
 const enclosure=[[-29,-93.13],[64.64,-70.27],[38.55,41.55],[-44,21.47]]
 for(let j=1;j<enclosure.length;j++){
  band('court-'+j,enclosure[j-1],enclosure[j],({block,face,grade},hit,len,yaw)=>{
   const n=Math.round(len/3.42),w=len/n
   for(let i=0;i<n;i++){
    const x=(i+.5)*w-len/2,h=grade(x,0)
    block(x,h+2.01,-.18,w,5.58,.55,'#b7845e')
    block(x-w/2+.23,h+2.01,.26,.46,5.58,.33,rim)
    block(x,h+4.96,0,w,.32,.94,rim)
    hit(x,0,w,.94,h+5.12,yaw)
    const u=x-w/2+.46,t=x+w/2
    for(let k=0;k<8;k++){
     const left=u+k*(t-u)/8,right=u+(k+1)*(t-u)/8
     const soffit=m=>h+3.04+1.13*Math.sin(m*Math.PI/8)
     const l=soffit(k),r=soffit(k+1)
     face([[left,l,.425],[right,r,.425],[right,h+4.8,.425],[left,h+4.8,.425]],rim)
     face([[left,l,.095],[right,r,.095],[right,r,.425],[left,l,.425]],pink)
    }
    for(let side of sides){
     const u=x+side*w/4
     block(u,h+5.29,0,.37*w,.34,.63,sand)
     face([[u-.185*w,h+5.46,.315],[u,h+5.76,.315],[u+.185*w,h+5.46,.315]],sand)
    }
   }
  })
 }
 // Hedges just inside the lawn limits. Leave the full 23.11 m easting
 // footway and the turning apron at (22.04,31.43) unobstructed.
 const borders=[
  [[27.14,-33.74],[27.58,35.86]],[[27.58,35.86],[38.25,38.97]],
  [[38.25,38.97],[52.47,-22.37]],[[52.47,-22.37],[39,-26.49]],
  [[27.14,-33.74],[39.86,-31.28]],
  [[2.3,-27.27],[22.37,-27.27]],[[2.3,-33.92],[22.37,-34.42]],
  [[-40.74,-26.83],[-3.24,-26.83]],[[-40.74,-34.34],[-3.24,-34.34]],
  [[-21.37,-11.46],[-21.37,23.86]],[[-21.37,23.86],[-34.16,21.72]],
  [[-34.16,21.72],[-33.67,-12.62]]
 ]
 borders.forEach(([a,b],i)=>band('lawn-'+i,a,b,({block,grade},hit,len,yaw)=>{
  const n=Math.ceil(len/1.46),w=len/n
  for(let j=0;j<n;j++){
   const x=(j+.5)*w-len/2,h=grade(x,0)
   block(x,h+.13,0,w,.64,.56,['#53652b','#546a31','#50642a'][(j+i)%3])
   block(x,h+.51,0,w,.12,.48,(i+j)%2?'#758540':'#71833c')
   block(x,h-.035,.34,w,.21,.12,'#b57a54')
   hit(x,0,w,.57,h+.57,yaw)
  }
 }))
 add('ticket',43.8,-44.6,ticket)
 add('laghu',11,4,dial)
 // Terrain-native paving, clipped to street blocks. End at existing footways
 // instead of stacking raised walk surfaces on the entry and exit paths.
 // West edge of fence 170189437 facing the entry walk. The public
 // path stays west of it. Its remaining sides are outside this proposal.
 add('fence',47.6,2.15,({grade,disk,beam},hit)=>{
  const n=20,step=32.1/n
  for(let j=0;j<=n;j++){
   const z=-16.05+j*step,h=grade(0,z)
   disk(0,z,h-.12,1.03,.037,iron)
   if(j===n)break
   const y=grade(0,z+step)
   for(const a of [.23,.85])beam([0,h+a,z],[0,y+a,z+step],.024,iron)
   hit(0,z+step/2,.078,step,Math.max(y,h)+.91)
  }
 })
 // Join the shade, 170189411 and 170189438 through both gate centres.
 // Apron widths and coursing inferred from visitor views. One terrain paint
 // and one matching hard-ground mask, no raised lip at either threshold.
 const outline=[[36,-49],[46,-46.8],[42,-39],[37,-22.7],
  [44.6,-21.1],[45,-16],[46,-16],[46,6],[40,6],[40,16.4],[45.2,16.4],
  [45.2,19],[-4.9,19],[-4.9,17.4],[-1.84,-13],[-.95,-18.1],
  [1.55,-17.7],[.64,-12.6],[.45,-11.8],[23,-6.3],[29,-6],[34,-8],
  [37,-12],[38,-16],[41.6,-16],[41.8,-18.7],[33,-20.4],[30,-25]]
 const paved=(x,z)=>x>=ox-5&&x<=ox+46&&z>=oz-49&&z<=oz+19&&contains(outline,x-ox,z-oz)
 if(data.mask){
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>paved(x,z)||previous?.(x,z)
 }
 const paths=[outline.map(([x,z])=>[ox+x,oz+z])]
 const plaza={paths,surface:'paving_stones',finish(ctx){
  ctx.save()
  ctx.translate(ox,oz)
  ctx.beginPath()
  for(const [x,z] of outline)ctx.lineTo(x,z)
  ctx.closePath()
  ctx.clip()
  ctx.fillStyle='#ab7961'
  ctx.fillRect(-5,-49,51,68)
  const tones=['#d8aa8c','#dbaf92','#d5a789','#d4a588','#dbac8d']
  for(let row=0;row<85;row++)for(let col=0;col<44;col++){
   const x=col*1.2-6+(row%2)*.6,z=row*.8-49
   ctx.fillStyle=tones[(row*7+col*3+col*row%11)%5]
   ctx.fillRect(x,z,1.15,.75)
  }
  ctx.restore()
 }}
 const xs=paths[0].map(p=>p[0]),zs=paths[0].map(p=>p[1])
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs)
 for(let x=Math.floor(left/128)*128;x<right;x+=128)for(let z=Math.floor(top/128)*128;z<bottom;z+=128){
  const part=cell(x,z)
  part.sites.push({kind:'plaza',plaza,x0:Math.max(left,x),z0:Math.max(top,z),
    x1:Math.min(right,x+128),z1:Math.min(bottom,z+128)})
  ;(part.artTreeChecks??=[]).push(([u,v])=>!paved(u,v))
 }
}

function ticket({face,block,disk,beam,frame,grade},hit,sign){
 // West-facing service counter. Hollow behind the bars, solid below the sill.
 const t=-.22
 frame(0,0,t)
 const low=-.8
 block(0,(low+1)/2,0,2.8,1-low,3.5,sand)
 block(1.27,2,0,.26,2,3.5,sand)
 for(const k of sides)block(.01,1.9,k*1.63,2.26,1.8,.24,sand)
 block(.01,2.9,0,2.26,.2,3.5,sand)
 for(const k of sides)block(-1.26,1.7,k*1.25,.28,1.4,1,sand)
 block(-1.26,2.7,0,.28,.6,3.5,sand)
 block(-1.605,1.02,0,.41,.08,1.66,pink)
 block(-1.415,2.58,0,.05,.28,1.72,'#cf682f')
 sign(-1.446,2.58,0,1.6,.25,t-Math.PI/2,'TICKETS')
 // Tariff board without speculative prices.
 block(-1.43,1.89,1.24,.06,.94,.72,'#ab803e')
 block(-1.466,1.89,1.24,.012,.87,.65,'#352f2c')
 for(const k of sides)block(-1.34,1.72,.727*k,.07,1.36,.046,'#966d28')
 block(-1.34,1.04,0,.1,.08,1.41,'#966d28')
 for(let i=-5;i<=5;i++)block(-1.34,1.79,i*.13,.026,1.22,.025,'#aa8539')
 for(let i=0;i<7;i++)block(-1.35,1.2+.18*i,0,.024,.022,1.49,'#aa8539')
 block(0,3.09,0,3.12,.18,3.83,pink)
 hit(0,0,2.8,3.5,3,t)
 hit(-1.605,0,.41,1.66,1.06,t,.98)
 hit(0,0,3.12,3.83,3.18,t,3)
 const h=Math.max(3.27,grade(-4.5,0)+2.95)
 block(-3,h,0,3.2,.08,4.4,white)
 hit(-3,0,3.2,4.4,h+.04,t,h-.14)
 // Shallow canvas scallops on the open west edge above the queue.
 for(let i=0;i<12;i++){
  const edge=j=>-2.2+(i+j/6)*4.4/12
  const hem=j=>h-.075-.155*Math.sin(j*Math.PI/6)
  for(let j=0;j<6;j++)face([[-4.6,h-.04,edge(j)],[-4.6,hem(j),edge(j)],
   [-4.6,hem(j+1),edge(j+1)],[-4.6,h-.04,edge(j+1)]],white)
 }
 hit(-4.58,0,.04,4.4,h-.04,t,h-.23)
 for(const a of [-4.49,-3,-1.52])beam([a,h-.088,-2.12],[a,h-.088,2.12],.045,iron)
 for(const k of sides){
  const y=grade(-4.49,k*2.12)
  disk(-4.49,k*2.12,y-.18,h-y+.14,.048,iron)
  hit(-4.49,k*2.12,.1,.1,h,t)
  beam([-1.52,h-.09,k*2.12],[-1.32,2.84,k*1.6],.047,iron)
  beam([-4.49,h-.09,k*2.12],[-1.4,h-.09,k*2.12],.046,iron)
 }
}

function dial({grade,block,beam,shape,grid,disk},hit,sign){
 // True-north gnomon. The two cutouts are reveals, not a ladder or a
 // visitor shortcut. Slice each soffit contact along the same arch profile.
 const run=12.4,pitch=Math.tan(26.925*Math.PI/180),toe=run/2
 const base=grade(0,toe)+.09,top=z=>base+(toe-z)*pitch
 const low=Math.min(...[-6,-3,0,3,6].map(z=>grade(0,z)))-.45
 const wall=new T.Shape()
 wall.moveTo(-toe,low)
 const spans=[]
 let prev=-toe
 for(const z of [-3.55,-.44]){
  const r=.82,y=grade(0,z)
  const left=z-r
  spans.push([prev,left,low])
  wall.lineTo(left,low)
  for(let j=0;j<=12;j++){
   const p=j*Math.PI/12,a=z-r*Math.cos(p),h=y+1.25+.91*Math.sin(p)
   wall.lineTo(a,h)
   if(j)spans.push([prev,a,Math.min(h,y+1.25+.91*Math.sin((j-1)*Math.PI/12))])
   prev=a
  }
  wall.lineTo(prev,low)
 }
 spans.push([prev,toe,low])
 wall.lineTo(toe,low)
 wall.lineTo(toe,top(toe))
 wall.lineTo(-toe,top(-toe))
 wall.closePath()
 shape(new T.ExtrudeGeometry(wall,{depth:1.65,bevelEnabled:false}).rotateY(-Math.PI/2).translate(.825,0,0),pink)
 const count=34,d=run/count
 for(let n=0;n<count;n++){
  const a=toe-(n+1)*d,b=a+d,y=top(a)
  block(0,y-.09,(a+b)/2,1.19,.18,d,n%2?'#bcae96':'#cec2a8')
  for(const [l,r,lo] of spans){
   const u=Math.max(l,a),v=Math.min(r,b)
   if(v>u)hit(0,(u+v)/2,1.65,v-u,y+.11,0,lo)
  }
 }
 for(const k of sides){
  block(k*.71,top(0)+.077,0,.23,.17,Math.hypot(run,run*pitch),white,0,0,Math.atan(pitch))
  // Paired concave reading surfaces, keyed into the red sandstone cheeks.
  const r=3.49,angle=Math.atan(pitch),c=Math.cos(angle),s=Math.sin(angle)
  const arc=(u,v,delta=0)=>{
   const a=u*1.52,R=r+delta
   return [k*(.825+R*Math.sin(a)),base+4.22-R*Math.cos(a)*c+v*s,
      -.75-R*Math.cos(a)*s-v*c]
  }
  grid(40,1,(u,v)=>arc(u,v-.5),white)
  grid(40,1,(u,v)=>arc(u,v-.5,.22),pink)
  for(const sign of sides)grid(40,1,(u,v)=>arc(u,sign*.5,.22*v),rim)
  grid(1,1,(u,v)=>arc(1,u-.5,.22*v),rim)
  for(let i=0;i<48;i++){
   const t=i/48
   grid(1,1,(u,v)=>arc(t+.0022*u,-.48+v*(i%4?.14:.36),-.005),iron)
   const [x,h,z]=arc(t+.5/48,0,.11)
   hit(x,z,.26,1.02,h+.34,0,h-.34)
  }
  const x=4.39*k,h=base+3.16
  const bottom=Math.min(grade(x,-2),grade(x,1))-.45
  // Staggered blocks share the old cheek volume and one solid contact.
  const course=(h-bottom)/6
  for(let j=0;j<6;j++){
   const sizes=j%2?[.56,1.14,1.13,.62]:[1.15,1.16,1.14]
   let edge=-2.245
   for(const [i,len] of sizes.entries()){
    block(x,bottom+(j+.5)*course,edge+len/2,1.73,course,len,
     [pink,'#ac604b','#a65b49','#a05741'][(j*3+i)%4])
    edge+=len
   }
  }
  hit(x,-.52,1.73,3.45,h)
  for(const side of sides)block(x+side*.765,(bottom+h)/2,1.216,.2,h-bottom,.035,rim)
  block(x,h+.05,-.52,1.75,.1,3.5,rim)
  block(x,base+3.67,-.86,.93,1.06,1.4,pink)
  hit(x,-.86,.93,1.4,base+4.2)
  // Low chain across the bottom step as in the 2026 visitor images.
  const foot=grade(k*1.08,toe+.24)
  disk(k*1.08,toe+.24,foot-.2,1.07,.035,iron)
  disk(k*1.08,toe+.24,foot+.87,.06,.052,'#c3974c')
  hit(k*1.08,toe+.24,.104,.104,foot+.93)
 }
 const y=grade(0,toe+.24)
 for(let j=-6;j<6;j++){
  const link=n=>[n*.18,y+.63+.15*(n/6)**2,toe+.24]
  beam(link(j),link(j+1),.014,iron)
 }
 hit(0,toe+.24,2.23,.08,y+.88)
 block(0,y+.4,toe+.51,.72,.96,.32,rim)
 sign(0,y+.625,toe+.676,.66,.158,0,'NO ENTRY')
 sign(0,y+.403,toe+.676,.66,.176,0,'प्रवेश वर्जित')
 hit(0,toe+.51,.72,.32,y+.88)
}
