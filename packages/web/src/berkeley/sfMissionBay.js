// Mission Bay • original architectural studies. Footprints © OpenStreetMap
// contributors (ODbL). Keep the streamed shells, grade, paths and roof collision.
// https://www.openstreetmap.org/way/579646390  (38.1 m)
// https://www.openstreetmap.org/node/7101767056  (West Entrance)
// https://www.openstreetmap.org/way/27369503  (25 m, eight levels)
// https://www.walterpmoore.com/news/complexity-at-chase-center
// https://mgmcgrath.com/projects/chase-center-arena/
// https://news.samsung.com/us/samsung-golden-state-warriors-nba-led-scoreboard-chase-center/
// https://azusa.granicus.com/MetaViewer.php?clip_id=1414&meta_id=104574&view_id=5#page=54
// https://www.landscapeforms.com/ideas/chase-center
// https://www.archpaper.com/2021/03/iwamotoscott-cellular-origami-3rd-street-garage-facade/
// https://www.hohbach-lewin.com/ucsf-third-st-parking-garage-facade/
// Folds, colours, mullion spacing and movable furniture positions are estimates.
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {winding} from './shops.js';
import {box as solid} from '../mechanics/climb/solids.js';

const silver='#d6e0e3',lip='#f2f4ee',ink='#203644',glass='#366071';
const arena=[37.76789,-122.38742],west=[37.7679855,-122.388283];
const corners=[[37.7686292,-122.3899138],[37.7686539,-122.3894843],
  [37.7679754,-122.389422],[37.7679507,-122.3898513]];
function nearest(ring,x,z){
  let hit={distance:Infinity};
  ring.forEach(([a,c],i)=>{
    const [u,v]=ring[(i+1)%ring.length],dx=u-a,dz=v-c;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1)));
    const px=a+t*dx,pz=c+t*dz,distance=Math.hypot(x-px,z-pz);
    if(distance<hit.distance)hit={distance,i,x:px,z:pz};
  });
  return hit;
}
function side(b,kit){
  let {x,z,u,v,l}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l;
  return {x,z,u,v,dx,dz,...surface(x,z,dx,dz,kit)};
}

export function apply(data,frame,key,i,j){
  if(j!==6333||(i!==2621&&i!==2622))return;
  if(i===2621)koret(data,frame,key);
  const [cx,cz]=frame.position(...arena),[wx,wz]=frame.position(...west);
  const garage=corners.map(p=>frame.position(...p));
  const [gx,gz]=frame.position(37.76830,-122.38967);
  // The arena straddles the tile divide. Accept an intact outline or a clipped
  // arc with multiple independent surveyed points, never an office at the plaza.
  const witnesses=[[37.7674712,-122.3881888],[37.7682516,-122.3881064],
    [37.7677528,-122.3882841],[37.7685848,-122.3870511],
    [37.7672789,-122.3867208],[37.7677437,-122.3865279],
    [37.7685457,-122.3868974]].map(p=>frame.position(...p));
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.model||h.lift||h.part||h.authored||h.campusArt||h.profile||h.rim?.length!==1)continue;
    const r=h.rim[0];
    if(i===2621&&Math.hypot(h.x-gx,h.z-gz)<15&&h.size>2400&&h.size<3400&&
       garage.every(([x,z])=>nearest(r,x,z).distance<2.2)){
      const sign=winding(r),streetEdges=new Set();
      r.forEach(([x,z],n)=>{
        const [u,v]=r[(n+1)%r.length];
        if(sign*(v-z)>.94*Math.hypot(u-x,v-z)&&(x+u)/2>gx+12)streetEdges.add(n);
      });
      if(!streetEdges.size)continue;
      Object.assign(h,{height:25,levels:8,unknown:false,tiered:true,pitched:false,shape:'flat',
        colour:'#717e82',campusArt:{wall:garageWall,reverse:sign<0,streetEdges}});
      continue;
    }
    if(h.size<4300||h.size>25000||r.length<8||Math.hypot(h.x-cx,h.z-cz)>65)continue;
    if(witnesses.filter(([x,z])=>nearest(r,x,z).distance<3).length<3)continue;
    const entry=nearest(r,wx,wz),portal=entry.distance<3;
    const art={wall:arenaWall,reverse:winding(r)<0,cx,cz,wx,wz,portal};
    if(portal){
      h.anchor={x:entry.x,z:entry.z};
      Object.assign(art,{edge:entry.i,entryId:'sf-mission-bay-west',approach:17,pitch:-.18});
      // West Plaza, conservative inner apron estimated from the mapped
      // entrance and the two seat banks in addPlaza. Stay east of the
      // Gatehouse and leave the shops and interior to their own floor plans.
      art.outdoorTitleAt=(x,z,feet)=>{
        const dx=x-wx,dz=z-wz
        if(!Number.isFinite(art.sill)||Math.abs(feet-art.sill)>1.5)return
        if(dx< -23||dx>-.45||Math.abs(dz)>15||dx*.952+dz*.305>-.35)return
        return 'Thrive City · West Plaza'
      }
      // Only the tile containing the mapped entrance owns the street furniture.
      if(i===2621)addPlaza(data,key,wx,wz);
    }
    Object.assign(h,{name:'Chase Center',height:38.1,unknown:false,tiered:true,pitched:false,
      shape:'flat',tile:'#c9cfd0',colour:ink,campusArt:art});
  }
}

