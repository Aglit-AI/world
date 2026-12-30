import {drawPost} from '../worlds/earth/streets/roadside.js';
import * as T from 'three';
import {parkFixture} from './gilmanShore.js';
import {box as solid} from '../mechanics/climb/solids.js';

// https://sfrecpark.org/1555/Sunset-Dunes
// OpenFreeMap z14, Lincoln to Sloat. The two paths occupy former
// carriageways. Estimate 6.8 m between edges, preserving the median.
// Check both endpoints so adjacent trails keep their own widths.
const ends=[
  [[1693,1596,1959,4160],[1982,4160,1730,1714],[1730,1714,1722,1607]],
  [[1946,-64,2367,4160],[2393,4160,1968,-64]],
  [[2362,-64,2368,75],[2393,94,2388,-64],[2368,75,2368,91]]
];
export function formerHighway(row,path,x0,z0,span){
  const at=([x,z],a,b)=>Math.abs((x-x0)*4096/span-a)<1.1&&Math.abs((z-z0)*4096/span-b)<1.1;
  const p=path[0],q=path.at(-1);
  return ends[row-6333]?.some(([a,b,c,d])=>at(p,a,b)&&at(q,c,d)||at(q,a,b)&&at(p,c,d));
}

// Lincoln Way / La Playa. Offset both mapped rows towards the lot so the
// sidewalk stays clear. Omit the two end pins in the rendered drive aisle.
export function bikeParking(x,z,x0,z0,span){
  const u=(x-x0)*4096/span,v=(z-z0)*4096/span;
  if(v<1618||v>1663)return;
  const west=u>1823&&u<1832;
  if(!west&&!(u>1864&&u<1871))return;
  return {kind:'monument',type:'bikeRack',x:x+(west?3:-3),z,draw:rack};
}
function rack({x,z},ground,{box},store,offset){
  const y=ground(x,z),iron='#344e56';
  for(const side of [-1,1]){
    const a=x+side*.42;
    box(a,y+.36,z,.066,1.02,.066,0,iron);
    box(a,y+.045,z,.18,.09,.18,0,'#81898a');
    box(a,y+.68,z,.073,.08,.073,0,'#e3ab4c');
  }
  box(x,y+.86,z,.91,.07,.07,0,iron);
  if(store)store.add(solid(x+offset.x,z+offset.z,.455,.04,0,y+offset.y-.12,y+offset.y+.895,'thing'));
}

// SF Rec & Park, Sloat skate space, June 2025. The photo shows the
// ocean-side transition and granite ledges. Dimensions and stations inferred.
// https://www.sfrecpark.org/m/newsflash/home/detail/2300
// Keep a single owner for the polygon straddling z14 rows 6334 and 6335.
// OpenFreeMap drinking_water 39228871541. The paired bins are
// approximate, near the south wall. https://sunsetdunes.org/visit
function bins({x,z},ground,{box},store,offset){
  for(const side of [-1,1]){
    const u=x+side*.4,y=ground(u,z),lid=side<0?'#315974':'#414748';
    box(u,y+.46,z,.65,.92,.62,0,'#667671');
    box(u,y+.94,z,.71,.12,.68,0,lid);
    box(u,y+1.005,z,.42,.012,.23,0,'#18252b');
    box(u,y+.66,z+.315,.41,.25,.02,0,lid);
    for(let i=-2;i<=2;i++)box(u+i*.12,y+.27,z+.314,.023,.42,.018,0,'#43514e');
    if(store)store.add(solid(u+offset.x,z+offset.z,.35,.34,0,y+offset.y-.1,y+offset.y+1,'thing'));
  }
}

export function sunsetSites(frame,key,k,sites){
  for(const [lat,lon,type,draw] of [
    // North Lake Merced at Harding Road, OpenFreeMap BBQ nodes
    // 6484874406 through 6484874411. Tables already come from park data.
    [37.72637229,-122.49914646,'mercedGrill',mercedGrill],
    [37.72657171,-122.49941468,'mercedGrill',mercedGrill],
    [37.72664808,-122.49960780,'mercedGrill',mercedGrill],
    [37.72669900,-122.49981165,'mercedGrill',mercedGrill],
    [37.72670324,-122.50031590,'mercedGrill',mercedGrill],
    [37.72671597,-122.50009596,'mercedGrill',mercedGrill],
    [37.733026,-122.505475,'zooRentals',zooRentals],
    [37.731436,-122.504884,'gorillaView',gorillaView],
    [37.733089,-122.500079,'picnic',parkFixture],
    [37.733054,-122.500034,'picnic',parkFixture],
    [37.733772,-122.503294,'wildlifeTheater',wildlifeTheater],
    [37.733188,-122.500284,'pufferDisplay',pufferDisplay],
    [37.732038,-122.504521,'aviaryFlight',aviaryFlight],
    [37.732038,-122.504521,'savannaRail',savannaRail],
    [37.733296,-122.503425,'lemurTerrace',lemurTerrace],
    // Zoo approach. OpenFreeMap POIs 98818705601, 129159742411,
    // 129159742391 and 38604142181, adjusted to rendered pavement edges.
    [37.735344,-122.505116,'taxi58',taxiStand],
    [37.735307,-122.505305,'bikeRack',zooRacks],
    [37.733330,-122.505588,'bikeRack',zooRacks],
    [37.732961,-122.505735,'bikeRack',zooRacks],
    [37.735361,-122.507213,'ploverArea',ploverArea],
    [37.73509527,-122.50705361,'water',parkFixture],
    [37.735127,-122.506991,'bins',bins]
  ]){
    const [x,z]=frame.position(lat,lon);
    if(key(x,z)===k)sites.push({kind:'monument',type,x,z,draw});
  }
  const [x,z]=frame.position(37.73592254,-122.50677466);
  if(key(x,z)===k)sites.push({kind:'monument',type:'skate',x,z,draw:skate});
}

// Unlit park grills. Post, grate and windscreen dimensions are estimates.
function mercedGrill({x,z},ground,{box},store,offset){
  const y=ground(x,z),iron='#383b3d',steel='#868a88';
  box(x,y-.04,z,1.32,.18,1.14,0,'#aaa797');
  box(x,y+.09,z,.36,.09,.31,0,iron);
  box(x,y+.42,z,.145,.66,.145,0,'#535759');
  box(x,y+.76,z,.88,.11,.6,0,iron);
  box(x,y+.925,z-.28,.88,.29,.05,0,iron);
  for(const side of [-1,1]){
    box(x+side*.414,y+.925,z,.052,.29,.59,0,iron);
    box(x+side*.327,y+.92,z+.31,.032,.032,.21,0,steel);
    box(x+side*.327,y+.92,z+.42,.154,.056,.052,0,'#252827');
  }
  for(let j=-6;j<=6;j++)box(x+j*.061,y+.92,z,.026,.029,.55,0,steel);
  for(const d of [-.19,.19])box(x,y+.897,z+d,.83,.028,.034,0,steel);
  if(store)store.add(solid(x+offset.x,z+offset.z,.45,.34,0,y+offset.y-.05,y+offset.y+1.07,'thing'));
}

