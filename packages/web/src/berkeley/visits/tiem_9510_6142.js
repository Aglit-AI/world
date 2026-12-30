// map-ref: tiem-ibrahim-pasa
// Türk ve İslam Eserleri Müzesi, Atmeydanı. Reviewed 2026-12-28.
// OSM contributors, palace relation 8120955, approach ends at (2802,1684),
// steps (2777,1660) to (2767,1674). Both courts remain in the roof mesh.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/9510/6142.pbf
// Ministry identification, undated. No current dimensioned public plan found.
// https://kvmgm.ktb.gov.tr/TR-281378/istanbul-turk-ve-islam-eserleri-muze-mudurlugu.html
// Restoration plan and 7 m rise. Historic drawing, not the present fit-out.
// https://www.archnet.org/sites/300
// https://archnet.sourceimage.cloud/iiif/3/wa4ty4s55uxw7w6fdmpd8bb51avv%3B1/full/max/0/default.jpg
// Ticket desk and lower chamber, restored display and court glass (2016, figs 12-13).
// https://www.ricksteves.com/europe/turkey/arts-museum-tour
// https://www.researchgate.net/publication/314981410_Tarihi_Bir_Yapinin_Muze_Olarak_Islevlendirilmesi_Ibrahim_Pasa_Sarayi-Turk_ve_Islam_Eserleri_Muzesi_Ornegi
// Ministry and visitor photos, undated. Portal, red timber, garden and glazed well.
// https://okuldisiogrenme.eba.gov.tr/uploads/places/68dbe49d56acb.png
// https://okuldisiogrenme-cdn-small.eba.gov.tr/uploads/places/68dbe5da1a17b.png
// https://img-s1.onedio.com/id-61cb33aefbf32a7e3501552f/rev-0/w-600/h-400/f-jpg/s-6a4d3359fe1c145127ded9808e675892b362189d.jpg
// https://www.grandoriatours.com/uploads/images/Istanbul-landmarks/Turkish--islamic-Arts-Museum.jpg
// Approximate stair turn, risers, well, masonry fragments, lighting and seats.
// Ministry floor plan, section 1, Rakka ve Samarra. Interpretive fit, not surveyed.
// https://kvmgm.ktb.gov.tr/Eklenti/92405%2Cistanbul-turk-ve-islam-eserleri-muzesipdf.pdf?0=
// Section 2, existing upper public route. Ministry p1 and installation:
// https://arkiv.com.tr/img/Arkiv.com.tr/Proje/tasarimhane/turk-ve-islam-eserleri-muzesi-2-avlu/Tiem_02_Emevi%20ve%20Abbasi%20D%C3%B6nemi.jpg.jpeg
// Dates https://islamansiklopedisi.org.tr/emeviler
// No access claim for 3 onward, cafe, WCs, lifts or offices.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
import {roomContains} from '../../maps/submaps/access.js'

const id='tiem-ibrahim-pasa',name='Türk ve İslam Eserleri Müzesi'
const source='https://www.archnet.org/sites/300'
const stone='#d2bea0',lime='#efdfc3',oak='#77392c',iron='#353536',gold='#bd935d'
const H=7,run=.38,rise=H/40,turn=-15.65
const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<.85
export function apply(data,frame,key,i,j){
  if(i!==9510||j!==6142)return
  const point=(x,z)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,
    (i+x/4096)*360/16384-180)
  const A=point(2733,1784),B=point(2845,1622),end=point(2802,1684)
  const P=point(2787,1687),Q=point(2770,1676),R=point(2780,1662)
  const edge=(r,a,b)=>r.findIndex((p,n)=>{
    const q=r[(n+1)%r.length]
    return near(p,a)&&near(q,b)||near(q,a)&&near(p,b)
  })
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||
       b.residence||b.tiered||b.edited||b.detailTier===1||!b.rim?.[1])continue
    const outer=b.rim[0],front=edge(outer,A,B)
    if(front<0||!outer.some(p=>near(p,point(2640,1720))))continue
    const court=b.rim.slice(1).find(r=>edge(r,P,Q)>=0&&edge(r,Q,R)>=0&&r.some(p=>near(p,point(2684,1702))))
    if(!court)continue
    const north=edge(court,R,point(2732,1631))
    if(north<0)continue
    const a=outer.find(p=>near(p,A)),e=outer.find(p=>near(p,B))
    const yaw=Math.atan2(a[1]-e[1],e[0]-a[0]),c=Math.cos(yaw),s=Math.sin(yaw)
    const t=(end[0]-a[0])*c-(end[1]-a[1])*s
    const ox=a[0]+t*c,oz=a[1]-t*s
    const at=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
    const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    const art=palace(at,local,yaw,outer,front,court,edge(court,P,Q),edge(court,Q,R),b.rim.slice(1),north)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:17,levels:3,
      colour:stone,tile:'#965647',unknown:false,shape:'flat',pitched:false})
    // OpenFreeMap pedestrian area 13960107502 is the raised court.
    // pavement.js otherwise draws a second copy at terrain grade through
    // Hipodrom. Retire only its cell clips once the palace owns the deck.
    const pavingRing=[[2774,1658],[2764,1672],[2787,1687],[2749,1745],[2735,1736],
      [2756,1704],[2746,1698],[2725,1716],[2719,1725],[2684,1702],[2687,1699],
      [2705,1711],[2717,1709],[2752,1658],[2752,1649],[2730,1634],[2732,1631]]
      .map(([x,z])=>point(x,z))
    function courtPaving(site){
      if(site.kind!=='plaza'||site.plaza?.paths.length!==1)return false
      const ring=site.plaza.paths[0],n=pavingRing.length
      if(ring.length!==n&&!(ring.length===n+1&&near(ring[0],ring[n])))return false
      const start=ring.findIndex(p=>near(p,pavingRing[0]))
      return start>=0&&[1,-1].some(dir=>pavingRing.every((p,k)=>
        near(p,ring[(start+n+dir*k)%n])))
    }
    for(const part of data.cells.values())part.sites=part.sites.filter(site=>!courtPaving(site))
    if(!data.mask)return
    const old=data.mask.paving
    data.mask.paving=(u,v)=>art.supports(u,v)||!!old?.(u,v)
    return
  }
}