// Continuous courses vary in elevation around the bowl. Use radial offsets at
// shared endpoints so a changing tangent never opens a slit between panels.
function arenaWall(b,kit){
  const {base,wall,l,i,quad,courtyard}=kit;
  if(courtyard||l<.08)return;
  const {x,z,u,v,dx,dz,p}=side(b,kit);
  const {cx,cz,wx,wz,edge,portal}=b.campusArt;
  if(portal&&i===edge)b.campusArt.sill=base;
  const X=(x+u)/2-cx,Z=(z+v)/2-cz;
  if(Math.hypot(X,Z)<48&&l>65)return; // clipped interior chord
  const H=wall-base,westFace=X< -46&&Math.abs(Z+7)<33;
  const atrium=westFace||(X>48&&Math.abs(Z)<31);
  const top=atrium?15.1:7.6;
  const bays=Math.max(1,Math.round(l/(atrium?1.92:3.15)));
  const strip=(a,c,y,h,d,t)=>quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  const pane=['#35596b','#416e7b','#304e61','#497482'];
  for(let n=0;n<bays;n++){
    const a=n*l/bays,c=(n+1)*l/bays;
    strip(a,c,base,top,.055,pane[(n+3*i)%4]);
    strip(a,Math.min(c,a+.086),base,top,.135,silver);
    if(atrium)strip(a,c,base+3.38,.27,.12,ink);
  }
  for(const y of atrium?[3.2,6.8,10.4,14.2]:[3.2,7.4])strip(0,l,base+y,.105,.15,silver);
  // Broad white ribbons, shadow reveals and blue glass between folds.
  function profile(a,c){
    const rx=a-cx,rz=c-cz,r=Math.hypot(rx,rz)||1;
    const theta=Math.atan2(rz,rx),s=Math.cos(theta)**2;
    const lower=8.1+7.3*s+1.35*Math.sin(2*theta);
    const upper=H-6.8+2.1*Math.sin(theta+.48);
    return [[lower,.18],[lower+.56,.94],[lower+1.08,1.02],
      [lower+1.23,.64],[upper-3.85,1.48],[upper-3.56,.78],
      [upper-1.08,.78],[upper-.92,1.55],[upper+.08,1.58],
      [H-.82,.67],[H-.25,.76],[H,.02]].map(([h,d])=>[a+d*rx/r,base+h,c+d*rz/r]);
  }
  const left=profile(x,z),right=profile(u,v);
  const palette=['#637888',lip,'#596a79',silver,'#8796a1',glass,'#8ba1ae',lip,'#e7eceb',lip,silver];
  for(let n=0;n<palette.length;n++)quad(left[n],left[n+1],right[n+1],right[n],palette[n]);
  if(!portal||!westFace)return;
  // One flat 74 by 42 foot display across the curved segmented shell.
  // Its continuous rear case sits below the upper reveal. Original dusk art.
  if(i===edge){
    const screen=surface(wx,wz,.305,-.952,kit);
    screen.band(0,base+21.82,2.06,23.24,13.44,.55,ink);
    screen.band(0,base+21.82,2.37,22.56,12.8,.10,'#163654');
    const pixel=(s,t,y,h,d,col)=>{
      const q=screen.p;
      quad(q(s,base+y,d),q(s,base+y+h,d),q(t,base+y+h,d),q(t,base+y,d),col);
    };
    for(let k=0;k<32;k++){
      const lo=-11.28+k*.705,wave=1.5*Math.sin(k*.22);
      pixel(lo,lo+.705,16.25,3.9+wave,2.46,'#268eab');
      pixel(lo,lo+.705,20.62+wave,.17,2.48,'#a4e1df');
      if(k>=15&&k<25){
        const r=Math.sqrt(25-(k-19.5)**2)*.68;
        pixel(lo,lo+.705,23.5-r,2*r,2.51,'#ffc367');
      }
    }
    // Recessed supports terminate well above the public threshold.
    for(const a of [-8,0,8])screen.band(a,base+21.82,.5,.64,12.6,3.1,'#546977');
  }
  const local=(a,c)=>(a-wx)*.305-(c-wz)*.952;
  const a=local(x,z),c=local(u,v);
  if(c-a>.04){
    const slice=(s,t,y,h,d,col)=>{
      const lo=Math.max(s,a),hi=Math.min(t,c);
      if(hi>lo)strip(l*(lo-a)/(c-a),l*(hi-a)/(c-a),base+y,h,d,col);
    };
    slice(-10,10,3.72,.36,.74,silver);
    for(let k=-4;k<=4;k++){
      const d=k*2.12;
      slice(d-.99,d+.99,.06,3.12,.21,ink);
      slice(d-.91,d+.91,.16,2.85,.25,'#294451');
      slice(d-.045,d+.045,.15,2.9,.29,silver);
    }
  }
  if(i===edge)b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:2,primary:true});
}

