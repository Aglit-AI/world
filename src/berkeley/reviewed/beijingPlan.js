const hall = {"kind":"parts","title":"Hall of Supreme Harmony","center":[39.9158956,116.3908139],"footprint":[[-32.87,20.71],[-11.36,20.13],[0.65,19.82],[9.92,19.56],[33.92,18.93],[33.73,11.73],[33.68,9.59],[32.87,-20.7],[-0.54,-19.81],[-33.92,-18.93],[-33.09,12.15],[-33.05,13.84]],"parts":[{"b":[0.0,0.0,66.82,39.65,-0.02646],"y":[0,9.0],"m":"stone"},{"b":[0.02,0.0,61.83,34.65,-0.02392],"y":[0,21.0],"w":"firebrick"},{"b":[0.01,0.0,59.84,32.65,-0.02397],"y":[27.0,41.0],"s":"hipped","m":"roof_tiles","h":14.0,"r":"#FB994D"},{"b":[0.01,0.0,52.84,25.66,-0.02378],"y":[0,27.0]},{"b":[-0.43,-16.28,66.82,7.07,-0.02646],"y":[21.0,24.0],"s":"skillion","m":"roof_tiles","h":3.0,"r":"#FB994D","a":358.0,"p":[[26.12,-13.45],[29.53,-17.03],[32.87,-20.7],[-0.54,-19.81],[-33.92,-18.93],[-30.28,-15.6],[-26.71,-12.2]]},{"b":[0.43,16.29,66.82,7.07,-0.02653],"y":[21.0,24.0],"s":"skillion","m":"roof_tiles","h":3.0,"r":"#FB994D","a":178.0,"p":[[-26.09,13.46],[-32.87,20.71],[-11.36,20.13],[0.65,19.82],[9.92,19.56],[33.92,18.93],[26.73,12.2]]},{"b":[-29.88,0.79,39.65,7.03,1.54434],"y":[21.0,24.0],"s":"skillion","m":"roof_tiles","h":3.0,"r":"#FB994D","a":268.0,"p":[[-32.87,20.71],[-29.5,17.04],[-26.09,13.46],[-26.71,-12.2],[-30.28,-15.6],[-33.92,-18.93],[-33.09,12.15],[-33.05,13.84]]},{"b":[29.9,-0.8,39.64,7.01,1.54472],"y":[21.0,24.0],"s":"skillion","m":"roof_tiles","h":3.0,"r":"#FB994D","a":88.0,"p":[[26.73,12.2],[33.92,18.93],[33.73,11.73],[33.68,9.59],[32.87,-20.7],[29.53,-17.03],[26.12,-13.45]]},{"b":[32.45,10.69,2.52,2.15,-0.02651],"y":[0,17.0],"s":"gabled","m":"roof_tiles","h":1.0,"r":"#FB994D","w":"firebrick"},{"b":[-31.84,12.96,2.48,1.69,-0.02697],"y":[0,17.0],"s":"gabled","m":"roof_tiles","h":1.0,"r":"#FB994D","w":"firebrick"}]};

// South court, in the existing plinth frame. Keep the first stone part:
// it sets both eave alignment and the height of the column bases.
const [, , width, depth, angle] = hall.parts[0].b;
const c = Math.cos(angle), s = Math.sin(angle);
function marble(x, z, w, d, bottom, top, color, carving) {
  hall.parts.push({ b: [x*c-z*s, x*s+z*c, w, d, angle], y: [bottom, top], w: color, carving });
  return hall.parts[hall.parts.length-1];
}

// Taihe Dian south stair · 2026-12-28. Reviewed against the public plan
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg and OSM 638449347
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// https://intl.dpm.org.cn/hallsinfo/374.html (three terraces and imperial way)
// Keep the registered axes and 59 m deck front. Riser sizes and offsets
// are estimates. The first .13 m of stone spans the cheek, only the
// narrow carved guard continues above it. The same slope drives contacts.
function balustrade(x, z, run, alongZ, floor, landing=false) {
  const w = alongZ ? 1 : run, d = alongZ ? run : 1;
  marble(x,z,w,d,floor,floor+.13,'#cfc5b2',alongZ?'return':landing?'landing':'face');
  marble(x,z,alongZ ? .34:w,alongZ?d:.34,floor+.13,floor+.86,'#eee6d6','span').taiheMember=true;
  const bays = Math.max(1, Math.round((run-1)/2.4));
  for (let i=0; i<=bays; i++) {
    const u = (run-1)*(i/bays-.5);
    // Small round finials are trim, contained within the rail footprint.
    marble(x+(alongZ ? 0 : u), z+(alongZ ? u : 0), .39, .39,
      floor+.86, floor+1.215, '#e5dcc9', 'span').taiheMember=true;
  }
}

