import {streetFixture,facing,drawFixture} from './streetFixture.js';
import {streetTags} from './streetRegions.js';
const materials=new Map([['wood','#875637'],['metal','#58666a'],['steel','#77828a'],
  ['concrete','#b3aca1'],['stone','#9b9588'],['cast_iron','#35443d']]);
// Append to the existing bbox query. A venue's outdoor_seating=yes locates
// the venue, not its patio. Only accept separately mapped furniture.
export const furnitureQuery='(node[amenity~"^(bench|table|outdoor_seating)$"];'+
  'node[leisure=picnic_table];);out body 80;way[amenity=outdoor_seating];out geom 16;';

function mapped(row,frame){
  const t=row?.tags;
  if(!t||!Number.isFinite(row.id)||t.building||t['building:part']||
     t.access&&!/^(yes|public|permissive|customers)$/.test(t.access)||
     t.indoor&&t.indoor!=='no'||t.location&&!/^(outdoor|surface|overground)$/.test(t.location)||
     t.level&&+t.level!==0||t.layer&&+t.layer!==0||t.min_height&&+t.min_height!==0||
     t.bridge==='yes'||t.tunnel==='yes'||t.outdoor_seating==='no')return;
  const type=t.leisure==='picnic_table'?'picnic':t.amenity;
  if(!['bench','table','picnic','outdoor_seating'].includes(type))return;
  const valid=p=>Number.isFinite(p?.lat)&&Number.isFinite(p.lon);
  if(row.type==='node'&&valid(row)){
    // The three backless seats at the Patrick Collins Memorial are
    // drawn and registered with the surveyed court in bostonModels.
    if(type==='bench'&&(row.id===7721690662||row.id===7721690663||row.id===7721690664))return;
    const [x,z]=frame.position(row.lat,row.lon);
    const dir=Number(t.direction);
    return {type,x,z,yaw:Number.isFinite(dir)?Math.PI-dir*Math.PI/180:0};
  }
  const loop=row.geometry;
  if(type!=='outdoor_seating'||row.type!=='way'||!Array.isArray(loop)||
     loop.length<4||loop.length>48||!loop.every(valid)||t.area==='no')return;
  const last=loop[loop.length-1];
  if(last.lat!==loop[0].lat||last.lon!==loop[0].lon)return;
  const ring=loop.slice(1).map(p=>frame.position(p.lat,p.lon));
  // Align the tables to the longest edge. Reject large or broken outlines.
  let yaw=0,length=0;
  for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length],d=Math.hypot(u-a,v-b);
    if(d>length){length=d;yaw=Math.atan2(b-v,u-a)}
  }
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
  const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
  if(length>0&&ring.every(([a,b])=>Math.hypot(x-a,z-b)<24))return {type,x,z,yaw,ring};
}

export function furnitureIndex(){
  const cells=new Map();
  function replace(rows,frame,x,z){
    const bins=new Map(),seen=new Set(),fittings=new Map();
    let count=0;
    for(const row of rows){
      if(row.id<0&&row.tags?.fixture){
        if(count>=144)continue;
        const p=streetFixture(row,frame);
        const k=Math.floor(p.x/128)+','+Math.floor(p.z/128);
        if(!fittings.has(k))fittings.set(k,[]);
        const group=fittings.get(k);
        if(group.length<18){group.push(p);count++}
        continue;
      }
      if(seen.size>=96)continue;
      const p=mapped(row,frame);
      if(!p||!(Math.hypot(x-p.x,z-p.z)<320))continue;
      const t=row.tags;
      p.tint=streetTags({colour:t.colour||t.color}).style.pole||materials.get(t.material);
      const id=row.type+row.id;
      if(seen.has(id))continue;
      seen.add(id);
      const k=Math.floor(p.x/128)+','+Math.floor(p.z/128);
      if(!bins.has(k))bins.set(k,[]);
      const points=bins.get(k);
      if(points.length<12)points.push(p);
    }
    // Seat placement keeps first choice of space, including mapped patios.
    for(const [k,group] of fittings){
      bins.set(k,(bins.get(k)||[]).concat(group));
    }
    for(const [k,points] of bins){
      const fingerprint=JSON.stringify(points);
      if(cells.get(k)?.fingerprint!==fingerprint)cells.set(k,{points,fingerprint});
    }
    for(const k of cells.keys())if(!bins.has(k))cells.delete(k);
  }
  return {reset:()=>cells.clear(),replace,get:k=>cells.get(k)};
}