function skate({x,z},ground,{box,quad},store,offset){
  const yaw=.058,c=Math.cos(yaw),s=Math.sin(yaw);
  const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const level=(u,v)=>ground(...point(u,v));
  const steel='#56626b',stone='#aaa9a3',edge='#cf664e',concrete='#cacacf';
  function block(u,v,w,d,h,finish){
    const [a,b]=point(u,v),y=level(u,v);
    const base=h-.072;
    box(a,y+(base-.17)/2,b,w,base+.17,d,yaw,finish);
    box(a,y+h-.036,b,w+.025,.072,d+.025,yaw,'#d2d1c8');
    if(store)store.add(solid(offset.x+a,offset.z+b,w/2,d/2,yaw,offset.y+y-.17,offset.y+y+h,'thing'));
  }
  // Each strip shares its end heights with its neighbour and the walk mesh.
  function profile(u,w,rows,paint=concrete,side=steel){
    const pts=rows.map(([v,h])=>[v,level(u,v)+h]);
    const pt=(du,v,y)=>{const [a,b]=point(u+du,v);return [a,y,b]};
    const half=w/2;
    for(let i=1;i<pts.length;i++){
      const [v,y]=pts[i-1],[t,h]=pts[i],bottom=Math.min(y,h,level(u,v),level(u,t))-.24;
      quad(pt(-half,v,y),pt(-half,t,h),pt(half,t,h),pt(half,v,y),paint);
      for(const j of [-half,half])
        quad(pt(j,v,bottom),pt(j,t,bottom),pt(j,t,h),pt(j,v,y),side);
      if(store){
        const [a,b]=point(u,(v+t)/2);
        store.add(solid(a+offset.x,b+offset.z,half,(t-v)/2,yaw,bottom+offset.y,y+offset.y,'thing',
          {tilt:h-y,thick:Math.max(y,h)-bottom}));
      }
    }
    for(const [v,h] of [pts[0],pts.at(-1)]){
      const low=level(u,v)-.2;
      quad(pt(-half,v,low),pt(-half,v,h),pt(half,v,h),pt(half,v,low),side);
    }
  }
  // Flush ends leave both cross paths free.
  profile(0,3.9,Array.from({length:23},(_,i)=>[i*2-22,.135]),'#d7c4a7',edge);
  const pipe=[[-21,1.35]];
  for(let i=0;i<=12;i++){
    const t=i*Math.PI/24;
    pipe.push([-19.6+2.75*(1-Math.cos(t)),.09+1.26*(1-Math.sin(t))]);
  }
  profile(-6,4.5,pipe);
  const [a,b]=point(-6,-19.6);
  box(a,level(-6,-19.6)+1.36,b,4.54,.07,.09,yaw,steel);
  profile(-6,4.2,[[14,.09],[17.3,1.04],[18.8,1.04]]);
  profile(-6,2.45,[[-5,.09],[-2,.53],[1,.53],[4,.09]],'#bdbfc2');
  for(const v of [-12,7])block(0,v,.62,4.2,.54,stone);
  for(const v of [-15,-11,10,14])block(4.9,v,.55,3.96,.43,steel);
  block(7.1,0,.72,3.6,.34,stone);
}

// Sloat to the next beach access. OpenFreeMap z14 sand/grass boundary
// in tile 2616/6335 units (north is negative). Preserve the measured relief.
// https://sunsetdunes.org/visit — coyote brush, yarrow, California golden weed.
// Patches are habitat estimates, not individual plant observations.
function duneBand(u,v){
  if(v< -415||v>43)return 0;
  const east=2349+.052*(v+64);
  const west=v>0?2253+v:v> -48?2241+(v+48)*.25:v> -127?2225+(v+127)*.20:2211+(v+400)*.05;
  if(u<west||u>east)return 0;
  const ridge=(u-west)/(east-west);
  return Math.sin(v*.057+u*.095)+.6*Math.cos(u*.21-v*.073)+.36*Math.sin(u*.32+v*.17)
    <.66-ridge*.68?1:2;
}
export function duneCover(u,v){
  const band=duneBand((u-2616)*4096,(v-6335)*4096);
  return band===1?'sand':band===2?'scrub':null;
}

export function dunePlants(row,x0,z0,span,at){
  const unit=span/4096;
  for(let i=0;i<370;i++){
    const v=-412+(i*137.213)%451;
    if(row!==(v<0?6334:6335))continue;
    const u=2214+(i*91.317)%132;
    if(duneBand(u,v)!==2||u>2344+.052*(v+64))continue;
    const x=x0+u*unit,z=z0+(v+(v<0?4096:0))*unit;
    at(x,z).sites.push({kind:'monument',type:'duneBrush',x,z,seed:i,draw:brush});
  }
}

function brush({x,z,seed},ground,{tri}){
  const bloom=seed%4===0,size=bloom?.49:.62+.085*(seed%7);
  for(let j=0;j<5;j++){
    const angle=seed*2.4+j*2.51,r=j?size*.52:0;
    const a=x+r*Math.cos(angle),b=z+r*Math.sin(angle),y=ground(a,b);
    const w=size*(j?.49:.63),h=w*(j?.85:1.14);
    const crown=[a+w*.17,y+h,b];
    const ring=(k,top)=>{
      const theta=angle+k*Math.PI/3,reach=w*(top?.69:1);
      return [a+reach*Math.sin(theta),top?y+h*(.63+.14*Math.sin(k*2.094+angle)):y-.16,b+reach*Math.cos(theta)];
    };
    const colors=['#738044','#899357','#657847','#98a267'];
    for(let k=0;k<6;k++){
      const left=ring(k,true),right=ring(k+1,true);
      tri(ring(k,false),ring(k+1,false),right,colors[(j+seed)%3]);
      tri(ring(k,false),right,left,colors[(k+j+seed)%3]);
      tri(left,right,crown,colors[(k+j+seed)%4]);
    }
    if(bloom){
      const tint=seed%8?'#efd05d':'#fff2d2',p=[crown[0],crown[1]+.06,b];
      for(let k=0;k<5;k++){
        const petal=n=>[p[0]+.105*Math.sin(n*1.257),p[1]-.06,b+.105*Math.cos(n*1.257)];
        tri(petal(k),petal(k+1),p,tint);
      }
    }
  }
}