function palace(at,local,yaw,outer,front,court,chamber,flight,holes,north){
  const [ox,oz]=at(0,0),entryId=id+'-square'
  const door={id:entryId,x:ox,z:oz,length:3.2,normal:yaw,primary:true}
  const galleryY=H+24*rise
  const plans=['G','1','2'].map((key,n)=>({building:id,id:key,y:[0,H,galleryY][n],floorLabel:['G','Avlu','Sergi'][n],
    revision:4,estimated:true,partial:true,trainingEligible:false,source,mapOrigin:'generated-collision',
    rooms:[],features:[],doors:[],windows:[],footprints:[],furniture:[],lifts:[],stairs:[],cuts:[],screens:[]}))
  const [lower,upper,collection]=plans
  function room(f,key,label,x,z,w,d,kind='hall',ring){
    const r={id:key,name:label,x,z,w,d,kind,estimated:true}
    if(ring)r.visitRings=[ring]
    f.rooms.push(r)
    return r
  }
  // From the sill continue on x=0, or turn left at z=-3 to x=-2.6,
  // walk behind the counter to z=-9.5 and enter the Byzantine display.
  // At z=-15.65 turn left on the landing and emerge at x=-9.25.
  const hall=room(lower,'tickets','Giriş',-4.7,-13.6,6.95,13.6,'hall',
    [[-4.7,-13.6],[-1.65,-13.6],[-1.65,-5],[1.65,-5],[2.25,-5],[2.25,0],[-4.7,0]])
  const ruins=room(lower,'remains','Hipodrom',-9.86,-12,5.16,5,'room')
  const half=room(lower,'turn','Merdiven',-1.65,-17.45,3.3,12.45,'stairs')
  const garden=room(upper,'court','İkinci avlu',-35.7,-38.6,37.35,33.6,'hall',
    [[-35.7,-38.6],[1.65,-38.6],[1.65,-17.45],[-9.25,-17.45],[-9.25,-13.85],
     [-5.5,-13.85],[-5.5,-12.3],[-14.1,-12.3],[-14.1,-6.7],[-5.5,-6.7],[-5.5,-5],[-35.7,-5]])
  const stair=room(upper,'west','Merdiven',-9.25,-17.45,7.6,3.6,'stairs')
  const lobby=room(upper,'north-door','Kuzey girişi',1.65,-24,4.15,3)
  const ascent=room(upper,'north-rise','Merdiven',3,-32.4,2.8,8.4,'stairs')
  const first=room(collection,'rakka','Rakka ve Samarra',3,-35.6,6.6,17.8,'room',
    [[3,-35.6],[9.6,-35.6],[9.6,-17.8],[3,-17.8],[3,-21],[5.8,-21],[5.8,-32.4],[3,-32.4]])
  const second=room(collection,'emevi','Dört Halife ve Emeviler Dönemi',9.6,-22.9,8.2,5,'room',
    [[9.6,-21.55],[9.8,-21.55],[9.8,-22.9],[17.8,-22.9],[17.8,-17.9],
      [9.8,-17.9],[9.8,-19.25],[9.6,-19.25]])
  for(const [plan,z,to] of [[upper,-23.55,'2'],[collection,-32.85,'1']])
    plan.features.push({id:'north-rise',kind:'stairs',connectionId:'north-rise',x:4.4,z,to:[to],name:'Sergi merdiveni'})
  lower.doors.push([0,0,door.length,0],[-5.1,-9.5,0,3.2],[0,-13.9,3.3,0])
  lower.features.push({id:entryId,kind:'exit',name:'Atmeydanı',x:0,z:0,publicEntry:true,outdoors:true,to:[]})
  for(const [f,x,z,to] of [[lower,0,-4.6,'1'],[upper,-9.65,turn,'G']])
    f.features.push({id:'court-stair',kind:'stairs',connectionId:'court-stair',x,z,to:[to],name:'Avlu merdiveni'})
  const pieces=[],hits=[],obstacles=[],glass=[],seats=[],lamps=[]
  function part(x,z,w,d,y,top,color,kind='',angle=0){
    const p={x,z,w,d,y,top,color,angle}
    if(color==='glass')glass.push(p)
    else if(color)pieces.push(p)
    if(!kind)return
    hits.push({...p,kind})
    if(kind==='roof')return
    const c=Math.cos(angle),s=Math.sin(angle)
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      [x+(i*w*c+j*d*s)/2,z+(j*d*c-i*w*s)/2])
    obstacles.push([x,y,z,Math.abs(w*c)+Math.abs(d*s),top-y,Math.abs(w*s)+Math.abs(d*c)])
    for(const f of plans)if(y<f.y+1.85&&top>f.y+.13)
      f.footprints.push({kind:top-y>1.8?'partition':'furniture',points})
  }
  const slab=(a,b,u,v,h,color=lime,depth=.32)=>part((a+b)/2,(u+v)/2,b-a,v-u,h-depth,h,color,'roof')
  const wall=(...p)=>part(...p,'wall')
  // End the ticket slab at the first riser. Neither the 3.5 m landing
  // nor the solid stair beds need a second floor inside them.
  slab(-4.7,2.25,-5,0,0)
  slab(-4.7,-1.65,-13.6,-5,0)
  slab(1.65,2.25,-13.6,-5,0)
  slab(-15,-4.7,-12,-7,0)
  wall(1.88,-9.3,.46,8.6,0,7.88,stone)
  wall(2.23,-6.8,.24,13.6,0,9,stone)
  wall(-4.68,-3.5,.22,7,0,7.88,stone)
  wall(-4.68,-12.8,.22,1.6,0,7.88,stone)
  wall(-4.68,-9.5,.22,5,4.5,7.88,stone)
  wall(-14.92,-9.5,.22,5,0,H-.32,stone)
  for(const z of [-11.95,-7.05])wall(-9.84,z,10.32,.2,0,H-.32,stone)
  wall(-3.14,-13.52,3.16,.2,0,7.88,stone)
  wall(0,-13.71,3.3,.31,7.7,7.88,lime)
  slab(-4.7,2.25,-13.6,0,8.2,stone)
  // Flanking masonry and lintels replace the actual outer and two inner spans.
  // Every other side, including the small northern court, keeps its own contact.
  function gate(r,n,centre,width,head){
    const [x,z]=local(...r[n]),[u,v]=local(...r[(n+1)%r.length])
    const len=Math.hypot(u-x,v-z),c=(u-x)/len,s=(v-z)/len
    const mid=(centre[0]-x)*c+(centre[1]-z)*s
    const l=mid-width/2,h=mid+width/2
    function span(a,b,y,top){
      const k=(a+b)/2
      part(x+c*k,z+s*k,b-a,.36,y,top,stone,'wall',-Math.atan2(s,c))
    }
    span(0,l,-2,16.92)
    span(h,len,-2,16.92)
    span(l,h,head,16.92)
    // At the stair the full-depth landing itself fills the opening below sill.
  }
  gate(outer,front,[0,0],3.2,4.25)
  gate(court,chamber,[-5.1,-9.5],3.2,4.5)
  gate(court,flight,[0,-13.9],3.3,7.7)
  const split=i=>i===chamber||i===flight||i===north
  for(const r of holes)if(r!==court)r.forEach(([x,z],i)=>{
    if(!split(i))return
    const [a,b]=local(x,z),[u,v]=local(...r[(i+1)%r.length])
    part((a+u)/2,(b+v)/2,Math.hypot(u-a,v-b),.36,-5,17,null,'wall',-Math.atan2(v-b,u-a))
  })
  // Two flights, 3.30 m clear nominal, 3.60 m deep turn. No slab over the
  // open flight. Lowest enclosed soffit 7.70 above the 3.50 m landing.
  slab(-1.65,1.65,-17.45,-12.6,3.5,stone,3.5)
  for(let n=0;n<20;n++){
    const a=5+n*run,b=1.65+n*run,y=(n+1)*rise
    const tint=n%2?'#cbb89d':'#ddcdb2'
    slab(-1.65,1.65,-a-run,-a,y,tint,y+.1)
    slab(-b-run,-b,-17.45,-13.85,3.5+y,tint,3.5+y)
    part(0,-a-.02,3.25,.04,y,y+.008,gold)
    part(-b-.02,turn,.04,3.55,3.5+y,3.508+y,gold)
    for(const k of [-1,1]){
      wall(k*1.59,-a-run/2,.1,run,0,y+.24,stone)
      wall(k*1.59,-a-run/2,.075,run,y+.22,y+1,iron)
      part(k*1.59,-a-run/2,.1,run,y+1,y+1.06,oak)
      // Stone cheeks support the adjoining terrace. Do not cross the landing.
      wall(-b-run/2,turn+k*1.72,run,.13,0,7,stone)
      wall(-b-run/2,turn+k*1.72,run,.075,7,8,iron)
      part(-b-run/2,turn+k*1.72,run,.1,8,8.07,oak)
    }
  }
  wall(1.59,-15,.12,4.9,0,7.8,stone)
  wall(0,-17.4,3.3,.12,0,7.95,stone)
  wall(-1.59,-13.25,.12,1.3,0,4.55,stone)
  // Garden floor wraps the stair well and the actual opening above the exhibit.
  slab(-35.7,1.65,-38.6,-17.45,H)
  slab(-35.7,-9.25,-17.45,-13.85,H)
  slab(-35.7,-5.5,-13.85,-11.4,H)
  slab(-35.7,-13.8,-11.4,-7.6,H)
  slab(-8.4,-5.5,-11.4,-7.6,H)
  slab(-35.7,-5.5,-7.6,-5,H)
  // Fit the substructure between the rectangular paving and irregular walls.
  wall(-5.32,-9.5,.36,8.7,4.51,6.68,stone)
  // Seat twelve panes in the actual deck opening. Keep the perimeter
  // curb on the slab and seat the bars in it, clear of the glass.
  for(const z of [-11.45,-7.55])wall(-11.1,z,5.6,.1,H,H+.24,stone)
  for(const x of [-13.85,-8.35])wall(x,-9.5,.1,3.8,H,H+.24,stone)
  for(let i=1;i<6;i++)part(-13.8+i*.9,-9.5,.052,3.8,H+.04,H+.21,iron)
  for(let i=0;i<6;i++){
    const a=-13.8+i*.9+(i?.026:0),b=-12.9+i*.9-(i<5?.026:0)
    part((a+b)/2,-9.5,b-a,.06,H+.04,H+.21,iron)
    for(const z of [-10.465,-8.535])
      part((a+b)/2,z,b-a,1.87,H+.14,H+.19,'glass','wall')
  }
  // The fragment is one exhibit, lit and visible from the lower aisle and well.
  // Single-valued walkAt. Guard the entire light well, including the
  // overhead strip above the accessible aisle, before the deck changes.
  for(const z of [-12.3,-6.7]){
    wall(-9.8,z,8.6,.14,H,H+1,'glass')
    part(-9.8,z,8.6,.15,H+1,H+1.06,gold)
    for(const x of [-14.1,-12,-9.8,-7.6,-5.55])part(x,z,.07,.07,H,H+1,iron)
  }
  wall(-14.1,-9.5,.14,5.6,H,H+1,'glass')
  part(-14.1,-9.5,.15,5.6,H+1,H+1.06,gold)
  // Hipodrom. Exposed west seating substructure, not a public tunnel.
  // Views 06 and 13, with the opposite view from 4traveler (2024).
  // https://turkisharchaeonews.net/sites/tan/files/pictures/objects/underground-remains-hippodrome-constantinople/hippodrome_islamic_06.jpg
  // https://turkisharchaeonews.net/sites/tan/files/pictures/objects/underground-remains-hippodrome-constantinople/hippodrome_islamic_13.jpg
  // https://4traveler.me/sites/default/files/user_images/travel/turkish/istanbul/2024/istanbul_ibrahim/DSC04305.jpg
  // Medium confidence for exposed brick vault, pale gravel and rail.
  // Interpretive span, courses and deposit limits within the old guard.
  const guard=ruins.x,mid=-9.5,bed=.085,spring=1.19
  const face=-10.38,back=-13.76
  slab(-14.81,guard-.04,-11.85,-7.15,bed,'#dfd4be',bed)
  const masonry=['#a98068','#be9880','#887565','#b99e80','#a66550']
  for(const k of [-1,1]){
    const z=mid+k*1.16
    wall((face+back)/2,z,face-back,.68,bed,spring,null)
    for(let j=0;j<6;j++){
      const y=bed+j*(spring-bed)/6
      for(let n=0;n<4;n++){
        const width=(face-back)/4
        part(back+(n+.5)*width,z,width-.009,.68,y,bed+(j+1)*(spring-bed)/6,
          j===2?'#965744':masonry[(j*3+n)%4])
      }
    }
  }
  // A closed rail bounds the viewing aisle. Keep one map/contact segment
  // for the assembly. Posts, cap and lower rails have separate faces.
  wall(guard,mid,.08,4.7,0,1.065,null)
  for(let j=-2;j<=2;j++)part(guard,mid+1.15*j,.07,.07,0,1.01,iron)
  for(let j=-2;j<2;j++)for(const y of [.28,.58,.86])
    part(guard,mid+1.15*(j+.5),.028,1.08,y,y+.028,iron)
  part(guard,mid,.08,4.7,1.01,1.065,iron)
  // A short blind vault facing the visitor. The soffit remains visible
  // from below and through the glazed courtyard roof.
  function vault(quad,base){
    const pt=(x,r,t)=>{
      const [u,v]=at(x,mid+r*Math.cos(t))
      return [u,base+spring+r*Math.sin(t),v]
    }
    for(let n=0;n<19;n++){
      const a=n*Math.PI/19,b=(n+1)*Math.PI/19
      const outer=1.5-.065*(n%4)
      const ring=x=>[pt(x,.82,a),pt(x,.82,b),pt(x,outer,b),pt(x,outer,a)]
      const p=ring(face),q=ring(back)
      quad(...p,n%3?'#a9543b':'#d18b64')
      quad(q[3],q[2],q[1],q[0],stone)
      quad(p[1],p[0],q[0],q[1],n%2?'#784938':'#905e48')
      quad(p[3],p[2],q[2],q[3],masonry[n%5])
      if(n){
        const prev=1.5-.065*((n-1)%4)
        quad(p[3],q[3],pt(back,prev,a),pt(face,prev,a),'#8d674d')
      }
    }
  }
  wall(-3.92,-3.9,1.14,2.55,0,1.03,oak)
  part(-3.92,-3.9,1.22,2.63,1.03,1.1,lime)
  for(let n=0;n<13;n++)part(-3.34,-5.06+n*.19,.04,.058,.08,.96,gold)
  // Recessed public portal, open visiting-hours pose. Fixed reveal glazing.
  for(const k of [-1,1]){
    wall(k*1.54,-.83,.08,1.52,0,3.62,'glass')
    for(const z of [-1.58,-.1])part(k*1.54,z,.11,.08,0,3.68,iron)
    part(k*1.47,-1.24,.05,.055,.91,1.49,gold)
    part(k*1.86,0,.52,.94,-.14,4.47,iron)
    part(k*2.37,.17,.48,.4,-.14,4.71,lime)
  }
  wall(0,0,3.2,.12,3.62,4.25,'glass')
  part(0,0,4.3,1.1,4.21,4.56,iron)
  part(0,.36,5.7,1.2,4.56,4.85,lime)
  // Rounded grilles and alternating voussoirs on the square elevation.
  for(let x=-49;x<=31;x+=5){
    if(Math.abs(x)<4)continue
    part(x,.21,3.6,.08,0,2.82,iron)
    for(let n=-8;n<=8;n++){
      const a=n*.21,h=Math.sqrt(3.24-a*a)
      part(x+a,.21,.21,.08,2.82,2.82+h,iron)
      part(x+a,.28,.032,.04,0,2.82+h,gold)
      part(x+a,.26,.21,.16,2.82+h,3.07+h,n%2?lime:stone)
    }
    part(x,.21,.96,.08,5.33,6.78,iron)
    part(x,.26,1.38,.22,6.78,6.94,lime)
    part(x,.27,5,.28,7.22,7.6,lime)
    part(x,.23,5,.09,8.24,11.65,'#4b3c35')
    for(const k of [-1,1])part(x+k*1.25,.45,.2,.45,7.6,11.85,oak)
    part(x,.52,5,.8,11.66,12.05,oak)
  }
  // Arcades face the garden, preserving the masonry behind the grilles.
  for(let n=0;n<6;n++){
    const x=-33.25+n*5.65
    part(x,-38.84,5.2,.32,11.5,14.1,iron)
    for(let j=-12;j<=12;j++){
      const h=Math.sqrt(2.6**2-(j*.208)**2)
      part(x+j*.208,-38.84,.208,.32,14.1,14.1+h,iron)
      part(x+j*.208,-38.64,.036,.09,11.5,14.1+h,oak)
      part(x+j*.208,-38.75,.208,.49,14.1+h,14.36+h,lime)
    }
    part(x,-38.83,5.65,.39,11.25,11.5,lime)
    wall(x-2.73,-38.56,.38,.56,7,11.3,stone)
    part(x,-38.9,5.65,.83,7,11.25,stone)
  }
  for(let i=0;i<8;i++){
    const z=-36.35+4.11*i
    part(-35.98,z,1.3,4.11,7,11.75,stone)
    part(-35.59,z,.35,4.11,11.75,15.65,'#443934')
    part(-35.34,z,.28,.23,11.74,15.8,oak)
    part(-35.35,z,1.03,4.11,15.68,16.1,oak)
  }
  for(const x of [-29,-22]){
    wall(x,-26,5.8,7,H,H+.24,stone)
    part(x,-26,5.46,6.66,H+.24,H+.29,'#77834b')
    wall(x,-26,.52,.53,H+.29,H+5.8,'#604231')
    for(let n=0;n<7;n++)part(x+Math.sin(n)*1.46,-26+Math.cos(n)*1.61,2.7,2.9,
      H+4+n*.23,H+6.1+n*.29,['#516b3e','#687941','#809258'][n%3])
    seats.push([x,-21.65])
    wall(x,-21.65,2.78,.56,H,H+.52,null)
    for(const k of [-1,1])part(x+k,-21.65,.19,.5,H,H+.44,iron)
    for(let n=-2;n<=2;n++)part(x,-21.65+n*.111,2.78,.1,H+.44,H+.52,oak)
  }
  for(const [x,z,h] of [[0,-3,7.87],[0,-10,7.87],[-7,-9.5,6.68],[-12,-11.7,6.68]]){
    part(x,z,.62,.31,h-.14,h,iron)
    part(x,z,.54,.25,h-.17,h-.14,LANTERN)
    lamps.push([x,h-.24,z])
  }
  // Coping closes the perimeter against the oblique historic shell.
  wall(-20.6,-5.01,30.2,.87,H-.58,H+.4,stone)
  wall(1.68,-31.3,1.15,14.6,H-.58,H+.4,stone)
  wall(1.68,-19.24,1.15,3.52,H-.58,H+.4,stone)
  wall(-5.54,-9.45,.43,8.85,H-.58,H+.4,stone)
  wall(-35.69,-21.8,.52,33.6,H-.58,H+.42,stone)
  wall(-17.02,-38.65,37.4,.4,H-.58,H+.35,stone)
  // Open only the mapped north-wing return. Same +7 datum across
  // the court sill. Fixed sidelights flank the unobstructed passage.
  const [ax,az]=local(...court[north]),[bx,bz]=local(...court[(north+1)%court.length])
  const slope=(bx-ax)/(bz-az),gateX=ax+(-22.5-az)*slope
  gate(court,north,[gateX,-22.5],2.96,10.32)
  part(gateX,-22.5,2.96,.36,-2,H-.32,stone,'wall',-Math.atan2(bz-az,bx-ax))
  upper.doors.push([gateX,-22.5,0,2.08])
  slab(1.65,5.8,-24,-21,H)
  for(const k of [-1,1]){
    const z=-22.5+k*1.26
    wall(gateX+k*1.26*slope,z,.054,.36,H,10.24,'glass')
    for(const n of [-1,1])wall(gateX+k*1.26*slope,z+n*.2,.13,.04,H,10.24,iron)
    part(gateX+k*1.26*slope,z,.09,.36,H+.91,H+.96,iron)
    wall((3+gateX)/2,-22.5+k*1.55,3-gateX,.1,H,10.32,stone)
  }
  wall(gateX,-22.5,.16,2.94,10.24,10.32,iron)
  // The north stair runs along the court. The gallery returns beside
  // it to a glazed collection case behind the head of the flight.
  const Y=galleryY
  slab(3,5.8,-35.6,-32.4,Y)
  // Individually supported paving courses, no second face over a slab.
  for(let i=0;i<20;i++){
    const z=-35.6+i*.89
    slab(5.8,9.6,z,z+.89,Y,['#d9c7a9','#e1d1b9','#ddceb6','#e5d7bf'][i%4])
  }
  slab(3,5.8,-21,-17.8,Y)
  wall(2.89,-29.8,.22,11.6,H,16.48,stone)
  wall(2.89,-22.5,.22,3,10.32,16.48,stone)
  slab(gateX+.08,2.78,-24,-21,10.54,lime,.22)
  wall(2.89,-19.4,.22,3.2,H,16.48,stone)
  wall(4.4,-20.92,2.8,.16,H,Y-.32,stone)
  wall(5.89,-22.5,.18,3,H,Y-.32,stone)
  wall(6.3,-35.7,6.6,.2,Y,16.48,stone)
  wall(6.3,-17.7,6.6,.2,Y,16.48,stone)
  // Ministry sheet 1, section 2. Enter along the transverse gallery
  // from the return beside the stair. Fitted dimensions, not a survey.
  // Keep the other end of the sequence outside this partial model.
  const entryLo=-21.55,entryHi=-19.25
  for(const [a,b] of [[-35.6,entryLo],[entryHi,-17.8]])
    wall(9.7,(a+b)/2,.2,b-a,Y,16.48,stone)
  wall(9.7,(entryLo+entryHi)/2,.2,entryHi-entryLo,Y+3.18,16.48,stone)
  collection.doors.push([9.7,(entryLo+entryHi)/2,0,entryHi-entryLo])
  slab(9.6,9.8,entryLo,entryHi,Y,'#997652')
  slab(9.6,9.8,-35.6,-17.8,16.76,lime,.28)
  // Amber-lit dark paving, flush stone courses. No raised thresholds.
  const tiles=['#856346','#765842','#936f51','#835f41']
  for(let j=0;j<5;j++)for(let i=0;i<10;i++){
    const x=9.8+i*.8,z=-22.9+j
    part(x+.4,z+.5,.8,1,Y-.32,Y,tiles[(i*3+j+Math.floor(i/3))%4])
  }
  slab(9.8,17.8,-22.9,-17.9,Y,null)
  slab(9.8,17.8,-22.9,-17.9,16.76,lime,.28)
  for(const z of [-23,-17.8])wall(13.8,z,8,.2,Y,16.48,stone)
  wall(17.9,-20.4,.2,5,Y,16.48,stone)
  // Tasarımhane installation photograph. Black returns, illuminated
  // chronology and gold rule. Graphic is a new synopsis, not a facsimile.
  const charcoal='#302d2d'
  wall(17.56,-20.4,.48,4.8,Y,Y+3.25,charcoal)
  for(const z of [-22.7,-18.1]){
    wall(13.55,z,6.5,.36,Y,Y+3.25,charcoal)
    part(13.55,z,6.5,.38,Y+3.25,Y+3.32,iron)
    part(13.55,z,6.35,.39,Y+3.32,Y+3.35,LANTERN)
  }
  for(const z of [entryLo,entryHi]){
    const side=z===entryLo?-1:1
    part(9.7,z+side*.055,.28,.11,Y,Y+3.18,iron)
  }
  part(9.7,-20.4,.28,2.52,Y+3.18,Y+3.28,iron)
  part(17.31,-20.4,.31,4.8,Y+3.25,Y+3.36,iron)
  part(17.19,-20.4,.05,4.52,Y+3.225,Y+3.25,LANTERN)
  lamps.push([16.42,Y+2.99,-20.4])
  function chronology(T,root,parent){
    const canvas=document.createElement('canvas')
    canvas.width=1536;canvas.height=768
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    const wash=ctx.createLinearGradient(0,0,0,768)
    wash.addColorStop(0,'#494239')
    wash.addColorStop(.48,'#2e2c2e')
    wash.addColorStop(1,'#211f22')
    ctx.fillStyle=wash
    ctx.fillRect(0,0,1536,768)
    const label=(s,x,y,size,color='#f4eee3')=>{
      ctx.fillStyle=color
      ctx.font='600 '+size+'px sans-serif'
      ctx.fillText(s,x,y)
    }
    const amber='#efb34e'
    label('Dört Halife ve Emeviler Dönemi',82,134,70,amber)
    label('632 – 750',86,209,36)
    ctx.fillStyle=amber
    ctx.fillRect(88,376,1356,10)
    for(let year=640;year<750;year+=10){
      const x=88+(year-632)*1356/118
      ctx.fillRect(x,365,3,32)
    }
    for(const year of [632,661,750]){
      const x=88+(year-632)*1356/118
      ctx.fillStyle=amber
      ctx.fillRect(x-3,321,6,120)
      label(String(year),x-42,300,46)
    }
    label('Dört Halife',92,516,43)
    label('Emeviler',462,516,43)
    label('Şam',462,586,37,amber)
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    const geo=new T.PlaneGeometry(4.56,2.28)
    const material=new T.MeshBasicMaterial({map:texture})
    const panel=new T.Mesh(geo,material)
    panel.rotation.y=-Math.PI/2
    panel.position.set(17.313,Y+1.78,-20.4)
    root.add(panel)
    parent.addEventListener('removed',function dispose(){
      parent.removeEventListener('removed',dispose)
      geo.dispose();material.dispose();texture.dispose()
    })
  }
  slab(3,9.6,-35.6,-17.8,16.76,lime,.28)
  for(let n=0;n<24;n++){
    const z=-24-n*.35,h=H+(n+1)*rise
    slab(3,n===23?5.8:5.7,z-.35,z,h,n%2?lime:stone,h-H+.25)
    part(4.4,z-.025,2.62,.045,h,h+.008,oak)
    wall(3.065,z-.175,.09,.35,h,h+.94,iron)
    part(3.065,z-.175,.11,.35,h+.94,h+1,oak)
  }
  wall(5.75,-28.025,.1,8.05,H-.25,Y,stone)
  for(const [x,z,w,d] of [[5.75,-26.7,.1,11.4],[4.375,-20.95,2.75,.1]]){
    wall(x,z,w,d,Y,Y+1.04,'glass')
    part(x,z,w,d,Y+1.04,Y+1.11,oak)
  }
  // Raised display, dark backing and independently glazed front and ends.
  wall(6.3,-18.34,5.8,.94,Y,Y+2.85,null)
  part(6.3,-18.34,5.8,.94,Y,Y+.47,oak)
  part(6.3,-17.92,5.8,.1,Y+.47,Y+2.77,'#393633')
  part(6.3,-18.34,5.8,.94,Y+2.77,Y+2.85,iron)
  part(6.3,-18.79,5.8,.04,Y+.47,Y+2.77,'glass')
  for(const x of [3.42,9.18])part(x,-18.32,.04,.9,Y+.47,Y+2.77,'glass')
  for(const x of [3.45,6.3,9.15])part(x,-18.74,.043,.06,Y+.47,Y+2.77,iron)
  for(const x of [4.14,5.5]){
    part(x,-18.08,1.21,.22,Y+.74,Y+2.52,'#c6a47a')
    for(let n=0;n<6;n++)for(const k of [-1,1])
      part(x+k*.26,-18.23,.44,.08,Y+.85+n*.28,Y+1+n*.28,n%2?stone:lime,'',k*.49)
  }
  for(const x of [6.83,7.7,8.58]){
    part(x,-18.34,.72,.61,Y+.47,Y+.91,lime)
    for(const [h,t,w] of [[0,.1,.23],[.1,.26,.42],[.26,.55,.55],[.55,.69,.39],[.69,.94,.19],[.94,1,.28]])
      part(x,-18.34,w,w,Y+.91+h,Y+.91+t,x<7?'#174576':'#208e96')
  }
  part(6.3,-18.45,5.56,.18,Y+2.72,Y+2.77,LANTERN)
  seats.push([7.65,-34.86,Y])
  wall(7.65,-34.86,2.78,.56,Y,Y+.52,null)
  for(const x of [6.65,8.65])part(x,-34.86,.19,.5,Y,Y+.44,iron)
  for(let n=-2;n<=2;n++)part(7.65,-34.86+n*.111,2.78,.1,Y+.44,Y+.52,oak)
  for(const z of [-19.9,-31.5]){
    part(7.35,z,1.42,.33,16.32,16.48,iron)
    part(7.35,z,1.35,.29,16.29,16.32,LANTERN)
  }
  lamps.push([7.35,15.99,-19.9],[7.35,15.99,-31.5])
  let floor,ground,origin
  function locate(x,z){
    if(roomContains(lobby,x,z))return [upper,lobby,H]
    if(roomContains(ascent,x,z))return [upper,ascent,H+rise*Math.min(24,1+Math.floor((-24-z)/.35))]
    if(roomContains(first,x,z))return [collection,first,galleryY]
    if(roomContains(second,x,z))return [collection,second,galleryY]
    if(x< -35.7||x>2.25||z>0||z< -38.6)return
    if(x>=-1.65&&x<=1.65&&z<=-5&&z>=-17.45)
      return [lower,half,Math.min(20,1+Math.floor((-5-z)/run))*rise]
    if(roomContains(stair,x,z))return [upper,stair,3.5+Math.min(20,1+Math.floor((-1.65-x)/run))*rise]
    if(roomContains(ruins,x,z))return [lower,ruins,0]
    if(roomContains(garden,x,z))return [upper,garden,H]
    if(roomContains(hall,x,z))return [lower,hall,0]
  }
  const solidAt=(x,z,y)=>obstacles.some(([a,h,b,w,t,d])=>
    h<y+1.84&&h+t>y+.13&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
  const art={id,entryId,door,plans,approach:8,pitch:-.09,wall(){},roof(){return null},
    components:[{id:'court-well',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:'spot-'+n,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:n>=4?'2':'G',
        color:'#ffe5be',control:'always',groupId:id}}))],
    splitContact:i=>i===front,
    innerRingArt:{
      splitContact:split,
      drawElevation(b,{i,x,z}){
        return split(i)&&near(court[i],[x,z])
      }
    },
    supports(u,v){return !!locate(...local(u,v))},
    blockedAt(u,v){
      const [x,z]=local(u,v),p=locate(x,z)
      return !!p&&solidAt(x,z,p[2])
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v),p=locate(x,z)
      if(p)return floor+p[2]
      if(z>=0&&z<=4&&Math.abs(x)<=1.58)return floor+(ground(u,v)-floor)*z/4
    },
    mapAt(u,v,y){
      if(floor==null||!Number.isFinite(y))return
      const [x,z]=local(u,v),p=locate(x,z)
      if(!p||z>=-.18||Math.abs(y+ground(ox,oz)-floor-p[2])>1.3||solidAt(x,z,p[2]))return
      return {name,building:id,plans,id:p[0].id,room:p[1].name,x,z,planAngle:-yaw,obstacles,
        outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,ctx){
      const {store,offset,solid}=ctx
      ground=ctx.ground
      origin=offset
      floor=Math.max(b.base,ground(ox,oz))+.08
      if(!store)return
      for(const p of hits){
        const [x,z]=at(p.x,p.z),y=offset.y+floor
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw+p.angle,
          y+p.y,y+p.top,p.kind,{noGrip:true}))
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==front)return false
      const base=floor??b.base+.08
      b.doors.push({...door,y:base})
      if(ground){
        parent.userData.forumCut=[...at(-1.225,-6.8),Math.cos(yaw),Math.sin(yaw),3.475,6.8,
          -8.625,-2.7,5.15,2.5]
        const pt=(x,z)=>{
          const [u,v]=at(x,z)
          return [u,base+(ground(u,v)-base)*z/4+.009,v]
        }
        for(let n=0;n<8;n++){
          const z=n*.5
          quad(pt(-1.58,z),pt(-1.58,z+.5),pt(1.58,z+.5),pt(1.58,z),n%2?stone:lime)
        }
      }
      vault(quad,base)
      for(const p of pieces){
        const [x,z]=at(p.x,p.z)
        box(x,base+(p.y+p.top)/2,z,p.w,p.top-p.y,p.d,yaw+p.angle,p.color)
      }
      for(const [x,z,y=H] of seats){
        const [u,v]=at(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(u,base+y,v),origin)
      }
      const root=new T.Group()
      root.position.set(ox,base,oz)
      root.rotation.y=yaw
      chronology(T,root,parent)
      parent.add(root)
      const mat=new T.MeshStandardMaterial({color:0xaad8db,opacity:.26,roughness:.13,
        transparent:true,depthWrite:false})
      const geo=new T.BoxGeometry(),panes=new T.InstancedMesh(geo,mat,glass.length)
      glass.forEach((p,n)=>panes.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.top-p.y,p.d)
        .setPosition(p.x,(p.y+p.top)/2,p.z)))
      root.add(panes)
      panes.addEventListener('dispose',()=>{geo.dispose();mat.dispose()})
      for(const n of [0,2,4,5,lamps.length-1]){
        const light=new T.PointLight(0xffe2c0,32,11,2)
        light.position.set(...lamps[n])
        root.add(light)
      }
      return true
    }}
  return art
}
