import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {CanvasTexture,RepeatWrapping,Float32BufferAttribute} from 'three';
import {starrPlans,starrEntryFit,starrCounter,starrDeck,starrPerimeter,reveals,north,bankWest,bankEast,liftFace,roof,heights} from './starrPlan.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {starrBridgeDetail} from './starrBridgeDetail.js';
// C.V. Starr East Asian Library. South elevation and close-ups of the bronze
// screens and east entry: www.ruthchek.com/projects/uc-berkeley-cv-starr-east-asian-library
// Use one static batch with the rest of campus, including the grille linework.
// Campus paths 210/211 and 1016/1015/0 run south along the east
// elevation. Distances are projected onto that axis. Street View shows
// fourteen risers, a cross landing, then three more next to the seat.
// Fit the existing riser to the survey grade at the bottom (-8.2 m).
const half=5.7,riser=.153;
const flights=[
  {start:10.3,end:15,count:14,left:2.6,right:9.4,rails:[2.76,4.1,9.18]},
  {start:19,end:20.05,count:3,left:.8,right:5.8,rails:[1.04]}
];
const deck=-8.2+17*riser,midDeck=deck-14*riser;
// The south steps reach the lower court. The public L3 threshold is
// one storey higher on the bridge (TWBTA L2/L3 and UC access photos).
const entry=deck-heights[1],bridgeDepth=3.2;
const eastLength=Math.hypot(7.6,26);
const along=-7.6/eastLength,across=-26/eastLength;
// East entrance 9438441526 between corners 260542070 and 260542071
// on OSM way 24024349. Keep stair contacts and the door on the same axis.
const axis=.323;
const centerX=-188.8-axis*7.6,centerZ=-159.4-axis*26;

// Path 214, the angled L3 arm on TWBTA's plan. Metres along the facade
// and out from it. The campus DEM at (-193.6,-191.5) is about -4.48.
// This is a model fit to the join with 170, not a surveyed bridge height.
const join=6.245,end=23.408,width=3.02,fall=entry+4.48;
const inner=s=>Math.max(0,s-join)*(3.4554/19.306);
const level=s=>entry-fall*Math.max(0,s-join)/(end-join);
// Path 214 and the level overlook meet at the same station but the
// face-fixed landing glass sits farther out than the bridge shoe.
const outerGlass=width-.082,insideGlass=.061,landingGlass=bridgeDepth+.01;

function northWalk(t,point,quad,solid,pane,block,ground){
  // The edge artist owns fascia and guard. Supply an already graded frame
  // with zero additional rise so their trim and our floor stay coincident.
  const graded=(a,y,d)=>point(a,a<t?y:y+level(a-t)-deck,a<t?d+.41:d);
  starrBridgeDetail(t,deck,graded,quad,()=>deck);
  const at=(s,d,h=0)=>point(t+s,level(s)+h,inner(s)+d);
  function panel(a,b){
    const l=at(a,0),r=at(a,width-.15),u=at(b,0),v=at(b,width-.15);
    quad(l,r,v,u,'#d4ccbf');
    quad(l,u,at(b,0,-.34),at(a,0,-.34),'#afa598');
    quad(at(a,0,-.34),at(b,0,-.34),at(b,width-.15,-.34),at(a,width-.15,-.34),'#998f82');
    quad(at(a,0,.003),at(a+.015,0,.003),at(a+.015,width-.19,.003),at(a,width-.19,.003),'#968f85');
  }

  // TWBTA L2/L3 pier pair, seen from the lower court in UC's access
  // photos. Fit the plan spacing to the graded path 214 bridge. The
  // outer blade passes beside the glass, the inner stops under the slab.
  const station=11.2,soffit=level(station)-.34;
  const blade=inner(station)+width+.38,post=blade-2.1;
  function pier(d,w,depth,top){
    const [x,,z]=point(t+station,0,d),base=ground(x,z)-.25;
    if(!(base<top))return;
    const h=top-base;
    block(t+station,base+h/2,w-.016,h,depth-.016,d,'#77746f');
    solid(station,d,w,depth,base,top);
    // Recess the bedding joints behind the granite faces.
    const rows=Math.max(1,Math.round(h/1.08)),rise=h/rows;
    for(let i=0;i<rows;i++)
      block(t+station,base+(i+.5)*rise,w,rise-.016,depth,d,
        i%2?'#a29f99':'#a6a39e');
  }
  const bearing=soffit-.24;
  pier(post,.9,.88,bearing);
  pier(blade,1.04,.5,entry+3.8);
  // Embed the head into the pitched soffit at both ends without
  // introducing a second walking surface on the bridge.
  const span=blade-post+.45-.25,mid=post-.45+span/2;
  block(t+station,bearing+.17,.9,.34,span,mid,'#948e85');
  solid(station,mid,.9,span,bearing,bearing+.34);

  const pitch=(end-join)/28;
  for(let i=0;i<28;i++)panel(join+i*pitch,join+(i+1)*pitch);
  // Only the upper walk carries feet here. Keep lower terrain and
  // headroom below it. Follow the same sloping arris as the trim.
  for(let i=0;i<28;i++){
    const a=join+i*pitch,b=a+pitch,m=(a+b)/2;
    solid(m,inner(m)+width/2,pitch,width,level(b)-.34,level(a),level(b)-level(a));
    // The deck is sheared in plan. Turn each guard contact to follow
    // the actual pane tangent. Keep the deck tilt along station as before.
    const drift=inner(b)-inner(a),length=Math.hypot(pitch,drift);
    for(const d of [outerGlass,insideGlass])
      solid(m,inner(m)+d,length,.095,level(b)-.1,level(a)+(d===insideGlass?1.10:1.095),
        0,-Math.atan2(drift,pitch));
  }
  // Close the inner shoe down to the stone and the cap over the pane.
  // Emit end faces only at the abutments, never at the 27 shared joints.
  for(const [lo,hi] of [[0,.08],[1.06,1.10]]){
    const section=s=>[at(s,.04,lo),at(s,.04,hi),at(s,.09,hi),at(s,.09,lo)];
    const l=section(join),r=section(end);
    for(let k=0;k<4;k++){
      const j=(k+1)%4;
      if(k!==3||lo>0)quad(l[k],l[j],r[j],r[k],k===1?'#8b837a':'#655e56');
    }
    quad(l[3],l[2],l[1],l[0],'#655e56');
    quad(r[0],r[1],r[2],r[3],'#655e56');
  }
  pane('north/inside',(u,v)=>at(join+(end-join)*u,insideGlass,.08+.98*v));
  pane('north/guard',(u,v)=>{
    const s=join+(end-join)*u;
    return at(s,outerGlass,.15+.892*v);
  });


}