// Interpretive marker at the Sloat path fork. Estimated location.
// https://www.nps.gov/goga/planyourvisit/oceanbeach.htm
function ploverArea({x,z},ground,{box,parent},store,offset){
  const y=ground(x,z);
  box(x,y+.59,z,.12,1.28,.12,0,'#795b40');
  box(x,y+1.61,z,1.16,.82,.1,0,'#594837');
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=528;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff4d8';c.fillRect(0,0,768,528);
  c.fillStyle='#174952';c.fillRect(0,0,768,104);
  c.textAlign='center';
  function line(txt,h,size,color='#174952'){
    c.font='bold '+size+'px sans-serif';c.fillStyle=color;
    c.fillText(txt,384,h,718);
  }
  line('SNOWY PLOVER AREA',72,60,'#fff4d8');
  line('Sloat to Stairwell 21',177,52);
  line('Give resting birds space',256,51);
  c.fillStyle='#c99043';c.fillRect(40,294,688,6);
  line('Dogs on leash · 6 ft max',386,54);
  line('July 1 – May 15',477,61);
  signFaces(canvas,parent,x,y+1.61,z,1.11,.766);
  if(store)store.add(solid(x+offset.x,z+offset.z,.08,.08,0,y+offset.y-.1,y+offset.y+2,'thing'));
}

function zooRacks({x,z},...args){
  for(const dx of [-1.35,0,1.35])rack({x:x+dx,z},...args);
}

// https://www.sfmta.com/getting-around/taxi/taxi-stand-list
// Stand number and intersection from SFMTA. Sign layout is illustrative.
function taxiStand({x,z},ground,{box,parent},store,offset){
  const y=ground(x,z);
  box(x,y+.91,z,.084,2,.084,0,'#738083');
  box(x,y+.06,z,.26,.17,.26,0,'#485456');
  box(x,y+2.31,z,.86,.94,.1,0,'#293639');
  const canvas=document.createElement('canvas');
  canvas.width=410;canvas.height=450;
  const c=canvas.getContext('2d');
  c.fillStyle='#fffbea';c.fillRect(0,0,410,450);
  c.fillStyle='#ffcc39';c.fillRect(0,0,410,148);
  c.fillStyle='#192b31';c.textAlign='center';
  c.font='bold 122px sans-serif';c.fillText('TAXI',205,118);
  c.font='bold 70px sans-serif';c.fillText('Stand 58',205,237,384);
  c.font='bold 48px sans-serif';c.fillText('SF Zoo',205,320);
  c.font='bold 38px sans-serif';c.fillText('Sloat & 47th',205,399);
  signFaces(canvas,parent,x,y+2.31,z,.82,.90);
  if(store)store.add(solid(x+offset.x,z+offset.z,.09,.09,0,y+offset.y-.15,y+offset.y+2.78,'thing'));
}

function signFaces(canvas,parent,x,y,z,w,h){
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map});
  const geo=new T.PlaneGeometry(w,h);
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  for(const s of [-1,1]){
    const face=new T.Mesh(geo,mat);
    face.position.set(x,y,z+s*.053);
    if(s<0)face.rotation.y=Math.PI;
    parent.add(face);
  }
}

// SFMTA stops 16453, 17208, 16450 and 16451, respectively.
// https://www.sfmta.com/routes/18-46th-avenue
// https://www.sfmta.com/routes/23-monterey
// OpenFreeMap bus_stop positions. Keep the two directions separate.
// https://www.sfmta.com/routes/58-lake-merced
// Inbound to Stonestown, OpenFreeMap 40710275111. Other pins are on Sloat.
// Stop ID, direction vector and curb offset are independent of the map pin.
const zooStops=[
  [37.731187877,-122.49920547,'16432',.8,-.6,0],
  [37.73564679,-122.50572860,'16453',-1,0,3],
  [37.73526921,-122.50474155,'17208',1,0,-7],
  [37.73564254,-122.50354528,'16450',-1,0,3],
  [37.73528194,-122.50256896,'16451',1,0,-7],
  [37.73462860,-122.49940932,'16446',-.88,-.475,4],
  [37.73406859,-122.49902308,'16447',.88,.475,-6]
];
const eastbound=[['18','Stonestown'],['23','Bayview']];
const westbound=[['18','Outer Richmond'],['23','SF Zoo']];
// SFMTA stop pages 16433, 16434, 17815, 16461 and 16445. Preserve
// agency coordinates for matching and fit poles separately to the curbs.
const skylineFlags=[
  [37.733542,-122.496636,'16433',.44,-.898,-3.8,-3,[westbound[0]]],
  [37.733595,-122.496842,'16434',-.44,.898,-16,-1,[eastbound[0],['58','Daly City']]],
  [37.733702,-122.496578,'17815',.44,-.898,0,4.5,[['58','Stonestown']]],
  [37.73364894,-122.49649456,'16461',.97,.24,0,1,[eastbound[1]]],
  [37.733907,-122.496773,'16445',-.97,-.24,0,-5.5,[westbound[1]]]
];
// The imported posts at the junction use older, offset pins.
const skylinePins=[
  [37.73358070,-122.49675930],[37.73356373,-122.49665201],
  [37.73350858,-122.49648035],[37.73365283,-122.49700606],
  [37.73312251,-122.49751031],[37.73395829,-122.49690413]
];
export function sloatStops(frame,key,k,sites){
  for(const [lat,lon] of skylinePins){
    const [a,b]=frame.position(lat,lon);
    for(let i=sites.length-1;i>=0;i--){
      const q=sites[i];
      if(q.type==='bus'&&Math.hypot(q.stopX-a,q.stopZ-b)<3)sites.splice(i,1);
    }
  }
  for(const [lat,lon,stopId,ux,uz,dx,dz,service] of skylineFlags){
    const [stopX,stopZ]=frame.position(lat,lon),x=stopX+dx,z=stopZ+dz;
    if(key(x,z)===k)sites.push({kind:'monument',type:'bus',x,z,stopX,stopZ,
      ux,uz,routes:service.map(([line])=>line),service,stopId,street:stopId==='16445'||stopId==='16461'?'Sloat Blvd':'Skyline Blvd',
      hasRouteFlag:true,draw:drawZooPost});
  }
  // Both 43rd Avenue stops were discontinued. Suppress only stale bus pins.
  // https://www.sfmta.com/travel-updates/muni-service-changes-saturday-august-19-2023
  for(const [lat,lon] of [[37.73545588,-122.50132442],[37.73495103,-122.50097036]]){
    const [x,z]=frame.position(lat,lon);
    for(let i=sites.length-1;i>=0;i--){
      const q=sites[i];
      if(q.type==='bus'&&Math.hypot(q.stopX-x,q.stopZ-z)<4)sites.splice(i,1);
    }
  }
  for(const [lat,lon,stopId,ux,uz,shift] of zooStops){
    const [stopX,stopZ]=frame.position(lat,lon);
    const service=stopId==='16432'?[['58','Stonestown']]:
      stopId==='16453'?[westbound[1]]:ux>0?eastbound:westbound;
    const routes=service.map(([line])=>line);
    const x=stopX-uz*shift,z=stopZ+Math.abs(ux)*shift;
    for(let i=sites.length-1;i>=0;i--){
      const q=sites[i];
      if(q.type==='bus'&&Math.hypot(q.stopX-stopX,q.stopZ-stopZ)<5)sites.splice(i,1);
    }
    if(key(x,z)===k)sites.push({kind:'monument',type:'bus',x,z,stopX,stopZ,
      ux,uz,routes,service,stopId,hasRouteFlag:true,draw:drawZooPost});
  }
}