// A reduced set of silver petals in vertical chains. The open waist exposes
// the charcoal slab faces, with alternating creases catching opposite light.
function garageWall(b,kit){
  const {l,wall,base,quad,tri,courtyard}=kit;
  if(courtyard||l<.5)return;
  const {p,band}=side(b,kit),m=l/2,H=wall-base;
  const clear=3.5,dy=(H-clear)/14,n=Math.max(1,Math.round(l/1.78)),pitch=l/n;
  quad(p(0,base,.05),p(0,wall,.05),p(l,wall,.05),p(l,base,.05),ink);
  for(let row=0;row<=7;row++)
    band(m,base+clear+2*row*dy-.14,.16,l,.26,.21,'#82919a');
  for(let j=0;j<n;j++){
    const a=pitch*(j+.5),w=.47*pitch;
    if(j%3===0)band(a,base+1.75,.19,.23,3.5,.32,'#a9a8a0');
    for(let row=0;row<14;row++){
      const y=base+clear+(row+.5)*dy,half=dy*.49;
      const k=Math.sin(.33*j+.55*row),ridge=.54+.20*k;
      const top=p(a,y+half,.33),bottom=p(a,y-half,.33);
      const L=p(a-w,y+half*.34,.31),R=p(a+w,y-half*.34,.31);
      const joint=p(a+w*.24*k,y,ridge);
      const bright=(j+row)%2===0;
      tri(bottom,L,joint,bright?'#889da8':'#b5c3ca');
      tri(L,top,joint,bright?silver:'#a5b4bc');
      tri(top,R,joint,bright?lip:'#d0d9d8');
      tri(R,bottom,joint,bright?'#b4c5cb':'#80949f');
    }
  }
}