// r increases downhill, d is distance east of the wall. Use exactly
// the same stationing for the controller, visible feet and masonry.
export function eastAsianSurface(x,z,y,treads=false){
  if(x< -197||x> -173||z< -194||z> -145)return y;
  const dx=x-centerX,dz=z-centerZ;
  const s=dx*along+dz*across,r=-s,d=dz*along-dx*across;
  if(s>=half&&s<=end&&d>=inner(s)&&d<=inner(s)+width)return Math.min(y,level(s));
  if(s>half&&s<=7.1&&d>=5.8&&d<=9.4)return deck;
  if(s>half||d<-.15||d>9.4)return y;
  if(r<=flights[0].start)return deck;
  if(r>=flights[0].end&&r<=flights[1].start)return d>=.8?midDeck:y;
  for(const f of flights){
    if(r<f.start||r>f.end||d<f.left||d>f.right)continue;
    const step=f.count*(r-f.start)/(f.end-f.start);
    return (f===flights[0]?deck:midDeck)-riser*(treads?Math.ceil(step):step);
  }
  if(r>20.05&&r<20.7&&d>=.8&&d<=5.8)return -8.2+(y+8.2)*(r-20.05)/.65;
  return y;
}

// Keep the coarse 2.5 m terrain triangles below the lowest nosings.
// At the toe their interpolation otherwise crosses the last visible tread.
export function starrGrade(x,z,y){
  // The outdoor terrain used to cut across the open stairwell in the
  // street view. Stay at least one grid cell inside the surveyed shell.
  if(x>=-233&&x<=-193&&z>=-179&&z<=-151){
    const dx=x-centerX,dz=z-centerZ;
    const acrossRoom=dx*along+dz*across,intoRoom=dx*across-dz*along;
    if(acrossRoom>=-.4&&acrossRoom<=9.5&&intoRoom>3.7&&intoRoom<33)
      return Math.min(y,entry+heights[0]-.25);
  }
  if(x< -191||x> -174||z< -161||z> -147)return y;
  const dx=x-centerX,dz=z-centerZ,r=-dx*along-dz*across,d=dz*along-dx*across;
  if(r>=17.5&&r<=20.7&&d>=0&&d<=6.4)return Math.min(y,-8.24);
  if(r>=12.5&&r<17.5&&d>=1.6&&d<=10)return Math.min(y,midDeck-.08);
  return y;
}

function approach(t,block,point,ground,quad,contact){
  const concrete='#c7bcaa',steel='#737d80',edge='#e0dbd0';
  const at=(r,d,h)=>point(t-r,h,d);
  function slab(a,b,l,r,y,paint=concrete){
    block(t-(a+b)/2,y-1.75,b-a,3.5,r-l,(l+r)/2,paint);
  }
  // The south approach leads through the lower court to the outside stair.
  slab(-half,flights[0].start,-.1,flights[0].right,deck);
  slab(-7.1,-half,5.8,9.4,deck);
  slab(flights[0].end,flights[1].start,flights[1].left,flights[0].right,midDeck);
  function barrier(a,b,d,w,low,high,paint){
    block(t-(a+b)/2,(low+high)/2,b-a,high-low,w,d,paint);
    contact?.(t-(a+b)/2,d,b-a,w,low,high);
  }
  // The comb guard runs along the street edge, clear of the turn.
  contact?.(t-2.31,9.73,3.46,.16,deck-.35,deck+1.092);
  for(const f of flights){
    const top=f===flights[0]?deck:midDeck,pitch=(f.end-f.start)/f.count;
    const y=i=>top-riser*i;
    for(let i=0;i<f.count;i++){
      const a=f.start+i*pitch,b=a+pitch;
      slab(a,b,f.left,f.right,y(i+1),i%2?'#c6bcad':'#cfc6b9');
      // Stop the riser facing at the underside of the 28 mm lip.
      const faceHeight=riser-.028;
      block(t-a-.012,y(i+1)+faceHeight/2,.024,faceHeight,f.right-f.left,(f.left+f.right)/2,'#a09689');
      // Keep the 33 mm downhill lip flush with the preceding tread at a.
      block(t-a-.0165,y(i)-.014,.033,.028,f.right-f.left,(f.left+f.right)/2,edge);
      for(const d of f.rails)contact?.(t-(a+b)/2,d,pitch,.066,y(i+1)-.1,y(i)+.94);
    }
    for(const d of f.rails){
      const corners=(r,h)=>[at(r,d-.033,h+.033),at(r,d+.033,h+.033),
        at(r,d+.033,h-.033),at(r,d-.033,h-.033)];
      const a=corners(f.start,top+.94),b=corners(f.end,y(f.count)+.94);
      for(let i=0;i<4;i++)quad(a[i],b[i],b[(i+1)%4],a[(i+1)%4],i?steel:edge);
      for(const i of f.count===14?[0,4,9,14]:[0,3]){
        const r=f.start+i*pitch;
        block(t-r,y(i)+.39,.064,1.1,.064,d,steel);
      }
      // Carry the existing handrail footprint through the horizontal
      // ends. Feet must meet the end before the body reaches its post.
      for(const [r,h] of [[f.start-.16,top],[f.end+.16,y(f.count)]]){
        block(t-r,h+.94,.32,.066,.066,d,steel);
        contact?.(t-r,d,.32,.066,h-.1,h+.973);
      }
    }
  }
  // Stepped retaining wall on the building side, open planting edge opposite.
  for(const [a,b,h] of [[10.3,12.4,deck+.85],[12.4,13.9,deck+.25],[13.9,15,midDeck+.95]])
    barrier(a,b,2.45,.3,midDeck-1,h,'#c9bfaf');
  barrier(18.95,19.53,7.6,3.6,midDeck-.65,midDeck+.06,'#605e5d');
  for(let j=0;j<5;j++){
    const a=.8+j,b=a+1;
    const outer=d=>{const [x,,z]=at(20.7,d,0);return [x,ground(x,z)+.01,z]};
    quad(at(20.05,a,-8.2),outer(a),outer(b),at(20.05,b,-8.2),concrete);
  }
}