// Eastbound Sloat at 45th, plan sheet 2. Dimensions fitted to the rendered
// curb, cycleway and sidewalk. Flush surfaces preserve the through route.
// https://www.sfmta.com/sites/default/files/reports-and-documents/2023/06/2023-06-07_sloat_qb_plan_view.pdf#page=2
function boardingIsland(x,z,ground,{quad},island41){
  // Sheet 3 at 41st has a service aisle between the platform and cycleway.
  // Follow the curb here, not the slightly different pole bearing.

  function point(u,v,h){
    const a=island41?x+.898*u-.44*v:x+u;
    const b=island41?z+.44*u+.898*v:z+v+.088*u;
    return [a,ground(a,b)+h,b];
  }
  function panel(u,v,w,d,h,tint){
    quad(point(u,v,h),point(u,v+d,h),point(u+w,v+d,h),point(u+w,v,h),tint);
  }
  if(island41){
    for(let i=-10;i<7;i++){
      for(let j=0;j<5;j++)panel(i,.12+j,.99,.99,.075,'#c8c2b3');
      panel(i,.12,.99,.29,.092,'#ecc55a');
    }
    // Connect to the pedestrian path beyond the parking aisle and bikeway.
    for(let i=-4;i<-1;i++){
      for(let j=0;j<5;j++)panel(i,5+j,1,1,.077,'#c8c2b3');
      for(let j=0;j<4;j++)panel(i,15.6+j,1,1,.077,'#c8c2b3');
    }
    for(let j=0;j<5;j++)panel(-3.92+.59*j,9.8,.34,5.92,.11,'#fff9ea');
    for(const v of [9.26,15.74]){
      panel(-4,v,3,.45,.102,'#eab94e');
      for(let j=0;j<18;j++)panel(-3.93+j*.164,v+.06,.038,.31,.112,'#ac8037');
    }
    return;
  }
  for(let i=-13;i<4;i++){
    for(let j=0;j<3;j++)panel(i,.08+j,.985,.99,.064,'#c8c2b3');
    panel(i,.09,.99,.29,.081,'#ecc55a');
  }
  // Clear passage immediately behind the stop pole.
  for(let i=-4;i<-1;i++){
    for(let j=0;j<6;j++)panel(i,3+j*.9,1,.9,.074,j<4?'#777e80':'#c8c2b3');
  }
  for(let j=0;j<5;j++)panel(-3.92+.59*j,3.16,.34,3.25,.099,'#fff9ea');
  for(const v of [2.57,6.7]){
    panel(-4,v,3,.45,.102,'#eab94e');
    for(let j=0;j<18;j++)panel(-3.93+j*.164,v+.06,.038,.31,.112,'#ac8037');
  }
}

// A readable flag on each side, keeping the stop identity used for boarding.
function drawZooPost(site,ground,kit){
  const {x,z,ux,uz,service,stopId}=site,{parent,box}=kit,y=ground(x,z);
  if((stopId==='16451'||stopId==='16447')&&Number.isFinite(y))boardingIsland(x,z,ground,kit,stopId==='16447');
  if(!parent||!Number.isFinite(y))return drawPost(site,ground,kit);
  const yaw=Math.atan2(-ux,-uz);
  box(x,y+1.34,z,.085,2.78,.085,yaw,'#48555b');
  box(x,y+.17,z,.15,.42,.15,yaw,'#303c42');
  box(x,y+2.26,z,.92,1.23,.1,yaw,'#303c42');
  const canvas=document.createElement('canvas');canvas.width=360;canvas.height=480;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff9e9';c.fillRect(0,0,360,480);
  c.fillStyle='#bb302e';c.fillRect(0,0,360,83);
  c.textAlign='center';c.fillStyle='white';c.font='bold 49px sans-serif';c.fillText('MUNI',180,60);
  c.fillStyle='#16314a';
  if(service.length===1){
    const [line,destination]=service[0];
    c.font='bold 163px sans-serif';c.fillText(line,180,238,325);
    c.font='bold 48px sans-serif';c.fillText(destination,180,323,333);
  }else{
    for(const [i,[line,destination]] of service.entries()){
      c.font='bold 87px sans-serif';c.fillText(line,72,181+132*i,112);
      c.font='bold 37px sans-serif';
      const words=destination.split(' ');
      words.forEach((word,j)=>c.fillText(word,239,163+132*i+39*(j-(words.length-1)/2),202));
    }
    c.fillRect(16,215,328,3);
  }
  c.fillRect(0,362,360,118);c.fillStyle='white';c.font='bold 38px sans-serif';
  c.fillText(site.street||(stopId==='16432'?'Lake Merced':'Sloat Blvd'),180,411,335);
  c.font='34px sans-serif';c.fillText('Stop '+stopId,180,458);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(.9,1.2),mat=new T.MeshBasicMaterial({map});
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  for(const sign of [-1,1]){
    const face=new T.Mesh(geo,mat);
    face.rotation.y=yaw+(sign<0?Math.PI:0);
    face.position.set(x-sign*.054*ux,y+2.26,z-sign*.054*uz);
    parent.add(face);
  }
}

