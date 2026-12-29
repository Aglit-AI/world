// Caltech walking tour (Summer 2024), pp. 2, 3 and 9.
// https://thisis.caltech.edu/documents/33801/Walking_Tour_Revision-Summer-2024-booklet.pdf
// OpenFreeMap 14/2815/6537, Dec 20 2026. Keep the streamed footprints,
// including Caltech Hall's octagonal east end. Estimated exterior finishes.
// Recesses are opaque. Beckman's south bay opens to a provisional hall.
import {parsons} from './caltechParsons.js';
import {baxter} from './caltechBaxter.js';
import {dabneyGarden} from './caltechDabney.js';
import {lookoutRoom,lookoutWindows} from './caltechLookout.js';
import {recessWalks,coveredWalk,hallLanding} from './caltechArcades.js';
import {hall9,hallFrame} from './caltechHallPlan.js';
import {mountLights} from './beckmanLights.js';
import {beckman} from './beckmanInterior.js';
import {entrance as south,southBank,radius as drumRadius} from './beckmanPlan.js';
import {surface} from './campusMasonry.js';

const walnutDoor='#4d3235',ivory='#f5ecd8',stone='#d5be99',bronze='#786047',shadow='#34404b';
// Total heights for west, east and parsons from Overture 2026-12-16
// (USGS lidar). Local grade and individual floor datums remain estimates.
export const caltechSites=[
  ['Beckman Auditorium',34.139190,-118.125539,1692,13,1,'drum'],
  ['Beckman Laboratories of Behavioral Biology',34.138427,-118.125893,2840,17.2,3,'west'],
  ['Baxter Hall',34.138428,-118.125170,2668,15.9,3,'east'],
  ['Parsons-Gates Hall',34.137365,-118.125903,687,13.2,2,'parsons'],
  ['Dabney Hall',34.137327,-118.125328,901,11,2,'dabney'],
  ['Caltech Hall',34.136874,-118.126080,772,4.88,1,'tower']
];

// Tile treeClearance retains the pre-decoration rings. Keep its other
// exclusions, then account for the replacement drum and the south slabs.
// This is a placement mask, independent of door, player and camera state.
function reserveBeckman(data,art,x,z){
  const R=drumRadius,apothem=south.z,step=Math.PI/16;
  const previous=data.mask.paving,fits=data.treeFits;
  const half=south.stairWidth/2,neck=(south.neck??south.stairWidth)/2;
  const flare=south.flare??south.head;
  function occupied(u,v,pad=0){
    const a=u-x,b=v-z;
    if(Math.abs(a)>R+pad||b< -R-pad||b>south.toe+pad)return false;
    if(b>=apothem-pad&&Math.abs(a)<=(b<flare-pad?neck:half)+pad)return true;
    // Only the narrow band around the 32 sides needs a face projection.
    const rr=a*a+b*b;
    if(rr>(R+pad)*(R+pad))return false;
    if(rr<=(apothem+pad)*(apothem+pad))return true;
    const t=Math.round(Math.atan2(a,b)/step)*step;
    return a*Math.sin(t)+b*Math.cos(t)<=apothem+pad;
  }
  data.mask.paving=(u,v)=>occupied(u,v)||previous?.(u,v);
  // The custom grass banks bridge native grade and the stair slab.
  // Keep tree roots off this fill without classifying the lawn as pavement.
  data.treeFits=(u,v,r=0)=>{
    const d=Math.abs(u-x),s=v-z;
    if(s>=flare-r&&s<=south.toe+r&&d<=9.7+r&&
        s<=south.toe-.53*Math.max(0,d-half-r)+r)return false;
    return !occupied(u,v,r)&&fits(u,v,r);
  };
  // Do not sample sill terrain or construct a plan for outdoor habitat
  // queries. mapAt retains the exact chord, opening and height checks.
  art.floorMapBounds={minX:x-R,maxX:x+R,minZ:z-R,maxZ:z+R};
}