// Three estimated terrace setbacks. Terrace contacts and render share
// 0/3/6/9 m datums. Each 65 mm nosing sits on its own riser core.
// End of each 5.6 m walking run butts the next landing. No change to
// the outdoor map, starting point, existing court paving or hall doors.
const back = depth/2;
const rise = .2, going = .4, steps = 15;
// Taihedian southeast traverse, checked 2026-12-28. OFM 20261220
// z14/13489/6207, steps 414390160 and footway 427405600. Three
// pedestrian polygons 6384493862/4202/4302. Local +z points south.
// The upper tread meets the existing apron, 1.6 m inside the map rim.
// Widths, riser count, coping and relief scaled to the existing tiers.
const east=[
  {toe:53.75,head:43.7,axis:41.65,clear:3.34,base:0,west:true},
  {toe:38.6,head:34,axis:41.5,clear:2.5,base:3,west:false},
  {toe:37.1,head:width/2-2,axis:32.4,clear:2.46,base:6,west:true}
]
const curb=.44,n=15
for(const f of east){
  const {toe,head,axis,clear,base,west}=f
  const run=toe-head,pitch=run/n
  function part(a,b,shift,w,lo,hi,t,kind){
    const u=west?toe-a:axis+shift,v=west?axis-shift:toe-a
    const piece=marble(u,v,w,b,lo,hi,t,kind)
    if(west)piece.b[4]-=Math.PI/2
    piece.taiheStone=true
    return piece
  }
  for(let i=0;i<n;i++){
    const tread=part((i+.5)*pitch,pitch,0,clear,base,base+rise*(i+1),
      i%2?'#d7cfc1':'#e2dbcf')
    tread.stair=true
  }
  const grade=a=>rise+Math.min(run-pitch,Math.max(0,a))*rise/pitch
  const count=Math.round(run/2)
  for(const k of [-1,1]){
    const offset=k*(clear+curb)/2
    const foot=part(run/2,run,offset,curb,base,base+3.13,'#d9d2c3','flight')
    Object.assign(foot,{grade,taiheMember:true,turn:west,sidePitch:pitch,posts:count})
    const rail=part(run/2,run,offset,.34,base,base+3.86,'#ddd5c5','span')
    Object.assign(rail,{grade,taiheMember:true})
    for(let i=0;i<=count;i++){
      const a=.22+(run-.44)*i/count,y=base+grade(a)
      part(a,.39,offset,.39,y+.74,y+1.215,'#e8dfcf','span').taiheMember=true
    }
  }
}
// The bottom flight turns north on a projecting landing. The second
// turn uses the existing middle deck. No extra surface over that deck.
const turnWest=39.55,turnSouth=43.8,edge=39.4
const pad=marble((turnWest+east[0].head)/2,(edge+turnSouth)/2,
  east[0].head-turnWest,turnSouth-edge,0,3,'#cec6b6')
pad.taiheStone=true
// Stop the landing rail before the first sloping post. The low cheek
// runs flush with its return at the western edge.
balustrade(turnWest+.5,(edge+turnSouth-1)/2,turnSouth-edge-1,true,3)
balustrade((turnWest+east[0].head)/2,turnSouth-.5,east[0].head-turnWest,false,3,true)

// Between the two upper flights, return the rail along the exposed
// south edge of the middle landing, not through either clear opening.
const middleEnd=east[1].axis-east[1].clear/2-curb
balustrade((east[2].toe+middleEnd)/2,east[1].head-.5,middleEnd-east[2].toe,false,6,true)