// https://www.sfzoo.org/dining-shopping/ confirms outdoor seating.
// Estimated patio layout in the paved recess of footprint 289420150.
// Keep the working southwest shop and the road around the lake clear.
function lemurTerrace({x,z},ground,kit,store,offset){
  const {box,tri,quad,parent}=kit;
  const y=ground(x,z),fern='#295542',cream='#ffe9ba',cedar='#865539';
  for(const side of [-1,1]){
    const u=x+side*2.3,h=ground(u,z);
    parkFixture({type:'picnic',x:u,z},ground,kit,store,offset);
    box(u,h+1.88,z,.074,2.14,.074,0,cedar);
    const at=(i,r,k)=>[u+r*Math.cos(i*Math.PI/6),h+k,z+r*Math.sin(i*Math.PI/6)];
    for(let j=0;j<12;j++){
      const paint=j%2?cream:side>0?fern:'#c95430';
      const a=at(j,1.63,2.3),b=at(j+1,1.63,2.3);
      tri(at(0,0,2.94),b,a,paint);
      quad(a,b,at(j+1,1.63,2.18),at(j,1.63,2.18),paint);
    }
    box(u,h+2.96,z,.11,.11,.11,0,cedar);
  }
  // Freestanding terrace sign with a low planted trough along the wall.
  const v=z+4.1;
  for(const side of [-1,1]){
    box(x+1.9*side,y+1.55,v,.15,3.32,.15,0,cedar);
    if(store)store.add(solid(x+offset.x+side*1.9,v+offset.z,.08,.08,0,y+offset.y-.1,y+offset.y+3.21,'thing'));
  }
  box(x,y+3.56,v,4.6,.83,.1,0,fern);
  box(x,y+4.03,v,4.87,.12,.42,0,cedar);
  const canvas=document.createElement('canvas');
  canvas.width=1152;canvas.height=196;
  const c=canvas.getContext('2d');
  c.fillStyle=fern;c.fillRect(0,0,1152,196);
  c.textAlign='center';c.fillStyle=cream;c.font='bold 107px sans-serif';
  c.fillText('Leaping Lemur Café',576,133,1090);
  signFaces(canvas,parent,x,y+3.56,v,4.52,.77);
  box(x,y+.27,v,4.2,.58,.65,0,cedar);
  box(x,y+.58,v,4.3,.1,.73,0,'#bd8150');
  if(store)store.add(solid(x+offset.x,v+offset.z,2.15,.36,0,y+offset.y-.12,y+offset.y+.63,'thing'));
  for(let i=-8;i<=8;i++){
    const a=x+i*.23;
    for(let j=0;j<6;j++){
      const t=i+j*Math.PI/3;
      tri([a-.085,y+.63,v],[a+.085,y+.63,v],
        [a+.29*Math.cos(t),y+.98+.18*Math.sin(i*4+j),v+.33*Math.sin(t)],j%2?'#679749':'#386a41');
    }
  }
}

// OpenFreeMap 38603215201. Estimated public edge facing the mixed herd.
// https://www.sfzoo.org/wp-content/uploads/2026/09/VisitorGuide-3-2026.pdf
function savannaRail({x,z},ground,{box,parent},store,offset){
  const timber='#76503a',cap='#af8156',steel='#46514a';
  const post=(a,b)=>{
    const y=ground(a,b);
    box(a,y+.49,b,.16,1.26,.16,0,timber);
    box(a,y+1.13,b,.19,.065,.19,0,cap);
  };
  let a=x-20,b=z+6;
  post(a,b);
  for(const [u,v,n] of [[-12,0,5],[-7,-2,3],[2,-2,5],[5,-6,3]]){
    const dx=(x+u-a)/n,dz=(z+v-b)/n,w=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx);
    for(let i=0;i<n;i++){
      const cx=a+dx/2,cz=b+dz/2,y=ground(cx,cz);
      box(cx,y+1.04,cz,w,.115,.14,yaw,cap);
      for(const h of [.2,.45,.7])box(cx,y+h,cz,w,.03,.03,yaw,steel);
      if(store)store.add(solid(cx+offset.x,cz+offset.z,w/2+.045,.085,yaw,
        y+offset.y-.2,y+offset.y+1.11,'thing',{noTraversal:true}));
      a+=dx;b+=dz;post(a,b);
    }
  }
  const sx=x-2.5,sz=z-1.89,y=ground(sx,sz)+.8;
  box(sx,y,sz,1.48,.46,.095,0,timber);
  if(!parent)return;
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=224;
  const c=canvas.getContext('2d');
  c.fillStyle='#254739';c.fillRect(0,0,768,224);
  c.textAlign='center';c.fillStyle='#ffda92';c.font='bold 61px sans-serif';
  c.fillText('African Savanna',384,73);
  c.fillStyle='#fff6dd';c.font='37px sans-serif';
  c.fillText('Reticulated giraffe  •  Ostrich',384,133);
  c.font='bold 32px sans-serif';c.fillText('Please do not feed the animals',384,191);
  signFaces(canvas,parent,sx,y,sz,1.42,.414);
}

