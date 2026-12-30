
export const baoHD=(()=>{
// 保和殿 · Hall of Preserving Harmony, Beijing. Reviewed 2026-12-28.
// https://www.dpm.org.cn/explore/building/236434.html (9 by 5 bays, 29.5 m,
// double hip-and-gable, reduced front column line, south-facing throne).
// https://img.dpm.org.cn/Uploads/File/2024/06/08/%E6%96%87%E5%8D%8E%E9%A3%9E%E7%BE%BD%E9%9B%86-u666430e897e64.pdf#page=6
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg (outer court axis)
// https://img-rs.huanqiucdn.cn/dp/api/files/image/0d0444c54b4778c41703aec072b35d57c5.jpg
// https://youimg1.c-ctrip.com/target/100j15000000xyrri0E80.jpg (visitor rail)
// https://upload.wikimedia.org/wikipedia/commons/3/3a/Hall_of_Preserving_Harmony_interior_2010_April.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// Footway 427405600 from the neck to the central south bay. Outdoor map
// through the covered apron. The east guard is shown folded for
// historical exploration, without claiming current museum access.
// Door positions, steps, bracket forms, rail spacing and furnishings estimated.
// Use existing shared terrace grade. No modern glazing, lamps or usable throne.
const ox=-.55,oz=-123.5,deck=9.06,floor=deck+.72
const half=21.75,front=9.2,lip=13.7,bay=half/4.5
// Section above the court datum in metres. Terrace finish 9.06, porch
// and tile 9.78. Marble infill is .014 deep per taihePaving. Step tops
// from the toe 9.24 / 9.42 / 9.60 / 9.78, butt directly to the porch.
// Wall tops meet ceiling underside 17.60, ceiling upper face 17.82.
// Dry section only. Grazing views, streamed returns and tile joins need QA.
const slab=.22,ceiling=8.04-slab
const stone='#d4cbbb',red='#a63728',dark='#71221d',jade='#286759',
  blue='#173d58',gold='#e6ac46',ink='#3d3532',signs=[-1,1]

// Only the mapped body 6384493460 and individual roof facets 6384734230,
// 6381569940, 6384734660, 6384734702. Leave compound rings, side walls
// and terrace shoulders intact. Coordinates relative to Taihe Dian, unrotated.
const shells=[
  [-25.78,18.19,-133.31,-113.61],[-30.36,22.31,-137.89,-130.56],
  [-30.36,-23.95,-136.51,-109.03],[-29.9,22.77,-116.36,-109.03],
  [16.36,22.77,-137.89,-110.41],[-24.4,16.82,-131.93,-115.45],
  [-26.24,-22.11,-132.39,-113.16],[-25.78,18.65,-118.19,-113.16],
  [-26.24,18.19,-133.77,-128.73],[14.53,18.65,-133.77,-114.53],
  [-22.11,14.53,-129.64,-117.28],[-30.36,22.77,-137.89,-109.03]
]
function baoShell(h,cx,cz){
  if(h.authored||h.model||h.edited||Math.abs(h.x-cx)>34||Math.abs(h.z-cz+123)>18||
     h.rim?.length!==1||h.rim[0].length!==4)return false
  const x=h.rim[0].map(p=>p[0]-cx),z=h.rim[0].map(p=>p[1]-cz)
  return shells.some(([a,b,c,d])=>Math.max(Math.abs(Math.min(...x)-a),
    Math.abs(Math.max(...x)-b),Math.abs(Math.min(...z)-c),Math.abs(Math.max(...z)-d))<.74)
}
const baoRing=point=>[[-half,-front],[half,-front],[half,front],[-half,front]]
  .map(([x,z])=>point(ox+x,oz+z))

const flights=[-bay,0,bay],run=.47
const guardZ=front+.51,guardDepth=.14
const gate=bay*9/17,partition=15,opening=2.5
function baoSurface(u,v){
  const x=u-ox,z=v-oz
  if(v> -83&&v<=-76&&u>16&&u<19)return deck
  // Single bed from the full east gallery through the west warm
  // chamber. Four steps on the south only. No rear flight inferred.
  for(let i=4;i>=0;i--){
    if(Math.abs(x)<=(10.6-.66*i)/2&&Math.abs(z+2.5)<=(7.3-.58*i)/2)
      return floor+(i+1)*.16
  }
  if(Math.abs(x)<=26&&Math.abs(z)<=lip)return floor
  if(v> -83)return
  if(Math.abs(x)>26)return u>=-55&&u<=52&&v>=-120?deck:undefined
  if(z<front)return
  if(z<=lip)return floor
  if(z<lip+4*run&&flights.some(a=>Math.abs(x-a)<1.94))
    return floor-Math.floor((z-lip)/run)*.18
  return deck
}
function addBao(add,contact){
  const footprints=[],obstacles=[]
  function obstacle(x,z,w,d,l,h){
    if(l>=2.2||h<=0||Math.abs(x)>half||Math.abs(z)>guardZ)return
    obstacles.push([x,l,z,w,h-l,d])
    const a=x-w/2,b=x+w/2,n=z-d/2,f=z+d/2
    footprints.push({kind:'partition',points:[[a,n],[b,n],[b,f],[a,f]]})
  }
  // Butt the new south apron to the existing neck at z=-83. Keep the
  // stone course continuous under the shallow flights. No lip at the seam.
  const south=oz+lip
  add(-1.5,(south-83)/2,107,-83-south,0,deck,stone,true,'pave')
  for(const k of signs){
    const end=k>0?52:-55,start=ox+k*26
    add((start+end)/2,(south-120)/2,Math.abs(end-start),south+120,0,deck,stone,true,'pave')
    const a=k>0?20.5:-23
    const w=Math.abs(end-a),x=(a+end)/2
    for(const [l,h] of [[0,.32],[.84,1.02]])add(x,-83.18,w,.24,deck+l,deck+h,stone)
    const n=Math.ceil(w/2)
    for(let i=0;i<n;i++)for(const [l,h] of [[.32,.84],[1.02,1.16]])
      add(x-w/2+(i+.5)*w/n,-83.18,.24,.24,deck+l,deck+h,stone,false)
  }
  const B=(x,z,w,d,l,h,t,hit=false,shape='')=>{
    add(ox+x,oz+z,w,d,floor+l,floor+h,t,hit,shape)
    if(hit)obstacle(x,z,w,d,l,h)
  }
  // The five lacquered risers and freestanding display already live
  // in ceremonialDisplay. Sample each course instead of a solid block.
  const fitting=(x,z,w,d,l,h,step=false)=>{
    contact?.(ox+x,oz+z,w,d,floor+l,floor+h,step)
    if(!step)obstacle(x,z,w,d,l,h)
  }
  for(let i=0;i<5;i++)fitting(0,-2.5,10.6-.66*i,7.3-.58*i,i*.16,(i+1)*.16,true)
  fitting(0,-4.42,5.68,.54,.8,4.3)
  fitting(0,-2.56,2.21,1.4,.8,2.86)
  fitting(0,-1.45,1.23,.51,.8,1.13)
  for(const k of signs){
    for(const [x,w,h] of [[1.63,.76,1.91],[2.55,.9,1.51],[3.49,.75,3.24]])
      fitting(k*x,-2.25,w,.84,.8,h)
    for(const x of [2.45,4.71])fitting(k*x,1.91,.86,.78,0,2.24)
  }
  // Split the burnished room floor out of the stone apron, not over it.
  B(0,0,half*2,front*2,-floor,0,ink,true)
  for(const k of signs){
    B(0,k*(lip+front)/2,52,lip-front,-floor,0,stone,true,'pave')
    B(k*(26+half)/2,0,26-half,front*2,-floor,0,stone,true,'pave')
  }
  for(const x of flights)for(let i=0;i<4;i++)
    B(x,lip+run*(i+.5),3.88,run,-.72,-i*.18,stone,true,'step')
  // Granite column shoes and five tiers of stepped lower brackets.
  function pillar(x,z){
    B(x,z,1,1,0,.31,stone,true,'post')
    B(x,z,.78,.78,.42,6.2,red,true,'post')
    B(x,z,.84,.84,.31,.42,dark,true,'post')
    for(let j=0;j<5;j++){
      const w=.98+j*.29
      B(x,z,j%2?w:.62,j%2?.62:w,6.82+j*.2,7.02+j*.2,[blue,jade,gold,blue,jade][j])
    }
  }
  for(const k of signs){
    for(let i=0;i<=9;i++)pillar(-half+i*bay,k*12.45)
    for(const t of [-.6,-.2,.2,.6])pillar(k*(half+.74),12.45*t)
    B(k*(half-.21),.015,.42,front*2-.35,0,1.56,red,true)
    B(k*(half-.21),.025,.42,front*2-.33,1.56,5.14,red,true)
    B(k*(half-.21),-.0175,.42,front*2-.415,5.14,ceiling,red,true)
    B(0,k*12.45,45.6,.54,6.2,6.82,blue)
    B(0,k*12.755,45.6,.07,6.29,6.36,gold)
    B(k*(half+.74),0,.55,24.36,6.2,6.82,jade)
    // Museum 236434: paired panel doors and a gilded cloud/dragon
    // crown at each warm chamber. Reuse the existing partition lines.
    const wall=k*partition
    for(const sign of signs){
      const end=sign<0?9.01:8.945,start=opening/2
      B(wall,sign*(end+start)/2,.32,end-start,0,ceiling,dark,true)
      B(wall-k*.18,sign*(start+.09),.04,.18,0,4.25,red)
      // Park the boards against the side of the passage.
      B(wall+k*.625,sign*(start-.08),1.25,.16,0,3.85,red,true)
      for(const level of [.32,1.95,3.52])
        B(wall+k*.625,sign*(start-.18),1.17,.04,level,level+.08,gold)
      B(wall+k*1.04,sign*(start-.23),.12,.06,1.04,1.22,gold)
    }
    B(wall,0,.32,opening,3.85,ceiling,dark,true)
    B(wall-k*.21,0,.1,3.12,3.85,4.02,gold)
    for(let i=-12;i<=12;i++){
      const a=i*.12,h=4.21+.18*Math.cos(i*.74)+.28*(1-Math.abs(i)/12)
      B(wall-k*.20,a,.08,.12,4.02,Math.max(4.06,h),gold)
      B(wall-k*.255,a,.03,.083,4.07+.07*Math.cos(i*.8),4.15+.07*Math.cos(i*.8),'#b47729')
    }
    // Inferred robe storage and writing furniture on the outer walls.
    // Leave the full axial crossing and the south windows clear.
    const cx=k*18.25
    B(cx,-8.19,3.45,1.1,0,.18,dark,true)
    B(cx,-8.19,3.33,1.02,.18,2.25,red,true)
    B(cx,-8.19,3.52,1.12,2.25,2.4,dark,true)
    for(let i=-1;i<=1;i++){
      B(cx+i*1.07,-7.645,1.01,.07,.27,2.14,dark)
      B(cx+i*1.07,-7.59,.89,.04,.38,2.03,red)
      B(cx+i*1.07+.34,-7.545,.08,.05,1,1.18,gold)
    }
    for(const a of signs)for(const b of signs)
      B(cx+a*1.2,5+b*.43,.13,.13,0,.76,dark,true)
    B(cx,5,2.65,1,.76,.88,red,true)
    B(cx,5,2.79,1.12,.88,.96,dark,true)
    for(let i=0;i<3;i++)B(cx-.46+i*.025,5,.86,.61,.96+.042*i,1.002+.042*i,
      k<0?['#435959','#8d4128','#c29143'][i]:['#c6aa71','#d8c49d','#efe1bc'][i])
    B(cx+.78,5,.32,.22,.96,1.035,ink)
    for(let i=0;i<4;i++){
      const z=-4.8+i*1.15
      B(k*21.3,z,.06,1.06,.45,2.68,dark)
      B(k*21.25,z,.04,.92,.58,2.55,red)
      B(k*21.218,z,.024,.74,1.49,1.53,gold)
    }
  }
  B(0,-front,43.5,.38,0,ceiling,red,true)
  B(0,front,43.5,.45,5.14,ceiling,blue,true)
  B(0,front+.27,43.5,.09,5.18,5.31,gold)
  for(let i=-4;i<=4;i++){
    const x=i*bay
    B(x,front+.27,bay-.38,.09,5.56,6.48,jade)
    B(x,front+.3425,bay-.7,.055,5.69,6.35,blue)
    B(x,front+.4,.45,.06,5.82,6.22,gold)
    if(Math.abs(i)>1){
      B(x,front,bay,.32,0,1.56,red,true)
      B(x,front,bay,.28,1.56,5.14,'#bda474',true)
      for(let j=-6;j<=6;j++)B(x+j*bay/13,front+.18,.066,.08,1.56,5.14,dark)
      for(let j=0;j<10;j++)B(x,front+.25,bay,.06,1.56+j*.38,1.63+j*.38,red)
      continue
    }
    // Keep the centre and west viewing rails in their original state.
    for(const k of signs){
      B(x+k*(bay/2-.2),front-.8,.4,1.98,0,5.14,red,true)
      B(x+k*(bay/2-.2),front+.21,.24,.04,.32,4.95,gold)
    }
    // Only the eastern nine-picket section is folded inward, as two
    // short returns. Keep the centreline of the actual opening clear.
    if(i===1){
      for(const k of signs){
        const length=(bay-gate)/2,edge=x+k*gate/2
        for(const h of [.28,1.12]){
          B(x+k*(gate+length)/2,guardZ,length,guardDepth,h-.07,h+.07,dark,true)
          B(edge,guardZ-guardDepth/2-gate/4,guardDepth,gate/2,h-.07,h+.07,dark,true)
        }
        for(let j=5;j<=8;j++)B(x+k*j*bay/17,guardZ,.073,.12,0,1.12,red,true)
        for(let j=0;j<(k<0?4:5);j++)
          B(edge,guardZ-guardDepth/2-(j+.5)*gate/(k<0?8:10),.12,.073,0,1.12,red,true)
      }
      continue
    }
    // A walking query between .35 and 1.05 m missed both rails.
    // Seat each real picket in the top rail and register its full height.
    for(const h of [.28,1.12])B(x,guardZ,bay,guardDepth,h-.07,h+.07,dark,true)
    for(let j=-8;j<=8;j++)B(x+j*bay/17,guardZ,.073,.12,0,1.12,red,true)
  }
  // DPM s5efedbfa06745.jpg and the front elevation above. The
  // vertical name board occupies the reveal BETWEEN the two eaves.
  B(0,8.49,1.78,.26,11.05,12.99,'#914b32')
  B(0,8.665,1.32,.09,11.17,12.87,'#1f4095')
  for(const k of signs){
    B(k*.775,8.66,.21,.08,11.1,12.96,'#b47753')
    B(k*.76,8.315,.18,.43,11.77,11.87,dark)
  }
  // Dark burnished tile floor, coffered bay beams and throne dais.
  B(0,0,46.4,27,ceiling,8.04,dark,true)
  // Baohedian only. Palace Museum 236434 and interior pgFXua5sp2QCug.
  // Six painted beams spring from the rear line. Keep all six matching
  // front positions empty (减柱造). Stations and mouldings are a fit.
  const rear=-6.6
  for(let i=0;i<6;i++){
    const x=(i-2.5)*bay
    B(x,rear,1.08,1.08,0,.22,stone,true,'post')
    B(x,rear,.93,.93,.22,.34,'#b5a997',true,'post')
    B(x,rear,.84,.84,.34,.47,dark,true,'post')
    B(x,rear,.78,.78,.47,6.34,red,true,'post')
    B(x,rear,.81,.81,6.34,6.40,gold,false,'post')
    B(x,rear,.86,.86,6.40,6.58,dark,false,'post')
    B(x,rear,1.04,1.04,6.58,6.76,blue)
    B(x,rear,1.64,.71,6.76,6.96,jade)
    B(x,rear,.82,1.38,6.96,7.075,blue)
    B(x,0,.52,17.94,7.16,ceiling,jade)
    B(x,0,.42,17.94,7.1,7.16,gold)
    B(x,0,.30,17.94,7.075,7.1,blue)
    for(const z of [-8.4,-6.6,-3,0,3,6.6,8.4]){
      B(x,z,.30,.28,7.05,7.075,jade)
      for(const k of signs)B(x+k*.27,z,.02,.09,7.16,7.74,gold)
    }
  }
  // Cross members end at the sides of the principal timbers.
  for(let j=0;j<=6;j++){
    const side=j===0||j===6,inner=2.5*bay+.26
    const x=side?Math.sign(j-3)*(14.84+inner)/2:(j-3)*bay,w=side?14.84-inner:bay-.52
    for(let n=-3;n<=3;n++){
      B(x,n*2.2,w,.135,7.54,ceiling,blue)
      B(x,n*2.2,w,.065,7.51,7.54,gold)
    }
    if(j>0&&j<6)B(x,0,.12,17.94,7.48,7.54,jade)
  }
  // The raised ceremonial display is drawn in baoRoof, behind the guard.
  B(0,0,40.9,15.68,8.04,13.07,red)
  B(0,0,36.6,12.3,13.07,15.58,dark)
  // Fired tile joints continue into the warm rooms. Keep them below
  // the carpet and the side furniture, on the original floor only.
  for(let i=-21;i<=21;i++)B(i,0,.014,17.96,0,.003,'#534740')
  for(let j=-8;j<=8;j++)B(0,j,42.6,.012,.003,.004,'#534740')
  for(const k of signs){
    B(0,k*7.93,40.9,.18,11.35,12.22,jade)
    B(0,k*8.06,40.9,.08,11.76,11.88,gold)
    for(let i=-4;i<=4;i++)B(i*bay*.92,k*8.23,.6,.26,10.3,12.71,blue)
  }
  const name='Hall of Preserving Harmony',id='baohedian'
  const rooms=[
    {id:'west-warm',name:'West warm chamber',kind:'room',x:-half,z:-front,w:half-partition,d:front*2},
    {id:'ceremonial',name:'Hall of Preserving Harmony',kind:'hall',x:-partition,z:-front,w:partition*2,d:front*2},
    {id:'east-warm',name:'East warm chamber',kind:'room',x:partition,z:-front,w:half-partition,d:front*2}
  ]
  const plans=[{building:id,id:'G',floorLabel:'G',y:0,estimated:true,revision:2,
    source:'https://www.dpm.org.cn/explore/building/236434.html',
    // Keep the room selection order separate from the southern
    // ascent. The top platform starts at +1.15 - 4 * .29.
    rooms:[...rooms,{id:'bao-flight',kind:'stairs',name:'Throne dais steps',
      x:-3.98,z:-.01,w:7.96,d:1.16}],obstacles,footprints,furniture:[],windows:[],
    doors:[[bay,front,gate-guardDepth,0],...signs.map(k=>[k*partition,0,0,opening-.52])],
    features:[{id:'bao-dais',kind:'stairs',name:'Throne dais',steps:5,estimated:true,x:0,z:1.65,to:[],
      sameFloorFlight:{lower:{floor:'G',x:0,z:1.65},upper:{floor:'G',x:0,z:-.51}}},
      {id:'bao-east-bay',kind:'exit',name:'South gallery · Central Harmony',
      x:bay,z:front,outdoors:true,to:[]}]}]
  function mapAt(u,v,h,angle){
    const x=u-ox,z=v-oz
    if(!Number.isFinite(x+z+h)||h<floor-.25||h>floor+3.35||
      Math.abs(x)>half||Math.abs(z)>front)return
    const room=rooms[x< -partition?0:x>partition?2:1]
    return {name,id:'G',room:room.name,x,z,plans,obstacles,planAngle:angle,outline:true,
      flightHeight:(_,a,b)=>(baoSurface(ox+a,oz+b)??floor)-floor}
  }
  function weather(root,T,G,point,angle){
    const [u,v]=point(ox+bay,oz+front)
    ;(root.userData.publicEntrances??=[]).push({id:'bao-east-bay',atlasName:name,
      side:'South gallery',approach:2.7,x:u,z:v,normal:-angle,length:gate-guardDepth})
    const cover=new T.Group(),[x,z]=point(ox,oz)
    cover.position.set(x,floor,z)
    cover.rotation.y=-angle
    root.add(cover)
    const volumes=[{x:0,z:0,w:46.4,t:27,bottom:-.25,top:ceiling}]
    const on=()=>{(G.sys.rainCovers??=new Map()).set(cover,volumes)}
    const off=()=>G.sys.rainCovers?.delete(cover)
    root.addEventListener('added',on)
    root.addEventListener('removed',off)
    cover.addEventListener('removed',off)
    if(root.parent)on()
  }
  return {mapAt,weather}
}

// Baohedian axial display, south positive. The protected furnishings
// belong to the existing static mesh, never a second walkable interior.
// https://www.dpm.org.cn/journal_detail/110784.html
// https://collection.sina.com.cn/jjhm/hmbk/20130329/1311108806.shtml
// https://commons.wikimedia.org/wiki/File:Hall_of_Preserving_Harmony_interior_2010_April.jpg
function ceremonialDisplay({T,emit,box,drum}){
  const rose='#8d2019',lacquer='#511613',amber='#bd7528',shine='#ffdc81',
    bronze='#654025',enamel='#1a6970',sky='#629497',ochre='#dc9536'
  const block=(x,y,z,w,h,d,t)=>box(ox+x,floor+y,oz+z,w,h,d,t)
  const turn=(x,z,y,h,r,R,t,n=12)=>drum(ox+x,oz+z,floor+y,floor+y+h,r,R,t,n)
  const pigments=new Map()
  // Raised strokes with two bevels. Positive z points at the visitor.
  function stroke(x,y,z,w,t,points){
    if(!pigments.has(t))pigments.set(t,[])
    const a=pigments.get(t)
    for(let i=1;i<points.length;i++){
      const [u,v]=points[i-1],[r,s]=points[i],len=Math.hypot(r-u,s-v)
      if(!len)continue
      const dx=(r-u)/len,dy=(s-v)/len,e=w*.18
      const X=ox+x+u-dx*e,Y=floor+y+v-dy*e,U=ox+x+r+dx*e,V=floor+y+s+dy*e
      const Z=oz+z-.003,H=Z+w*.24
      for(const k of signs){
        const b=dy*w*k/2,c=-dx*w*k/2
        a.push(X+b,Y+c,Z,U+b,V+c,Z,U,V,H,X+b,Y+c,Z,U,V,H,X,Y,H)
      }
    }
  }
  function knob(x,y,z,w,h,d,t){
    emit(new T.SphereGeometry(1,9,6).scale(w,h,d),t,ox+x,floor+y,oz+z)
  }
  // https://img.dpm.org.cn/Uploads/Picture/2020/07/03/s5efedbfa06745.jpg
  // Original stroke paths, top to bottom 保和殿. Same relief batch
  // as the inner tablet so native fonts are not a dependency.
  const titlePaths=[
    ['5,1 3,5 0,8','3,5 3,15','6,1 7,6 14,6 15,1 6,1','5,9 16,9','10,6 10,15 8,14','10,9 7,13 5,14','11,9 15,14'],
    ['8,1 5,2 1,3','5,2 5,15 3,14','0,6 9,6','5,6 3,10 0,13','5,7 8,10','9,5 10,13 15,13 16,5 9,5'],
    ['1,2 8,2 8,5 2,5','2,2 2,9 1,13 0,15','4,6 4,12','7,6 7,12','2,8 8,8','2,12 9,12','4,12 2,15','6,12 8,15','9,6 10,4 10,1 14,1 14,5 16,5','9,7 15,7 13,11 9,15','10,8 12,12 16,15']
  ]
  titlePaths.forEach((paths,i)=>{
    for(const path of paths)stroke(0,12.54-i*.52,8.713,.041,shine,
      path.split(' ').map(p=>{const [u,v]=p.split(',').map(Number);return [(u-8)*.024,(8-v)*.024]}))
  })
  for(const k of signs){
    for(let j=-3;j<=3;j++)knob(k*.87,12.02+j*.24,8.59,.112,.145,.091,'#a76446')
    for(const y of [11.18,12.86])stroke(k*.78,y,8.704,.044,'#e6ad70',[[k*.13,.09],[0,.05],[-k*.04,0],[0,-.05],[k*.06,0]])
  }
  // Five shallow steps. The platform extends beyond the outer cylinders.
  for(let i=0;i<5;i++){
    const y=i*.16,w=10.6-.66*i,d=7.3-.58*i
    block(0,y+.064,-2.5,w-.055,.128,d-.055,lacquer)
    block(0,y+.144,-2.5,w,.032,d,amber)
    block(0,y+.064,-2.5+d/2-.014,2.24,.128,.027,rose)
    block(0,y+.162,-2.5+d/2-.145,2.24,.004,.29,rose)
  }
  block(0,.806,-2.645,4.42,.012,4.69,rose)
  for(const sign of signs)block(sign*2.12,.815,-2.645,.051,.006,4.69,amber)
  // Cloud scrolls with a central pearl, swept horns and a coiling body.
  function carving(x,y,z,size){
    const carve=(points,w,t,h=0)=>stroke(x,y,z+h,size*w,t,points.map(([a,b])=>[a*size,b*size]))
    carve([[-.24,-.4],[-.34,-.26],[-.23,-.13],[.22,-.21],[.35,-.08],[.26,.05],[-.24,.03],[-.32,.18],[-.19,.28],[0,.18]],.093,amber)
    carve([[-.24,-.39],[-.3,-.26],[-.22,-.16],[.24,-.24],[.38,-.08],[.26,.08],[-.2,.06]],.032,shine,.019)
    for(const k of signs){
      carve([[k*.03,.18],[k*.12,.34],[k*.27,.42],[k*.25,.32]],.055,gold,.025)
      carve([[0,.19],[k*.16,.215],[k*.12,.13],[k*.31,.15],[k*.37,.25]],.046,shine,.035)
      carve([[k*.12,-.34],[k*.17,-.4],[k*.35,-.36]],.044,gold,.013)
    }
    knob(x,y+.134*size,z+.044,.099*size,.076*size,.05,gold)
  }
  // Seven stepped leaves on one carved base. Carve both reveals and
  // the shaped crest so the diagonal sightlines have real depth.
  block(0,.93,-4.42,5.68,.26,.54,lacquer)
  block(0,1.1,-4.42,5.81,.08,.59,gold)
  for(let i=-3;i<=3;i++){
    const x=i*.788,h=4.73-.11*Math.abs(i),z=-4.42+.038*Math.abs(i)
    block(x,(h+1.14)/2,z,.788,h-1.14,.245,rose)
    block(x,1.56,z+.14,.64,.59,.055,amber)
    block(x,(h+1.97)/2,z+.139,.635,h-1.97,.045,'#983921')
    for(const k of signs)block(x+k*.356,(h+1.14)/2,z+.162,.063,h-1.14,.102,ochre)
    for(const y of [1.23,1.91,h-.065])block(x,y,z+.165,.68,.087,.094,gold)
    for(let j=0;j<3;j++)carving(x,2.38+(h-2.85)*j/2,z+.165,.76)
    carving(x,1.56,z+.17,.53)
    for(let j=-3;j<=3;j++){
      const rise=.115+.188*Math.cos(j*.51)
      block(x+j*.112,h+rise/2,z,.112,rise,.25,amber)
      knob(x+j*.112,h+rise,z+.025,.079,.079,.12,gold)
    }
  }
  // Lacquered throne with a pierced apron, low footrest and curled arms.
  for(const k of signs)for(const j of signs){
    const x=k*.87,z=-2.56+j*.49
    turn(x,z,.812,.095,.124,.145,amber)
    turn(x,z,.907,.39,.093,.127,gold)
    knob(x,1.13,z,.145,.13,.145,amber)
  }
  block(0,1.345,-2.56,2.1,.1,1.27,amber)
  block(0,1.435,-2.56,2.21,.08,1.35,gold)
  block(0,1.525,-2.49,1.77,.1,1.04,'#eeb748')
  for(let i=-3;i<=3;i++){
    const x=i*.28,h=2.71-.072*Math.abs(i)
    block(x,(h+1.475)/2,-3.1,.28,h-1.475,.174,amber)
    knob(x,h,-3.1,.17,.148,.108,gold)
    stroke(x,1.51,-3.007,.042,shine,[[0,0],[0,h-1.54]])
  }
  carving(0,2.12,-2.973,1.08)
  for(const k of signs){
    block(k*.95,1.826,-2.48,.16,.17,1.13,amber)
    for(let j=0;j<3;j++)turn(k*.95,-2.05-j*.35,1.475,.28,.072,.056,gold)
    knob(k*.95,1.925,-1.97,.139,.16,.159,shine)
    carving(k*.64,2.055,-3,.43)
    block(k*.49,.932,-1.45,.11,.24,.37,amber)
  }
  block(0,1.088,-1.45,1.23,.075,.51,gold)
  // From the chair outwards: horned luduan, brazier and tall incense
  // cylinder. Beyond the steps, four tripod burners on high stands.
  for(const k of signs){
    const x=k*1.63,z=-2.25
    turn(x,z,.812,.106,.38,.37,bronze)
    for(const j of signs)for(const m of signs)
      turn(x+j*.165,z+m*.18,.918,.21,.082,.065,amber,8)
    knob(x,1.24,z,.292,.27,.37,ochre)
    knob(x,1.53,z+.165,.233,.212,.235,gold)
    knob(x,1.485,z+.36,.154,.1,.104,bronze)
    turn(x,z+.12,1.70,.2,.067,.007,shine,8)
    for(const j of signs){
      knob(x+j*.14,1.57,z+.331,.035,.038,.035,lacquer)
      knob(x+j*.21,1.65,z+.11,.063,.112,.05,amber)
    }
    const b=k*2.55
    turn(b,z,.8,.13,.38,.33,bronze)
    turn(b,z,.93,.24,.25,.19,amber)
    turn(b,z,1.17,.27,.24,.426,bronze)
    turn(b,z,1.44,.055,.446,.446,gold)
    turn(b,z,1.495,.012,.37,.37,'#392824')
    const a=k*3.49
    turn(a,z,.8,.15,.374,.32,bronze)
    turn(a,z,.95,.18,.31,.18,gold)
    turn(a,z,1.13,1.78,.199,.199,bronze)
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6
      turn(a+.197*Math.cos(t),z+.197*Math.sin(t),1.13,1.78,.018,.018,gold,5)
    }
    for(let j=0;j<6;j++)turn(a,z,1.13+j*.337,.068,.228,.228,ochre)
    turn(a,z,2.91,.087,.27,.26,amber)
    turn(a,z,2.997,.137,.26,.07,gold)
    knob(a,3.155,z,.078,.078,.078,shine)
    for(const offset of [2.45,4.71]){
      const u=k*offset,v=1.91
      for(const j of signs)for(const m of signs){
        const X=u+j*.282,Z=v+m*.282
        turn(X,Z,0,.124,.075,.05,amber,8)
        turn(X,Z,.124,1.064,.046,.061,lacquer,8)
        turn(X,Z,1.188,.125,.061,.085,gold,8)
      }
      block(u,.27,v,.59,.05,.59,rose)
      block(u,1.357,v,.71,.088,.71,lacquer)
      block(u,1.425,v,.78,.048,.78,gold)
      for(let i=0;i<3;i++){
        const t=i*2*Math.PI/3,X=u+.182*Math.sin(t),Z=v+.182*Math.cos(t)
        turn(X,Z,1.449,.122,.042,.036,amber,8)
        turn(X,Z,1.571,.094,.036,.084,gold,8)
        knob(X+.042*Math.sin(t),1.49,Z+.042*Math.cos(t),.059,.041,.059,gold)
      }
      turn(u,v,1.652,.135,.185,.323,enamel)
      turn(u,v,1.787,.12,.323,.265,sky)
      turn(u,v,1.907,.05,.307,.307,gold)
      turn(u,v,1.957,.153,.29,.096,enamel)
      knob(u,2.149,v,.082,.083,.082,gold)
      for(const j of signs)
        emit(new T.TorusGeometry(.105,.023,5,12),gold,ox+u+j*.32,floor+1.92,oz+v)
    }
  }
  // The historical plaque reads 皇建有極 from the visitor's right.
  // Draw original strokes in geometry, independent of installed CJK fonts.
  const boardZ=-3.70
  for(const k of signs)block(k*1.64,7.335,boardZ,.087,.97,.087,dark)
  block(0,6.095,boardZ,4.68,1.51,.214,lacquer)
  block(0,6.095,-3.563,4.39,1.28,.06,'#f4c25b')
  for(const k of signs){
    block(0,6.095+k*.685,-3.54,4.61,.078,.135,amber)
    block(k*2.237,6.095,-3.54,.079,1.30,.135,amber)
    for(let j=-8;j<=8;j++)knob(j*.254,6.095+k*.692,-3.47,.062,.041,.043,shine)
  }
  const letters=[
    // 極
    [[[2,1],[2,15]],[[0,5],[5,5]],[[2,5],[0,11]],[[2,7],[4,10]],
     [[5,2],[15,2]],[[10,2],[8,5],[10,5],[10,12],[9,13],[8,12]],
     [[5,6],[5,11],[7.5,11],[7.5,6],[5,6]],[[11,5],[15,5],[14,9],[11,12]],[[11,6],[13,10],[15,12]],[[4,14.5],[15,14.5]]],
    // 有
    [[[1,4],[15,4]],[[7,1],[5,6],[1,10]],[[5,7],[5,15]],[[5,7],[13,7],[13,14],[12,15],[10,14]],
     [[5,9.5],[13,9.5]],[[5,12],[13,12]]],
    // 建
    [[[1,2],[4,2],[1.5,7],[4,7],[3,11],[.5,15]],[[1,9],[3,12],[6,14],[15,14.5]],
     [[6,2.5],[13,2.5],[13,7],[6,7]],[[4.5,4.7],[15,4.7]],[[5.5,9.3],[14,9.3]],
     [[4.7,11.5],[15,11.5]],[[9.3,.6],[9.3,13.6]]],
    // 皇
    [[[7.7,.5],[6,2.5]],[[3,2.5],[13,2.5],[13,7.4],[3,7.4],[3,2.5]],
     [[3,5],[13,5]],[[2,9.5],[14,9.5]],[[8,9.5],[8,14.7]],[[3,12],[13,12]],[[1,14.7],[15,14.7]]]
  ]
  letters.forEach((glyph,i)=>glyph.forEach(line=>{
    const path=line.map(([x,y])=>[(x-7.7)*.058,(8-y)*.067])
    stroke((i-1.5)*1.067,6.095,-3.532,.074,'#291c18',path)
  }))
  for(const [colour,verts] of pigments){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    emit(g,colour)
  }
}

// Two swept tile skirts and a separate gable above the upper hips.
// Batched in the same plinth frame and material as the neighbouring halls.
function baoRoof({T,emit,box,drum}){
  ceremonialDisplay({T,emit,box,drum})
  // Raised gold front-facing dragon motif (沥粉贴金正面龙).
  // Original stylisation. Batch downward faces by pigment into the
  // existing static pavilion, with the dark structural slab as backing.
  const paint=new Map()
  function face(t,h,x,z,points){
    if(!paint.has(t))paint.set(t,[])
    const out=paint.get(t),[a,b]=points[0]
    for(let i=1;i<points.length-1;i++){
      let [u,v]=points[i],[r,s]=points[i+1]
      if((u-a)*(s-b)<(r-a)*(v-b)){[u,r]=[r,u];[v,s]=[s,v]}
      out.push(ox+x+a,floor+h,oz+z+b,ox+x+u,floor+h,oz+z+v,ox+x+r,floor+h,oz+z+s)
    }
  }
  function panel(x,z){
    // Keep paint relief shallow to limit parallax from the porch.
    const f=(t,h,p)=>face(t,ceiling-h/1000,x,z,p)
    f('#246f68',8,[[-.99,-1],[.99,-1],[.99,1],[-.99,1]])
    const ring=Array.from({length:16},(_,i)=>[.84*Math.cos(i*Math.PI/8),.84*Math.sin(i*Math.PI/8)])
    f(gold,14,ring)
    f(blue,20,ring.map(([u,v])=>[u*.91,v*.91]))
    for(const k of signs){
      for(const m of signs)f(gold,15,[[k*.91,m*.91],[k*.5,m*.91],[k*.91,m*.5]])
      // Swept antlers, brows, eyes and curled whiskers.
      f(gold,30,[[k*.08,-.18],[k*.32,-.58],[k*.3,-.38],[k*.28,-.22]])
      f(gold,30,[[k*.3,-.38],[k*.54,-.44],[k*.28,-.22]])
      f(gold,32,[[0,-.16],[k*.46,-.22],[k*.33,.09],[0,.19]])
      f(dark,39,[[k*.09,-.09],[k*.32,-.13],[k*.22,.01],[k*.11,0]])
      f(gold,35,[[k*.16,.22],[k*.53,.08],[k*.58,.17],[k*.32,.31]])
      f(gold,35,[[k*.53,.08],[k*.65,-.13],[k*.58,.17]])
      f(gold,36,[[k*.28,.35],[k*.54,.23],[k*.32,.5],[k*.07,.64]])
    }
    f('#f4ca6b',45,[[-.17,.04],[.17,.04],[.27,.24],[0,.4],[-.27,.24]])
    f(red,52,[[-.14,.21],[.14,.21],[0,.31]])
  }
  for(let n=0;n<8;n++)for(let j=-3;j<=3;j++){
    const z=(n-3.5)*2.2
    if(Math.abs(j)===3)panel(Math.sign(j)*(14.84+2.5*bay+.26)/2,z)
    else for(const k of signs)panel(j*bay+k*(bay/4-.1),z)
  }
  for(const [t,positions] of paint){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    emit(g,t)
  }
  const tile=[],rib=[],gable=[]
  function quad(dst,a,b,c,d){dst.push(...a,...b,...c,...a,...c,...d)}
  for(const [a,b,w,d,lo,hi] of [[26.35,13.75,20.45,7.84,17.87,20.9],
                                [22.2,9.72,18.3,6.15,22.85,25.36]]){
    for(const k of signs)for(const side of [false,true]){
      function pt(t,r,lift=0){
        const x=(a+(w-a)*r)*(side?k:t),z=(b+(d-b)*r)*(side?t:k)
        return [ox+x,lo+(hi-lo)*(.6*r+.4*r*r)+.94*t**6*(1-r)+lift,oz+z]
      }
      const n=side?42:88
      for(let i=0;i<n;i++)for(let j=0;j<5;j++){
        const t=i*2/n-1,u=t+2/n,r=j/5,s=r+.2
        quad(tile,pt(t,r),pt(u,r),pt(u,s),pt(t,s))
        quad(rib,pt(t,r),pt(t+.005,r,.086),pt(t+.005,s,.086),pt(t,s))
        quad(rib,pt(t+.005,r,.086),pt(t+.01,r),pt(t+.01,s),pt(t+.005,s,.086))
      }
      if(!side)for(const end of signs)for(let j=0;j<9;j++){
        const [x,y,z]=pt(end,j*.085+.035)
        drum(x,z,y,y+.34,.17,.09,gold,8)
      }
    }
  }
  for(const k of signs){
    const pt=(x,r)=>[ox+x,25.36+3.27*(.7*r+.3*r*r),oz+k*6.15*(1-r)]
    for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6
      quad(tile,pt(-18.3,a),pt(18.3,a),pt(18.3,b),pt(-18.3,b))
      for(let j=-36;j<=36;j++){
        const x=j*.5,A=pt(x,a),B=pt(x,b)
        A[1]+=.085;B[1]+=.085
        quad(rib,pt(x-.07,a),A,B,pt(x-.07,b))
        quad(rib,A,pt(x+.07,a),pt(x+.07,b),B)
      }
      const x=ox+k*18.24
      quad(gable,[x,pt(0,a)[1],oz-6.15*(1-a)],[x,pt(0,a)[1],oz+6.15*(1-a)],
        [x,pt(0,b)[1],oz+6.15*(1-b)],[x,pt(0,b)[1],oz-6.15*(1-b)])
    }
    drum(ox+k*18.12,oz,28.55,29.5,.44,.25,gold)
  }
  box(ox,28.65,oz,36.6,.37,.51,gold)
  for(const [data,color] of [[tile,'#c77920'],[rib,'#ffbd4a'],[gable,red]]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(data,3))
    emit(g,color)
  }
}