// Project each measured wall segment and its cladding onto the same facade
// axis. South runs west to east, north runs east to west. Heights are L3-relative.
const long=Math.hypot(56.8,16.4);
// The bronze and the perforated layer share one outline. The east
// grille is centred on the elevation, not on the off-centre L3 entrance.
const grilles={
  0:[eastLength*.33,eastLength*.67,8.6-deck-9.64,8.6-deck-.34],
  3:[long*.20,long*.80,8.6-deck-12.26,8.6-deck-.34],
  4:[eastLength*.30,eastLength*.70,8.08,8.6-deck-.34]
};
function openings(edge){
  const t=eastLength*axis;
  // Cut through the whole fixed frame, including the jambs and sills.
  // Stone at +.22 would otherwise overlap leaves whose back is at +.198.
  if(edge===4)return [[t-3.58,t+3.58,4.5,8.01],
    [t-3.58,t+3.58,.09,3.88],grilles[4]];
  if(edge===7)return reveals.filter(([,alongX,p])=>!alongX&&p===north)
    .map(([, , ,a,b,lo,hi])=>[-b,-a,lo-heights[1],hi-heights[1]]);
  return grilles[edge]?[grilles[edge]]:[];
}

// Combine the perforation and shaded glass on a single double-sided
// surface. Mip filtering averages the holes as the camera pulls away.
// Hole spacing and shade are visual estimates, not measured transmission.
function screenedGlass(parent,ring,sign){
  const panes=miniature(),uv=[],components=[];
  for(const [i,j,id] of [[0,3,'west'],[3,4,'south'],[4,7,'east']]){
    const [a,b]=ring[i],[x,z]=ring[j],len=Math.hypot(x-a,z-b);
    const dx=(x-a)/len,dz=(z-b)/len,[l,r,lo,hi]=grilles[i];
    components.push({id:'campus-slot-11/screen/'+id,first:components.length*6,count:6,glass:true,lightSource:false});
    panes.surface(1,1,(u,v)=>{
      const d=l+(r-l)*u;
      uv.push(u*(r-l)/.055,v*(hi-lo)/.055);
      return [a+dx*d+sign*dz*.3,deck+lo+(hi-lo)*v,b+dz*d-sign*dx*.3,0x393e40];
    },false);
  }
  const tile=document.createElement('canvas');tile.width=tile.height=32;
  const ctx=tile.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,32,32);
  ctx.fillStyle='#666';ctx.beginPath();ctx.arc(16,16,13,0,2*Math.PI);ctx.fill();
  const mask=new CanvasTexture(tile);
  mask.wrapS=mask.wrapT=RepeatWrapping;
  const mesh=sheet(panes,parent,components);
  mesh.geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  mesh.material.alphaMap=mask;mesh.material.opacity=.74;
  Object.assign(mesh.userData,{glass:true,lightSource:false,detailTier:1});
  Object.assign(mesh.userData.glazing,{revision:'starr-screen-2',visibility:null,
    evidence:'TWBTA exterior photographs and ALA C.V. Starr Library design description'});
}