// African Aviary POI 3827967872. Estimated flight and perch dimensions.
function aviaryFlight({x,z},ground,{box,parent},store,offset){
  const cx=x-3.5,cz=z+28.5,y=ground(cx,cz),steel='#36473e';
  const post=(a,b,h,w,paint)=>{
    const low=ground(a,b)-.2;
    box(a,(low+y+h)/2,b,w,y+h-low,w,0,paint);
  };
  for(const dz of [-3,2]){
    post(cx-1,cz+dz,1.47,.18,'#674932');
    box(cx-1,y+1.43,cz+dz,.18,.14,3.3,0,'#855936');
  }
  for(const side of [-1,1]){
    const a=cx+side*3.5,b=cz+side*6.5;
    for(let i=0;i<=4;i++)post(a,cz-6.5+i*3.25,4.6,.105,steel);
    post(cx,b,4.6,.105,steel);
    for(const h of [1,4.55]){
      box(a,y+h,cz,.11,.09,13,0,steel);
      box(cx,y+h,b,7,.09,.11,0,steel);
    }
    box(a,y-.44,cz,.16,1.65,13,0,'#947858');
    box(cx,y-.44,b,7,1.65,.16,0,'#947858');
    if(store)for(const [u,v,w,d] of [[a,cz,.08,6.5],[cx,b,3.5,.08]])
      store.add(solid(u+offset.x,v+offset.z,w,d,0,y+offset.y-1.3,y+offset.y+4.6,'smooth',{noTraversal:true}));
  }
  if(!parent)return;
  const points=[];
  for(let i=0;i<=70;i++){
    const a=cx-3.5+i*.1;
    points.push(a,y+4.6,cz-6.5,a,y+4.6,cz+6.5);
    for(const b of [cz-6.5,cz+6.5])points.push(a,y+.36,b,a,y+4.6,b);
  }
  for(let i=0;i<=130;i++){
    const b=cz-6.5+i*.1;
    points.push(cx-3.5,y+4.6,b,cx+3.5,y+4.6,b);
    for(const a of [cx-3.5,cx+3.5])points.push(a,y+.36,b,a,y+4.6,b);
  }
  for(let i=4;i<46;i++)for(const s of [-1,1]){
    const h=y+i*.1,a=cx+3.5*s,b=cz+6.5*s;
    points.push(a,h,cz-6.5,a,h,cz+6.5,cx-3.5,h,b,cx+3.5,h,b);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const mat=new T.LineBasicMaterial({color:steel,transparent:true,opacity:.17,depthWrite:false});
  geo.addEventListener('dispose',()=>mat.dispose());
  parent.add(new T.LineSegments(geo,mat));
  const sx=cx-3.59,sz=cz+3.25,sy=ground(sx,sz)+1.17;
  box(sx,sy,sz,.09,.51,1.54,0,steel);
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=240;
  const c=canvas.getContext('2d');
  c.fillStyle='#254739';c.fillRect(0,0,768,240);
  c.textAlign='center';c.fillStyle='#ffda92';c.font='bold 60px sans-serif';
  c.fillText('African Aviary',384,71);
  c.fillStyle='#fff6dd';c.font='bold 48px sans-serif';
  c.fillText('Waldrapp ibis',384,144);
  c.font='italic 34px sans-serif';c.fillText('Geronticus eremita',384,204);
  const holder=new T.Group();
  holder.position.set(sx,sy,sz);holder.rotation.y=-Math.PI/2;
  parent.add(holder);
  signFaces(canvas,holder,0,0,0,1.49,.47);
}

// https://www.sfzoo.org/wp-content/uploads/2026/03/Sensory-Guide.pdf
const preserveEdge=[[0,-5],[6,-12],[12,-18],[31,-18],[49,-16],[55,-10],
    [53,2],[46,11],[36,17],[23,21],[13,19],[6,14],[0,5]];
const viewingBays=new Set([1,3,7,10,12]);
// Only inferred trees. Leave surveyed stems and the habitat interior alone.
export function preserveTreeFits(x,z,radius){
  if(x< -6||x>61||z< -24||z>27)return true;
  for(let i=0;i<preserveEdge.length;i++){
    const [u,v]=preserveEdge[i?i-1:preserveEdge.length-1],[a,b]=preserveEdge[i];
    const dx=a-u,dz=b-v;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
    const gap=i===0?4.3:viewingBays.has(i)?Math.max(3.6,Math.min(5,radius+1)):1.2;
    if((x-u-t*dx)**2+(z-v-t*dz)**2<gap*gap)return false;
  }
  return true;
}
// Estimated shelter along the west arc of OpenFreeMap path 559531350.
function gorillaView({x,z},ground,{box,parent},store,offset){
  const y=ground(x,z),wood='#684a36',trim='#354a40';
  function barrier(u,v,w,d,lo,hi){
    if(store)store.add(solid(x+u+offset.x,z+v+offset.z,w/2,d/2,0,
      y+lo+offset.y,y+hi+offset.y,'smooth',{noTraversal:true}));
  }
  box(x,y-.2,z,.32,1.22,10,0,'#8c806c');
  box(x,y+.43,z,.39,.09,10,0,wood);
  box(x,y+2.61,z,.32,.42,10,0,wood);
  barrier(0,0,.32,10,-1,2.81);
  // Inside the mapped visitor loop (559531350), returning to the two
  // jambs of the shelter. Sections and window locations are estimates.
  const edge=preserveEdge;
  const panes=[];
  for(let i=1;i<edge.length;i++){
    const [u,v]=edge[i-1],[r,t]=edge[i];
    const len=Math.hypot(r-u,t-v),n=Math.ceil(len/2.5);
    const dx=(r-u)/n,dz=(t-v)/n,w=len/n,yaw=Math.atan2(-dz,dx);
    for(let j=0;j<n;j++){
      const a=x+u+j*dx,b=z+v+j*dz,c=a+dx,d=b+dz;
      const m=(a+c)/2,q=(b+d)/2;
      const low=Math.min(ground(a,b),ground(c,d),ground(m,q));
      const high=Math.max(ground(a,b),ground(c,d),ground(m,q));
      const foot=low-.28,top=high+2.73;
      const windowed=viewingBays.has(i);
      const sill=windowed?high+.55:top-.15;
      box(m,(foot+sill)/2,q,w+.045,sill-foot,.32,yaw,j%2?'#908471':'#978a75');
      box(m,top-.08,q,w+.075,.18,.41,yaw,trim);
      box(a,(foot+top)/2,b,.19,top-foot,.39,yaw,windowed?trim:'#756958');
      if(windowed){
        box(m,sill,q,w,.11,.39,yaw,wood);
        panes.push(a,sill,b,c,sill,d,c,top,d,a,sill,b,c,top,d,a,top,b);
      }else{
        for(const h of [.65,1.28,1.91])box(m,high+h,q,w,.036,.335,yaw,'#766b5c');
      }
      if(store)store.add(solid(m+offset.x,q+offset.z,w/2+.055,.17,yaw,
        foot+offset.y,top+offset.y,'smooth',{noTraversal:true}));
    }
  }
  if(parent){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(panes,3));
    const mat=new T.MeshBasicMaterial({color:'#a5dedc',opacity:.09,
      transparent:true,depthWrite:false,side:T.DoubleSide});
    geo.addEventListener('dispose',()=>mat.dispose());
    parent.add(new T.Mesh(geo,mat));
  }
  for(const v of [-5,-1.67,1.67,5])box(x,y+1.37,z+v,.21,2.77,.18,0,trim);
  for(const v of [-4.9,4.9]){
    box(x-1.45,y+2.67,z+v,3.4,.27,.23,0,wood);
    box(x-2.81,y+1.05,z+v,.23,3.38,.23,0,wood);
    barrier(-2.81,v,.23,.23,-.7,2.75);
  }
  box(x-1.39,y+2.89,z,3.94,.22,10.85,0,trim);
  barrier(-1.39,0,3.94,10.85,2.78,3);
  for(const [u,v,r] of [[4,-4,1],[5,-4.8,.73],[7,4,.87],[8,4.4,.59],[10,1,1.24]]){
    const h=ground(x+u,z+v);
    if(store)store.add(solid(x+u+offset.x,z+v+offset.z,r*.85,r*.67,0,h+offset.y-.4,h+offset.y+.69*r,'rock'));
    if(!parent)continue;
    const rock=new T.Mesh(new T.DodecahedronGeometry(r),new T.MeshStandardMaterial({color:'#897c69',flatShading:true}));
    rock.position.set(x+u,h+.11*r,z+v);rock.scale.set(1,.68,.79);rock.rotation.y=v;
    rock.geometry.addEventListener('dispose',()=>rock.material.dispose());
    parent.add(rock);
  }
  if(!parent)return;
  const glass=new T.Mesh(new T.PlaneGeometry(10,2.04),new T.MeshBasicMaterial({
    color:'#a5dedc',opacity:.09,transparent:true,depthWrite:false,side:T.DoubleSide}));
  glass.rotation.y=-Math.PI/2;glass.position.set(x,y+1.44,z);
  glass.geometry.addEventListener('dispose',()=>glass.material.dispose());parent.add(glass);
  const holder=new T.Group();holder.position.set(x-.19,y+2.4,z);holder.rotation.y=-Math.PI/2;
  parent.add(holder);
  box(x-.19,y+2.4,z,.09,.65,3.2,0,trim);
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=240;
  const c=canvas.getContext('2d');
  c.fillStyle=trim;c.fillRect(0,0,1200,240);c.fillStyle='#ffe2a1';c.textAlign='center';
  c.font='bold 84px sans-serif';c.fillText('Gorilla Preserve',600,95);
  c.fillStyle='#fff8e4';c.font='48px sans-serif';c.fillText('Western lowland gorillas',600,157);
  c.font='bold 41px sans-serif';c.fillText('Quiet zone  •  Please speak softly',600,217);
  signFaces(canvas,holder,0,0,0,3.13,.624);
}