function paved(x,z){
  return x>=-55&&x<=52&&z>=-120&&z<=-83 ||
    Math.abs(x-ox)<=26&&Math.abs(z-oz)<=lip
}
function walkMap(ctx){
  ctx.save()
  ctx.fillStyle='#e1d7c4'
  ctx.fillRect(-55,-120,107,37)
  ctx.fillStyle='#827663'
  ctx.fillRect(-55,-83.36,32,.36)
  ctx.fillRect(20.5,-83.36,31.5,.36)
  ctx.translate(ox,oz)
  ctx.fillStyle=stone
  ctx.fillRect(-26,-lip,52,2*lip)
  ctx.fillStyle='#916467'
  ctx.fillRect(-half,-front,2*half,2*front)
  ctx.fillStyle='#827663'
  for(const x of flights)for(let i=0;i<4;i++)
    ctx.fillRect(x-1.94,lip+i*run,3.88,run*.55)
  ctx.fillStyle=dark
  ctx.fillRect(-1.5*bay,guardZ-guardDepth/2,2.5*bay-gate/2,guardDepth)
  ctx.fillRect(bay+gate/2,guardZ-guardDepth/2,(bay-gate)/2,guardDepth)
  for(const k of signs)ctx.fillRect(bay+k*gate/2-guardDepth/2,guardZ-guardDepth/2-gate/2,guardDepth,gate/2)

  for(let i=0;i<=9;i++)ctx.fillRect(-half+i*bay-.5,11.95,1,1)
  ctx.restore()
}
return {baoRing,baoShell,baoSurface,addBao,baoRoof,paved,walkMap}
})()