function addPlaza(data,key,x,z){
  const k=key(x,z);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],trees:[],rails:[],sites:[]});
  const cell=data.cells.get(k);
  if(cell.sites.some(s=>s.draw===plaza))return;
  // Keep a wide central event aisle. Skip furnishings near mapped travel lanes,
  // tree trunks, existing seats or a building edge. Never move those features.
  const seats=[];
  for(const side of [-1,1]){
    const a=x-15,c=z+side*13;
    let free=true;
    for(const part of data.cells.values()){
      if(part.trees.some(([u,v])=>Math.hypot(u-a,v-c)<3.5)||
         part.sites.some(s=>Math.hypot(s.x-a,s.z-c)<4)||
         part.houses.some(h=>Math.hypot(h.x-a,h.z-c)<100&&nearest(h.rim[0],a,c).distance<3)){
        free=false;break;
      }
      for(const [u,v,dx,dz,w] of part.roads){
        const t=Math.min(.5,Math.max(-.5,((a-u)*dx+(c-v)*dz)/(dx*dx+dz*dz||1)));
        if(Math.hypot(a-u-t*dx,c-v-t*dz)<w/2+2.5){free=false;break}
      }
      if(!free)break;
    }
    if(free)seats.push([a,c,side]);
  }
  cell.sites.push({kind:'monument',x,z,draw:plaza,seats});
}

function plaza({x,z,seats},ground,{box,quad},store,offset){
  // Pale jointed threshold and two dark inset courses, all at sampled grade.
  // Stop well before the authored Gatehouse to the west.
  const point=(a,c)=>{
    const u=x-a,v=z+c;
    return [u,ground(u,v)+.074,v];
  };
  for(let j=0;j<10;j++)for(let k=0;k<12;k++){
    const a=3.8+j*1.78,c=-9+k*1.5;
    const q=[point(a,c),point(a+1.76,c),point(a+1.76,c+1.48),point(a,c+1.48)];
    if(q.every(v=>Number.isFinite(v[1])))quad(...q,k===1||k===10?'#929c9e':
      ['#c4c1b8','#d1cec6','#c9c7c1'][(j+2*k)%3]);
  }
  for(const [a,c,s] of seats){
    const y=ground(a,c);
    if(!Number.isFinite(y)||Math.abs(ground(a+2,c)-ground(a-2,c))>.26)continue;
    box(a,y+.24,c,3.9,.47,.83,0,'#78838a');
    for(let j=0;j<6;j++)box(a,y+.5,c-s*(.41-j*.102),4.08,.08,.087,0,
      ['#9b5937','#bc7f50','#af7143'][j%3]);
    box(a,y+.43,c+s*.44,3.84,.93,.61,0,silver);
    box(a,y+.90,c+s*.44,3.64,.06,.50,0,'#534839');
    for(let j=0;j<13;j++){
      const h=.24+.11*Math.sin(j*2.4);
      box(a+(j-6)*.27,y+.93+h/2,c+s*.44,.28,h,.32,0,j%2?'#647852':'#829161');
    }
    if(store){
      store.add(solid(offset.x+a,offset.z+c,2.04,.43,0,offset.y+y-.05,offset.y+y+.54,'thing'));
      store.add(solid(offset.x+a,offset.z+c+s*.46,1.92,.30,0,offset.y+y-.05,offset.y+y+.96,'thing'));
    }
  }
}