// Little Puffer: historical 22-inch gauge. Estimated display siding along
// the depot plaza, not an operating route. https://www.sfzoo.org/about-the-zoo/history/
function pufferDisplay({x,z},ground,{box,parent},store,offset){
  const yaw=-.36,c=Math.cos(yaw),s=Math.sin(yaw);
  const pt=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const level=u=>ground(...pt(u,0));
  const y=Math.max(level(-5),level(0),level(5))+.105;
  const iron='#252b2b',red='#9f3027',gold='#e4b358',green='#245449',oak='#ac6a39';
  function block(u,h,v,w,b,d,paint){
    const [a,t]=pt(u,v);
    box(a,y+h,t,w,b,d,yaw,paint);
  }
  function hit(u,w,h,d){
    const [a,t]=pt(u,0);
    if(store)store.add(solid(a+offset.x,t+offset.z,w/2,d/2,yaw,y+offset.y-.18,y+offset.y+h,'thing'));
  }
  const circles=[];
  function round(u,h,v,r,len,axis,paint){circles.push([u,h,v,r,len,axis,paint])}
  for(let j=-18;j<=18;j++){
    const u=j*.39,b=Math.max(.16,y-level(u)+.23);
    block(u,-.103-b/2,0,.405,b,1.42,'#867b6c');
    block(u,-.087,0,.14,.085,1.05,'#594032');
  }
  for(const side of [-1,1]){
    block(0,-.024,side*(.5588+.04)/2,14.43,.054,.04,'#767777');
    for(const u of [-6.8,6.8])block(u,.16,side*.32,.19,.38,.1,iron);
  }
  for(const u of [-6.8,6.8]){
    block(u,.31,0,.16,.18,1.04,red);hit(u,.19,.4,1);
  }
  function wheels(u,r){
    round(u,r,0,.052,.77,'z',iron);
    for(const side of [-1,1]){
      round(u,r,side*.3,r,.089,'z',iron);
      round(u,r,side*.351,r*.82,.025,'z',red);
      round(u,r,side*.37,r*.3,.03,'z',gold);
    }
  }
  // Cab, boiler, domes and running gear.
  for(const u of [1.42,2.1,2.78])wheels(u,.302);
  for(const u of [3.54,3.99])wheels(u,.16);
  block(2.56,.46,0,3.78,.23,.51,iron);
  block(2.48,.63,0,3.67,.085,1.04,red);
  round(3,.97,0,.338,2.25,'x',green);
  for(const u of [2.16,2.9,3.61,4.11])round(u,.97,0,.35,.048,'x',gold);
  round(4.18,.97,0,.329,.12,'x',iron);
  round(4.25,.97,0,.095,.04,'x',gold);
  for(const u of [2.39,3.05]){
    round(u,1.36,0,.13,.23,'y',gold);
    round(u,1.48,0,.15,.05,'y',iron);
  }
  round(3.85,1.5,0,.118,.54,'y',iron);
  round(3.85,1.79,0,.186,.135,'y',iron);
  round(3.85,1.86,0,.19,.03,'y',gold);
  round(4.18,1.4,0,.121,.21,'x',iron);
  round(4.29,1.4,0,.093,.02,'x','#ffebae');
  block(1.33,.91,0,1.26,.53,1,green);
  for(const side of [-1,1]){
    block(2.1,.23,side*.409,1.53,.064,.046,'#c3bfb3');
    block(1.33,1.19,side*.5,1.3,.06,.08,gold);
    for(const u of [.74,1.35,1.92])block(u,1.53,side*.47,.069,.79,.07,green);
    block(3.78,.46,side*.4,.6,.21,.2,iron);
  }
  block(1.33,1.94,0,1.52,.13,1.23,iron);
  block(4.39,.32,0,.21,.19,1.08,red);
  hit(2.66,3.8,1.32,1.04);hit(1.33,1.4,2,1.15);
  // Open coach and tender.
  for(const u of [-4.91,-4.46,-2.24,-1.79,-.94,.15])wheels(u,.166);
  block(-.4,.42,0,1.58,.18,.83,iron);
  block(-.4,.74,0,1.45,.56,.88,green);
  block(-.4,1.03,0,1.48,.065,.91,gold);
  hit(-.4,1.52,1.07,.92);
  block(-3.36,.39,0,4,.14,1.12,red);
  for(let j=0;j<5;j++){
    const u=-4.98+j*.8;
    block(u,.58,0,.36,.26,.96,oak);
    block(u-.19,.83,0,.068,.5,.98,oak);
    for(const side of [-1,1])block(u-.19,1.11,side*.52,.047,1.45,.047,green);
  }
  block(-3.36,1.85,0,4.22,.115,1.29,green);
  block(-3.36,1.78,0,4.21,.053,1.27,gold);
  hit(-3.36,4,1.9,1.14);
  for(const u of [-1.28,.56])block(u,.39,0,.49,.108,.13,iron);
  if(!parent)return;
  const geo=new T.CylinderGeometry(1,1,1,20),mat=new T.MeshStandardMaterial({roughness:.64});
  const mesh=new T.InstancedMesh(geo,mat,circles.length),pose=new T.Object3D();
  for(const [i,[u,h,v,r,len,axis,paint]] of circles.entries()){
    pose.position.set(u,h,v);pose.scale.set(r,len,r);
    pose.rotation.set(axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);
    pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(paint));
  }
  mesh.position.set(x,y,z);mesh.rotation.y=yaw;
  geo.addEventListener('dispose',()=>{mat.dispose();mesh.dispose()});
  parent.add(mesh);
}