// Paired visitor lanes on the main stair, clear of the axial relief and
// the cheeks. Same section for tread boxes, approach map and height.
const lane=11,clearLane=6.2
const flightFace=tier=>59-going+(2-tier)*8
// Keep the front terrace, upper return and two south descents on
// their actual stone, including after a terrain or origin change.
const upperWidth=width-4
const [wallX,wallZ,,wallDepth,wallAngle]=hall.parts[1].b
const wc=Math.cos(wallAngle),ws=Math.sin(wallAngle)
const topLevel=6+steps*rise
// Use the walkable strip only, never the inclined guards. Share the
// elevation query with both the teleport and ordinary terrain sampler.
hall.eastWalk=(u,v)=>{
  const x=u*c+v*s,z=v*c-u*s
  // The DEM is the bare court. Give arrivals the mounted upper paving
  // south of the hall, short of its stair cheeks and imperial stone.
  const across=Math.abs(x)
  // The 39.65 m hall foundation and terrace meet at back. Keep the
  // wall-frame test independent from the slightly different plinth yaw.
  // Stop at the outer face of the bronze rail. The column and post
  // solids still resolve over this floor, never as part of its height.
  if(across<upperWidth/2-1&&z<flightFace(2)){
    if(z>=back)return topLevel
    const front=(v-wallZ)*wc-(u-wallX)*ws
    if(z>0&&front>=wallDepth/2+.93+.1)return hall.parts[0].y[1]
  }
  // Side stair head extends through the break in the upper parapet.
  if(x>=26&&x<=east[2].head&&Math.abs(z-east[2].axis)<east[2].clear/2)return topLevel
  if(Math.abs(across-lane)<clearLane/2&&z>=flightFace(2)){
    for(let tier=2;tier>=0;tier--){
      const face=flightFace(tier)
      if(z<face+steps*going)
        return 3*tier+rise*(steps-Math.max(0,Math.floor((z-face)/going)))
    }
  }
  if(x<26||x>54||z<29||z>44)return
  for(const f of east){
    const along=f.west?x:z,across=f.west?z:x
    if(Math.abs(across-f.axis)>f.clear/2||along>f.toe||along<f.head)continue
    return f.base+rise*Math.min(n,1+Math.floor(n*(f.toe-along)/(f.toe-f.head)))
  }
  if(x>=40.55&&x<=east[0].head&&z>=east[1].toe&&z<=turnSouth-1)return 3
  if(x>=east[2].toe&&x<=42.75&&z>=31.1&&z<=(x<middleEnd?33:east[1].head))return 6
}
// Street-layer callback, rebuilt on frame change. Tread ticks only
// inside the three flights, never across either horizontal landing.
hall.walkMap=(ctx,x,z)=>{
  ctx.save()
  ctx.translate(x,z)
  ctx.rotate(angle)
  ctx.lineJoin='round'
  // Zhongzuomen is down in the court. The fire wall stays continuous
  // across the high terrace. OFM 14/13489/6207 paths 427405600 and
  // 14514647162/72. Show paving across the two open courts, leaving
  // the actual gate and both live door marks to the visit owner.
  // Paint the connected apron and level changes first. openTaiheBay
  // paints the real tread footprints, imperial relief, columns and
  // stopping rail next. Do not draw a second set of east stair ticks.
  ctx.fillStyle='#e1d7c4'
  ctx.fillRect(-upperWidth/2+1,back,upperWidth-2,flightFace(2)-back)
  for(const sign of [-1,1]){
    const left=sign*lane-clearLane/2
    for(let t=0;t<3;t++){
      const start=t===2?flightFace(t):flightFace(t+1)+steps*going
      ctx.fillRect(left,start,clearLane,flightFace(t)+steps*going-start)
    }
  }
  ctx.fillStyle='#827663'
  for(const p of hall.parts){
    if(p.carving!=='face'&&p.carving!=='flight'&&p.carving!=='return')continue
    if(p.sidePitch)continue
    const [px,pz,w,d]=p.b
    const a=px*c+pz*s,b=pz*c-px*s
    ctx.fillRect(a-w/2,b-d/2,w,d)
  }
  // Preserve the separate alignment of the gate, not the hall yaw.
  const gx=77.28*c+9.71*s,gz=9.71*c-77.28*s,turn=-.0293-angle
  const mouth=v=>[gx-v*Math.sin(turn),gz+v*Math.cos(turn)]
  const path=(...points)=>{
    ctx.beginPath()
    ctx.moveTo(...points[0])
    for(const p of points.slice(1))ctx.lineTo(...p)
    ctx.lineWidth=2.4
    ctx.strokeStyle='#eee5d0'
    ctx.stroke()
  }
  path([lane,flightFace(0)+steps*going],[lane,84],[63.1,84],[63.1,51.6],[76.9,51.5],mouth(27.55))
  path(mouth(-27.55),[75.9,-33.8],[75.6,-58.5],[43.2,-58.45])
  ctx.save()
  ctx.translate(gx,gz)
  ctx.rotate(turn)
  for(const k of [-1,1]){
    ctx.fillStyle='#e1d7c4'
    ctx.fillRect(-5.72,k>0?10.55:-27.55,11.44,17)
    ctx.fillRect(-11.68,k>0?7.9:-10.55,23.36,2.65)
    ctx.fillStyle='#827663'
    for(const side of [-1,1]){
      ctx.fillRect(side*5.52-.20,k>0?10.55:-27.55,.4,17)
      ctx.fillRect(side>0?5.72:-11.68,k*10.29-.26,5.96,.52)
    }
  }
  ctx.restore()
  const [a,b,d]=east
  ctx.beginPath()
  ctx.moveTo(a.toe,a.axis)
  ctx.lineTo(b.axis,a.axis)
  ctx.lineTo(b.axis,d.axis)
  ctx.lineTo(d.head-1,d.axis)
  ctx.strokeStyle='#eee5d0'
  ctx.lineWidth=2.4
  ctx.stroke()
  ctx.strokeStyle='#736457'
  ctx.lineWidth=.68
  ctx.beginPath()
  for(const f of east){
    const count=Math.max(3,Math.round((f.toe-f.head)/1.55))
    for(let i=0;i<=count;i++){
      const p=f.head+i*(f.toe-f.head)/count,h=f.clear/2
      if(f.west){ctx.moveTo(p,f.axis-h);ctx.lineTo(p,f.axis+h)}
      else{ctx.moveTo(f.axis-h,p);ctx.lineTo(f.axis+h,p)}
    }
  }
  ctx.stroke()
  ctx.restore()
}

