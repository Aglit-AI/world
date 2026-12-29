// Photo inspection 2026-12-28. Front sun and overcast views, dome and altar.
// https://www.delfinitrevihouse.com/image/cache/catalog/Rome/Delfini-Trevi-Guest-House-Rome-Location-06-1920x1280.jpg
// https://www.relaisrioneponte.com/es/files/7563/27895016_ImageLargeWidth.jpg
// https://commons.wikimedia.org/wiki/File:Sant%27Agnese_in_Agone_(Rome)_-_Dome.jpg
// https://lacamaradelarte.com/obra/iglesia-de-santa-ines/
// Independent procedural studies. No embedded photograph.
// map-ref: Q1192577 Sant'Agnese in Agone, Piazza Navona, Rome. 2026-12-28.
// https://www.santagneseinagone.org/orari-dapertura-e-recapiti/
// https://www.churches-of-rome.info/CoR_Info/SAA-109/109-Sant%27%20Agnese%20in%20Agone.pdf#page=4
// Vicariate facade, plan items 1–3, Greek cross, side dedications, eight Cottanello shafts.
// https://omniavaticanrome.org/system/uploads/ckeditor/attachments/232/Igreja_de_Sant_Agnese_em_Agone_Brochure_.pdf
// https://omniavaticanrome.org/system/uploads/ckeditor/attachments/231/Kirche_von_Sant_Agnese_in_Agone_Brochure_.pdf
// https://corvinus.nl/2025/02/16/rome-santagnese-in-agone-2/
// https://www.openstreetmap.org/way/52333460 © OpenStreetMap contributors
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/8759/6088.pbf
// Hidden 3255530 contour, 222890 parts, paved apron 1259881462.
// Inferred PT proportions, steps, entry motion, seating, lights, ornament and heights.
// Central daytime threshold only. No access claim for crypt, side portals or chancel.
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {handmade} from '../handmade.js'
import {ShapeUtils,Vector2} from 'three'
const id='Q1192577',name='Sant’Agnese in Agone',pi=Math.PI,sides=[-1,1]
const stone='#dac9b1',ivory='#f3e8cf',gold='#be9146',red='#9e5144',green='#44695e',wood='#69422c',iron='#423933'
export function apply(data,frame,key,i,j){
  if(i!==8759||j!==6088)return
  const [X,Z]=frame.position(41.89874,12.47258)
  const outline=[[2.5,-29.3],[15.8,-30.2],[16.3,-21.3],[14,-21.3],[12.7,-18.2],[12.7,-11.1],[14,-11.1],[14.9,1],[13.6,1.4],[13.6,3.2],[14.5,8.5],[15.4,10.3],[16.3,11.2],[18.5,11.2],[19.4,29],[-17.1,31.2],[-19.3,-23.1],[2.9,-24.4]]
  // The generic shell is hidden in this tile. Require all five registered parts.
  const expected=[[16,-13.1,-11.1,11.8,-4.4,-15.3,-5.7],[8,2,-3.5,-5.5,-1.7,-1.5,1],
    [8,8.7,-22.2,10,-28.8,14.9,-22.6],[8,11.8,13,18,17.8,13.6,19.2],
    [4,-3.3,17.8,-3.7,12.1,3.4,17.4]]
  const found=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.rim?.length||Math.hypot(h.x-X,h.z-Z)>50)continue
    const r=h.rim[0],has=(x,z)=>r.some(([a,b])=>Math.hypot(a-X-x,b-Z-z)<.95)
    if(has(14,-11.1)&&has(14.9,1))return
    const n=expected.findIndex(([count,a,b,c,d,e,f])=>r.length===count&&has(a,b)&&has(c,d)&&has(e,f))
    if(n<0)continue
    if(found.has(n)||h.rim.length!==1||h.lift||h.tiered||h.part||h.model||h.campusArt||h.protected||h.authored||h.profile||h.residence)return
    found.set(n,{h,cell})
  }
  if(found.size!==5)return
  const rim=outline.map(([x,z])=>[X+x,Z+z])
  const [a,b]=rim[6],[u,v]=rim[7],angle=Math.atan2(v-b,a-u)
  const C=Math.cos(angle),S=Math.sin(angle),ox=(a+u)/2,oz=(b+v)/2
  const world=(x,z)=>[ox+C*x+S*z,oz-S*x+C*z]
  const local=(x,z)=>[C*(x-ox)-S*(z-oz),S*(x-ox)+C*(z-oz)]
  const art=church(world,local,angle,rim.map(p=>local(...p)))
  const host=found.get(0).h
  for(const [n,{h,cell}] of found)if(n)cell.houses.splice(cell.houses.indexOf(h),1)
  Object.assign(host,handmade,{rim:[rim],name,anchor:art.door,campusArt:art,height:17,
    shape:'flat',levels:1,unknown:false,pitched:false,colour:stone,tile:stone})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||prior?.call(data.mask,x,z)
  }
}
function church(world,local,angle,rim){
  const [ox,oz]=world(0,0),door={x:ox,z:oz,length:3,width:3,normal:angle,primary:true,thresholdDepth:.4}
  const slate='#495260',ebony='#24242a',pale='#eee2c9'
  const rows=[],blocks=[],seats=[],lamps=[],steps=[],rooms=[],W=1.5,H=5
  const room=(id,name,x,z,w,d)=>rooms.push({id,name,x,z,w,d,kind:'hall'})
  room('entry','Vestibolo',-4,-7,8,7)
  room('cross','Crociera',-9,-25,18,18)
  room('agnes','Cappella di Sant’Agnese',9,-20,7,8)
  room('sebastian','Cappella di San Sebastiano',-16,-20,7,8)
  const at=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const plan={building:id,id:'PT',floorLabel:'PT',revision:3,estimated:true,partial:true,trainingEligible:false,y:0,
    source:'https://www.churches-of-rome.info/CoR_Info/SAA-109/109-Sant%27%20Agnese%20in%20Agone.pdf#page=4',
    rooms,doors:[[0,0,2.9,0],[0,-7,8,0],[-9,-16,0,8],[9,-16,0,8]],windows:[],footprints:[],furniture:[],
    features:[{id:id+'-exit',name:'Piazza Navona',kind:'exit',outdoors:true,publicEntry:true,x:0,z:0,to:[]},
      {id:id+'-altar',kind:'info',name:'Altare maggiore',x:0,z:-23.7,to:[]}]}
  const plans=[plan]
  function box(x,y,z,w,h,d,col,solid=false,yaw=0,type='box'){
    const p={x,y,z,w,h,d,col,yaw,type}
    rows.push(p)
    if(solid)blocks.push(p)
    return p
  }
  const drum=(x,y,z,w,h,col,solid=false)=>box(x,y,z,w,h,w,col,solid,0,'round')
  const wall=(x,z,w,d,h=14,col=ivory)=>box(x,h/2,z,w,h,d,col,true)
  const lamp=(x,y,z)=>{
    box(x,y,z,.25,.44,.25,'#ffe6a0',false,0,'lamp')
    drum(x,y-.26,z,.38,.08,gold)
    lamps.push([x,y,z])
  }
  for(const r of rooms)box(r.x+r.w/2,-1.5,r.z+r.d/2,r.w,3,r.d,stone)
  for(const k of sides){
    wall(k*4.18,-3.5,.36,7,16)
    box(k*2,14.35,-3.5,4,.7,7,ivory)
    wall(k*6.5,-6.8,5,.4)
    wall(k*6.5,-25.2,5,.4)
    for(const sign of sides){
      wall(k*9.2,-16+sign*6.5,.4,5)
      wall(k*12.5,-16+sign*4.2,7,.4)
      // Paired marble shafts at the four arms
      for(const [x,z] of [[k*4.48,-16+sign*8.32],[k*8.32,-16+sign*4.48]]){
        wall(x,z,1.14,1.14,.75,stone)
        drum(x,6.15,z,.88,10.8,red,true)
        for(const y of [.88,11.56,12.25])drum(x,y,z,1.12,.17,gold)
        for(let j=0;j<8;j++)drum(x+.44*Math.cos(j*pi/4),11.91,z+.44*Math.sin(j*pi/4),.23,.62,ivory)
      }
      const x=k*6.5,z=-16+sign*6.5,yaw=k*sign*pi/4
      box(x,6.6,z,5.65,13.2,.56,stone,true,yaw)
      box(x-k*.24,5,z-sign*.24,3.18,6.1,.18,green,false,yaw)
      box(x-k*.34,5,z-sign*.34,2.87,5.8,.17,ivory,false,yaw)
    }
    wall(k*16.2,-16,.4,8)
    wall(k*15.31,-16,1.38,4,1.2,red)
    box(k*15.84,5.45,-16,.32,7,4.3,gold)
    box(k*15.61,5.45,-16,.16,6.64,3.94,green)
    drum(k*15.34,4.1,-16,.74,3.76,ivory)
    box(k*15.34,6.28,-16,.7,.83,.7,ivory,false,0,'orb')
    for(let j=0;j<4;j++){
      const x=k*2.62,z=-12.65-j*1.68
      seats.push([x,z])
      box(x,.47,z,2.78,.1,.54,wood)
      box(x,.75,z+.22,2.78,.46,.1,wood)
      for(const t of sides)box(x+t*1.08,.21,z,.12,.42,.41,wood)
      blocks.push({x,z,w:2.78,d:.54,y:.49,h:.98,yaw:0})
    }
    box(k*3.7,9.6,-4,.04,8.8,.04,iron)
    lamp(k*3.7,5,-4)
    box(k*4.48,4.3,-23.96,.075,.08,.66,gold)
    lamp(k*4.48,4.3,-23.66)
  }
  wall(0,-25.1,8,.2,.93,iron)
  wall(0,-27,5,2,1.32,ivory)
  wall(0,-29,9,.65,15,stone)
  box(0,6.6,-28.5,6,9,.43,gold)
  box(0,6.6,-28.2,5.6,8.6,.25,ivory)
  for(const k of sides){
    drum(3.4*k,6,-28,.84,12,green)
    box(k*.85,5.4,-27.8,1.2,4.5,.77,stone,false,0,'orb')
    drum(k*.85,7.83,-27.8,.65,.8,ivory)
  }
  // Marble reredos, gilded frame and paired green shafts. Keep behind rail.
  for(const k of sides){
    drum(k*2.67,6,-27.75,.54,11.5,green)
    for(const x of [2.67,3.4])for(const y of [1.54,11.55])drum(x*k,y,-27.75,.76,.45,gold)
    for(let n=0;n<7;n++){
      const x=k*(.38+.63*(n%3)),y=3.7+Math.floor(n/3)*2.33+.69*(n%2)
      box(x,y,-27.67,.86,1.72,.66,ivory,false,0,'orb').roll=k*(.4-.13*n)
      box(x,y+.83,-27.53,.43,.5,.44,ivory,false,0,'orb')
    }
    if(k>0)for(const z of [-28,-26,-24.5])arch(0,11.65,z,3.69,.29,gold)
    if(k>0)for(const h of [1.45,1.83])box(0,h,-26.5,5.6,.17,.75,pale)
    for(const z of [-23,-9])for(const j of [0,1]){
      const x=k*(5.36+.31*j)
      box(x,6.66,z,.25,11.3,.34,ivory)
      box(x,12.28,z,.39,.43,.48,gold)
    }
  }
  // Real open drum windows between solid piers. Inset coffer rings.
  for(let i=0;i<16;i++){
    const a=i*pi/8,x=Math.sin(a),z=Math.cos(a)
    box(9.2*x,13.16,-16+9.2*z,3.68,1.72,1.22,ivory,false,a)
    box(9.2*x,14,-16+9.2*z,3.68,.16,1.56,gold,false,a)
    box(9.2*x,18.5,-16+9.2*z,3.67,8.96,.55,stone,false,a,i%2?'box':'glass')
    if(!(i%2)){
      plan.windows.push([9.2*x,-16+9.2*z,3.67*z,-3.67*x])
      box(9.2*x,18.5,-16+9.2*z,.11,8.96,.62,iron,false,a)
      for(const y of [17,20])box(9.2*x,y,-16+9.2*z,3.67,.1,.62,iron,false,a)
    }
    if(i%2)for(const k of sides){
      for(const d of [.86,1.31]){
        const u=8.81*x+k*d*z,v=-16+8.81*z-k*d*x
        box(u,18.49,v,.4,8.84,.31,ivory,false,a)
        for(const y of [14.43,22.59])box(u,y,v,.56,.43,.48,gold,false,a)
      }
    }else{
      for(const j of [-2,-1,1,2])box(9.2*x+j*.61*z,18.5,-16+9.2*z-j*.61*x,.055,8.96,.6,iron,false,a)
      for(const y of [15.5,18.5,21.5])box(9.2*x,y,-16+9.2*z,3.67,.068,.62,iron,false,a)
      for(let j=0;j<14;j++){
        const t=(j+.5)*pi/14,d=1.79*Math.cos(t)
        box(8.72*x+d*z,21.62+1.24*Math.sin(t),-16+8.72*z-d*x,.43,.18,.38,gold,false,a).roll=t-pi/2
      }
    }
    for(const y of [12.5,13.72,22.99])box(9*x,y,-16+9*z,3.6,.16,1.28,ivory,false,a)
    box(9.2*x,23.3,-16+9.2*z,3.68,.64,.95,gold,false,a)
    box(0,.008,-16,.12,.016,12,red,false,a/2)
  }
  drum(0,.024,-16,2.32,.024,green)
  drum(0,.044,-16,2.02,.016,ivory)

  // All surrounding walls follow the recovered contour. Only edge six opens.
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length],a=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z)
    if(i!==6)box((x+u)/2,7,(z+v)/2,w,18,.4,stone,true,a)
    else{
      for(const k of sides)wall(k*(w/4+W/2),0,w/2-W,.4,16,stone)
      box(0,6.475,0,2*W,2.95,.4,stone,true)
      box(0,10.25,0,2*W,4.6,.07,'#516077',true,0,'glass')
      plan.windows.push([0,0,2*W,0])
      box(0,14.275,0,2*W,3.45,.4,stone,true)
    }
  }
  // Front studies from both photographs above. Central daytime route only.
  // The right leaf is seen open in one exposure; its internal link is unknown.

  function beam(x,y,z,w,h,d,color,roll){
    box(x,y,z,w,h,d,color).roll=roll
  }
  function pediment(x,y,z,w,rise,d){
    for(const k of sides){
      for(let j=0;j<16;j++){
        const h=rise*(1-(j+.5)/16)
        box(x+k*(j+.5)*w/32,y+h/2,z,w/32,h,d,stone)
      }
      beam(x+k*w/4,y+rise/2+.08,z,Math.hypot(w/2,rise)+.1,.15,d+.2,ivory,-k*Math.atan2(rise,w/2))
    }
    box(x,y,z,w+.24,.18,d+.28,pale)
  }
  function arch(x,y,z,r,d,col){
    for(let n=0;n<18;n++){
      const a=(n+.5)*pi/18
      beam(x+r*Math.cos(a),y+r*Math.sin(a),z,pi*r/18+.01,.24,d,col,a-pi/2)
    }
  }
  function balusters(x,y,z,w,n){
    box(x,y,z,w,.16,.52,stone)
    box(x,y+.85,z,w,.16,.46,pale)
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5)
      drum(u,y+.42,z,.115,.8,pale)
      drum(u,y+.33,z,.21,.34,stone)
    }
  }
  function grille(x,y,z,w,h){
    for(let j=-2;j<=2;j++)box(x+w*j/6,y,z,.046,h,.105,iron)
    for(let j=-3;j<=3;j++)box(x,y+h*j/8,z,w,.042,.107,iron)
    for(const k of sides){
      box(x+k*(w/2+.095),y,z,.19,h+.38,.32,pale)
      box(x,y+k*(h/2+.095),z,w,.19,.32,pale)
    }
  }
  for(const k of sides){
    for(const x of [3.14,4.85]){
      drum(k*x,6.8,.24,1,13.6,ivory,true)
      for(const y of [.48,12.8,13.5])drum(k*x,y,.24,1.25,.42,stone,true)
      for(let n=-2;n<=2;n++)drum(k*x+n*.21,13,.76,.19,.64,pale)
    }
    // Return windows and dark closed side doors follow the mapped setback.
    const a=rim[k>0?4:9],b=rim[k>0?5:10]
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,yaw=Math.atan2(a[1]-b[1],a[0]-b[0])
    const c=Math.cos(yaw),s=Math.sin(yaw)
    function relief(u,y,d,w,h,t,col,type='box'){
      box(x+c*u+s*d,y,z-s*u+c*d,w,h,t,col,false,yaw,type)
    }
    relief(0,2.1,.25,2.3,4.2,.09,ebony)
    for(const t of sides){
      relief(t*1.28,2.22,.35,.24,4.44,.32,pale)
      for(const h of [.78,2.1,3.42])relief(.56*t,h,.317,.91,1.08,.055,'#3d3940')
      relief(0,9.55+t*1.45,.32,2.9,.18,.28,pale)
      relief(1.36*t,9.55,.32,.18,2.9,.28,pale)
    }
    relief(0,4.46,.35,2.88,.24,.32,ivory)
    relief(0,5.93,.23,1.74,2.26,.47,ivory,'orb')
    relief(0,5.93,.37,1.25,1.83,.36,iron,'orb')
    relief(0,9.55,.26,2.53,2.69,.1,stone)
    const tx=k>0?20:-21.2
    const towerStart=rows.length
    box(tx,16.75,-3,6.45,1.5,6,stone)
    box(tx,8.5,.37,2.8,4.6,.24,slate)
    grille(tx,8.5,.6,2.8,4.6)
    pediment(tx,11.22,.58,3.55,1.01,.48)
    balusters(tx,5.52,.75,3.35,9)
    // Dial, two open bell stages and shaped lead cap
    box(tx,16.33,.21,2.38,2.38,.38,pale,false,0,'orb')
    box(tx,16.33,.34,1.96,1.96,.28,'#b2a38b',false,0,'orb')
    for(let j=0;j<12;j++){
      const a=j*pi/6
      beam(tx+.79*Math.sin(a),16.33+.79*Math.cos(a),.49,.054,.16,.06,iron,-a)
    }
    beam(tx+.24,16.53,.52,.69,.069,.06,iron,.7)
    beam(tx-.14,16.05,.53,.67,.074,.07,iron,1.1)
    for(const y of [17.5,23.1,28.7]){
      box(tx,y,-3,6.93,.4,6.7,pale)
      box(tx,y-.33,-3,6.64,.26,6.42,stone)
    }
    for(const y of [17.7,23.3]){
      for(const t of sides)for(const u of sides){
        const p=tx+t*2.19,q=-3+2.18*u
        drum(p,y+2.5,q,1.19,5,stone)
        drum(p+t*.59,y+2.5,q+.38*u,.52,5,pale)
        drum(p,y+4.72,q,1.48,.35,pale)
      }
      arch(tx,y+3,-.82,1.69,1.18,pale)
      balusters(tx,y,-.43,3.4,10)
    }
    drum(tx,29.4,-3,5.54,1.08,stone)
    for(let j=0;j<18;j++)drum(tx,29.99+j*.19,-3,1.05+4.58*(1-j/18)**2,.2,slate)
    drum(tx,33.87,-3,.35,1.2,gold)
    box(tx,34.55,-3,.7,.7,.7,gold,false,0,'orb')
    for(let m=towerStart;m<rows.length;m++)rows[m].z+=k>0?3.53:3.15
  }
  for(const y of [13.75,14.13])box(0,y,.29,12.3,.35,1.42,ivory)
  pediment(0,14.38,.39,12,2.36,.78)
  for(const k of sides){
    drum(k*2.09,2.74,1.03,.49,5.48,'#74807b',true)
    for(const h of [.27,5.19])drum(k*2.09,h,1.03,.7,.5,ivory,true)
    box(k*1.64,2.5,.3,.27,5,.34,pale,true)
  }
  box(0,5.26,.73,4.91,.52,1.74,ivory)
  pediment(0,5.58,.76,5.07,1.02,1.64)
  box(0,6.31,1.59,1.08,1.44,.35,pale,false,0,'orb')
  for(const k of sides)box(k*.65,6.02,1.59,.64,.47,.32,ivory,false,0,'orb')
  grille(0,10.25,.04,3,4.6)
  balusters(0,7.66,.51,3.64,10)
  // Open lantern above the painted cupola.
  for(let n=0;n<8;n++){
    const a=n*pi/4
    drum(1.58*Math.cos(a),34.79,-16+1.58*Math.sin(a),.42,3.96,ivory)
  }
  drum(0,36.83,-16,3.96,.38,stone)
  box(0,36.99,-16,3.29,2.5,3.29,slate,false,0,'orb')
  drum(0,38.72,-16,.17,1.8,gold)
  box(0,39.1,-16,1.05,.13,.13,gold)
  const leaves=sides.map(k=>({k,t:0,park:0,w:W,d:.10,y:H/2,h:H}))
  let floor,origin,terrain,obstacles,last=0
  function pose(l){
    l.yaw=-l.k*l.t*pi/2
    const c=Math.cos(l.yaw),s=Math.sin(l.yaw)
    l.x=l.k*(W+l.park-W*.5*c);l.z=-.31+l.k*.5*W*s
    if(l.mesh){l.mesh.position.set(l.x,0,l.z);l.mesh.rotation.y=l.yaw}
    if(l.hit){
      const [a,b]=world(l.x,l.z)
      Object.assign(l.hit,{x:a+origin.x,z:b+origin.z,c:Math.cos(angle+l.yaw),s:Math.sin(angle+l.yaw)})
    }
    if(l.bounds){
      // Axis-aligned map rows follow the actual panel, not the swept box.
      const w=W/l.bounds.length
      for(let j=0;j<l.bounds.length;j++){
        const u=(j+.5)*w-W/2,b=l.bounds[j]
        b[0]=l.x+c*u;b[2]=l.z-s*u
        b[3]=w*Math.abs(c)+l.d*Math.abs(s)
        b[5]=w*Math.abs(s)+l.d*Math.abs(c)
      }
    }
  }
  // In each hinge frame +u points to the closed tip, +v into the church.
  // Test the retained rectangle exactly, including the carved faces.
  function clearPose(l,u,v,r,t,park=0){
    const c=Math.cos(t*pi/2),s=Math.sin(t*pi/2),a=(u+park)*c+v*s
    return Math.hypot(Math.max(0,-a,a-W),Math.max(0,Math.abs(v*c-(u+park)*s)-l.d/2))>=r
  }
  // A leaf sweeps a sector thickened by half its depth. Check the whole
  // interval in either direction, including the two tips and the pivot.
  function clearArc(l,u,v,r,next){
    const lo=Math.min(l.t,next)*pi/2,hi=Math.max(l.t,next)*pi/2
    const a=Math.atan2(v,u),gap=r+l.d/2+.005
    if(a>=lo&&a<=hi)return Math.hypot(u,v)>W+gap
    function clearEdge(theta){
      const c=Math.cos(theta),s=Math.sin(theta)
      const d=Math.max(0,Math.min(W,u*c+v*s))
      return Math.hypot(u-d*c,v-d*s)>gap
    }
    return clearEdge(lo)&&clearEdge(hi)
  }
  function update(init=false){
    const p=G.player?.pos
    if(!p||!origin){for(const l of leaves)pose(l);return}
    const now=performance.now(),rate=Math.min(.1,Math.max(0,(now-last)/1000))*3.8
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const feet=p.y-origin.y-floor,r=Math.max(.4,G.player?.shape?.r??.4)
    const occupied=feet<H&&feet+1.9>0
    const target=occupied&&Math.abs(x)<3.25&&z<4&&z> -5?1:0
    for(const l of leaves){
      const u=W-l.k*x,v=-.31-z
      if(init===true){
        if(occupied&&!clearPose(l,u,v,r,l.t,l.park)){
          // Mount only. If both normal stops intersect the avatar, fold
          // against the inner return. Directly on the pin no rotation can
          // clear a body. In that case park the panel along that return.
          l.park=0
          if(clearPose(l,u,v,r,1))l.t=1
          else if(clearPose(l,u,v,r,0))l.t=0
          else{
            l.t=2
            if(!clearPose(l,u,v,r,2))l.park=.88
          }
        }
      }else if(l.park>0){
        // The union of translated panels occupies [-W-park,-next] in u.
        // Finish reseating at the pin before attempting a rotation.
        const next=Math.max(0,l.park-rate)
        const gap=Math.hypot(Math.max(0,-W-l.park-u,u+next),Math.max(0,Math.abs(v)-l.d/2))
        if(!occupied||gap>r+.005)l.park=next
      }else if(l.t!==target){
        const next=l.t+Math.max(-rate,Math.min(rate,target-l.t))
        if(!occupied||clearArc(l,u,v,r,next))l.t=next
      }
      pose(l)
    }
  }
  for(const l of leaves)pose(l)
  const solids=blocks.filter(p=>p.y-p.h/2<1.84&&p.y+p.h/2>.1)
  function polygon(p){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      [p.x+(a*p.w*c+b*p.d*s)/2,p.z+(b*p.d*c-a*p.w*s)/2])
  }
  for(const p of solids){
    const points=polygon(p)
    if(points.some(([x,z])=>at(x,z)))plan.footprints.push({kind:p.h>1?'partition':'furniture',points})
  }
  const touch=(p,x,z)=>{
    const a=x-p.x,b=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    return Math.abs(a*c-b*s)<p.w/2&&Math.abs(a*s+b*c)<p.d/2
  }
  const stair=(x,z)=>Math.abs(x)<=5.9&&z>=0&&z<=6.45
  // 25 full-width ground samples, including x=0. A shared maximum at
  // the toe used to add max(ground)-ground(0) to the first riser.
  // Each tread fades the crossfall to zero at the common top landing.
  const bands=24,span=11.8/bands
  const across=j=>(j-bands/2)*span
  function tread(r,x){
    const t=Math.max(0,Math.min(bands,x/span+bands/2))
    const j=Math.min(bands-1,Math.floor(t))
    return r.heights[j]+(r.heights[j+1]-r.heights[j])*(t-j)
  }
  function bake(){
    steps.length=0
    const foot=Array.from({length:bands+1},(_,i)=>terrain(...world(across(i),6.45))+.012)
    floor=Math.max(...foot)+1.65
    for(const r of rooms)for(let x=r.x;x<=r.x+r.w;x++)for(let z=r.z;z<=r.z+r.d;z++)
      floor=Math.max(floor,terrain(...world(x,z))+.1)
    const n=Math.max(10,Math.ceil((floor-Math.min(...foot))/.18)),d=4.95/n
    steps.push({z:.75,d:1.5,heights:foot.map(()=>0)})
    for(let j=0;j<n;j++)steps.push({z:1.5+(j+.5)*d,d,heights:foot.map(y=>(y-floor)*(j+1)/n)})
  }
  function drawTreads(T,root,release){
    const vertices=[]
    function face(a,b,c,d){vertices.push(...a,...b,...c,...a,...c,...d)}
    for(const [i,r] of steps.entries()){
      const a=r.z-r.d/2,b=a+r.d,next=steps[i+1]
      for(let j=0;j<bands;j++){
        const l=across(j),u=across(j+1),h=r.heights[j],t=r.heights[j+1]
        face([l,h,a],[l,h,b],[u,t,b],[u,t,a])
        face([l,h,b],[l,next?next.heights[j]:h-3,b],[u,next?next.heights[j+1]:t-3,b],[u,t,b])
      }
      for(const k of sides){
        const x=k*5.9,y=tread(r,x)
        face([x,y,a],[x,y,b],[x,y-3,b],[x,y-3,a])
      }
    }
    const g=new T.BufferGeometry(),m=new T.MeshLambertMaterial({color:stone,side:T.DoubleSide})
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.computeVertexNormals()
    root.add(new T.Mesh(g,m));release.push(g,m)
  }
  // Twin railings and outer guards share the tread crossfall.
  // Inner rails stop before the canopy bases. At z>=1.5 they
  // leave 3.832 m between rails. Each hinge is .11 m behind the wall.
  const rails=[],railRuns=[]
  function railAt(x,z){
    return railRuns.some(r=>Math.abs(r.x-x)<.044&&Math.abs(z-r.z)<=r.d/2)
  }
  function fence(){
    rails.length=railRuns.length=0
    for(const k of sides)for(const width of [1.96,5.71])for(let j=1;j<steps.length;j++){
      const {d,z}=steps[j],x=k*width,h=tread(steps[j],x)
      railRuns.push({x,z,d,h})
      rails.push({x,y:h+.51,z,w:.056,h:.06,d,type:'box',yaw:0,col:iron})
      rails.push({x,y:h+.52,z,w:.064,h:1.04,d:.064,type:'box',yaw:0,col:iron})
      rails.push({x,y:h+1.04,z,w:.088,h:.085,d,type:'box',yaw:0,col:iron})
    }
  }
  const art={id,door,entryId:id+'-exit',approach:9,plans,wall(){},tickEntry:()=>update(),
    components:[{id:'drum',glass:true,lightSource:false},...lamps.map((position,i)=>({id:'light'+i,
      glass:false,lightSource:true,light:{position,control:'always',groupId:id,floorId:'PT',color:'#ffde9e',kind:'lamp'}}))],
    splitContact:()=>true,streetEdges:new Set([6]),
    paved(p,q){const [x,z]=local(p,q);return stair(x,z)||!!at(x,z)},
    blockedAt(p,q){
      const [x,z]=local(p,q)
      if(z>7||z< -36||Math.abs(x)>36)return false
      update()
      if(stair(x,z)&&railAt(x,z))return true
      if(solids.some(r=>touch(r,x,z))||leaves.some(r=>touch(r,x,z)))return true
      if(stair(x,z)||at(x,z))return false
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    walkAt(p,q){
      if(floor==null)return
      const [x,z]=local(p,q)
      if(at(x,z))return floor
      if(stair(x,z))return floor+tread(steps.find(r=>z<=r.z+r.d/2+1e-6)??steps[steps.length-1],x)
    },
    mapAt(p,q,y){
      if(floor==null)return
      const [x,z]=local(p,q),r=at(x,z),feet=y+terrain(ox,oz)-floor
      if(!r||z>-.22||feet<-.55||feet>3.4)return
      return {id:'PT',name,room:r.name,plans,x,z,obstacles,outline:true,planAngle:-angle}
    },
    interior(host,{ground,offset,store,solid}){
      terrain=ground;origin=offset;bake();fence()
      host.doors.push({...door,y:floor})
      if(!store||!offset)return
      function hit(x,z,w,d,l,h,a=0,type='smooth',extra={noGrip:true}){
        const [u,v]=world(x,z)
        const contact=solid(offset.x+u,offset.z+v,w/2,d/2,angle+a,offset.y+floor+l,offset.y+floor+h,type,extra)
        return store.add(contact)??contact
      }
      for(const p of blocks)hit(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2,p.yaw,
        p.h>9&&p.z< -5?'wall':'smooth',p.h>9&&p.z< -5?{}:{noGrip:true})
      for(const r of rooms)hit(r.x+r.w/2,r.z+r.d/2,r.w,r.d,-3,0,0,'roof')
      for(const r of railRuns)hit(r.x,r.z,.088,r.d,r.h,r.h+1.09)
      for(const r of steps){
        const datum=offset.y+floor
        hit(0,r.z,11.8,r.d,Math.min(...r.heights)-3,Math.max(...r.heights),0,'roof',{
          noGrip:true,stair:true,sampleTop:(X,Z)=>datum+tread(r,local(X-offset.x,Z-offset.z)[0])
        })
      }
      obstacles=solids.flatMap(p=>{
        const c=Math.abs(Math.cos(p.yaw)),s=Math.abs(Math.sin(p.yaw))
        const n=c>.2&&s>.2?Math.ceil(p.w/.4):1
        return Array.from({length:n},(_,j)=>{
          const off=((j+.5)/n-.5)*p.w
          return [p.x+off*Math.cos(p.yaw),p.y-p.h/2,p.z-off*Math.sin(p.yaw),
            c*p.w/n+s*p.d,p.h,c*p.d+s*p.w/n]
        })
      })
      for(const l of leaves){
        l.hit=null
        l.bounds=Array.from({length:16},()=>[0,0,0,0,H,0])
        obstacles.push(...l.bounds)
      }
      update(true)
      for(const l of leaves)l.hit=hit(l.x,l.z,W,.1,0,H,l.yaw,'smooth',{noGrip:true,sweepRadius:3.3})
    },
    roof(host,cap,{tri}){
      const y=(floor??host.base+1.65)+16
      const outer=rim.map(([x,z])=>new Vector2(x,z)),hole=[]
      for(let n=0;n<16;n++){
        const a=(n+.5)*pi/8
        hole.push(new Vector2(9.38*Math.sin(a),-16+9.38*Math.cos(a)))
      }
      const points=outer.concat(hole).map(p=>{const [x,z]=world(p.x,p.y);return [x,y,z]})
      for(const [a,b,c] of ShapeUtils.triangulateShape(outer,[hole]))tri(points[a],points[c],points[b],stone,true)
      return {clipped:true,height(p,q){
        const [x,z]=local(p,q),r=Math.hypot(x,z+16)
        return r<9.48?y+7.6+Math.sqrt(9.48**2-r*r):y
      }}
    },

    drawElevation(host,{i,T,parent}){
      if(i!==6)return true
      const base=floor??host.base+1.65,root=new T.Group(),release=[]
      root.position.set(ox,base,oz);root.rotation.y=angle;parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.26,top:r.id==='cross'?33:16})))
      const all=rows.concat(rails)
      if(steps.length)drawTreads(T,root,release)
      for(const type of ['box','glass','orb','round','lamp']){
        const batch=all.filter(p=>p.type===type)
        const geo=type==='orb'?new T.SphereGeometry(.5,16,12):type==='round'?new T.CylinderGeometry(.5,.5,1,24):new T.BoxGeometry()
        const mat=type==='lamp'?new T.MeshBasicMaterial():type==='glass'?
          new T.MeshPhongMaterial({transparent:true,opacity:.32,depthWrite:false}):new T.MeshLambertMaterial()
        const mesh=new T.InstancedMesh(geo,mat,batch.length),o=new T.Object3D()
        batch.forEach((p,n)=>{
          o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.yaw,p.roll||0,'YXZ');o.scale.set(p.w,p.h,p.d)
          o.updateMatrix();mesh.setMatrixAt(n,o.matrix);mesh.setColorAt(n,new T.Color(p.col))
        })
        mesh.userData.glass=type==='glass';mesh.userData.lightSource=type==='lamp'
        if(type==='glass')mesh.onBeforeRender=()=>update()
        root.add(mesh);release.push(mesh,geo,mat)
      }
      // Separate outside lead and inward-facing painted plaster. No bars
      // across the oculus. Original bands of clouds and drapery in UV space.
      const gilt=new T.MeshLambertMaterial({color:gold})
      const canvas=document.createElement('canvas')
      canvas.width=1536;canvas.height=460
      const ctx=canvas.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,460)
      grad.addColorStop(0,'#ffdfa1');grad.addColorStop(.42,'#94a6ad');grad.addColorStop(1,'#776252')
      ctx.fillStyle=grad;ctx.fillRect(0,0,1536,460)
      let state=1192577
      function random(){state=state*16807%2147483647;return state/2147483647}
      function dab(x,y,a,b,r,col){
        ctx.beginPath();ctx.ellipse(x,y,a,b,r,0,2*pi);ctx.fillStyle=col;ctx.fill()
      }
      for(let j=0;j<720;j++){
        const x=random()*1536,y=random()*460
        dab(x,y,10+random()*63,3+random()*18,random()-.5,j%3?'#efce9659':'#56372845')
      }
      for(let j=0;j<110;j++){
        const x=random()*1536,y=58+random()*375,a=random()*1.5-.75
        ctx.save();ctx.translate(x,y);ctx.rotate(a)
        dab(-14,2,24,6,.52,'#f1d8ac');dab(14,3,23,6,-.52,'#edd9b9')
        dab(0,0,12,30,0,['#702718','#224761','#ab6939','#805445'][j%4])
        dab(4,4,6,22,.22,'#ffc47f69');dab(1,-29,8,9,0,'#56332a')
        dab(3,-27,6,7,0,'#efb280');ctx.restore()
      }
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
      const outer=new T.MeshLambertMaterial({color:slate})
      const fresco=new T.MeshBasicMaterial({map,side:T.BackSide})
      const hole=.177
      function addDome(geo,mat,y){
        const m=new T.Mesh(geo,mat)
        m.position.set(0,y,-16);root.add(m);return m
      }
      const shell=new T.SphereGeometry(9.48,80,36,0,2*pi,hole,pi/2-hole)
      addDome(shell,outer,23.6);addDome(shell,fresco,23.6)
      const rib=new T.TorusGeometry(9.54,.094,8,32,pi/2-hole)
      const trim=new T.MeshLambertMaterial({color:ivory})
      for(let n=0;n<16;n++)addDome(rib,trim,23.6).rotation.y=n*pi/8
      release.push(gilt,map,shell,outer,fresco,rib,trim)
      for(const [r,y,d] of [[1.67,32.9,.2],[1.9,32.7,.13],[2.18,32.61,.12],[9.08,23.54,.19],[8.83,14.08,.21]]){
        const ring=new T.TorusGeometry(r,d,10,72)
        addDome(ring,gilt,y).rotation.x=pi/2;release.push(ring)
      }
      const sky=new T.CircleGeometry(1.59,48)
      const glow=new T.MeshBasicMaterial({color:'#fff0ce',transparent:true,opacity:.86,depthWrite:false,side:T.DoubleSide})
      const eye=addDome(sky,glow,32.89);eye.rotation.x=pi/2;eye.userData.glass=true
      release.push(sky,glow)
      for(const pos of lamps){
        const light=new T.PointLight(0xffde9e,48,14,2)
        light.position.set(...pos);root.add(light)
      }
      const slab=new T.BoxGeometry(),oak=new T.MeshStandardMaterial({color:ebony}),ridge=new T.MeshStandardMaterial({color:'#413d3b'})
      release.push(slab,oak,ridge)
      for(const l of leaves){
        const g=l.mesh=new T.Group()
        root.add(g);pose(l)
        const panel=new T.Mesh(slab,oak)
        panel.scale.set(W,H,.08);panel.position.y=H/2;g.add(panel)
        // Both faces, within the .10 m swept contact envelope.
        for(const side of sides)for(let j=0;j<4;j++){
          const y=.625+j*1.25
          for(const t of sides)for(const vertical of [true,false]){
            const rail=new T.Mesh(slab,ridge)
            rail.scale.set(vertical?.068:1.24,vertical?1.02:.068,.009)
            rail.position.set(vertical?t*.59:0,y+(vertical?0:t*.48),side*.0445)
            g.add(rail)
          }
          const boss=new T.Mesh(slab,ridge)
          boss.position.set(0,y,side*.0445);boss.rotation.z=pi/4
          boss.scale.set(.39,.39,.009);g.add(boss)
        }
      }
      let registered=false
      function attach(){
        if(!origin||registered)return
        registered=true
        for(const [x,z] of seats){
          const [u,v]=world(x,z)
          addBench(parent,new T.Matrix4().makeRotationY(angle+pi).setPosition(u,base,v),origin,{
            get inside(){
              const p=G.player?.pos
              if(!p||Math.abs(p.y-origin.y-base)>.64)return false
              const [a,b]=local(p.x-origin.x,p.z-origin.z)
              if(at(a,b)?.id!=='cross'||Math.abs(a-x)>1.39)return false
              return (G.player.seat?.bench&&Math.abs(z-b)<.11)||(z-b>.67&&z-b<1.01)
            }
          })
        }
      }
      parent.addEventListener('added',attach);attach()
      parent.addEventListener('removed',function clear(){
        parent.removeEventListener('added',attach);parent.removeEventListener('removed',clear)
        covers.delete(root)
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        for(const item of release)item.dispose()
      })
      return true
    }}
  return art
}