export function caltech(data,frame){
  const houses=Array.from(data.cells.values()).flatMap(cell=>cell.houses);
  for(const [name,lat,lon,area,height,levels,style] of caltechSites){
    const [x,z]=frame.position(lat,lon);
    // The tile decoder averages vertices, which biases the center of
    // irregular outlines. Match by bounds and area before decorating.
    const h=houses.find(b=>{
      if(b.part||b.lift||b.authored||b.model||b.campusArt||Math.abs(b.size/area-1)>.22||
         Math.hypot(b.x-x,b.z-z)>26)return false;
      const xs=b.rim[0].map(p=>p[0]),zs=b.rim[0].map(p=>p[1]);
      return Math.hypot((Math.min(...xs)+Math.max(...xs))/2-x,
        (Math.min(...zs)+Math.max(...zs))/2-z)<(style==='dabney'?9:5);
    });
    if(!h)continue;
    const drum=style==='drum',tower=style==='tower';
    Object.assign(h,{name,height,levels,unknown:false,tiered:true,pitched:false,
      colour:drum?ivory:tower?'#aaa69b':'#e2cea9',shape:'flat',tile:drum?ivory:'#afa697',
      campusArt:{id:'caltech-'+style,style,center:[x,z],wall:drum?auditorium:facade,roof:drum?cone:null}});
    if(style==='parsons')parsons(h,data);
    if(style==='east')baxter(h,data);
    if(style==='dabney')dabneyGarden(h,data);
    if(drum){
      beckman(h,x,z);
      reserveBeckman(data,h.campusArt,x,z);
      Object.assign(h.campusArt,{fixtures:true,drawElevation:southElevation});
    }
    if(tower){
      // Clinton, chapter 6, figs 6.2–6.3. Share the datum of the main
      // rectangle and its one-storey annex. The map centroid includes both.
      const [cx,cz]=frame.position(34.136875,-118.126137);
      const anchor=h.anchor={x:cx,z:cz};
      recessWalks(h,cx,cz);
      const rim=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>[cx+hallFrame.width/2*a,cz+hallFrame.depth/2*c]);
      const cell=Array.from(data.cells.values()).find(c=>c.houses.includes(h));
      hallLanding(h,cell);
      cell.houses.push({x:cx,z:cz,anchor,rim:[rim],size:hallFrame.width*hallFrame.depth,lift:height,height:43.9,
        levels:8,shape:'flat',tiered:true,unknown:false,colour:'#464447',tile:'#ccc5b9',
        campusArt:{id:'caltech-tower-upper',wall:upperHall,drawElevation:libraryWindows}});
    }
    if(!data.names.some(([n])=>n===name))data.names.push([name,x,z,true]);
  }
}

function auditorium(b,kit){
  if(kit.i)return;
  const clusters=mountLights(b,kit.fixtureKit,kit.wall);
  const {wall}=kit,base=kit.base-b.lift,[x,z]=b.campusArt.center;
  const radius=25.6,step=Math.PI/16;
  for(let j=0;j<32;j++){
    const angle=j*step,s=Math.sin(angle),c=Math.cos(angle);
    const {band}=surface(x+s*radius,z+c*radius,-c,s,kit);
    const half=radius*Math.tan(step/2);
    // Tapered piers, scalloped fascia and pendant clusters.
    for(let k=0;k<6;k++){
      const w=.29+k*.056;
      band(half,base+(k+.5)*(wall-base)/6,0,w,(wall-base)/6+.01,w,ivory);
    }
    for(let k=0;k<10;k++){
      const a=((k+.5)/5-1)*half,h=.48+1.9*(1-Math.sqrt(1-(a/half)**2));
      band(a,wall-h/2,0,half/5+.01,h,.48,ivory);
    }
    band(0,wall-.13,-1.42,half*2,.26,3.6,ivory);
    if(j===0)continue; // The south elevation owns the whole entrance bay.
    if(j%8===0){
      // Cardinal recesses sit just outside the existing solid drum.
      band(0,base+5.8,-2.04,4.65,11.6,.18,'#302d36');
      for(const a of [-2.23,-.75,.75,2.23])band(a,base+5.8,-1.92,.095,11.6,.13,bronze);
      for(const y of [3.1,7.5,11.6])band(0,base+y,-1.9,4.65,.12,.15,stone);
    }else{
      if(clusters?.has(j))continue;
      band(0,wall-3.5,-1,.05,6.5,.05,bronze);
      for(const a of [-.22,0,.22])band(a,wall-6.8+Math.abs(a),-1,.32,.38,.32,bronze);
    }
  }
}

function cone(b,top,{tri,box}){
  const [x,z]=b.campusArt.center,r=26.15,rise=8.4;
  const at=i=>[x+r*Math.sin(i*Math.PI/64),top,z+r*Math.cos(i*Math.PI/64)];
  for(let i=0;i<128;i++)tri(at(i),at(i+1),[x,top+rise,z],i%4?'#faf4e6':'#e6ddca',true);
  box(x,top+rise+1,z,.13,2,.13,0,bronze);
  for(const y of [.45,1.36])box(x,top+rise+y,z,.56,.55,.56,.78,bronze);
  return {x,z,w:r,d:r,yaw:0,top:top+rise,height:(a,c)=>top+rise*Math.max(0,1-Math.hypot(a-x,c-z)/r)};
}