for (let tier=0; tier<3; tier++) {
  const face = flightFace(tier), base = tier*3;
  const span = width - tier*2;
  // The deck itself forms the last riser. No coincident tread on its top.
  const landing = face + going, floor = base + steps*rise;
  marble(0, (landing+back)/2, span, landing-back, base, floor, '#cec6b6');

  // Butt each exposed tread to the next riser, including the deck.
  // 6.2 m between the inner edges at 7.9 and 14.1 on either side.
  for (let i=0; i<steps; i++) {
    const front = face + (steps-i)*going;
    const height = base + (i+1)*rise;
    if (i<steps-1) {
      for (const side of [-1,1]) {
        marble(side*lane, front-going/2, clearLane, going, base, height,
          i%2 ? '#ddd6c8' : '#e4ddcf').stair=true;
      }
    }
  }
  // A continuous imperial stone, not another visitor staircase.
  const axial=marble(0,face+steps*going/2,5,steps*going,base,floor+.55,'#c7b79f','imperial');
  axial.grade=a=>a*rise/going;
  axial.heel=going;
  for(const sign of [-1,1]){
    const edge=marble(sign*2.27,face+steps*going/2,.18,steps*going,base,floor+.62,'#eee6d6','span');
    edge.grade=axial.grade;
    edge.taiheMember=true;
  }
  for (const side of [-1,1]) {
    for (const x of [7.4,14.6]) {
      const length=steps*going, mid=face+length/2;
      const grade=a=>rise+(floor-base-rise)*Math.max(0,Math.min(1,a/(length-going)));
      const cheek=marble(side*x,mid,1,length,base,floor+.13,'#e8dfcf','flight');
      cheek.grade=grade;
      const guard=marble(side*x,mid,.34,length,base,floor+.86,'#eee6d6','span');
      guard.grade=grade;
      guard.taiheMember=true;
      for(let j=0;j<=3;j++){
        const a=.22+j*(length-.44)/3,h=base+grade(a);
        marble(side*x,face+length-a,.39,.39,h+.74,h+1.215,'#eee6d6','span').taiheMember=true;
      }
    }
    // Return the front parapet along each drop, keeping both six-metre
    // visitor openings clear through the landings and onto the terrace.
    const length = span/2-14.1;
    balustrade(side*(14.1+length/2), face-.5, length, false, floor);
    const run = face-1-back;
    const x=side*(span/2-.5)
    if(side>0&&tier===2){
      // Precisely interrupt the upper east return at the new stair mouth.
      const {axis,clear}=east[2],half=clear/2+curb
      for(const [a,b] of [[back,axis-half],[axis+half,face-1]])
        balustrade(x,(a+b)/2,b-a,true,floor)
    }else balustrade(x,back+run/2,run,true,floor)
    balustrade(side*5.3, face-.5, 5.2, false, floor);
  }
}
export default hall;
