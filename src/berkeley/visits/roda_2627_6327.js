// map-ref: roda-addison-david
// Berkeley Rep, 2025 Addison St. Roda opened March 2001. Official venue
// guide pp 6–7 and 10–11, exterior and three lobby angles, in circulation
// by 2024. Lower L-shaped lobby, concessions, displays, movable benches,
// track lighting, two-part brick court, ramp, stairs and steel gate.
// https://www.berkeleyrep.org/media/gfkdsuai/facility_use.pdf#page=6
// https://www.berkeleyrep.org/cms_files/File/berkeley-rep-facility-use.pdf#page=10
// https://www.berkeleyrep.org/cms_files/File/seatingcharts.pdf
// https://elsarch.com/project/rhoda-theatre-at-berkeley-rep/
// https://elsarch.com/wp-content/uploads/2017/12/brt_rhoda_kevin-berne.jpg
// https://theatricalindex.com/media_cache/media/theatres/88/theatre/berkleyrodaout.jpg
// https://images.ctfassets.net/6pezt69ih962/5ypI5UuPyifGnffdRoOuRb/37a31e4b52efafd4748d2eedfc570163/Berkeley_Rep.png
// OSM contributors via OpenFreeMap 20261220_080001_pt 14/2627/6327.
// Shared shell includes Peet's. The open court is a concave exterior, not
// a second roof. Entry centers scaled from 31.54 m frontage. No measured
// lobby sheet found. Counter fit, door travel, courtyard rise, lighting,
// sightlines and furniture estimated. Original graphic panels. No admission
// to auditorium, upper lobby, Michael's Second Act or staff rooms.
// Peet's (1980), Osher Lobby, court-facing portion only. Venue guide
// 2024–25 pp 8–10: wood, benches, white cafe tables, displays, glass,
// concessions and access from the shared stepped court. Published photo
// descriptions and signage designer, no surveyed public lobby drawing.
// https://www.berkeleyrep.org/cms_files/File/berkeley-rep-facility-use.pdf#page=9
// https://radiantbrands.com/our-work/berkeley-repertory-theatre/
// Estimated bay, slider motion and interior fit. No inferred routes
// around the auditorium, into the house or to unlocated restrooms.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'
import {bindVisitSlab} from '../terrain.js'
const ref=[[23.17,49.35],[-7,54.07],[-7.94,49.82],[0.54,48.41],[-2.28,29.55],[-3.7,27.67],[-7.94,28.61],[-7,38.98],[-15.01,40.4],[-12.65,55.48],[-43.77,60.67],[-49.89,22.48],[18.93,12.58]]
const id='roda',name='Berkeley Rep · Roda Theatre',source='https://www.berkeleyrep.org/media/gfkdsuai/facility_use.pdf#page=6'
const brick='#914b38',tile='#b36b4b',iron='#36363a',oak='#995734',cream='#eee0c8',purple='#663857',glass='glass'
const face=10.4,gate=13.18,stage=15.8,end=24.2,back=14.8,divide=10.4,run=6.4,lift=.48
const osher=31.6,bay=7.68,peets='Peet’s Theatre · Osher Lobby'
const bands=[[-6,stage,0,6.2],[5.8,end,5.1,back]]
const signs=[-1,1],fronts=[-2.8,0,2.8,5.6,8.4]
function inside(x,z,ring){
  let yes=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [ox,oz]=frame.position(37.8716,-122.2694),scale=frame.span/1930.832288735
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length!==13||Math.hypot(b.x-ox,b.z-oz)>85)continue
    const ix=ref.map(([a,v])=>r.findIndex(([x,z])=>Math.hypot(x-ox-a*scale,z-oz-v*scale)<.4))
    if(ix.includes(-1))continue
    const step=(ix[1]+13-ix[0])%13
    if((step===1||step===12)&&ix.every((n,k)=>n===(ix[0]+k*step)%13))matches.push({cell,b,r,ix,step})
  }
  if(matches.length!==1)return
  const [{b,cell,r,ix,step}]=matches
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
  const [a,v]=r[ix[10]],[u,t]=r[ix[9]],angle=Math.atan2(v-t,u-a)
  const c=Math.cos(angle),s=Math.sin(angle),dx=a+21.2*c,dz=v-21.2*s
  const world=(x,z)=>[dx+x*c+z*s,dz+z*c-x*s]
  const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c]
  const edge=n=>ix[step===1?n:n+1]
  const art=theatre(world,local,angle,edge(9),edge(8),edge(3),b.rim.map(path=>path.map(p=>local(...p))))
  // Asphalt is about 11 m from the facade at centerline. Join the
  // promenade to the road atlas, beneath the short threshold grades.
  const path=[world(-21.2,0),world(stage,0),world(stage,6),world(-21.2,6)]
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  const rect={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},...rect})
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>{
    if(Math.abs(x-dx)<36&&Math.abs(z-dz)<26){
      const [l,h]=local(x,z)
      if(inside(x,z,path)||l>=face&&l<=stage&&h<=0&&h>=-back||l>=stage&&l<=osher&&h<=-5.1&&h>=-back)return true
    }
    return previous?.(x,z)??false
  }
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:12.6,shape:'flat',pitched:false,
    levels:2,unknown:false,colour:brick,tile:'#60595a'})
}
function theatre(world,local,angle,front,side,courtEdge,rings){
  const [dx,dz]=world(0,0),door={id:id+'-main',primary:true,normal:angle,x:dx,z:dz,length:1.8}
  const rooms=[],features=[],doors=[],windows=[],footprints=[],fixed=[]
  const plan={building:id,id:'1',floorLabel:'1',y:0,estimated:true,partial:true,revision:3,
    source,rooms,features,doors,windows,footprints,obstacles:fixed,furniture:[]}
  const plans=[plan],pieces=[],panes=[],blocks=[],leaves=[],lights=[],seats=[]
  const room=(key,title,a,b,u,v)=>rooms.push({id:key,name:title,x:a,z:-v,w:b-a,d:v-u,kind:'hall'})
  room('west','Lower lobby',-6,face,0,6.2)
  room('east','East gallery',5.8,face,6.2,back)
  room('court','Narsai M. David Courtyard',face,stage,0,back)
  room('terrace','Upper terrace',stage,end,5.1,back)
  room('osher',peets,end,osher,5.1,back)
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w+.00001&&z>=r.z&&z<=r.z+r.d+.00001)
  function add(x,d,y,w,h,t,color,hit=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color===glass)panes.push(p)
    else pieces.push(p)
    if(hit)blocks.push(p)
  }
  const wall=(x,d,w,t,h,color)=>add(x,d,h/2,w,h,t,color,true)
  const slab=(a,b,u,v,h,color)=>add((a+b)/2,(u+v)/2,h-.14,b-a,.28,v-u,color)
  slab(-6,face,0,6.2,0,'#ae9582')
  slab(5.8,face,6.2,back,0,'#aa907d')
  slab(face,stage,0,back,0,tile)
  slab(stage+1.28,end,5.1,divide,lift,brick)
  slab(stage+run,end,divide,back,lift,brick)
  wall(-6,3.1,.2,6.2,4.4,brick)
  wall(-.1,6.2,11.8,.24,4.4,'#61342c')
  wall(5.8,10.5,.23,8.6,4.4,purple)
  wall(8.1,back,4.6,.22,4.4,brick)
  add(2.2,3.1,4.46,16.4,.24,6.2,iron,true)
  add(8.1,10.5,4.46,4.6,.24,8.6,iron,true)
  // Paired glass leaves. Adjacent pockets are on alternate tracks.
  const stop=(k,f)=>k*(.45+1.02*f)
  function pair(x,d,across,track,rise=0){
    const z=-d
    doors.push([x,z,across?0:1.8,across?1.8:0])
    for(const k of signs){
      const cx=x-(across?track:0),cz=z-(across?0:track)
      leaves.push({cx,cz,across,rise,k,x:cx+(across?0:stop(k,0)),z:cz+(across?stop(k,0):0),
        w:across?.067:.9,t:across?.9:.067,h:2.7,y:1.35+rise})
    }
  }
  function exit(key,x,title){
    features.push({id:key,kind:'exit',name:title,x,z:0,to:[],publicEntry:true,outdoors:true})
  }
  fronts.forEach((x,i)=>{
    pair(x,0,false,i%2?.28:.17)
    // One destination marker for the bank. All five modeled openings
    // retain separate door lines, physical leaves and outdoor anchors.
    if(x===0)exit(door.id,x,'Addison Street')
    for(const k of signs){
      wall(x+k*1.15,0,.5,.22,3.6,brick)
      add(x+k*.93,0,1.37,.055,2.74,.26,iron)
    }
    add(x,0,3.15,1.8,.89,.044,glass)
    add(x,0,2.73,1.86,.12,.25,iron)
  })
  // Court side door is internal to the visit.
  pair(face,3.1,true,.22)
  for(const [u,v] of [[0,2.2],[4,back]]){
    const d=(u+v)/2
    add(face,d,1.96,.06,3.92,v-u,glass,true)
    windows.push([face,-d,0,v-u])
    const n=Math.ceil((v-u)/1.55)
    for(let j=0;j<=n;j++)add(face,u+j*(v-u)/n,1.99,.16,3.98,.066,iron)
  }
  add(face,3.1,3.32,.08,1.24,1.8,glass)
  add(face,3.1,2.74,.21,.1,1.83,iron)
  add(face,7.61,8.025,.34,8.25,15.22,brick,true)
  add(face,7.6,-.48,.24,.95,15.2,brick)
  wall(10.1,0,.62,.32,4.2,brick)
  wall(-5.1,0,1.8,.3,4.4,brick)
  doors.push([8.1,-6.2,4.6,0],[gate,0,3.34,0],[stage,-7.7,0,4.8],[stage,-12.6,0,4.1])
  exit('david',gate,'Addison Street · Courtyard gate')
  // Open steel screens folded into the two returns.
  for(const k of signs){
    wall(gate+k*2.22,0,1.08,.2,3.45,iron)
    for(let j=0;j<9;j++)add(gate+k*(1.74+j*.119),-.12,1.72,.038,3.3,.08,'#87938e')
    for(let j=0;j<5;j++)add(gate+k*2.22,-.15,.4+j*.61,1.02,.053,.05,'#a89e87')
  }
  add(gate,0,4.19,5.66,1.51,.5,iron,true)
  // Court: stairs and adjoining 7.5% run have the same two landings.
  for(let n=0;n<4;n++)slab(stage+n*.32,stage+(n+1)*.32,5.1,divide,(n+1)*.12,tile)
  wall((stage+end)/2,5.1,end-stage,.22,.93,brick)
  wall((stage+face)/2,back,stage-face,.32,1,brick)
  wall((stage+end)/2,back,end-stage,.32,1.4,brick)
  // Edge 3 spans d=4.80–23.87. Keep its closed north return and head.
  // The glazing projects to the old parapet line. The two leaves run
  // inside the sidelights so their tracks clear all three cable posts.
  const mid=(osher+end)/2,depth=(5.1+back)/2,width=osher-end
  const ceiling=lift+3.82
  const finish='#c18a55',berry='#873549',teal='#28605e',white='#f6ede2'
  slab(end,osher,5.1,back,lift,finish)
  add(mid,depth,ceiling+.11,width,.22,back-5.1,cream,true)
  wall(mid,5.1,width,.2,ceiling,berry)
  wall(mid,back,width,.2,ceiling,teal)
  wall(osher,depth,.22,back-5.1,ceiling,berry)
  wall(24.73,19.33,.42,9.15,12.6,brick)
  wall(24.47,4.98,.68,.38,12.6,brick)
  add(end+.24,depth,(12.6+ceiling)/2,.64,12.6-ceiling,back-5.1,brick,true)
  add(end,depth,lift/2-.36,.3,lift+.72,back-5.1,brick)
  pair(end,bay,true,-.2,lift)
  for(const [u,v] of [[5.1,bay-.9],[bay+.9,back]]){
    const d=(u+v)/2,n=Math.ceil((v-u)/1.42)
    add(end,d,lift+1.91,.055,3.82,v-u,glass,true)
    windows.push([end,-d,0,v-u])
    for(let k=0;k<=n;k++){
      const station=u+.034+(v-u-.068)*k/n
      add(end,station,lift+1.91,.13,3.82,.068,iron)
    }
    add(end,d,lift+.11,.14,.22,v-u,iron)
  }
  add(end,bay,lift+3.26,.06,1.12,1.8,glass,true)
  add(end,bay,lift+2.77,.18,.14,1.8,iron)
  for(let k=0;k<30;k++)add(end+.125+k*.245,depth,lift+.002,.009,.004,9.48,'#945f38')
  // Concessions and timber battens, screens on the wall behind.
  add(30.72,10.66,lift+.51,1.54,1.02,4.92,oak,true)
  add(30.7,10.66,lift+1.06,1.62,.09,5,cream,true)
  for(let k=0;k<32;k++)add(29.93,8.31+k*.152,lift+.5,.054,.92,.077,finish)
  features.push({id:'osher-counter',kind:'service',name:'Concessions',x:29,z:-10.6,to:[]})
  for(const d of [9.24,11.9]){
    add(30.37,d,lift+1.3,.064,.4,.07,iron)
    add(30.37,d,lift+1.52,.092,.33,.54,iron)
  }
  for(const d of [6.44,9.46,11.83]){
    add(31.42,d,lift+2.19,.15,1.64,1.33,iron)
    add(31.33,d,lift+2.19,.035,1.48,1.19,cream)
    for(let k=0;k<7;k++)add(31.3,d-.48+k*.16,lift+2.15,.04,.5+.42*Math.cos(d+k),.138,k%2?berry:teal)
  }
  // Keep the built-in backs against the wall and leave a continuous
  // approach in front of the seats, including behind both café tables.
  const benchD=14.08,tableD=benchD-.345-1.21-.41
  for(const x of [26.3,29.2]){
    add(x,14.56,lift+.64,2.72,1.28,.28,oak,true)
    add(x,14.38,lift+.9,2.66,.6,.085,berry,true)
    add(x,tableD,lift+.36,.11,.72,.11,iron)
    add(x,tableD,lift+.035,.49,.07,.49,iron)
    add(x,tableD,lift+.744,.89,.062,.82,white,true)
  }
  const osherPools=[]
  for(const d of [6.36,10,13.46]){
    add(mid,d,ceiling-.09,width,.18,.13,iron)
    for(const x of [26.3,29.4]){
      add(x,d,ceiling-.27,.16,.22,.16,iron)
      add(x,d,ceiling-.4,.18,.045,.19,LANTERN)
      const emitter=[x,ceiling-.45,-d]
      lights.push(emitter)
      if(x===26.3&&d===6.36||x===29.4&&d===13.46)osherPools.push(emitter)
    }
  }
  wall(stage,2.55,.17,5.1,2.2,iron)
  wall(stage+run/2,divide,run,.14,.53,brick)
  for(let j=0;j<=8;j++)add(stage+j*.8,divide,.77+j*.03,.061,.55+j*.06,.07,iron)
  for(let j=0;j<36;j++)add(13.1,.2+j*.41,.002,5.36,.004,.011,'#784236')
  // Concessions, exhibit frames and performance-night seating.
  wall(-1.4,5.19,6.18,1.23,1.03,oak)
  add(-1.4,5.19,1.08,6.29,.11,1.34,'#d5b589',true)
  features.push({id:'bar',kind:'service',name:'Concessions',x:-1.4,z:-3.74,to:[]})
  for(let n=0;n<29;n++)add(-4.38+n*.21,4.55,.53,.092,.94,.052,'#c38957')
  for(const x of [-3.68,-.22]){
    add(x,5,1.31,.065,.38,.06,iron)
    add(x,5,1.51,.58,.38,.11,iron)
  }
  for(const [x,d,y,yaw] of [[3.86,5.55,0,0],[13.02,14.08,0,0],[20.5,5.86,lift,Math.PI],[26.3,benchD,lift,0],[29.2,benchD,lift,0]]){
    const builtIn=x>end
    add(x,d,y+.23,2.68,.46,.68,oak,!builtIn)
    add(x,d,y+.46,2.7,.055,.69,'#ca9657')
    if(builtIn)blocks.push({x,z:-d,y:y+.245,w:2.7,h:.49,t:.69})
    for(let k=-5;k<=5;k++)add(x+k*.237,d,y+.49,.027,.012,.63,iron)
    seats.push([x,d,y,yaw])
  }
  for(const d of [7.4,9.86,12.32]){
    add(6.05,d,1.73,.15,1.86,1.47,iron)
    add(6.15,d,1.73,.06,1.68,1.32,cream)
    for(let j=0;j<7;j++)add(6.19,d-.52+j*.17,1.6,.038,.64+.49*Math.cos(j*.72+d),.144,j%2?purple:brick)
    wall(9.24,d,.56,.56,1.02,iron)
    add(9.24,d,1.046,.86,.064,.86,oak,true)
  }
  for(const d of [1.5,4.35]){
    add(2.2,d,4.24,16.24,.22,.19,iron)
    for(const x of [-4,0,4,8]){
      add(x,d,4,.19,.32,.19,iron)
      add(x,d,3.83,.17,.034,.17,LANTERN)
      lights.push([x,3.76,-d])
    }
  }
  for(const d of [7,10,13]){
    add(8,d,4.17,4.4,.34,.14,iron)
    add(8,d,3.97,.62,.07,.19,LANTERN)
    lights.push([8,3.89,-d])
  }
  // Inset stepped brick joints, independently supported open-air light strings.
  for(let n=0;n<12;n++)add(20.64,5.3+n*.405,lift+.002,7.07,.004,.014,'#76382e')
  for(const d of [6.28,9,12.22])add(end-.04,d,2.25,.084,3.97,.084,iron)
  // Front window follows the stair rake in the ELS elevation. The
  // closed return at x=-6 keeps the unmodeled upper route out of play.
  add(-18.71,0,5.2,4.98,14,.34,brick,true)
  add(-11.11,0,10.58,10.22,3.39,.34,brick)
  add(-11.11,0,-.49,10.22,2.61,.34,brick,true)
  add(-11.11,0,4.84,10.22,8.12,.07,glass,true)
  add(-11.11,3.02,4.52,10.3,9.1,.14,'#633e35')
  add(-11.11,1.46,8.91,10.22,.2,3.12,iron)
  for(let n=0;n<6;n++)add(-16.16+n*2.02,-.08,4.84,.08,8.2,.13,iron)
  for(const y of [3.12,5.86,8.88])add(-11.11,-.08,y,10.22,.102,.14,iron)
  for(let n=0;n<24;n++){
    const x=-6.18-n*.387,h=.23+n*.177
    add(x,1.34,h-.127,.39,.254,2.32,'#ae8162')
    if(n%3===0)add(x,.23,h+.52,.046,1.04,.047,iron)
  }
  add(-11.11,1.58,8.71,8.56,.2,.54,LANTERN)
  // Upper lobby band and balcony above the doors.
  add(2.2,0,7.91,16.4,8.7,.36,brick)
  add(2.1,-.26,5.98,15.87,3.22,.095,'#594c46')
  add(2.1,-.34,5.98,15.87,3.21,.051,glass)
  for(let n=0;n<9;n++)add(-5.74+n*1.96,-.42,5.97,.086,3.27,.15,iron)
  add(2.14,-.92,3.57,16.46,.2,2.12,iron,true)
  for(let j=0;j<5;j++){
    const x=-3.51+j*2.82
    add(x,-.83,3.44,.76,.08,.41,LANTERN)
    lights.push([x,3.37,.83])
  }
  add(.39,-1.35,4.73,11.62,1.18,.08,glass)
  for(let j=0;j<=8;j++)add(-5.42+j*1.45,-1.34,4.72,.069,1.34,.09,iron)
  add(.39,-1.34,5.38,11.75,.079,.12,iron)
  for(let j=0;j<4;j++){
    const x=-4.78+j*3.42
    add(x,-1.42,8.18,1.19,5.46,.14,[purple,'#b76637','#892e38',purple][j])
    for(const y of [5.48,10.9])add(x,-.84,y,1.35,.083,1.51,iron)
    for(let k=0;k<7;k++)add(x,-1.507,6.19+k*.57,.94-.077*k,.22,.047,k%2?cream:'#d79052')
  }
  const contains=(p,x,z)=>Math.abs(p.x-x)<=p.w/2&&Math.abs(p.z-z)<=p.t/2
  const contacts=blocks.filter(p=>p.y-p.h/2<2.62)
  for(const p of contacts)for(const r of rooms){
    const a=Math.max(p.x-p.w/2,r.x),b=Math.min(p.x+p.w/2,r.x+r.w)
    const u=Math.max(p.z-p.t/2,r.z),v=Math.min(p.z+p.t/2,r.z+r.d)
    if(a>=b||u>=v)continue
    footprints.push({kind:p.h>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    fixed.push([(a+b)/2,p.y-p.h/2,(u+v)/2,b-a,p.h,v-u])
  }
  const at=(q,f)=>q.across?[q.cx,q.cz+stop(q.k,f)]:[q.cx+stop(q.k,f),q.cz]
  const row=(q,f)=>{const [x,z]=at(q,f);return [x,q.rise,z,q.w,q.h,q.t]}
  const obstacles=fixed.concat(leaves.map(q=>q.row=row(q,0)))
  function reviewObstacles(){
    if(!leaves.every(q=>q.node&&q.hit))return obstacles
    return fixed.concat(leaves.map(q=>row(q,1)))
  }
  let origin,floor,terrain,last=0
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!pos||!origin||now-last<5)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const step=Math.min(.1,(now-last)/1000)*3.4
    last=now
    for(const q of leaves){
      const next=Math.abs(x-q.cx)<(q.across?3.24:1.86)&&Math.abs(z-q.cz)<(q.across?1.86:3.24)&&
        Math.abs(pos.y-origin.y-floor-q.rise)<2.5?1:0
      const f=q.f||0
      if(next===f)continue
      q.f=f+Math.max(-step,Math.min(step,next-f))
      const [u,v]=at(q,q.f)
      q.row[0]=q.x=u
      q.row[2]=q.z=v
      if(q.node)q.node.position.set(u,q.rise,v)
      if(q.hit){
        const [a,b]=world(u,v)
        q.hit.x=a+origin.x
        q.hit.z=b+origin.z
      }
    }
  }
  const voidAt=(x,z)=>rings.some((path,i)=>i&&inside(x,z,path))
  const deck=(x,z)=>x<stage?0:-z>=divide?lift*Math.min(1,(x-stage)/run):
    .12*Math.min(4,1+Math.floor((x-stage)/.32))
  function apron(x,z){
    const [u,v]=world(x,z)
    return floor+(terrain(u,v)+.082-floor)*z/6
  }
  return {id,door,entryId:door.id,approach:6,pitch:-.06,wall(){},roof(){return false},tickEntry:update,
    components:[{id:'foyer-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'track-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1',groupId:id,color:'#ffddab',control:'always'}}))],
    splitContact:i=>i===front||i===side||i===courtEdge,
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(x< -24||x>52||z>6||z< -42||voidAt(x,z))return false
      update()
      if(contacts.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      if(z>=0&&x>=-5&&x<=stage||locate(x,z))return false
      return inside(x,z,rings[0])
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(x< -6||x>osher||z>6||z< -back||voidAt(x,z))return
      if(z>=0&&x>=-6&&x<=stage)return apron(x,z)
      if(locate(x,z))return floor+deck(x,z)
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b),r=locate(x,z)
      if(!r||z>=-.1||voidAt(x,z)||Math.abs(y+terrain(dx,dz)-floor-deck(x,z))>2.36)return
      return {name:r.id==='osher'?peets:name,building:id,plans,id:'1',room:r.name,x,z,planAngle:-angle,outline:true,obstacles,reviewObstacles}
    },
    interior(b,{ground,store,offset,solid}){
      origin=offset
      terrain=ground
      floor=ground(dx,dz)+.46
      if(!store)return
      function contact(p,extra){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          'smooth',{noGrip:true,...extra}))
      }
      for(const p of blocks)contact(p)
      // Match the raised deck under the upper landing, sill and lobby.
      contact({x:(end+osher)/2,z:-(5.1+back)/2,y:lift-.14,w:osher-end,t:back-5.1,h:.28})
      for(const q of leaves)q.hit=contact(q,{sweepRadius:2.24})
    },
    drawElevation(b,{i,box,quad,parent,T}){
      if(i===side||i===courtEdge)return true
      if(i!==front)return false
      const base=floor??b.base+.46
      for(const x of [...fronts,gate]){
        const [u,v]=world(x,0)
        b.doors.push({...door,x:u,z:v,y:base,id:x===0?door.id:x===gate?'david':'front'+fronts.indexOf(x),
          primary:x===0,length:x===gate?3.34:1.8})
      }
      function put(x,y,z,w,h,t,color){
        const [a,b]=world(x,z)
        box(a,base+y,b,w,h,t,angle,color)
      }
      for(const p of pieces)put(p.x,p.y,p.z,p.w,p.h,p.t,p.color)
      function point(x,y,z){
        const [u,v]=world(x,z)
        return [u,base+y,v]
      }
      const ramp=x=>lift*(x-stage)/run
      for(let k=0;k<16;k++){
        const a=stage+k*run/16,b=stage+(k+1)*run/16
        quad(point(a,ramp(a),-back),point(a,ramp(a),-divide),point(b,ramp(b),-divide),
          point(b,ramp(b),-back),k%2?brick:tile)
      }
      if(terrain){
        const pt=(x,z)=>point(x,apron(x,z)+.012,z)
        for(let j=0;j<12;j++)for(let k=0;k<24;k++){
          const a=-6+21.8*k/24,b=-6+21.8*(k+1)/24,z=j*.5
          quad(pt(a,z),pt(a,z+.5),pt(b,z+.5),pt(b,z),(j+k)%2?'#bbb0a1':'#c2b7a8')
        }
      }
      const root=new T.Group()
      root.rotation.y=angle
      root.position.set(dx,base,dz)
      parent.add(root)
      const geo=new T.BoxGeometry()
      const clear=new T.MeshStandardMaterial({color:0xc7dade,opacity:.24,transparent:true,depthWrite:false,roughness:.19})
      const trim=new T.MeshStandardMaterial({color:0x382f30})
      const mesh=new T.InstancedMesh(geo,clear,panes.length)
      panes.forEach((p,k)=>mesh.setMatrixAt(k,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      mesh.onBeforeRender=update
      mesh.userData.lightSource=false
      root.add(mesh)
      for(const q of leaves){
        const node=q.node=new T.Group()
        node.position.set(q.x,q.rise,q.z)
        node.rotation.y=q.across?-Math.PI/2:0
        root.add(node)
        for(const [x,y,w,h,m] of [[0,1.35,.9,2.7,clear],[-q.k*.42,1.35,.06,2.7,trim],
          [q.k*.42,1.35,.06,2.7,trim],[0,.08,.9,.16,trim],[0,2.64,.9,.12,trim],[0,1.06,.9,.06,trim]]){
          const part=new T.Mesh(geo,m)
          part.position.set(x,y,0)
          part.scale.set(w,h,m===trim?.067:.024)
          node.add(part)
        }
      }
      const rail=new T.Mesh(geo,trim)
      rail.position.set(stage+run/2,1.28,-divide)
      rail.scale.set(Math.hypot(run,lift),.075,.073)
      rail.rotation.z=Math.atan2(lift,run)
      root.add(rail)
      const stairRail=new T.Mesh(geo,trim)
      stairRail.scale.set(10.04,.075,.074)
      stairRail.rotation.z=-Math.atan2(.177,.387)
      stairRail.position.set(-10.65,3.313,-.23)
      root.add(stairRail)
      const labels=[]
      function sign(title,x,y,z,w,h,color){
        const canvas=document.createElement('canvas')
        canvas.width=1024
        canvas.height=128
        const ctx=canvas.getContext('2d')
        ctx.fillStyle=color
        ctx.fillRect(0,0,1024,128)
        ctx.fillStyle='#ffedca'
        ctx.font='bold 81px sans-serif'
        ctx.textAlign='center'
        ctx.fillText(title,512,93,961)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
        label.position.set(x,y,z)
        root.add(label)
        labels.push(label)
        return label
      }
      sign('R O D A   T H E A T R E',5.43,3.58,2.008,8.43,.47,iron)
      sign('Berkeley Repertory Theatre',gate,4.29,.267,5.38,.86,iron)
      sign('CONCESSIONS',-1.42,2.65,-6.038,4.9,.58,purple)
      sign('PEET’S THEATRE',end-.092,4.97,-bay,5.24,.77,iron).rotation.y=-Math.PI/2
      sign('OSHER LOBBY',27.51,2.69,-5.212,3.64,.58,berry).rotation.y=Math.PI
      for(const [x,y,z] of [...osherPools,[-1,3.48,-4],[8,3.68,-9],[13,4,-5]]){
        const light=new T.PointLight(0xffdfa9,18,9,2)
        light.position.set(x,y,z)
        root.add(light)
      }
      for(const d of [6.28,9,12.22]){
        put(17.3,4.16,-d,14,.04,.042,iron)
        for(let k=0;k<19;k++)put(10.64+k*.74,4.077,-d,.091,.14,.091,LANTERN)
      }
      if(origin)for(const [x,d,y,yaw] of seats){
        const [a,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+yaw)
        m.scale(new T.Vector3(.96,.49/.52,1)).setPosition(a,base+y,v)
        if(x<=end)addBench(parent,m,origin)
        else addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-base-y)>.85)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          return locate(u,v)?.id==='osher'&&Math.abs(u-x)<=1.35&&
            -v>=tableD+.41&&-v<=benchD+.34
        }})
      }
      const releaseSlab=terrain&&bindVisitSlab(terrain,parent,[dx,dz,Math.cos(angle),Math.sin(angle)],bands)
      const releaseOsher=terrain&&bindVisitSlab(terrain,parent,[dx,dz,Math.cos(angle),Math.sin(angle)],[[end,osher,5.1,back]])
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.filter(r=>r.id==='west'||r.id==='east'||r.id==='osher').map(r=>({
        x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:r.id==='osher'?lift-.28:-.28,
        top:r.id==='osher'?lift+4.04:4.58})))
      mesh.addEventListener('dispose',()=>{
        covers.delete(root)
        releaseOsher?.()
        releaseSlab?.()
        geo.dispose()
        clear.dispose()
        trim.dispose()
        for(const label of labels){
          label.geometry.dispose()
          label.material.map.dispose()
          label.material.dispose()
        }
      })
      return true
    }}
}