function facade(b,kit){
  const {x,z,u,v,l,base,wall}=kit;
  if(l<.6)return;
  const {band,arch}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const {style}=b.campusArt,tower=style==='tower',historic=style==='parsons'||style==='dabney';
  if(tower)coveredWalk(b,kit);
  const trim=historic?'#ad6041':ivory;
  band(l/2,wall-.24,.06,l,.48,.47,trim);
  band(l/2,base+.36,.05,l,.72,.19,stone);
  if(l<3)return;
  const bays=Math.max(1,Math.round(l/(tower?3:historic?4.3:4.8))),w=l/bays;
  const floor=(wall-base-.55)/b.levels;
  for(let j=0;j<bays;j++){
    const a=(j+.5)*w;
    if(tower){
      band(a,base+2.22,.08,w-.36,4.12,.2,shadow);
      band(j*w+.1,base+2.28,.16,.29,4.56,.42,ivory);
      band(a,base+3.28,.21,w,.09,.11,bronze);
      continue;
    }
    if(!historic)band(j*w+.18,(base+wall)/2,.16,.36,wall-base,.42,ivory);
    for(let k=0;k<b.levels;k++){
      const y=base+k*floor;
      if(historic&&!k){
        arch(a,y+.32,y+2.5,w*.31,.23,.1,shadow);
        continue;
      }
      const span=w*(historic?.51:style==='east'?.77:.67);
      band(a,y+floor*.54,.08,span,floor*.5,.18,shadow);
      band(a,y+floor*.54,.2,.09,floor*.5,.11,bronze);
      band(a,y+floor*.27,.17,span+.3,.16,.44,stone);
      if(!historic)band(a,y+floor*.82,.28,w-.32,.22,.73,ivory);
    }
  }
}

// https://thesis.caltech.edu/1894/8/thesis_CLINTON_Chptr6.pdf
// Structural dimensions in metres. Panel subdivisions and colours estimated.
function upperHall(b,kit){
  const {x,z,u,v,l,base,wall}=kit;
  const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  if(Math.abs(v-z)>Math.abs(u-x)){
    // Granite ends with projecting white spine and corner returns.
    for(const a of [.15,l-.15])band(a,(base+wall)/2,.11,.36,wall-base,.48,ivory);
    band(l/2,(base+wall)/2,.44,4.1,wall-base,.94,ivory);
    for(let k=1;k<9;k++)band(l/2,base+4.27*k,.04,l,.07,.12,'#686262');
  }else{
    const pitch=l/15;
    for(let j=0;j<=15;j++){
      band(j*pitch,base+17.08,.15,j%5?.16:.31,34.16,.51,ivory);
    }
    for(let k=0;k<(kit.lookout?7:8);k++){
      const y=base+4.27*k;
      band(l/2,y+.95,.14,l,1.9,.43,'#e3ddd0');
      band(l/2,y+1.93,.21,l,.15,.55,ivory);
    }
    band(l/2,wall-2.44,.12,l,4.88,.43,'#e3ddd0');
  }
  band(l/2,wall-.12,.15,l+.2,.24,.55,ivory);
}

// Library accessibility guide and ninth-floor sheet 67021515. Only
// this level has a verified north/south view. Retain the lower shell.
// Frame spacing, glass optics and finishes are provisional.
function libraryWindows(b,kit){
  const {x,z,u,v,l,base,top,box}=kit;
  if(Math.abs(v-z)>.01||Math.abs(l-hallFrame.width)>.05||top-base<38)return false;
  const cx=(x+u)/2,north=u>x,side=north?'north':'south';
  const level=base-b.lift+hall9.y,head=level+4.27;
  box(cx,(base+level)/2,z,l,level-base,.16,0,b.colour);
  box(cx,(head+top)/2,z,l,top-head,.16,0,b.colour);
  upperHall(b,{...kit,wall:top,lookout:true});
  lookoutWindows(kit,cx,level,side);
  // One slab pair and elevator core shared by both elevations. Leave
  // daylight paths through the reading area on either side of the core.
  if(north){
    lookoutRoom(kit,cx,b.z,level);
    for(const y of [level-.1,head+.1])box(cx,y,b.z,l,.2,hallFrame.depth,0,'#dbd3c5');
    box(cx,level+2.135,b.z,hallFrame.coreWidth,4.27,hallFrame.coreDepth,0,'#b6ac9d');
    // Closed landing leaves only. The core is not a transport trigger.
    for(const lift of hall9.lifts)for(const j of [-1,1])
      box(cx+lift.x-.025,level+1.1,b.z+lift.z+j*lift.width/4,
        .05,2.2,lift.width/2-.014,0,j<0?'#757879':'#949793');
  }
  return true;
}