function overlaps(x,z,r,[a,b,dx,dz,w]){
  const pad=r+w*.5;
  if(Math.abs(x-a)>pad+Math.abs(dx)*.5||Math.abs(z-b)>pad+Math.abs(dz)*.5)return false;
  const t=Math.max(-.5,Math.min(.5,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
  return (x-a-t*dx)**2+(z-b-t*dz)**2<pad*pad;
}

export function placeFurniture(paths,sites,cell,houses,inside,clear,surface){
  if(!cell)return;
  const placed=[];
  // Prefer individual surveyed points over filling an area that contains them.
  for(const p of cell.points){
    const {type,ring}=p;
    const yaw=p.radius?facing(paths,p.x,p.z):p.yaw,c=Math.cos(yaw),s=Math.sin(yaw);
    if(ring&&cell.points.some(q=>!q.ring&&inside(q.x,q.z,ring)))continue;
    const r=p.radius|| (type==='bench'?.92:type==='table'?.8:1.3);
    for(const shift of ring?[0,-2.9,2.9]:[0]){
      if(!p.radius&&placed.length>=12)break;
      const x=p.x+c*shift,z=p.z-s*shift;
      if(p.radius&&(sites.some(q=>(q.x-x)**2+(q.z-z)**2<(r+.65)**2)||
         paths.some(path=>!path.road?.drivable&&overlaps(x,z,Math.min(r,.35),path))))continue;
      if(ring&&!inside(x,z,ring))continue;
      if(placed.some(q=>Math.hypot(x-q.x,z-q.z)<r+q.r))continue;
      if(!clear(x,z,r)||houses.some(h=>!h.lift&&h.rim?.length&&inside(x,z,h.rim[0])&&
          !h.rim.slice(1).some(hole=>inside(x,z,hole))))continue;
      if(paths.some(path=>path.road?.drivable&&overlaps(x,z,r,path)))continue;
      if(sites.some(q=>q.kind==='platform'&&(q.seg?overlaps(x,z,r,q.seg):q.ring&&inside(x,z,q.ring))))continue;
      const blocked=(a,b)=>ring&&!inside(a,b,ring)||['water','court'].includes(surface?.(a,b));
      const w=p.radius||(type==='table'?.65:.9),d=p.radius||(type==='bench'?.26:type==='table'?.45:1);
      if(blocked(x,z)||blocked(x+c*w+s*d,z-s*w+c*d)||blocked(x-c*w+s*d,z+s*w+c*d)||
         blocked(x+c*w-s*d,z-s*w-c*d)||blocked(x-c*w-s*d,z+s*w-c*d))continue;
      placed.push({x,z,r});
      sites.push({kind:'monument',type,x,z,yaw,tint:p.tint,draw:p.radius?drawFixture:draw});
    }
  }
}

// Reuse distance-culled props and the bench interaction registered by roofs.
function draw({x,z,yaw,type,tint},ground,{put}){
  const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
  const seats=type==='bench'?[0]:type==='table'?[]:[-.78,.78];
  const wood=tint||(type==='outdoor_seating'?'#9e633f':'#875637');
  if(!Number.isFinite(y))return;
  if(type!=='bench'){
    for(const u of [-.65,.65])for(const v of [-.4,.4]){
      if(!(Math.abs(ground(x+c*u+s*v,z-s*u+c*v)-y)<.1))return;
    }
  }
  for(const d of seats){
    const a=x+s*d,b=z+c*d;
    for(const u of [-.86,0,.86])if(!(Math.abs(ground(a+c*u,b-s*u)-y)<.14))return;
  }
  if(type!=='bench')put('table',x,y+.04,z,yaw,type==='picnic'?.68:.5,.9,.72,wood);
  for(const d of seats){
    const a=x+s*d,b=z+c*d;
    put('bench',a,ground(a,b)+.04,b,yaw+(d>0?Math.PI:0),type==='outdoor_seating'?.46:.62,.9,.86,wood);
  }
}