// UCSF Mission Bay. OSM ways below, corner positions in lat/lon (ODbL).
// UC Regents building reference photos pp. 7, 9–10 for Rock, Genentech and Byers:
// https://www.ucop.edu/design-construction-services/design-matters/ucsf_neurosci_bldg19a.pdf
// https://www.som.com/projects/ucsf-sandler-neurosciences-center/
// https://wrnsstudio.com/projects/mission-hall-at-ucsf/
// https://www.rsconstruction.com/media/2162/rs-hooked_spring-2015_web.pdf#page=16
// Partial street elevations. Retain mapped envelopes. The divisions, projection
// depths and finish colours interpret the photographs, not measured survey data.
const labs=[
  // Rock Hall, 1550 Fourth. Quad and Fourth, stepping back at the jog.
  [84808582,'Rock Hall',rockHall,5,[
    [37.7695501,-122.3917086],[37.7695735,-122.3912589],
    [37.7687998,-122.3911313],[37.7687761,-122.3915864]],
    (nx,nz)=>nz>.94||nx>.94],
  // 675 Nelson Rising Lane. Recessed southeast garden and south return.
  [135103715,'Sandler Neurosciences Center',sandler,5,[
    [37.7695344,-122.3918034],[37.769483,-122.3926333],
    [37.7687297,-122.3925627],[37.7688251,-122.3921189]],
    (nx,nz)=>nz>.48||nx>.91],
  // 1700 Fourth. No decoration along the Genentech party wall.
  [135103710,'Byers Hall',byers,5,[
    [37.7676118,-122.3915982],[37.7677142,-122.3910513],
    [37.7670978,-122.3909928],[37.7670702,-122.3914585]],
    (nx,nz)=>nz<-.94||nx>.94],
  // Genentech Hall, 600 16th. Two wings either side of the quad recess.
  [135103725,'Genentech Hall',genentech,5,[
    [37.7675606,-122.393112],[37.7676371,-122.3920422],
    [37.7674372,-122.3916242],[37.7669356,-122.3924208]],
    (nx,nz)=>nz<-.93||nz>.93],
  // Mission Hall, 500 16th. Fourth Street and the stepped south elevation.
  [255652151,'Mission Hall',missionHall,6,[
    [37.7670855,-122.3907172],[37.7671053,-122.3903615],
    [37.7677554,-122.3899079],[37.7677072,-122.3907727]],
    (nx,nz)=>nx<-.94||nz>.94]
];

function koret(data,frame,key){
  const [qx,qz]=frame.position(37.768166,-122.39187);
  const candidates=labs.map(([id,name,wall,rows,coords,face])=>
    ({id,name,wall,rows,points:coords.map(q=>frame.position(...q)),face}));
  const matched=new Set();
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.abs(h.x-qx)>170||Math.abs(h.z-qz)>150||h.size<1600||
       h.part||h.lift||h.campusArt||h.model||h.authored||h.profile||h.rim?.length!==1)continue;
    const ring=h.rim[0];
    const lab=candidates.find(t=>!matched.has(t.id)&&t.points.every(([x,z])=>
      ring.some(([u,v])=>Math.hypot(u-x,v-z)<2.2)));
    if(!lab)continue;
    const sign=winding(ring),streetEdges=new Set();
    const entry=h.anchor?nearest(ring,h.anchor.x,h.anchor.z).i:-1;
    ring.forEach(([x,z],n)=>{
      const [u,v]=ring[(n+1)%ring.length],l=Math.hypot(u-x,v-z);
      if(n!==entry&&l>6&&lab.face(sign*(v-z)/l,sign*(x-u)/l))streetEdges.add(n);
    });
    if(!streetEdges.size)continue;
    matched.add(lab.id);
    h.name ||= lab.name;
    h.campusArt={wall:lab.wall,streetEdges,reverse:sign<0,rows:lab.rows};
  }
  if(matched.size>=2)quadSeats(data,frame,key);
}

function elevation(b,kit){
  const {l,base,wall,quad}=kit,{p,band,dx,dz}=side(b,kit);
  const h=wall-base;
  const plane=(a,c,lo,hi,d,t)=>quad(p(a,lo,d),p(a,hi,d),p(c,hi,d),p(c,lo,d),t);
  const run=(y,t,d,col)=>plane(0,l,y,y+t,d,col);
  return {p,band,dx,dz,h,plane,run};
}