// UC upper entrance. The complete assembly stays on the exterior. Local
// X runs along the opening, +Z points onto the bridge. Sliding travel is
// a game convention. The room indexes these same solids during a visit.
function starrEntrance(parent,x,z,yaw,contact){
  const kit=miniature(),glass=miniature(),components=[],steel=0x372f29;
  const starrContacts=[],c=Math.cos(yaw),s=Math.sin(yaw);
  function body(a,d,w,depth,lo,hi,sweep){
    if(!contact)return;
    const q=contact(x+c*a+s*d,z-s*a+c*d,w,depth,yaw,entry+lo,entry+hi,sweep);
    starrContacts.push(q);
    return q;
  }
  function pane(id,a,low,high,width){
    components.push({id:'campus-slot-11/entry/'+id,first:6*components.length,count:6,glass:true,lightSource:false});
    glass.surface(1,1,(u,v)=>[a+width*(u-.5),low+(high-low)*v,.02,0xa6d4e3],false);
  }
  for(const side of [-1,1]){
    const a=side*2.48;
    // The fixed transom sits at +.02. Extend the jamb rebate from
    // -.18 through the glass plane, behind the moving track at +.24.
    kit.box(steel,side*1.29,2.1,-.06,.18,4.2,.24);
    kit.box(steel,a,.095,-.06,2.2,.19,.3);
    kit.box(steel,a,3.855,-.06,2.2,.69,.3);
    // Butt each transom bar into its mullions. The old full-width
    // rail shared front and rear faces with all three verticals.
    for(const dx of [-1.1,0,1.1])kit.box(steel,a+dx,1.85,.02,.066,3.32,.23);
    for(const k of [-1,1]){
      const bay=a+k*.55,span=1.1-.066,key='side/'+side+'/'+k;
      kit.box(steel,bay,2.76,.02,span,.08,.23);
      pane(key+'/lower',bay,.19,2.72,span);
      pane(key+'/upper',bay,2.8,3.51,span);
    }
    body(side*2.39,-.04,2.38,.35,0,4.2);
  }
  kit.box(steel,0,3.855,-.06,2.4,.69,.24);
  pane('transom',0,2.76,3.51,2.4);
  body(0,-.04,2.4,.35,2.76,4.2);
  kit.box(0x888783,0,.003,.17,2.396,.012,.43);
  // Keep the returns and Information counter in the portal's local
  // frame. Neither the section visibility nor leaf travel moves them.
  starrEntryFit((id,a,y,d,w,h,depth,color)=>kit.box(color,a,y,d,w,h,depth));
  const portal=kit.mesh(parent);
  portal.name='Starr · Level 3 entrance';
  portal.position.set(x,entry,z);
  portal.rotation.y=yaw;
  sheet(glass,portal,components).material.opacity=.21;
  const pair=[-1,1].map(side=>{
    const frame=miniature(),glass=miniature(),dark=0x372f29;
    for(const a of [-.555,.555])frame.box(dark,a,1.38,0,.09,2.74,.084);
    for(const h of [.12,2.655])frame.box(dark,0,h,0,1.02,.19,.084);
    frame.box(dark,-side*.4,1.17,.078,.036,.85,.04);
    for(const h of [.78,1.56])frame.box(dark,-side*.4,h,.048,.04,.045,.073);
    const leaf=frame.mesh(portal);
    leaf.name='Starr · Level 3 entrance '+side;
    Object.assign(leaf.userData,{lightSource:false,glass:false});
    glass.surface(1,1,(u,v)=>[(u-.5)*1.02,.215+2.345*v,0,0x94b1b3],false);
    const pane=sheet(glass,leaf,[{id:'campus-slot-11/entry/leaf/'+side,first:0,count:6,
      collision:'moving-leaf',glass:true,lightSource:false}]);
    pane.material.opacity=.24;
    Object.assign(pane.userData,{lightSource:false,glass:true});
    // Register at the track midpoint. Its swept bounds cover both stops.
    const q=body(0,.24,1.2,.108,0,2.76,2.6);
    return {leaf,side,q,x0:q?.x,z0:q?.z};
  });
  function setEntranceProgress(travel){
    for(const {leaf,side,q,x0,z0} of pair){
      leaf.position.set(side*(.6+1.24*travel),0,.24);
      if(q){
        q.x=x0+c*leaf.position.x;
        q.z=z0-s*leaf.position.x;
      }
    }
  }
  setEntranceProgress(0);
  return {setEntranceProgress,starrContacts};
}

// Complete the L1 north study bay once on the existing shared plan,
// before either the street section or the occupied wing reads its rows.
// Berkeley EAL visitor guide p1. Seating arrangement inferred from L4.
// Keep both east and west cross aisles and the stair approach open.
function registerStarrStudy(){
  const f=starrPlans[0];
  if(f.id!=='1'||f.features.some(p=>p.id==='starr-north-study'))return;
  const room=f.rooms.find(r=>r.x===liftFace&&r.z===bankEast&&Math.abs(r.x+r.w-north)<.001);
  if(!room||room.d<26||f.studyTables.some(([x])=>x>liftFace))return;
  room.name='North study area';
  const tables=[],chairs=[];
  for(const z of [-10,-15,-24.5])for(const x of [liftFace+3,north-2.75]){
    tables.push([x,z,1.16,3.45]);
    for(const side of [-1,1])for(const dz of [-.75,.75])
      chairs.push({x:x+side*.91,z:z+dz,side});
  }
  // starrFloors.table and studyChair own the textured occupied pieces,
  // collision, Sit targets and desk emitters. Both maps use this array.
  f.studyTables.push(...tables);
  f.studySeats.push(...chairs);
  f.furniture.push(...tables,...chairs.map(p=>[p.x,p.z,.47,.48]));
  f.features.push({id:'starr-north-study',building:f.building,floor:f.id,
    kind:'service',name:room.name,x:13,z:-20,to:[],estimated:true});
  for(const floor of starrPlans)floor.revision=12;
}
registerStarrStudy();