// Caltech auditorium gallery, south view at dusk. The upper slatted
// screen and spandrel are opaque. Two recessed glass lights share the
// aperture over the walkable doorway. Optical properties are estimated.
function southElevation(b,kit){
  const {x,z,u,v,l,base,top,T,parent,box}=kit;
  const {door}=b.campusArt,cx=(x+u)/2,cz=(z+v)/2;
  if(Math.hypot(cx-door.x,cz-door.z)>.05||Math.abs(z-v)>.01||l<4||top-base<6)return false;
  const head=base+4.62,sill=base+.17,opening=l-.4;
  function piece(a,lo,hi,w,d,material,depth=0){
    box(cx+a,(lo+hi)/2,cz+depth,w,hi-lo,d,0,material);
  }
  for(const side of [-1,1])piece(side*(l/2-.1),base,top,.2,.42,ivory);
  piece(0,base,sill,opening,.34,bronze);
  piece(0,head,head+.8,opening,.32,walnutDoor);
  piece(0,head+.8,top,opening,.22,walnutDoor,-.12);
  for(let i=-8;i<=8;i++)piece(i*opening/18,head+.8,top-.12,.066,.15,bronze);
  for(const a of [-(opening-.08)/2,0,(opening-.08)/2])
    piece(a,sill,head,.08,.23,'#403132');
  const width=opening/2-.12;
  const geo=new T.PlaneGeometry(width,head-sill);
  const mat=new T.MeshBasicMaterial({color:'#494655',side:T.DoubleSide,
    transparent:true,opacity:.34,depthWrite:false});
  mat.forceSinglePass=true;
  const mesh=new T.InstancedMesh(geo,mat,2);
  mesh.name='Beckman Auditorium · south transom';
  mesh.userData.components=['west','east'].map((side,i)=>{
    mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(cx+(2*i-1)*(opening/4-.02),(head+sill)/2,cz-.05));
    return {id:'caltech-drum/south/transom/'+side,glass:true,lightSource:false};
  });
  mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});
  parent.add(mesh);
  // Four independently posed leaves, sharing their poses with the solids.
  const art=b.campusArt,floor=base-b.lift+art.level,h=base-floor;
  if(Number.isFinite(h)&&h>1.9&&art.southLeaves){
    const w=southBank.leaf;
    const paneGeo=new T.PlaneGeometry(w-.1,h-.16);
    const panels=new T.InstancedMesh(paneGeo,mat,4);
    const frameGeo=new T.BoxGeometry(),trim=new T.MeshLambertMaterial({color:0x999998});
    const frames=new T.InstancedMesh(frameGeo,trim,24);
    panels.name='Beckman · south glass pairs';
    frames.name='Beckman · south frames and pulls';
    panels.userData.components=art.southLeaves.map(l=>({id:l.id,glass:true,lightSource:false,estimated:true}));
    frames.userData.components=Array.from({length:24},(_,i)=>({
      id:art.southLeaves[Math.floor(i/6)].id+'/trim/'+i%6,glass:false,lightSource:false
    }));
    const pose=new T.Object3D();
    function update(){
      for(const [i,l] of art.southLeaves.entries()){
        const {x,z,c,s}=l.q;
        pose.rotation.y=l.angle;
        pose.position.set(cx+x,floor+h/2,cz+z-south.z);
        pose.scale.set(1,1,1);pose.updateMatrix();
        panels.setMatrixAt(i,pose.matrix);
        let n=i*6;
        function rail(u,y,v,width,height,d){
          pose.position.set(cx+x+c*u+s*v,floor+y,cz+z-south.z-s*u+c*v);
          pose.scale.set(width,height,d);pose.updateMatrix();frames.setMatrixAt(n++,pose.matrix);
        }
        for(const k of [-1,1]){
          rail(k*(w-.05)/2,h/2,0,.05,h-.16,.075);
          rail(0,h/2+k*(h-.08)/2,0,w,.08,.075);
          rail(-l.side*(w/2-.095),1.1,k*.036,.032,.39,.072);
        }
      }
      panels.instanceMatrix.needsUpdate=frames.instanceMatrix.needsUpdate=true;
    }
    art.paintSouth=update;update();
    for(const m of [panels,frames]){
      m.boundingSphere=new T.Sphere(new T.Vector3(cx,floor+h/2,cz),opening+h);
      parent.add(m);
    }
    panels.addEventListener('dispose',()=>{
      if(art.paintSouth===update)art.paintSouth=null;
      paneGeo.dispose();
    });
    frames.addEventListener('dispose',()=>{frameGeo.dispose();trim.dispose()});
  }
  return true;
}