function rockHall(b,kit){
  const {l,base,wall}=kit,{plane,run,band,h,dx}=elevation(b,kit);
  const stone='#ded9c8',step=h/5,span=Math.min(10,l*.28);
  // The south face runs east to west. The Fourth St return runs south.
  const south=dx<-.9,corner=south?0:l-span;
  const start=south?span:0,end=south?l:l-span;
  const count=Math.max(1,Math.round((end-start)/4.25)),w=(end-start)/count;
  run(base,h,.036,stone);
  plane(corner,corner+span,base,wall-.8,.13,'#42717a');
  for(let k=0;k<=5;k++)band(corner+span*k/5,base+h*.5,.22,.095,h,.17,lip);
  for(let j=0;j<5;j++){
    const y=base+j*step;
    plane(corner,corner+span,y,y+.33,.21,silver);
    for(let k=0;k<count;k++){
      const x=start+k*w;
      plane(x+.33,x+w-.33,y+.20*step,y+.87*step,.095,'#445e68');
      plane(x+w*.48,x+w*.52,y+.20*step,y+.87*step,.15,silver);
    }
  }
  run(wall-.89,.8,.29,'#835e45');
  band(l/2,wall-.07,.29,l,.14,.42,silver);
}

function sandler(b,kit){
  const {l,base,wall,quad}=kit,{p,h,run}=elevation(b,kit);
  const n=Math.max(4,Math.ceil(l/1.65)),step=h/5;
  // A shallow curtain wall bow sits on each mapped chord. Both ends die
  // into the shell at the same depth. Preserve the cut-in garden below.
  const q=(k,y,d)=>p(l*k/n,y,.12+d+.63*Math.sin(Math.PI*k/n));
  run(base,step,.05,ink);
  for(let k=0;k<n;k++){
    const face=(lo,hi,d,col)=>quad(q(k,lo,d),q(k,hi,d),q(k+1,hi,d),q(k+1,lo,d),col);
    face(base+step,wall,0,['#487481','#517987','#3d6878'][k%3]);
    for(let j=1;j<5;j++)face(base+j*step,base+j*step+.53,.05,'#263f50');
    face(wall-.32,wall,.09,lip);
    quad(q(k,base+step,.07),q(k,wall,.07),q(k+.054,wall,.07),q(k+.054,base+step,.07),silver);
    quad(p(l*k/n,base+step,0),q(k,base+step,0),q(k+1,base+step,0),p(l*(k+1)/n,base+step,0),'#97a6aa');
  }
}

function byers(b,kit){
  const {base,l,wall}=kit,{run,plane,h,band}=elevation(b,kit);
  const w=l/Math.max(2,Math.round(l/5.2)),step=h/5;
  run(base,h,.045,'#d0cfc6');
  for(let j=0;j<5;j++){
    const y=base+j*step;
    run(y+step*.16,step*.72,.09,'#263e48');
    run(y+step*.23,step*.56,.12,'#436976');
    for(let x=w/2;x<l;x+=w)plane(x-.047,x+.047,y+step*.23,y+step*.79,.17,silver);
  }
  for(let x=w;x<l-.3;x+=w)band(x,base+h/2,.24,.32,h,.32,'#e3e2d9');
  band(l/2,wall-.33,.26,l,.45,.36,silver);
}

function genentech(b,kit){
  const {l,base,wall}=kit,{run,plane,h,band,dx}=elevation(b,kit);
  const n=Math.max(1,Math.round(l/6.6)),w=l/n,step=h/5;
  const quadSide=dx>.9;
  run(base,h,.04,'#d9d4c4');
  for(let j=0;j<5;j++){
    const y=base+j*step;
    for(let k=0;k<n;k++){
      const a=w*k,pier=quadSide ? .2:.55;
      plane(a+pier,a+w-pier,y+step*.16,y+step*.82,.105,quadSide?'#42676f':'#354f5f');
      for(const f of [.34,.66])plane(a+w*f-.05,a+w*f+.05,y+step*.16,y+step*.82,.17,silver);
    }
    band(l/2,y+.83*step,.21,l,.18,.4,'#abb3b1');
  }
  // A vented parapet suggests mechanical screening without placing rooftop
  // equipment at unknown locations or changing the walkable cap.
  for(let j=0;j<4;j++)run(wall-.76+j*.18,.10,.24,'#778789');
}