// Only the furnishings and room shell stream behind the permanent portal.
function streetSection(parent,x,z,yaw,lightWindows){
  const kit=miniature(),stone=0xb6ac9f,wood=0x76543e,steel=0x393633;
  const part=(x,y,z,w,h,d,color=stone)=>kit.box(color,x,y,z,w,h,d);
  const wall=(x,y,z,w,h,d,color)=>part(x,y+h/2,z,w,h,d,color);
  const fixtures=miniature(),lights=[];
  function light(f,x,z,y,w,d){
    fixtures.box(0xffeed2,x,y,z,w,.065,d);
    lights.push({id:'campus-slot-11/section/'+lights.length,lightSource:true,glass:false,
      kind:'panel',floorId:f.id,position:[x,y,z],color:0xffeed2,control:'dusk',groupId:'starr'});
  }
  buildCirculation(starrPlans,{slab(x,y,z,w,d){
    starrDeck(part,x,y,z,w,d);
  },wall});
  for(const [i,f] of starrPlans.entries()){
    const top=heights[i+1]??roof;
    starrPerimeter(f,i,wall,part,wood);
    for(const r of f.rooms){
      if(r.kind!=='hall')continue;
      const x=r.x+r.w/2,z=r.z+r.d/2;
      part(x,top-.214,z,r.w,.06,r.d,0xd3cbbf);
    }
    if(i>0)for(const z of [-41,-47,-53])light(f,3,z,f.y+3.28,5,.38);
    for(const z of [-6,-12,-18,-24,-30,-36])
      if(i!==2||z< -18)light(f,1,z,f.y+3.28,.44,2.82);
    // Retain the same four L3 tables and chair positions in the
    // north sightline. Use the plan and the existing reading set sizes.
    for(const [x,z,w,d] of f.furniture){
      if(i===2&&x===starrCounter[0]&&z===starrCounter[1])continue;
      if(i===2&&w===2.5&&d===1.16){
        part(x,.76,z,w,.063,d,0xae7546);
        for(const side of [-1,1]){
          for(const dx of [-1.12,1.12])part(x+dx,.365,z+side*.48,.09,.73,.09,0x875333);
          for(const dx of [-.79,0,.79]){
            const a=x+dx,b=z+side*.79;
            part(a,.45,b,.46,.055,.43,0x875333);
            part(a,.84,b+side*.2,.46,.21,.045,0xae7546);
            for(const k of [-1,1])for(const leg of [.62,.97])
              part(a+k*.195,.22,z+side*leg,.043,.44,.043,0x875333);
            for(let k=-2;k<=2;k++)part(a+k*.1,.61,b+side*.2,.038,.29,.04,0xae7546);
          }
          part(x+side*.74,3.43,z,.012,1.54,.012,steel);
          fixtures.bead(0xffe9bc,x+side*.74,2.34,z,.17,.34,.17);
          lights.push({id:'campus-slot-11/section/'+lights.length,lightSource:true,glass:false,
            kind:'pendant',floorId:f.id,position:[x+side*.74,2.34,z],color:0xffe9bc,control:'dusk',groupId:'starr'});
        }
        continue;
      }
      if(w>5&&d<.6)wall(x,f.y,z,w,1.71,d,wood);
      else if(w>=1&&d>2){
        wall(x,f.y+.69,z,w,.095,d,wood);
        if(i===0){
          for(const side of [-1,1]){
            const end=z+side*(d/2-.23);
            wall(x,f.y,end,.92,.69,.09,wood);
            wall(x,f.y+.778,end,.035,.42,.035,steel);
          }
          part(x,f.y+1.21,z,.13,.07,d-.32,steel);
          light(f,x,z,f.y+1.165,.115,d-.37);
        }
      }
    }
    for(const z of [bankWest,bankEast])wall(liftFace+1.28,f.y,z,2.56,top-f.y,.14);
    wall(liftFace,f.y,(bankEast+bankWest)/2,.12,top-f.y,bankEast-bankWest,steel);
  }
  for(const [i,across,p,a,b,lo,hi] of reveals){
    const m=(a+b)/2;
    for(const [bottom,top] of [[heights[i],lo],[hi,heights[i+1]??roof]])
      wall(across?m:p,bottom,across?p:m,across?b-a:.18,top-bottom,across?.18:b-a);
  }
  wall(-4,0,-9,.18,5.4,18);
  wall(6,0,-2.05,.18,5.4,4.1);
  wall(13.45,0,-8,9.5,5.4,.18,wood);
  wall(1,5.18,-.1,10,.22,.2);
  const mesh=kit.mesh(parent);
  mesh.name='Starr · street interior';
  if(lightWindows){
    const lamps=fixtures.mesh(mesh);
    lamps.material.dispose();
    lamps.material=lightWindows;
    Object.assign(lamps.userData,{lights,glass:false,lightSource:true,detailTier:1});
  }
  mesh.position.set(x,entry,z);mesh.rotation.y=yaw;
  Object.assign(mesh.userData,{detailTier:1,glass:false,lightSource:false});
  return mesh;
}

function pieces(cuts,l,r,lo,hi,draw,index=0){
  if(r-l<.0001||hi-lo<.0001)return;
  if(index===cuts.length)return draw(l,r,lo,hi);
  const [a,b,y,h]=cuts[index],bottom=deck+y,top=deck+h;
  const next=(...rect)=>pieces(cuts,...rect,draw,index+1);
  if(r<=a||l>=b||hi<=bottom||lo>=top)return next(l,r,lo,hi);
  next(l,a,lo,hi);next(b,r,lo,hi);
  next(Math.max(l,a),Math.min(r,b),lo,bottom);
  next(Math.max(l,a),Math.min(r,b),top,hi);
}

export function starrShell(i,ring,a,b,base,color,quad){
  const edge=i>=7?7:i>=4?4:i===3?3:0;
  const [x,z]=ring[edge],[u,v]=ring[edge===7?0:edge===4?7:edge===3?4:3];
  const length=Math.hypot(u-x,v-z);
  const axisOf=p=>((p[0]-x)*(u-x)+(p[2]-z)*(v-z))/length;
  const l=axisOf(a),r=axisOf(b),cap=Math.max(a[1],b[1]);
  function point(t,h){
    const f=(t-l)/(r-l);
    return [a[0]+f*(b[0]-a[0]),h===cap?a[1]+f*(b[1]-a[1]):h,a[2]+f*(b[2]-a[2])];
  }
  pieces(openings(edge),l,r,base,cap,(left,right,low,high)=>
    quad(point(left,high),point(right,high),point(right,low),point(left,low),color));
  return true;
}