// OpenFreeMap 38601991261. Estimated outdoor stage and seating layout.
// https://www.sfzoo.org/plan-your-event/venues/
function wildlifeTheater({x,z},ground,{box,parent,addBench},store,offset){
  const cedar='#975c36',rim='#ca9154',green='#254a3c';
  function hit(a,b,y,top,w,d,yaw=0){
    if(store)store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,y+offset.y,top+offset.y,'thing'));
  }
  const v=z+5;
  const deck=Math.max(...[-4,0,4].flatMap(u=>[-2,2].map(d=>ground(x+u,v+d))))+.25;
  box(x,deck-.54,v,9,1,4.5,0,cedar);
  for(let i=0;i<18;i++)box(x,deck-.04,v-2.125+i*.25,9,.08,.24,0,i%2?rim:'#bd804b');
  hit(x,v,deck-1.04,deck,9,4.5);
  for(let j=1;j<=4;j++){
    const b=v-2.05-j*.42,top=deck-j*.19;
    if(top<ground(x,b))break;
    box(x,top-.45,b,2.5,.9,.43,0,cedar);
    box(x,top-.035,b,2.55,.07,.435,0,rim);
    hit(x,b,top-.9,top,2.5,.42);
  }
  for(const side of [-1,1]){
    for(const d of [-1.92,1.92]){
      const a=x+side*4.14,b=v+d;
      box(a,deck+1.63,b,.24,3.26,.24,0,cedar);
      hit(a,b,deck,deck+3.3,.24,.24);
    }
    box(x+side*4.14,deck+3.17,v,.27,.26,4.85,0,cedar);
    for(let i=0;i<11;i++)box(x+side*(1.02+.29*i),deck+1.38,v+2,.28,2.76,.12,0,i%2?green:'#315541');
    hit(x+side*2.47,v+2,deck,deck+2.76,3.2,.12);
  }
  for(let i=-9;i<=9;i++)box(x+i*.51,deck+3.39,v,.21,.18,5.24,0,rim);
  box(x,deck+3.17,v-2,9.6,.27,.24,0,cedar);
  box(x,deck+3.05,v-2.19,5.4,.72,.095,0,green);
  if(parent){
    const canvas=document.createElement('canvas');
    canvas.width=1080;canvas.height=144;
    const c=canvas.getContext('2d');
    c.fillStyle=green;c.fillRect(0,0,1080,144);
    c.fillStyle='#ffedc7';c.textAlign='center';c.font='bold 94px Georgia,serif';
    c.fillText('Wildlife Theater',540,105);
    signFaces(canvas,parent,x,deck+3.05,v-2.19,5.34,.71);
  }
  for(let row=0;row<4;row++)for(const side of [-1,1])for(let i=0;i<2;i++){
    const a=x+side*(2.4+i*2.89),b=z-1.5-row*1.92-i*.72;
    const yaw=-side*(i?.34:.14),y=ground(a,b),c=Math.cos(yaw),s=Math.sin(yaw);
    for(const d of [-.14,.14])box(a+s*d,y+.47,b+c*d,2.74,.1,.26,yaw,rim);
    for(const d of [-1,1])box(a+c*d,y+.14,b-s*d,.16,.63,.43,yaw,green);
    hit(a,b,y-.22,y+.52,2.74,.54,yaw);
    if(parent)addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(a,y,b),offset,{inside:true});
  }
}

// https://www.sfzoo.org/visit-the-zoo/plan-your-visit/
// Estimated staging row along the south wing of Guest Services.
function zooRentals({x,z},ground,{parent},store,offset){
  const yaw=-.48,c=Math.cos(yaw),s=Math.sin(yaw),base=ground(x,z);
  const group=new T.Group();
  group.position.set(x,base,z);group.rotation.y=yaw;
  const steel='#acbac1',rubber='#25292e',green='#235043';
  const parts=[];
  function bar(u,h,v,w,r,d,color,angle=0){
    const matrix=new T.Matrix4().makeRotationZ(angle);
    matrix.scale(new T.Vector3(w,r,d)).setPosition(u,h,v);
    parts.push([matrix,color]);
  }
  function block(u,v,w,d,h){
    const a=x+c*u+s*v,b=z-s*u+c*v,y=ground(a,b);
    if(store)store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,y+offset.y-.08,y+offset.y+h,'thing'));
    return y-base;
  }
  const foot=block(.56,0,.19,.19,2.25);
  if(parent){
    parent.add(group);
    bar(.56,foot+1.1,0,.09,2.22,.09,green);
    bar(.56,foot+1.94,0,.09,.56,1.86,green);
    const canvas=document.createElement('canvas');canvas.width=930;canvas.height=280;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=green;ctx.fillRect(0,0,930,280);
    ctx.textAlign='center';ctx.fillStyle='#fff5cd';ctx.font='bold 112px sans-serif';ctx.fillText('Rentals',465,123);
    ctx.font='bold 59px sans-serif';ctx.fillText('Wheelchairs & strollers',465,222);
    const holder=new T.Group();holder.rotation.y=-Math.PI/2;holder.position.set(.56,foot+1.94,0);
    group.add(holder);signFaces(canvas,holder,0,0,0,1.86,.56);
  }
  for(const [v,chair,color] of [[-1.29,true,'#274967'],[-.43,true,'#274967'],[.43,false,'#cf6535'],[1.29,false,'#368388']]){
    const y=block(0,v,1,.7,1);
    if(!parent)continue;
    bar(0,y+.47,v,.46,.065,.46,color);
    bar(.22,y+.69,v,.065,.46,.46,color,-.13);
    bar(.39,y+.98,v,.07,.065,.5,rubber);
    if(!chair){
      bar(.12,y+.99,v,.49,.06,.54,color);
      bar(-.18,y+.95,v,.18,.06,.54,color,.42);
      bar(0,y+.27,v,.52,.13,.39,rubber);
    }
    for(const side of [-1,1]){
      const edge=v+side*.236;
      bar(.22,y+.57,edge,.036,.87,.036,steel,-.38);
      bar(-.07,y+.33,edge,.68,.045,.039,steel,.69);
      bar(0,y+.65,edge,.42,.04,.052,rubber);
      if(chair){
        bar(-.29,y+.32,edge,.04,.37,.036,steel,-.4);
        bar(-.41,y+.16,v+side*.126,.18,.036,.21,rubber);
      }
      for(const rear of [false,true]){
        const radius=rear&&chair?.303:chair?.091:.127,u=rear?.233:-.278;
        const n=radius>.2?20:12;
        for(let j=0;j<n;j++){
          const a=2*Math.PI*j/n;
          bar(u+Math.cos(a)*radius,y+radius+.018+Math.sin(a)*radius,v+side*.29,
            .04,6.45*radius/n,.047,rubber,a);
          if(j%2===0)bar(u,y+radius+.018,v+side*.29,radius*2,.012,.018,steel,a);
        }
        bar(u,y+radius+.018,v+side*.265,.07,.07,.103,rubber);
      }
    }
  }
  if(!parent)return;
  const geo=new T.BoxGeometry(),mat=new T.MeshStandardMaterial();
  const row=new T.InstancedMesh(geo,mat,parts.length);
  parts.forEach(([matrix,color],i)=>{row.setMatrixAt(i,matrix);row.setColorAt(i,new T.Color(color))});
  geo.addEventListener('dispose',()=>{mat.dispose();row.dispose()});
  group.add(row);
}