function missionHall(b,kit){
  const {l,base}=kit,{h,run,plane,band,dx}=elevation(b,kit);
  const south=dx<-.9,n=Math.max(2,Math.round(l/(south?2.12:1.79))),w=l/n,step=h/6;
  run(base,h,.04,'#e5e3dc');
  for(let k=0;k<n;k++){
    const a=w*k,accent=(k%11===3||k%11===4);
    for(let j=0;j<6;j++){
      const y=base+j*step;
      plane(a+.17,a+w-.17,y+.18,y+step-.15,.10,'#304754');
      plane(a+.17,a+w-.17,y+.18,y+step*.28,.15,'#59646a');
    }
    band(a+.095,base+h/2,.24,.19,h,south ? .42:.31,lip);
    if(accent&&k+1<n&&k%11===3){
      for(const x of [a+.1,a+2*w-.1])band(x,base+step*3,.38,.19,step*4,.32,'#c65332');
      for(const j of [1,5])band(a+w,base+step*j,.38,w*2,.19,.32,'#da693e');
    }
  }
}

// South line of backrest bench nodes along Koret Quad (OSM way 84821725).
// 2337695234–37, 5242, 5243, 5238–41. Ordinary seating only. The slats and
// colour are an original interpretation. No sculptural furniture is copied.
function quadSeats(data,frame,key){
  const row=[[37.7677534,-122.3925109],[37.7677588,-122.3924409],
    [37.7677659,-122.3923641],[37.7677686,-122.3922941],
    [37.7677721,-122.392223],[37.7677775,-122.3921507],
    [37.7677775,-122.3920784],[37.7677846,-122.3920016],
    [37.7677873,-122.3919328],[37.7677927,-122.3918593]].map(q=>frame.position(...q));
  const parts=[...new Set(row.map(([x,z])=>data.cells.get(key(x,z))).filter(Boolean))];
  const [x0,z0]=row[0],[x1,z1]=row.at(-1);
  const yaw=-Math.atan2(z1-z0,x1-x0);
  outer:for(const [x,z] of row){
    const cell=data.cells.get(key(x,z));
    if(!cell)continue;
    for(const part of parts){
      if(part.sites.some(s=>Math.hypot(s.x-x,s.z-z)<2.25)||
         part.trees.some(([a,c])=>Math.hypot(a-x,c-z)<1.55))continue outer;
      for(const [a,c,dx,dz,w] of part.roads){
        const t=Math.max(-.5,Math.min(.5,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1)));
        if(Math.hypot(x-a-t*dx,z-c-t*dz)<w/2+.83)continue outer;
      }
    }
    cell.sites.push({kind:'monument',type:'bench',x,z,yaw,draw:lawnSeat});
  }
}
function lawnSeat({x,z,yaw},ground,{box},store,offset){
  const y=ground(x,z);
  if(!Number.isFinite(y)||Math.abs(ground(x-1,z)-ground(x+1,z))>.14)return;
  const {band}=surface(x,z,Math.cos(yaw),-Math.sin(yaw),{box});
  for(const a of [-.73,.73]){
    band(a,y+.19,0,.11,.46,.47,'#424f51');
    band(a,y+.63,-.24,.07,.59,.075,'#424f51');
  }
  for(let j=0;j<4;j++)band(0,y+.45,.22-.13*j,1.94,.078,.115,j%2?'#966545':'#aa7751');
  for(let j=0;j<3;j++)band(0,y+.62+.13*j,-.20,1.94,.108,.07,'#a37350');
  if(store){
    store.add(solid(offset.x+x,offset.z+z,.97,.28,yaw,offset.y+y-.035,offset.y+y+.49,'thing'));
    store.add(solid(offset.x+x+.21*Math.sin(yaw),offset.z+z+.21*Math.cos(yaw),
      .97,.05,yaw,offset.y+y+.48,offset.y+y+.94,'thing'));
  }
}