export function eastAsian(b,{i,ring,sign,ground,box,quad,signs,parent,contact,lightWindows}){
  if(ring!==b.rim[0]||ring.length!==9)return false;
  // Four elevations, each composed of one or more collinear survey edges.
  const end=({0:3,3:4,4:7,7:0})[i];
  if(end===undefined)return true;
  const [x,z]=ring[i],[a,c]=ring[end],length=Math.hypot(a-x,c-z);
  const u=(a-x)/length,v=(c-z)/length,nx=sign*v,nz=-sign*u,yaw=-Math.atan2(v,u);
  const point=(t,h,out)=>[x+u*t+nx*out,h,z+v*t+nz*out];
  const cuts=openings(i),head=entry+2.76;
  function block(t,y,w,h,d,out,color,role){
    if(!cuts.length||d>1.4||out-d/2>=.9||out+d/2<=-1.4||y+h/2<=deck)
      return box(...point(t,y,out),w,h,d,yaw,color,role);
    pieces(cuts,t-w/2,t+w/2,y-h/2,y+h/2,(l,r,b,a)=>
      box(...point((l+r)/2,(b+a)/2,out),r-l,a-b,d,yaw,color,role));
  }
  const east=i===4,south=i===3,top=b.eave;
  const stone='#e5dfd2',joint='#aca498',rim='#4a3832',bronze='#b78649',gold='#e3b875';
  // An uninterrupted dark roof lip and a grid of honed stone panels.
  block(length/2,top-.07,length+.64,.24,.78,.24,rim);
  block(length/2,top-.26,length,.09,.35,.14,'#896042');
  block(length/2,top-6.35,length,12.05,.28,.08,stone);
  const bays=Math.round(length/2.42);
  for(let k=1;k<bays;k++)block(length*k/bays,top-6.35,.034,12.02,.05,.23,joint);
  for(let k=1;k<=4;k++)block(length/2,top-.34-3*k,length,.04,.05,.23,joint);
  block(length/2,top-12.65,length,.53,.48,.13,'#897e70');

  function screen(count){
    const [start,end,low]=grilles[i],width=end-start,base=deck+low;
    const cap=top-.34,mid=base+(cap-base)*.5,w=width/count;
    // Flat ribbons avoid hundreds of tiny shadow-casting solids. The lower
    // tracery changes direction at each joint, the upper rails stay straight.
    function bar(t,y,s,h,thick,tint,depth){
      const scale=thick*.5/Math.hypot(s-t,h-y),dx=(y-h)*scale,dy=(s-t)*scale;
      quad(point(t-dx,y-dy,depth),point(s-dx,h-dy,depth),
           point(s+dx,h+dy,depth),point(t+dx,y+dy,depth),tint);
    }
    for(const y of [base,mid,cap])box(...point(start+width/2,y,.6),width+.26,.17,.47,yaw,bronze);
    for(let k=0;k<=count;k++){
      const left=start+k*w;
      box(...point(left,mid,.67),.133,cap-base,.36,yaw,k%3?bronze:gold);
      if(k===count)break;
      // Fine metal crossbars sit in front of the same tinted membrane.
      for(const f of [.25,.75])box(...point(left+w*.5,base+(cap-base)*f,.55),w,.065,.055,yaw,bronze);
      for(let j=1;j<7;j++){
        const t=left+w*j/7;
        bar(t,mid,t,cap,.063,j%2?gold:bronze,.72);
        const y=mid+(cap-mid)*(.2+.2*((j+2*k)%4));
        bar(t,y,t+w/7,y,.064,bronze,.73);
      }
      const rows=5,dy=(mid-base)/rows,dx=w/4;
      const jointX=(col,row)=>left+dx*(col+(col===0||col===4?0:.25*Math.sin(col*5+row*2+k)));
      for(let row=0;row<rows;row++){
        const y=base+row*dy;
        for(let col=0;col<4;col++){
          const l=jointX(col,row),r=jointX(col+1,row),a=jointX(col,row+1),b=jointX(col+1,row+1);
          if(col)bar(l,y,a,y+dy,.057,bronze,.73);
          if(row)bar(l,y,r,y,.056,bronze,.74);
          const flip=(col+row+k)%2;
          bar(flip?l:r,y,flip?b:a,y+dy,.064,flip?gold:bronze,.75);
        }
      }
    }
  }
  function slit(t){
    block(t,top-6,.92,8.65,.15,.32,'#1c2e40','pane');
    block(t-.53,top-6,.13,8.95,.89,.6,rim);
    block(t+.43,top-6,.085,8.65,.12,.43,'#cca15e');
  }
  if(south){
    screen(11);
    slit(length-5.5);
    for(const t of [3,6,9,12,15,18]){
      const [px,,pz]=point(t,0,0),floor=ground(px,pz);
      block(t,(floor+top-13.25)/2,1.28,top-13.25-floor,.2,.2,'#354459');
    }
  }else if(east){
    const t=length*axis,[px,,pz]=point(t,0,0),floor=deck;
    approach(t,block,point,ground,quad,contact&&((s,d,w,depth,low,high)=>{
      const [x,,z]=point(s,0,d);
      contact(x,z,w,depth,yaw,low,high);
    }));
    // In this frame local +Z follows the facade after a quarter turn.
    function solid(s,d,w,depth,lo,hi,tilt=0,turn=0){
      if(!contact)return;
      const [x,,z]=point(t+s,0,d);
      const q=contact(x,z,depth,w,yaw+Math.PI/2+turn,lo,hi);
      if(tilt&&q){q.tilt=tilt;q.thick=.34}
    }
    const bridge=entry-.27;
    screen(4);
    screenedGlass(parent,ring,sign);
    const section=streetSection(parent,px,pz,yaw,lightWindows);
    const entrance=starrEntrance(parent,px,pz,yaw,contact);
    // Fixed glazing below the bridge stops short of the L3 passage.
    // Preserve the .49 front face. Return the grid to .26 so the
    // existing .30 sheet seats in the frame without another pane.
    const bars=[-3.58,-1.78,0,1.78,3.58];
    const lowerDepth=.30,lowerWidth=bars[bars.length-1]-bars[0];
    // Keep the court in front of the fixed L2 sheet. The outer wall
    // alone is behind the glass and can offer a grip through the grid.
    // Use the same smooth contact adapter as the upper entry.
    const frameFace=.49,frameBack=.26,barWidth=.075;
    solid(0,(frameBack+frameFace)/2,lowerWidth+barWidth,frameFace-frameBack,deck,deck+3.89);
    for(const s of bars){
      box(...point(t+s,deck+1.98,.375),barWidth,3.82,frameFace-frameBack,yaw,rim);
    }
    // Seat the exposed grid against the existing cladding at .22.
    // Keep the opening from .09 to 3.88 clear across all four bays.
    const sillFace=lowerDepth+.075;
    box(...point(t,deck+.035,(.22+sillFace)/2),lowerWidth+barWidth,.07,sillFace-.22,yaw,rim);
    for(let k=1;k<bars.length;k++){
      const a=bars[k-1],b=bars[k],m=(a+b)/2,w=b-a-barWidth;
      for(const y of [.28,2.87,3.81]){
        box(...point(t+m,deck+y,.375),w,.07,frameFace-frameBack,yaw,rim);
      }
    }
    for(const s of [-1,1]){
      block(t+s*4.62,entry+1.75,2.08,3.5,.17,.28,'#91765b');
      block(t+s*4.62,deck+1.98,2.08,3.96,.17,.28,'#80654e');
    }
    // Upper landing, flush with the real room datum. Lower court remains
    // walkable below. Support the full turn and leave the stair mouth open.
    function landingSlab(a,b,l,r){
      const s=(a+b)/2,d=(l+r)/2;
      block(t+s,bridge,b-a,.54,r-l,d,'#a19b89');
      solid(s,d,b-a,r-l,entry-.54,entry);
    }
    // The interior slab ends on the facade axis. Butt the bridge up
    // to that edge rather than overlapping the flush tile surface.
    landingSlab(-half,join,0,bridgeDepth);
    // Shared station for the top turn, the flight and the return guard.
    const stairHead=-2.5,stairToe=5.3;
    landingSlab(-half,stairHead,bridgeDepth,9.4);
    // Spot joints on the stone walking surface, clear of the moving leaves.
    for(let k=-5;k<=6;k++)block(t+k,entry+.002,.009,.004,3,1.65,'#857c70');
    for(let k=1;k<5;k++)block(t,entry+.0025,11.38,.004,.009,k*.64,'#857c70');
    box(...point(t,head+.055,.27),2.6,.11,.13,yaw,rim);
    // One exterior sheet per opening. Keep these in the district when
    // the room unloads. The interior guards stay clear.
    const panes=miniature(),components=[];
    function pane(id,position){
      components.push({id:'campus-slot-11/'+id,first:components.length*6,count:6,lightSource:false,glass:true});
      panes.surface(1,1,(u,v)=>[...position(u,v),0x545b5f],false);
    }
    for(const [edge,ids] of [[7,['reading/north','level4/north']],[4,['lower/window']]]){
      const [x0,z0]=ring[edge],[x1,z1]=ring[edge===7?0:edge===4?7:edge===3?4:3];
      const len=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/len,dz=(z1-z0)/len;
      const depth=edge===4?lowerDepth:.12;
      openings(edge).slice(edge===4?1:0,2).forEach(([l,r,lo,hi],k)=>{
        pane(ids[k],(u,v)=>{
          const at=l+(r-l)*u;
          return [x0+dx*at+sign*dz*depth,deck+lo+(hi-lo)*v,z0+dz*at-sign*dx*depth];
        });
      });
    }
    northWalk(t,point,quad,solid,pane,block,ground);
    // Glass panel runs along the overlook and returns along the link.
    function edge(id,a,b,c,d,turn=false){
      const dx=c-a,dz=d-b,n=Math.ceil(Math.hypot(dx,dz)/1.5);
      pane(id,(u,v)=>point(t+a+u*dx,entry-.31+1.35*v,b+u*dz));
      const x=(a+c)/2,z=(b+d)/2;
      solid(x,z,Math.abs(dx)||.08,Math.abs(dz)||.08,entry-.32,entry+1.08);
      // The long cap owns the corner. Stop the perpendicular cap
      // at its side face and share one edge and bolt pair at the bend.
      const trim=turn ? .0275 : 0;
      block(t+x,entry+1.065,Math.abs(dx)||.055,.05,Math.abs(dz)-trim||.055,z+trim/2,rim);
      for(let i=turn?1:0;i<=n;i++){
        const s=t+a+dx*i/n,h=b+dz*i/n;
        block(s,entry+.365,.014,1.35,.014,h,'#8caaa8');
        for(const y of [-.23,-.09])block(s,entry+y,.065,.055,.065,h,'#554f4c');
      }
    }
    // Match the inside cheek at 7.16 minus its 80 mm half-width.
    const bend=stairHead+.02;
    edge('bridge/guard',bend,landingGlass,join,landingGlass);
    edge('bridge/return',bend,landingGlass,bend,7.08,true);
    // Short return along the exposed end of the landing. Butt into
    // the existing corner post and bridge shoe without a second post.
    const gap=landingGlass-outerGlass,center=(landingGlass+outerGlass)/2;
    pane('north/return',(u,v)=>point(t+join,entry+.15+.89*v,outerGlass+gap*u));
    solid(join,center,.08,gap,entry-.1,entry+1.095);
    block(t+join,entry+.075,.055,.15,gap,center,rim);
    block(t+join,entry+1.065,.055,.05,gap-.0275,center-.01375,rim);
    edge('bridge/south',-5.71,.46,-5.71,7.14);
    pane('bridge/canopy',(u,v)=>point(t+(u-.5)*12.14,entry+3.53,3.52*v-.08));
    for(let k=-3;k<=3;k++)block(t+k*1.91,entry+3.47,.064,.09,3.34,1.72,rim);
    const glazing=sheet(panes,parent,components);
    glazing.material.opacity=.29;
    Object.assign(glazing.userData,{detailTier:1,glass:true,lightSource:false});
    Object.assign(glazing.userData.glazing,{revision:'starr-exterior-1',visibility:.71,
      evidence:'TEF Design · C.V. Starr exterior photographs'});
    // TWBTA .008 looks south up the outside flight beside the
    // overlook. Fit the interval between the two mapped levels.
    const span=stairToe-stairHead,count=Math.ceil((entry-deck)/.17);
    const at=i=>stairToe-span*i/count, height=i=>deck+(entry-deck)*i/count;
    // Inside faces of the two 160 mm cheeks. Keep both the stone and
    // its support between them. Set the contrast strip back from the toe.
    const cheeks=[7.16,9.31],mid=(cheeks[0]+cheeks[1])/2,clear=cheeks[1]-cheeks[0]-.16;
    for(let i=0;i<count;i++){
      const a=at(i),b=at(i+1),s=(a+b)/2,y=height(i+1);
      block(t+s,y-.17,a-b,.34,clear,mid,'#bfb7aa');
      block(t+a-.023,y-.014,.033,.032,clear-.024,mid,'#756e64');
      solid(s,mid,a-b,clear,y-.34,y);
      // Enclose the grip and masonry in the existing two side contacts.
      for(const d of cheeks){
        const inward=d<mid?1:-1;
        solid(s,d+inward*.0325,a-b,.225,deck-.2,y+1.07);
      }
    }
    // Continuous coping above the nosings, with the handrail brackets
    // facing the inside of the stair. Keep the top turn clear.
    for(const d of cheeks){
      const inward=d<mid?1:-1;
      const top=(s,h)=>point(t+s,deck+1.07+(stairToe-s)*(entry-deck)/span,d+h);
      const base=(s,h)=>point(t+s,deck,d+h);
      // Wind opposite faces outward so the cheek reads from either approach.
      for(const h of [-.08,.08]){
        const a=h>0?stairToe:stairHead,b=h>0?stairHead:stairToe;
        quad(base(a,h),top(a,h),top(b,h),base(b,h),'#aca599');
      }
      quad(top(stairToe,-.08),top(stairHead,-.08),top(stairHead,.08),top(stairToe,.08),'#d8d0c7');
      for(const s of [stairToe,stairHead]){
        const h=s===stairToe ? .08 : -.08;
        quad(base(s,h),base(s,-h),top(s,-h),top(s,h),'#958f83');
      }
      // Connect each bracket to the underside of the same closed rail.
      for(let i=0;i<=6;i++){
        const f=i/6;
        block(t+stairToe-span*f,deck+.885+(entry-deck)*f,.045,.056,.068,d+inward*.106,rim);
      }
      const section=(s,y)=>[[-.025,-.032],[.025,-.032],[.025,.032],[-.025,.032]]
        .map(([u,v])=>point(t+s,y+.92+v,d+inward*.12+u));
      const toe=section(stairToe,deck),head=section(stairHead,entry);
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        quad(toe[i],toe[j],head[j],head[i],rim);
      }
      quad(toe[3],toe[2],toe[1],toe[0],rim);
      quad(head[0],head[1],head[2],head[3],rim);
    }
    // A stepped masonry cheek facing the public path. Cover joints
    // on the retaining face without adding a wall across the landing.
    for(const [a,b,h] of [[-2.5,-.58,5.54],[-.58,1.4,4.61],[1.4,3.4,3.5],[3.4,5.3,2.34]]){
      const s=(a+b)/2;
      block(t+s,deck+h/2,b-a,h,.19,9.5,'#ada69a');
      solid(s,9.5,b-a,.19,deck-.3,deck+h);
      for(let i=1;i<h;i++)block(t+s,deck+i,b-a,.014,.014,9.597,'#756e65');
      block(t+s,deck+h/2,.014,h,.012,9.597,'#837d73');
    }
    for(const [s,d,w,l,h] of [[-4.1,9.2,3.2,.4,5.54],[-5.5,8.07,.4,2.26,5.54],[-3.5,7.3,2,.32,3.96]]){
      block(t+s,deck+h/2,w,h,l,d,'#9a9288');
      solid(s,d,w,l,deck-.12,deck+h);
      for(let i=1;i<h;i++)block(t+s,deck+i,w+.006,.018,l+.006,d,'#716c66');
    }
    block(1.87,top-4.82,.35,5.31,.5,.72,rim);
    for(let j=0;j<4;j++)block(1.87,top-2.54-j*1.49,.23,.11,.77,.44,rim);
    const [sx,,sz]=point(1.77,0,0);
    signs.push({name:'C.V. STARR EAST ASIAN LIBRARY',engraved:true,theme:{tint:stone},
      front:{a:sx,c:sz,nx,nz,l:3.46},plaque:top-8.04,letterHeight:.32,projection:.33});
    b.doors.push({id:'campus-slot-11',...entrance,showSection:visible=>{section.visible=visible},x:px,z:pz,y:entry,normal:Math.atan2(nx,nz),primary:true,length:2.4,glazedEntry:true});
  }else if(i===7){
    // TEF north reading-room photos show two ribbons with a bronze spandrel.
    block(16.465,entry+4.825,16.27,2.09,.15,.34,'#896042');
    const [start,finish]=cuts[0];
    for(let k=0;k<=12;k++)box(...point(start+k*(finish-start)/12,entry+5.02,.42),.07,8.86,.12,yaw,rim);
    slit(4.1);slit(length-4.1);
  }else{
    // Uphill side and short west return use the same cladding and deep fins.
    slit(4.1);slit(length-4.1);
    screen(3);
  }
  return true;
}
