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
  const [ox,oz]=world(0,0),door={id:id+'-exit',x:ox,z:oz,length:2.9,width:2.9,normal:angle,primary:true,thresholdDepth:.4}
  const slate='#495260',ebony='#24242a',pale='#eee2c9'
  const rows=[],blocks=[],seats=[],lamps=[],steps=[],rooms=[],W=1.5,H=5
  const room=(id,name,x,z,w,d)=>rooms.push({id,name,x,z,w,d,kind:'hall'})
  room('entry','Vestibolo',-4,-7,8,7)
  room('cross','Crociera',-9,-25,18,18)
  room('agnes','Cappella di Sant’Agnese',9,-20,7,8)
  room('sebastian','Cappella di San Sebastiano',-16,-20,7,8)
  // SAiA109 pp 3,8 (5 → 12). Right of Sebastian, then right again.
  // Same PT. Fit to the recovered shell, dimensions and swing inferred.
  room('passage','Anticamera',-17.4,-31,8,11)
  room('neri','Cappella di San Filippo Neri',-9.4,-31,4.8,5.6)
  // SAiA109 pp 3,8–10 and PlanLegend 15. The winter sacristy is
  // the chapel itself. Fit the connection to the clear aisle by pier 5.
  room('francesca','Santa Francesca Romana · Sagrestia invernale',-15.9,-12,6.5,7.8)
  Object.assign(rooms[rooms.length-1],{
    estimated:true,confidence:'low',source:'https://www.churches-of-rome.info/CoR_Info/SAA-109/SAiA109.pdf#page=9'
  })
  const at=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const plan={building:id,id:'PT',floorLabel:'PT',revision:7,estimated:true,partial:true,trainingEligible:false,y:0,
    source:'https://www.churches-of-rome.info/CoR_Info/SAA-109/SAiA109.pdf#page=4',
    rooms,doorIds:[door.id],glazingLines:[],doors:[[0,0,2.9,0],[0,-7,8,0],[-9,-16,0,8],[9,-16,0,8],[-13.3,-20,2.9,0],[-9.4,-28.2,0,2.6],[-11.35,-12,2,0]],windows:[],footprints:[],furniture:[],
    features:[{id:id+'-exit',name:'Piazza Navona',kind:'exit',outdoors:true,publicEntry:true,x:0,z:0,to:[]},
      {id:id+'-altar',kind:'art',name:'Altare maggiore · Sacra Famiglia, Domenico Guidi',x:0,z:-23.7,to:[]}]}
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
  // SAiA109.pdf pp. 4, 9–10. Inward-facing panels in the four diagonal
  // niches. Figure groupings are low relief studies, not scans.
  // https://www.santagneseinagone.org/s-alessio/
  // https://www.santagneseinagone.org/en/altar-dedicated-to-saint-emerentiana/
  // https://www.santagneseinagone.org/s-eustachio/
  // https://www.santagneseinagone.org/santa-cecilia/
  function niche(k,sign,x,z,yaw){
    const entry=sign>0,right=k>0
    const [key,title]=right?(entry?['alessio','Morte di Sant’Alessio · Rossi']:
      ['emerenziana','Martirio di Santa Emerenziana · Ferrata e Retti']):
      (entry?['eustachio','Martirio di Sant’Eustachio · Caffà e collaboratori']:
      ['cecilia','Morte di Santa Cecilia · Raggi'])
    plan.features.push({id:id+'-'+key,kind:'art',name:title,x:k*4.84,z:-16+sign*4.84,to:[]})
    // u runs across the panel as seen from the crossing. v points in.
    const a=yaw+(sign>0?pi:0),c=Math.cos(a),s=Math.sin(a)
    function part(u,y,v,w,h,d,col,roll=0,round=false,hit=false){
      box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,col,hit,a,round?'orb':'box').roll=roll
    }
    // One contact, from plinth through table, inside the two shafts.
    part(0,.55,.80,3.32,1.1,1.04,stone)
    blocks.push({x:x+s*.854,z:z+c*.854,w:3.45,d:1.15,y:.62,h:1.24,yaw:a})
    part(0,.57,1.327,3.08,.76,.048,green)
    for(const q of sides){
      part(0,.56+q*.334,1.366,3.03,.047,.038,gold)
      for(const u of [.59,1.38])part(q*u,.57,1.364,.055,.67,.04,pale)
      part(q*.984,.57,1.37,.38,.38,.034,red,pi/4)
      part(q*1.52,5,.52,.13,6.1,.15,gold)
    }
    part(0,.56,1.365,.89,.59,.072,pale,0,true)
    part(0,.56,1.409,.056,.41,.033,gold)
    part(0,.62,1.41,.28,.05,.035,gold)
    part(0,1.17,.825,3.45,.14,1.09,ivory)
    part(0,1.36,.56,3.14,.24,.55,red)
    for(const h of [1.56,1.84,8.08])part(0,h,.54,3.24,.13,.62,pale)
    // Raised shell moulding and recessed marble bed.
    for(let n=0;n<18;n++){
      const t=(n+.5)*pi/18
      part(1.54*Math.cos(t),8.15+1.54*Math.sin(t),.36,.29,.17,.22,gold,t+pi/2)
    }
    const carve=(u,y,v,w,h,r=0,col=ivory)=>part(u,y,v,w,h,.218,col,r,true)
    function figure(u,y,r,size,depth){
      const limb=(a,b,w,h,t,col)=>carve(u+size*(Math.cos(r)*a-Math.sin(r)*b),
        y+size*(Math.sin(r)*a+Math.cos(r)*b),depth,w*size,h*size,r+t,col)
      limb(0,0,.59,1.53,0,stone)
      limb(0,.88,.36,.44,.12,pale)
      limb(.035,.96,.39,.33,.12,stone)
      for(const q of sides){
        limb(.31*q,.18,.17,.81,q*.37,pale)
        limb(.14*q,-.27,.16,1.16,q*.12,ivory)
      }
    }
    if(key==='alessio'||key==='cecilia'){
      for(const q of sides)figure(q*.85,4.45,q*.21,.96,.63)
      figure(0,4.84,.08,1.12,.69)
      figure(-.13,3.05,1.34,1.02,.75)
      if(entry)part(.3,5.04,.85,.43,.58,.09,pale,-.24)
      else for(const q of sides)carve(.44*q,6.73,.62,.36,1.35,-q*.83,pale)
    }else{
      figure(0,4.1,-.13,1.38,.71)
      for(const q of sides){
        if(entry){
          carve(q*.82,3.14,.65,.89,.69,-q*.14,stone)
          carve(q*.61,3.53,.73,.58,.6,0,pale)
          carve(q*.52,3.48,.82,.31,.23,0,ivory)
        }else figure(q*.92,5.28,q*.33,.86,.63)
      }
    }
    for(let j=0;j<9;j++)carve((j-4)*.26,6.42+.23*Math.cos(j*1.5),.586,.67,.43,j*.27,stone)
  }
  for(const r of rooms)box(r.x+r.w/2,-1.5,r.z+r.d/2,r.w,3,r.d,r.id==='cross'?'#ffffff':stone,false,0,r.id==='cross'?'pavement':r.id==='francesca'?'inlay':'box')
  // Support behind the existing chancel rail. No added walk destination.
  box(0,-1.5,-26.84,8,3,3.68,stone)
  for(const k of sides){
    wall(k*4.18,-3.5,.36,7,16)
    box(k*2,14.35,-3.5,4,.7,7,ivory)
    wall(k*6.5,-6.8,5,.4)
    wall(k*6.5,-25.2,5,.4)
    for(const sign of sides){
      wall(k*9.2,-16+sign*6.5,.4,5)
      if(k<0&&sign<0){
        wall(-16.1,-20.2,2.6,.4,8)
        wall(-10.6,-20.2,2.4,.4,8)
        box(-13.3,6.5,-20.2,3,3,.4,stone,true)
      }else if(k<0){
        // Offset open stone reveal, no second pair of Neri leaves.
        wall(-14.175,-11.8,3.65,.4,8)
        wall(-9.875,-11.8,.95,.4,8)
        box(-11.35,6,-11.8,2,4,.4,stone,true)
      }else wall(k*12.5,-16+sign*4.2,7,.4)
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
      niche(k,sign,x,z,yaw)
    }
    wall(k*16.2,-16,.4,8)
    wall(k*15.31,-16,1.38,4,1.2,red)
    box(k*15.84,5.45,-16,.32,7,4.3,gold)
    box(k*15.61,5.45,-16,.16,6.64,3.94,green)
    // North (+x) and south arms, matching architectural surrounds.
    // https://lnx.santagneseinagone.org/s-agnese/
    // https://www.santagneseinagone.org/en/chapel-of-saint-sebastian/
    // Estimated courses entirely above the existing solid altar footprint.
    // Keep the art stop on the visitor side, clear of the room centroid.
    plan.features.push({kind:'art',id:id+(k>0?'-ferrata':'-campi'),
      name:k>0?'Sant’Agnese · Ferrata':'San Sebastiano · Campi',x:k*13.48,z:-16,to:[]})
    box(k*15.31,1.27,-16,1.38,.14,4,ivory)
    box(k*15.34,1.415,-16,1.16,.15,1.94,stone)
    box(k*15.34,1.775,-16,1.02,.57,1.64,red)
    box(k*14.815,1.775,-16,.03,.42,1.43,gold)
    box(k*14.787,1.775,-16,.026,.345,1.33,green)
    box(k*15.34,2.14,-16,1.18,.16,1.92,pale)
    for(const side of sides){
      const v=-16+side*1.73
      box(k*15.42,4.97,v,.22,7.26,.34,ivory)
      for(const h of [1.46,8.48])box(k*15.42,h,v,.48,.24,.51,stone)
      box(k*15.29,4.97,v,.04,6.78,.08,gold)
    }
    box(k*15.36,8.73,-16,.7,.26,4.12,pale)
    box(k*15.35,8.94,-16,.78,.16,4.26,gold)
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
  // https://www.santagneseinagone.org/cappella-di-santa-francesca-romana/
  // Original low relief. Saint, guardian angel and open book above
  // the older stone baptismal basin. No lettering inferred.
  {
    const cx=-12.65,porphyry='#783d54',marble='#f6eee1',shadowStone='#b9a99d'
    wall(-16.07,-7.9,.34,7.4,8)
    wall(-9.2,-5.6,.4,2.8,8)
    wall(cx,-4,7.18,.4,8)
    box(cx,8.15,-8.1,6.5,.3,7.8,ivory)
    // Box volumes describe the full altar and cabinet for contacts,
    // the visible table stays open beneath the mensa.
    blocks.push({x:cx,z:-4.94,w:4.04,d:1.48,y:.68,h:1.36,yaw:0})
    const piece=(u,y,z,w,h,d,color,t=0,round=false)=>{
      box(cx+u,y,z,w,h,d,color,false,0,round?'orb':'box').roll=t
    }
    const relief=(u,y,z,w,h,c,t=0)=>piece(u,y,z,w,h,.21,c,t,true)
    function angel(u,y,z,r){
      for(const q of sides){
        relief(u+q*.24*r,y+.17*r,z+.05,.22*r,.79*r,ivory,-q*.49)
        relief(u+q*.16*r,y-.14*r,z-.03,.15*r,.58*r,pale,q*.23)
      }
      relief(u,y,z-.07,.35*r,.65*r,marble)
      relief(u,y+.43*r,z-.08,.25*r,.32*r,pale)
    }
    piece(0,.075,-4.94,4,.15,1.44,stone)
    piece(0,1.24,-4.94,4,.2,1.44,marble)
    piece(0,1.095,-4.94,3.87,.09,1.34,porphyry)
    piece(0,.35,-5.06,.69,.4,.59,shadowStone)
    piece(0,.64,-5.06,1.41,.55,.88,stone,0,true)
    piece(0,.86,-5.06,1.48,.09,.94,pale)
    piece(0,.912,-5.06,1.18,.02,.65,shadowStone,0,true)
    piece(0,3.57,-4.32,2.86,4.46,.24,porphyry)
    piece(0,3.57,-4.49,2.42,4.07,.11,shadowStone)
    for(const q of sides){
      piece(q*1.67,.60,-4.91,.49,.9,1.03,porphyry)
      angel(q*1.08,.53,-5.32,.78)
      drum(cx+q*1.62,3.52,-4.86,.47,4.36,porphyry)
      for(const y of [1.48,5.54])piece(q*1.62,y,-4.86,.68,.28,.68,pale)
      piece(q*1.24,3.57,-4.54,.068,4.2,.14,gold)
      piece(q*.96,6.22,-4.8,2.1,.21,.58,porphyry,-q*.37)
      angel(q*1.34,6.41,-4.88,.73)
      piece(q*3.08,7.39,-7.9,.34,.26,7.4,porphyry)
      piece(q*3.08,7.61,-7.9,.36,.18,7.4,gold)
      piece(q*2.78,4.39,-4.38,.38,7.18,.36,stone)
      piece(1.3+q*1.11,2.07,-11.53,.22,4.14,.14,porphyry)
    }
    piece(1.3,4.19,-11.53,2.56,.22,.14,stone)
    piece(0,5.8,-4.83,4.16,.24,.85,marble)
    angel(0,6.44,-5.02,.97)
    relief(.24,3.13,-4.61,1.19,2.62,ivory,-.09)
    for(let j=0;j<6;j++)relief(-.23+j*.18,2.82,-4.69,.21,1.69,j%2?pale:marble,.14-j*.04)
    relief(.32,4.38,-4.63,.7,1.08,marble)
    relief(.24,4.41,-4.75,.41,.61,pale)
    relief(.70,3.69,-4.72,.32,1.14,marble,.43)
    angel(-.72,3.39,-4.68,1.31)
    for(const q of sides){
      piece(-.1+q*.254,3.49,-4.91,.52,.66,.09,porphyry,-q*.12)
      piece(-.1+q*.25,3.5,-4.97,.47,.59,.048,marble,-q*.12)
      relief(-.1+q*.48,3.29,-5.02,.19,.26,ivory)
    }
    // Vestment cabinet along the south side and bench facing the altar.
    box(-15.57,1.15,-7.82,.66,2.3,3.06,wood)
    blocks.push({x:-15.47,z:-7.82,w:.86,d:3.06,y:1.15,h:2.3,yaw:0})
    for(let j=0;j<4;j++){
      const z=-8.96+j*.76
      box(-15.21,1.15,z,.065,2.12,.71,ebony)
      box(-15.16,1.24,z,.044,1.71,.55,wood)
      box(-15.10,1.1,z+.19,.09,.09,.09,gold,false,0,'orb')
    }
    const x=-14.13,z=-10.98
    seats.push([x,z,'francesca'])
    box(x,.47,z,2.78,.1,.54,wood)
    box(x,.75,z-.22,2.78,.46,.1,wood)
    for(const q of sides)box(x+q*1.08,.21,z,.12,.42,.41,wood)
    blocks.push({x,z,w:2.78,d:.54,y:.49,h:.98,yaw:0})
    plan.features.push({id:id+'-fonte',kind:'art',name:'Fonte battesimale e pala marmorea',x:cx,z:-6.78,to:[]})
    drum(cx,6.73,-8.14,.04,2.54,iron)
    lamp(cx,5.26,-8.14)
  }
  // Keep the corridor and prayer chapel continuous. The memorial
  // stair is outside this walk. No floor or portal to the tombs.
  wall(-17.6,-25.5,.4,11,8)
  wall(-11,-31.2,13.6,.4,8)
  wall(-9.6,-25.95,.4,1.9,8)
  wall(-9.6,-30.25,.4,1.5,8)
  box(-9.6,6.1,-28.2,.4,3.8,2.6,stone,true)
  wall(-4.4,-27.0375,.4,3.275,8)
  wall(-4.4,-30.1625,.4,1.675,8)
  wall(-4.55,-29,.1,.65,8)
  wall(-9.2,-25.2,.4,.4,8)
  // Shared ceiling underside 8 m. Return along the old transept wall.
  box(-13.4,8.16,-25.5,8,.32,11,ivory)
  box(-7,8.16,-28.2,4.8,.32,5.6,ivory)
  for(const q of sides){
    box(-13.3+q*1.61,2.55,-19.92,.22,5.1,.16,stone)
    box(-9.6,2.1,-28.2+q*1.41,.78,4.2,.22,stone)
    for(const y of [.24,4.06])box(-9.6,y,-28.2+q*1.45,.94,.22,.3,gold)
    box(-13.4+q*3.83,7.48,-25.7,.26,.34,10.6,stone)
    box(-7,7.6,-28.2+q*2.62,4.8,.34,.36,gold)
  }
  for(let j=0;j<12;j++){
    const t=pi*(j+.5)/12
    box(-9.6,4.22+1.41*Math.sin(t),-28.2+1.41*Math.cos(t),.4,.21,.4,gold,false,pi/2).roll=pi/2-t
  }
  // Chapel photo (2017 upload) and 2012 reliquary detail.
  // https://www.santagneseinagone.org/cappella-di-san-filippo-neri/
  // https://commons.wikimedia.org/wiki/File:Skull_Saint_Agnes.JPG
  const silver='#c8c7bb',mid=-28.2
  plan.features.push({kind:'art',id:id+'-teca',name:'Reliquiario di Sant’Agnese',x:-6.76,z:mid,to:[]})
  box(-5.15,.52,mid,1.1,1.04,3.18,red,true)
  box(-5.17,1.115,mid,1.14,.15,3.3,pale)
  box(-5.71,.53,mid,.04,.79,2.82,green)
  box(-5.74,.53,mid,.034,.57,1.52,stone)
  box(-4.7,2.37,mid,.16,2.36,2.26,red)
  box(-5.42,2.37,mid,.026,2.36,2.18,'#c3dfeb',false,0,'glass')
  for(const q of sides){
    box(-5.1,2.37,mid+q*1.17,.78,2.36,.16,gold)
    box(-5,3.16,mid+q*1.55,.56,4,.46,stone)
    for(const y of [1.31,5.1])box(-5,y,mid+q*1.55,.82,.21,.64,gold)
    drum(-5.08,2.21,mid+q*.72,.13,1.57,silver)
    box(-5.07,2.37+q*1.18,mid,.74,.12,2.35,gold)
    for(let j=0;j<8;j++)box(-5.51,1.42+j*.27,mid+q*1.17,.1,.12,.12,pale,false,0,'orb')
  }
  for(const h of [1.35,1.53,3.04])box(-5.06,h,mid,.54,.14,1.77,silver)
  box(-5.08,2.2,mid,.37,.68,.57,pale,false,0,'orb')
  for(let j=0;j<24;j++){
    const t=j*pi/12
    box(-5.26,2.2+.54*Math.sin(t),mid+.48*Math.cos(t),.12,.18,.14,green,false,pi/2,'orb').roll=-t
  }
  for(let j=0;j<17;j++){
    const t=(j+.5)*pi/17
    box(-5,5.22+1.55*Math.sin(t),mid+1.55*Math.cos(t),.66,.28,.29,gold,false,pi/2).roll=pi/2-t
    box(-5.34,5.22+1.55*Math.sin(t),mid+1.55*Math.cos(t),.08,.15,.15,ivory,false,0,'orb')
  }
  for(const [x,z] of [[-13.2,-25.5],[-7,-28.2]]){
    drum(x,6.42,z,.04,3.16,iron)
    lamp(x,4.65,z)
  }
  // Inferred waiting bench against the blind return. Same seat kit,
  // opposite facing to the nave. No seat in the turn or door arcs.
  seats.push([-13.2,-30.5,true])
  box(-13.2,.47,-30.5,2.78,.1,.54,wood)
  box(-13.2,.75,-30.72,2.78,.46,.1,wood)
  for(const k of sides)box(-13.2+k*1.08,.21,-30.5,.12,.42,.41,wood)
  blocks.push({x:-13.2,z:-30.5,w:2.78,d:.54,y:.49,h:.98,yaw:0})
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
      plan.glazingLines.push([9.2*x-1.835*z,-16+9.2*z+1.835*x,
        9.2*x+1.835*z,-16+9.2*z-1.835*x])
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
  }
  // Baratta stoups. Estimated position along the narthex returns.
  for(const k of sides){
    const x=3.58*k,z=-3.08
    drum(x,.12,z,.52,.24,stone)
    box(x,.56,z,.4,.79,.42,ivory,false,0,'orb')
    box(x,.91,z,.78,.32,.77,pale,false,0,'orb')
    drum(x,1,z,.74,.08,ivory)
    drum(x,1.058,z,.51,.018,'#89a59e')
    for(const q of sides){
      box(x+k*.18,1.16,z+q*.32,.21,.74,.25,pale,false,0,'orb').roll=-k*.38
      box(x+k*.2,1.51,z+q*.29,.24,.27,.25,ivory,false,0,'orb')
    }
    blocks.push({x,z,w:.82,d:.9,y:.54,h:1.08,yaw:0})
  }

  // Existing public route confirmed by plan 1–3. Keep positions of
  // pews, pendants and both arms, visible from the introductory axis:
  // https://i0.wp.com/corvinus.nl/wp-content/uploads/2024/09/SantAgnese-in-Agone1.jpg?ssl=1
  // Published 2025-02-16. Historical exposure date unknown.
  // Q1192577 · local tangent review 2026-12-29. The southern
  // campanile and return are 57–80 m away at +24..36 degrees.
  // https://assets.st-note.com/img/1729324888-qAxO6M1imDHvKBzJYV30frel.jpg?width=1200
  // Oblique, fenced Four Rivers works, capture date unknown. Three light
  // gallery and tower base checked against the two front views above.
  // https://www.churches-of-rome.info/CoR_Info/SAA-109/SAiA109.pdf#page=4
  // Campanili, first storey. Limit every bay to the recovered edge 13.
  // Heights and reveal dimensions inferred. No new access through the wing.
  function southFront(x,z,w,a){
    const c=Math.cos(a),s=Math.sin(a)
    // Edge runs towards the palace. Its outward normal is (-s,-c).
    function bay(u,y,v,width,h,d,col,type='box',roll=0,solid=false){
      box(x+c*u-s*v,y,z-s*u-c*v,width,h,d,col,solid,a,type).roll=roll
    }
    const tower=4.63,gallery=13.0
    const windows=[[tower,1.08,.65,5.11,true],[tower,1.4,6.2,10.8,false]]
    for(const t of [-1,0,1]){
      const u=gallery+t*2.56
      windows.push([u,t?.68:1.16,4.2,t?7.84:9.12,!t])
      windows.push([u,.63,10.63,12.68,false],[u,.64,13.7,15.21,true])
    }
    // Tile the actual solid around the openings, sharing reveals with
    // the glass and grilles. Keep private rooms behind a recessed return.
    const cuts=[...new Set([0,w,...windows.flatMap(([u,b])=>[u-b,u+b])])].sort((p,q)=>p-q)
    for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1],r=cuts[i],m=(l+r)/2
      let base=-3
      for(const [u,b,lo,hi] of windows){
        if(Math.abs(m-u)>=b)continue
        if(lo>base)bay(m,(base+lo)/2,0,r-l,lo-base,.4,stone,'box',0,true)
        base=hi
      }
      bay(m,(base+16)/2,0,r-l,16-base,.4,stone,'box',0,true)
    }
    bay(w/2,6.5,-1.31,w-.15,19,.18,'#373137','box',0,true)
    for(const [u,b,lo,hi,arched] of windows){
      const h=hi-lo,y=(hi+lo)/2
      bay(u,y,-.05,b*2,h,.065,'#687680','glass',0,true)
      const line=u===tower?iron:'#67412b'
      for(const k of sides){
        bay(u+k*(b+.09),y,.25,.18,h+.16,.31,pale)
        bay(u,y+k*(h/2+.09),.29,2*b+.47,.18,.42,ivory)
      }
      for(let j=-2;j<=2;j++)bay(u+j*b/3,y,.052,.048,h,.087,line)
      const n=Math.ceil(h/.52)
      for(let j=1;j<n;j++)bay(u,lo+h*j/n,.065,b*2,.047,.098,line)
      if(arched){
        for(let j=0;j<18;j++){
          const f=(j+.5)/18*2-1,d=b*(1-Math.sqrt(1-f*f)),theta=(j+.5)*pi/18
          bay(u+b*f,hi-d/2,0,b/9,d,.4,stone)
          bay(u+b*Math.cos(theta),hi-b+b*Math.sin(theta),.245,b*.19,.16,.28,pale,'box',theta-pi/2)
        }
      }
    }
    for(const u of [1.08,2.15,7.04,8.13]){
      bay(u,6.64,.32,.81,11.34,.46,ivory)
      for(const y of [.68,1.19,11.86,12.43])bay(u,y,.41,1.07,.36,.7,pale)
      for(let j=-2;j<=2;j++)bay(u+j*.18,12.09,.69,.23,.52,.24,stone,'orb',j*.26)
    }
    for(const y of [12.92,13.42,15.78])bay(4.54,y,.33,9.08,.26,.93,pale)
    for(const y of [3.95,10.18,13.22,15.83])bay(8.99+(w-8.99)/2,y,.3,w-8.99,.23,.54,pale)
    for(const u of [11.56,14.44]){
      bay(u,6.07,.39,.45,3.77,.52,pale)
      for(const y of [4.32,7.72])bay(u,y,.4,.63,.22,.63,stone)
    }
    for(const u of [tower,gallery]){
      const y=u===tower?5.52:4.22
      for(const t of [0,.58])bay(u,y+t,.64,3.1,.13,.86,pale)
      for(let j=-6;j<=6;j++)bay(u+j*.224,y+.29,1,.105,.52,.13,stone)
    }
    for(const k of sides)bay(tower+k*.88,11.66,.42,2.01,.21,.48,pale,'box',-k*.47)
  }
  // All surrounding walls follow the recovered contour. Only edge six opens.
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length],a=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z)
    if(i===13)southFront(x,z,w,a)
    else if(i!==6)box((x+u)/2,7,(z+v)/2,w,18,.4,stone,true,a)
    else{
      for(const k of sides)wall(k*(w/4+W/2),0,w/2-W,.4,16,stone)
      box(0,6.475,0,2*W,2.95,.4,stone,true)
      box(0,10.25,0,2*W,4.6,.07,'#516077',true,0,'glass')
      // High transom. Keep its ink off the actual passage in the plan.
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
      // The mapped edges run north to south. Offset towards the piazza.
      box(x+c*u-s*d,y,z-s*u-c*d,w,h,t,col,y-h/2<1.85,yaw,type)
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
    for(const y of [12.48,12.92,13.42,15.78])relief(0,y,.31,Math.hypot(a[0]-b[0],a[1]-b[1]),.24,.72,ivory)
    for(const t of sides){
      relief(t*2.15,6.07,.31,.54,11.78,.46,ivory)
      for(const h of [.42,11.72,12.13])relief(t*2.15,h,.38,.76,.32,.61,pale)
    }
    const tx=k>0?20:-21.2
    const towerStart=rows.length
    box(tx,16.75,-3,6.45,1.5,6,stone)
    if(k>0){
      box(tx,8.5,.37,2.8,4.6,.24,slate)
      grille(tx,8.5,.6,2.8,4.6)
      pediment(tx,11.22,.58,3.55,1.01,.48)
      balusters(tx,5.52,.75,3.35,9)
    }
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
  const leaves=[[0,-.31],[-13.3,-20.51]].flatMap(([px,pz])=>sides.map(k=>({k,px,pz,t:0,park:0,w:W,d:.10,y:H/2,h:H})))
  let floor,origin,terrain,obstacles,last=0
  function pose(l){
    l.yaw=-l.k*l.t*pi/2
    const c=Math.cos(l.yaw),s=Math.sin(l.yaw)
    l.x=l.px+l.k*(W+l.park-W*.5*c);l.z=l.pz+l.k*.5*W*s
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
    for(const l of leaves){
      const u=W-l.k*(x-l.px),v=l.pz-z
      const target=occupied&&Math.abs(x-l.px)<3.25&&v> -4.31&&v<4.69?1:0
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
  // Mapped apron 1259881462 extends to ±12 m at its toe.
  // Join both closed side returns to the open central approach.
  const halfSpan=11.8,tip=6.22
  const stair=(x,z)=>Math.abs(x)<=halfSpan&&z>=(Math.abs(x)>=6.07?-1.5:0)&&z<=tip
  for(const k of sides)box(k*(6.07+halfSpan)/2,-1.5,-.75,halfSpan-6.07,3,1.5,stone)
  // 49 full-width ground samples, including x=0. A shared maximum at
  // the toe used to add max(ground)-ground(0) to the first riser.
  // Each tread fades the crossfall to zero at the common top landing.
  const bands=48,span=2*halfSpan/bands
  const across=j=>(j-bands/2)*span
  function tread(r,x){
    const t=Math.max(0,Math.min(bands,x/span+bands/2))
    const j=Math.min(bands-1,Math.floor(t))
    return r.heights[j]+(r.heights[j+1]-r.heights[j])*(t-j)
  }
  function bake(){
    steps.length=0
    const foot=Array.from({length:bands+1},(_,i)=>terrain(...world(across(i),tip))+.012)
    floor=Math.max(...foot)+1.65
    for(const r of rooms)for(let x=r.x;x<=r.x+r.w;x++)for(let z=r.z;z<=r.z+r.d;z++)
      floor=Math.max(floor,terrain(...world(x,z))+.1)
    const n=Math.max(10,Math.ceil((floor-Math.min(...foot))/.18)),d=(tip-1.5)/n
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
        const x=k*halfSpan,y=tread(r,x)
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
    return railRuns.some(r=>Math.abs(r.x-x)<(r.w??.088)/2&&Math.abs(z-r.z)<=r.d/2)
  }
  function fence(){
    rails.length=railRuns.length=0
    for(const k of sides)for(const width of [1.96,halfSpan-.11])for(let j=1;j<steps.length;j++){
      const {d,z}=steps[j],x=k*width,h=tread(steps[j],x)
      // Leave at least 1.17 m past the 1.38 m canopy base for
      // crossing between the centre and the two outer flights.
      if(width===1.96&&z-d/2<2.55)continue
      railRuns.push({x,z,d,h})
      rails.push({x,y:h+.51,z,w:.056,h:.06,d,type:'box',yaw:0,col:iron})
      rails.push({x,y:h+.52,z,w:.064,h:1.04,d:.064,type:'box',yaw:0,col:iron})
      rails.push({x,y:h+1.04,z,w:.088,h:.085,d,type:'box',yaw:0,col:iron})
    }
    // Iron panels at the toe share its sampled grade. Keep the central passage open.
    const toe=steps[steps.length-1],z=tip-.11
    for(const k of sides)for(let j=4;j<bands/2;j++){
      // The sunlit reference also shows a passage opposite the north leaf.
      // It reaches the shared stair landing, not a second indoor entrance.
      if(k>0&&j>=17&&j<=21)continue
      const x=k*(j+.5)*span,h=tread(toe,x)
      railRuns.push({x,z,d:.10,w:span,h,height:1.86})
      for(const y of [.18,1.39,1.64])
        rails.push({x,y:h+y,z,w:span,h:.052,d:.088,type:'box',yaw:0,col:iron})
      for(const t of [-1,0,1]){
        const u=x+t*span/3
        rails.push({x:u,y:h+.91,z,w:.033,h:1.82,d:.041,type:'box',yaw:0,col:iron})
        rails.push({x:u,y:h+1.8,z,w:.078,h:.12,d:.078,type:'orb',yaw:0,col:iron})
      }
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
      return {building:id,id:'PT',name,room:r.name,plans,x,z,obstacles,outline:true,
        partial:true,estimated:true,trainingEligible:false,planAngle:-angle}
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
      for(const k of sides)hit(k*(6.07+halfSpan)/2,-.75,halfSpan-6.07,1.5,-3,0,0,'roof')
      for(const r of railRuns)hit(r.x,r.z,r.w??.088,r.d,r.h,r.h+(r.height??1.09))
      for(const r of steps){
        const datum=offset.y+floor
        hit(0,r.z,2*halfSpan,r.d,Math.min(...r.heights)-3,Math.max(...r.heights),0,'roof',{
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
      for(const type of ['box','glass','orb','round','lamp','pavement','inlay']){
        const batch=all.filter(p=>p.type===type)
        const geo=type==='orb'?new T.SphereGeometry(.5,16,12):type==='round'?new T.CylinderGeometry(.5,.5,1,24):new T.BoxGeometry()
        const mat=type==='lamp'?new T.MeshBasicMaterial():type==='glass'?
          new T.MeshPhongMaterial({transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}):new T.MeshLambertMaterial()
        if(type==='inlay'){
          // 10 × 12 fields in 6.5 × 7.8 m. Keep the finish on the
          // existing floor UVs, with no raised or coincident floor skins.
          const tile=document.createElement('canvas')
          tile.width=500;tile.height=600
          const g=tile.getContext('2d')
          g.fillStyle='#9c847b';g.fillRect(0,0,500,600)
          for(let j=0;j<12;j++)for(let i=0;i<10;i++){
            g.fillStyle=i===0||i===9||j===0||j===11?'#905b63':(i+j)%2?'#faeee6':'#e8d9c3'
            g.fillRect(50*i+1,50*j+1,49,49)
            g.fillStyle='#58746b'
            g.save();g.translate(50*i,50*j);g.rotate(Math.PI/4)
            g.fillRect(-6,-6,12,12);g.restore()
          }
          mat.map=new T.CanvasTexture(tile);mat.map.colorSpace=T.SRGBColorSpace
          release.push(mat.map)
        }
        if(type==='pavement'){
          // One 18 m square UV island. Keep the existing motif flush with
          // the walk plane without intersecting strips or raised decals.
          const tile=document.createElement('canvas')
          tile.width=tile.height=1024
          const g=tile.getContext('2d')
          g.translate(512,512)
          g.scale(1024/18,1024/18)
          g.fillStyle=stone;g.fillRect(-9,-9,18,18)
          for(let j=-10;j<10;j++)for(let i=-10;i<10;i++){
            g.fillStyle=(i+j)%2?'#e9dcc7':'#eee2d0'
            g.fillRect(i*.9,j*.9,.882,.882)
          }
          g.fillStyle=red
          for(let j=0;j<16;j++){
            g.fillRect(-.06,-6,.12,12)
            g.rotate(pi/16)
          }
          for(const [r,col] of [[1.16,green],[1.01,ivory]]){
            g.beginPath();g.arc(0,0,r,0,2*pi);g.fillStyle=col;g.fill()
          }
          g.strokeStyle='rgba(103,69,50,.12)';g.lineWidth=.018
          for(let i=-55;i<=55;i++){
            g.beginPath()
            for(let j=-30;j<=30;j++){
              const x=.31*j
              g.lineTo(x,.33*i+x*.7+.18*Math.sin(x+i)+.043*Math.cos(i*7+j*3))
            }
            g.stroke()
          }
          mat.map=new T.CanvasTexture(tile);mat.map.colorSpace=T.SRGBColorSpace
          release.push(mat.map)
        }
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
        for(const [x,z,waiting] of seats){
          const [u,v]=world(x,z)
          addBench(parent,new T.Matrix4().makeRotationY(waiting?angle:angle+pi).setPosition(u,base,v),origin,{
            get inside(){
              const p=G.player?.pos
              if(!p||Math.abs(p.y-origin.y-base)>.64)return false
              const [a,b]=local(p.x-origin.x,p.z-origin.z)
              if(waiting)return at(a,b)?.id===(waiting===true?'passage':waiting)&&
                Math.abs(a-x)<=(waiting===true?1.39:.76)&&
                ((G.player.seat?.bench&&Math.abs(b-z)<.11)||(b-z>.72&&b-z<1.23))
              if(at(a,b)?.id!=='cross')return false
              const out=Math.sign(x)*(a-x),front=z-b
              if(Math.abs(out)<=1.39)
                return (G.player.seat?.bench&&Math.abs(front)<.11)||(front>.67&&front<1.01)
              // Offer the near end from either aisle, only in front of
              // this row. Leave the middle 1.32 m clear of seat prompts.
              // addBench clamps to ±1.10 and restores this standing spot.
              return Math.abs(out)<=1.96&&front>=.71&&front<=.97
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
