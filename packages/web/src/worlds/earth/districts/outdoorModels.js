import {handmade,preserved} from './handmade.js';
import {glazing} from './monumentGlazing.js';
import {monumentRange} from './monument.js';
import {wallDistance} from './mutianyuPath.js';
import {box as solid} from '../../../mechanics/climb/solids.js';

// A few sculptures stand in paved squares tagged as parkland, or have
// a modelled basin where the coarse water layer draws a second pool.
// The survey ring must lie within the work's own full-detail street tile.
// Use the street's regular plaza renderer, so the surface follows the
// terrain. Never store the square in the Journal or load a global list.
function installCourt(data,frame,key,cellSize,court,changed){
  const mask=data.mask;
  if(!cellSize||!mask||!court?.points?.length)return;
  const courts=mask.artCourts??={keys:new Set(),blocks:new Map()};
  if(courts.keys.has(court.source))return;
  const ring=court.local?court.points:court.points.map(p=>frame.position(...p));
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const [x,z] of ring){
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);
  }
  // Single closed basin only. Preserve other water, including adjacent
  // lakes, clipped streams, and contours passing through the square.
  if(court.basin){
    const match=w=>Math.max(Math.abs(w.left-left),Math.abs(w.right-right),
      Math.abs(w.top-top),Math.abs(w.bottom-bottom))<2.1;
    const n=mask.water.findIndex(match);
    if(n!==-1&&mask.water.findIndex((w,j)=>j!==n&&match(w))===-1)mask.water.splice(n,1);
  }
  const shape=new Path2D();
  shape.moveTo(...ring[0]);
  for(let j=1;j<ring.length;j++)shape.lineTo(...ring[j]);
  shape.closePath();
  // Use only the outlines in the current block for grass and tree queries.
  const index=(x,z)=>Math.floor(x/cellSize)*65536+Math.floor(z/cellSize);
  if(!courts.keys.size){
    const existing=mask.paving;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1;
    const pen=canvas.getContext('2d');
    mask.paving=(x,z)=>{
      if(existing?.(x,z))return true;
      const zones=courts.blocks.get(index(x,z));
      if(zones)for(const box of zones){
        if(x>=box.left&&x<=box.right&&z>=box.top&&z<=box.bottom&&pen.isPointInPath(box.shape,x,z))return true;
      }
      return false;
    };
  }
  courts.keys.add(court.source);
  const box={left,right,top,bottom,shape};
  const plaza={paths:[ring],surface:'paving_stones'};
  if(court.finish)plaza.finish=court.finish;
  for(let i=Math.floor(left/cellSize);i*cellSize<right;i++)for(let j=Math.floor(top/cellSize);j*cellSize<bottom;j++){
    const x=i*cellSize,z=j*cellSize,k=key(x,z);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    const part=data.cells.get(k),slot=index(x,z);
    if(!courts.blocks.has(slot))courts.blocks.set(slot,[]);
    courts.blocks.get(slot).push(box);
    part.trees=part.trees.filter(([a,b,kind])=>kind==='mapped'||!mask.paving(a,b));
    if(!court.surfaceBuilt)part.sites.push({kind:'plaza',plaza,x0:Math.max(x,left),z0:Math.max(z,top),
      x1:Math.min(x+cellSize,right),z1:Math.min(z+cellSize,bottom)});
    changed.add(k);
  }
}

// Original stylized studies in local metres. Mount and unload with the street.
export async function placeOutdoor(data,frame,key,works,regional=false,signal,cellSize){
  // Older regional pages omit the eight mapped stand footprints. Keep
  // translated journal text, but use the local survey for physical placement.
  if(regional&&works.some(([id,w])=>id==='savanna-169866122'&&!w.stands)){
    const survey=(await import('./savannaArt.js').catch(()=>null))?.savannaArt?.['savanna-169866122'];
    if(signal?.aborted)return;
    if(survey?.stands?.length===8)works=works.map(([id,w])=>id==='savanna-169866122'?
      [id,{...w,center:survey.center,buildingFootprint:survey.buildingFootprint,
        radius:survey.radius,stands:survey.stands}]:[id,w]);
  }
  // Import the detailed model only when its own z14 tile arrives.
  const models=Object.create(null);
  const changed=new Set();
  if(regional){
    const names=new Set(works.map(([,w])=>w.model));
    for(const name of names){
      if(signal?.aborted)return;
      try{
        if(typeof name!=='string'||!/^[a-z][a-z0-9]*$/.test(name))throw Error('Invalid public art module');
        const module=await import('./'+name+'Models.js');
        if(typeof module[name]!=='function')throw Error('Missing sculpture '+name);
        models[name]=module[name];
      }catch(error){
        if(signal?.aborted)return;
        // Never clear footprints or plantings for a missing mesh. Other
        // collections sharing this street tile can still be displayed.
        console.warn('[world] Art collection unavailable',name,error);
        if(document.getElementById('dev-version'))window.dispatchEvent(new Event('world:missing-scenery'));
      }
    }
    if(signal?.aborted)return;
  }
  if(works.some(([,w])=>w.model==='ironRing'))models.ironRing=(await import('./ironRing.js')).ironRing;
  if(works.some(([,w])=>w.model==='fuzhou'))models.fuzhou=(await import('../regions/china/fuzhou/fuzhouModels.js')).fuzhou;
  if(works.some(([,w])=>w.model==='fleming'))models.fleming=(await import('./flemingCannon.js')).flemingCannon;
  if(works.some(([,w])=>w.model==='bean'))models.bean=(await import('./cloudGate.js')).cloudGate;
  if(works.some(([,w])=>w.model==='pyramid'))models.pyramid=(await import('./giza.js')).giza;
  const dcEntry=works.some(([id])=>id==='dc-washington')?(await import('./washington.js')).pavilion:null;
  let fortSite;
  if(works.some(([,w])=>w.model==='liberty')){
    fortSite=await import('./liberty.js');
    models.liberty=fortSite.liberty;
  }
  let ridgeCells;
  if(works.some(([,w])=>w.model==='wall')){
    const ridge=await import('./mutianyu.js');
    models.wall=ridge.mutianyu;
    ridgeCells=ridge.ridgeCells;
  }
  // Generated trees belong to the cell containing their trunk. A small
  // sculpture need only inspect the few blocks reached by its sightline.
  function* nearby(x,z,reach){
    const minX=Math.floor((x-reach)/cellSize),maxX=Math.floor((x+reach)/cellSize);
    const minZ=Math.floor((z-reach)/cellSize),maxZ=Math.floor((z+reach)/cellSize);
    for(let i=minX;i<=maxX;i++)for(let j=minZ;j<=maxZ;j++){
      const k=key((i+.5)*cellSize,(j+.5)*cellSize);
      const part=data.cells.get(k);
      if(part)yield [k,part];
    }
  }
  for(const [id,work] of works){
    if(regional&&!models[work.model])continue;
    const [x,z]=frame.position(...work.center),k=key(x,z);
    const radius=work.radius||work.width/2||({wall:6,liberty:40,bean:11})[work.model];
    changed.add(k);
    let edgeAt,terrace;
    if(work.model==='bean'){
      terrace=models.bean.outline.map(([a,b])=>[x+a,z+b]);
      installCourt(data,frame,key,cellSize,{source:id,local:true,surfaceBuilt:true,points:terrace},changed);
    }
    if(id==='dc-washington'&&dcEntry){
      edgeAt=dcEntry.distance;
      installCourt(data,frame,key,cellSize,dcEntry.court(x,z),changed);
    }
    if(work.model==='liberty'){
      const {fortWall,fortDistance,fort:{yaw,entry}}=fortSite;
      const c=Math.cos(yaw),s=Math.sin(yaw);
      const pt=(a,b)=>[x+a*c+b*s,z+b*c-a*s];
      edgeAt=(dx,dz)=>fortDistance(dx*c-dz*s,dx*s+dz*c);
      if(cellSize){
        const points=fortWall.map(([u,v])=>pt(u,v));
        installCourt(data,frame,key,cellSize,{source:id,local:true,surfaceBuilt:true,points},changed);
        installCourt(data,frame,key,cellSize,{source:id+'-apron',local:true, surfaceBuilt:true,
          points:[pt(-3.2,-entry+.04),pt(3.2,-entry+.04),pt(3.2,-entry-6),pt(-3.2,-entry-6)]},changed);
      }
    }
    const walking=regional&&cellSize&&id==='siam-walking';
    if(regional&&id==='fogbelt-4110675636'&&models.fogbelt.pagodaPlaza){
      const points=models.fogbelt.pagodaPlaza.map(([u,v])=>[x+u,z+v]);
      installCourt(data,frame,key,cellSize,{source:id+'-pagoda',local:true,points},changed);
    }else if(walking){
      const points=Array.from({length:96},(_,i)=>[x+39*Math.cos(i*Math.PI/48),z+39*Math.sin(i*Math.PI/48)]);
      installCourt(data,frame,key,cellSize,{source:id,local:true,surfaceBuilt:true,points},changed);
      const yaw=work.buildingFootprint[2],c=Math.cos(yaw),s=Math.sin(yaw);
      const spur=[[-3,38.5],[3,38.5],[3,53.5],[-3,53.5]].map(([a,b])=>[x+a*c+b*s,z+b*c-a*s]);
      installCourt(data,frame,key,cellSize,{source:id+'-east',local:true,surfaceBuilt:true,points:spur},changed);
    }else if(regional&&work.pavedArea)installCourt(data,frame,key,cellSize,work.pavedArea,changed);
    else if(regional){
      // The loaded model may own its paving, e.g. the slab of a sundial.
      // Mask generated plants without drawing a second surface on top.
      const outline=models[work.model]?.pavingOutline?.(id);
      if(outline){
        const finish=models[work.model].pavingFinish?.(id,x,z);
        installCourt(data,frame,key,cellSize,{
          source:id,local:true,surfaceBuilt:!finish,finish,points:outline.map(([a,b])=>[x+a,z+b])
        },changed);
        for(const court of models[work.model].sideCourts?.(id,x,z)??[]){
          installCourt(data,frame,key,cellSize,court,changed);
        }
        // A long court can cross several independently resident blocks.
        if(cellSize)for(const item of models[work.model].courtSites?.(id,x,z)??[]){
          const slot=key(item.x,item.z);
          if(!data.cells.has(slot))data.cells.set(slot,{houses:[],roads:[],rails:[],trees:[],sites:[]});
          const sites=data.cells.get(slot).sites;
          if(sites.some(p=>p.id===item.id||p.type===item.type&&
            Math.hypot(p.x-item.x,p.z-item.z)<(item.kind==='lamp'?4:1.5)))continue;
          sites.push({...handmade,...item});
          changed.add(slot);
        }
      }
    }
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    // Reuse the district renderer even on tiles missing the landmark POI.
    if(work.existing){
      // Street POIs can be rounded or point to a ticket office. Reuse the
      // owner, but anchor both the supports and the prompt at the plan centre.
      const target=data.cells.get(k);
      let site;
      for(const [key,cell] of data.cells){
        site=cell.sites.find(s=>s.type===work.existing&&Math.hypot(s.x-x,s.z-z)<80);
        if(!site)continue;
        if(cell!==target){
          cell.sites.splice(cell.sites.indexOf(site),1);
          changed.add(key);
          target.sites.push(site);
        }
        break;
      }
      if(!site){
        site={kind:'monument',type:work.existing,name:work.name};
        target.sites.push(site);
      }
      Object.assign(site,handmade,{x,z});
      site.art={...handmade,id,x,z,radius:work.radius,edgeAt:monumentRange(work.existing),
        view:frame.position(...work.view)};
      continue;
    }
    // An installation may span two plinths but still has a single record and arrival.
    const second=work.secondCenter?frame.position(...work.secondCenter):null;
    // Some monuments are also mapped as one or more building outlines.
    // Replace those shells only after their actual model has loaded.
    let covers;
    if(regional&&id==='fogbelt-4110675636'&&models.fogbelt.pagodaPlaza){
      // Retire only the four mapped shells. Preserve the other structures
      // and the separate Lantern of Peace discovery west of the plaza.
      covers=(a,b)=>Math.hypot(a-x+32.74,b-z-22.1)<4.6||
        Math.hypot(a-x+24.1,b-z-38.15)<3.65||
        Math.hypot(a-x-18.16,b-z+9.09)<4||
        Math.hypot(a-x-20.06,b-z+24.42)<3.5;
      (data.artFootprints??=[]).push(covers);
    }else if(regional&&id==='pld-pouce'&&models.garden){
      // OSM way 186981693 is the thumb itself, packed as a 12 m
      // building. Match its vertex mean inside the bronze base.
      covers=(a,b)=>Math.hypot(a-x-.234,b-z+.322)<.25;
      (data.artFootprints??=[]).push(covers);
    }else if(regional&&id==='polder-nieuwe-delftse-poort'&&models.polder){
      // The open gate itself is also packed as building 34190800.
      // Its supplemental outline has the same vertex mean.
      covers=(a,b)=>Math.hypot(a-x-2.524,b-z+7.521)<.25;
      (data.artFootprints??=[]).push(covers);
    }else if(regional&&id==='bohemia-ardo'&&models.bohemia){
      // Prague's three mapped memorial shells center within 0.54 m
      // of the statue. Stay inside the stone pedestal.
      covers=(a,b)=>Math.hypot(a-x,b-z)<.6;
      (data.artFootprints??=[]).push(covers);
    }else if(regional&&id==='harbour-9484'&&models.harbour){
      // The two Wellington Cenotaph shells center within 1.14 m of
      // the monument. Keep the override inside the central marble block.
      covers=(a,b)=>Math.hypot(a-x,b-z)<1.25;
      (data.artFootprints??=[]).push(covers);
    }else if(regional&&id==='bayside-peace'&&models.bayside){
      // The mapped core and five roof shells all center within 0.51 m
      // of the pagoda. Keep the override inside its central pedestal.
      covers=(a,b)=>Math.hypot(a-x,b-z)<1;
      (data.artFootprints??=[]).push(covers);
    }else if(regional&&id==='siam-muang'){
      // The raised podium steps inward at the paired halls. Keep the
      // separate buildings and the four public stair approaches.
      covers=(a,b)=>models.siam.muangBase(a-x,b-z);
      (data.artFootprints??=[]).push(covers);
    }else if(regional&&work.buildingFootprint){
      const [width,depth,yaw]=work.buildingFootprint,c=Math.cos(yaw),s=Math.sin(yaw);
      covers=(a,b)=>Math.abs((a-x)*c-(b-z)*s)<=width/2+.5&&
        Math.abs((a-x)*s+(b-z)*c)<=depth/2+.5;
      if(id==='siam-roi'){
        // Include the east gate and covered walk up to the service lane.
        // A narrow generic building spans the gate outside the podium.
        covers=(a,b)=>{
          const u=(a-x)*c-(b-z)*s,v=(a-x)*s+(b-z)*c;
          return (Math.abs(u)<=15.4&&v>=-14&&v<=19.6)||
            (Math.abs(u+39)<7.5&&Math.abs(v+10)<15.5);
        };
      }
      // These are separate OSM towers. Keep the public space between
      // them free of building overrides and retain the existing owner checks.
      if(id==='prairie-crown-fountain'&&second){
        const north=covers,[u,v]=second;
        covers=(a,b)=>north(a,b)||(Math.abs((a-u)*c-(b-v)*s)<=width/2+.5&&
          Math.abs((a-u)*s+(b-v)*c)<=depth/2+.5);
      }
      if(work.stands){
        // Existing concrete owns the finish. Keep the public route from
        // the Arch to the west stand free of generated grass and shrubs.
        if(id==='savanna-169866122'&&work.stands.some(([way])=>way===169866129)){
          const points=[[0,18],[96,18],[96,28],[0,28]].map(([u,v])=>[x-u*c-v*s,z-v*c+u*s]);
          installCourt(data,frame,key,cellSize,{source:id+'-west',local:true,surfaceBuilt:true,points},changed);
        }
        // Keep the concrete apron to the inner east aisle contiguous.
        // This is a surface mask only. No additional floor or travel pin.
        if(id==='savanna-169866122'&&cellSize&&work.stands.some(([way])=>way===169866130)){
          const points=[[0,28],[-96,28],[-96,16],[-46,16],[-46,18],[0,18]]
            .map(([u,v])=>[x-u*c-v*s,z-v*c+u*s]);
          installCourt(data,frame,key,cellSize,{source:id+'-east',local:true,surfaceBuilt:true,points},changed);
        }
        // Mount each spectator stand in its own street cell. Use the same
        // transforms to retire generic shells, including later tile arrivals.
        const main=covers;
        const stands=work.stands.map(([way,u,v,angle,width,depth,seat])=>{
          const a=x-u*c-v*s,b=z-v*c+u*s,slot=key(a,b),yaw=Math.PI+angle+work.buildingFootprint[2];
          const stand={way,width,depth,yaw,seat};
          if(!data.cells.has(slot))data.cells.set(slot,{houses:[],roads:[],rails:[],trees:[],sites:[]});
          data.cells.get(slot).sites.push({...handmade,kind:'monument',id,x:a,z:b,work,stand,draw:models[work.model]});
          changed.add(slot);
          const ca=Math.cos(yaw),sa=Math.sin(yaw);
          const westRow=way===169866124||way===169866121||way===169866125;
          if(id==='savanna-169866122'&&(way===169866129||way===169866130||westRow)&&cellSize){
            // One outdoor property through the rake, not a floor over the court.
            const world=(u,v)=>[a+u*ca+v*sa,b+v*ca-u*sa];
            const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>world(i*width/2,j*depth/2));
            installCourt(data,frame,key,cellSize,{source:id+'-'+way,local:true,surfaceBuilt:true,points},changed);
            // Join the two central aisles across the existing concrete.
            // Only a paving mask. Keep the open gap out of the roof
            // contacts, discovery and title. No extra surface rendered.
            // Each link belongs to the northern of its two stand records.
            // Both meet at exactly the same middle-aisle cross section.
            const previousWay=way===169866125?169866121:way===169866121?169866124:null;
            if(previousWay){
              const south=work.stands.find(row=>row[0]===previousWay);
              if(south){
                const [,su,sv,sa0,,sd]=south;
                const theta=Math.PI+sa0+work.buildingFootprint[2];
                const apron=dist=>[x-su*c-sv*s+(sd/2+dist)*Math.sin(theta),
                  z-sv*c+su*s+(sd/2+dist)*Math.cos(theta)];
                const path=[apron(0),world(0,depth/2),world(0,depth/2+4),apron(4)];
                const source=id+(way===169866125?'-west-walk-169866125':'-west-walk');
                installCourt(data,frame,key,cellSize,{source,local:true,surfaceBuilt:true,points:path},changed);
              }
            }
            const title=(px,pz,feet,ground)=>{
              const u=(px-a)*ca-(pz-b)*sa,v=(px-a)*sa+(pz-b)*ca;
              if(Math.abs(u)>width/2||Math.abs(v)>depth/2)return;
              const height=feet-ground(...world(0,depth/2-.54));
              if(height>=-.55&&height<=5.95)return 'Black Star Square';
            };
            for(const [slot,part] of nearby(a,b,Math.hypot(width,depth)/2)){
              (part.outdoorAreas??=[]).push(title);
              changed.add(slot);
            }
          }
          return (px,pz)=>Math.abs((px-a)*ca-(pz-b)*sa)<=width/2&&Math.abs((px-a)*sa+(pz-b)*ca)<=depth/2;
        });
        covers=(a,b)=>main(a,b)||stands.some(inside=>inside(a,b));
      }
      (data.artFootprints??=[]).push(covers);
    }
    // Keep a narrow gap for low inspection shots. Do not thin mapped
    // trunks or remove a swath of forest for the long aerial views.
    // A linear installation needs a narrow strip along the long axis.
    // Reuse this footprint for prompt distance and tree clearance.
    if(work.inspectionDisks?.length){
      // Disconnected casts can share a station. Keep the intervening
      // street, water and planting outside the discovery footprint.
      const disks=work.inspectionDisks;
      edgeAt=(dx,dz)=>{
        let d=Infinity;
        for(const [a,b,r] of disks)d=Math.min(d,Math.hypot(dx-a,dz-b)-r);
        return Math.max(0,d);
      };
    }else if(work.inspectionFootprint){
      const [w,d,yaw]=work.inspectionFootprint,c=Math.cos(yaw),s=Math.sin(yaw);
      edgeAt=(dx,dz)=>Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-w/2),
        Math.max(0,Math.abs(dx*s+dz*c)-d/2));
    }
    const [ex,ey,ez]=work.pose?.[0]||[0,0,0];
    const distance=Math.hypot(ex,ez);
    const corridor=regional&&ey<13&&distance>radius&&distance<36;
    const bound=Math.max(radius+1,corridor?distance+3.5:0);
    const parts=regional&&cellSize&&!second&&!covers&&bound<cellSize*2?
      nearby(x,z,bound):data.cells;
    const rashi=regional&&cellSize&&id==='deccan-705888124'&&data.mask?.artCourts?.keys.has(id);
    const teaRoom=regional&&id==='fogbelt-4110675636'&&models.fogbelt.gardenCanopy;
    const inRoom=(u,v)=>{
      const along=u*.905-v*.426,across=u*.426+v*.905;
      if(Math.abs(along)<8.8&&Math.abs(across)<4.6)return true;
      // The low third-person camera looks back over the pond-side
      // stools. Keep inferred trunks out of those ten sightlines.
      if(across<4.6||across>8.6)return false;
      const bay=Math.abs(along)-4;
      return Math.abs(bay)<3.32&&Math.abs(bay-1.38*Math.round(bay/1.38))<.54;
    };
    const treeFitsArt=([a,b,kind])=>{
      const dx=a-x,dz=b-z;
      // Keep mapped garden plants outside this court. The discovery
      // radius also covers neighbouring lawns, not all of it is masonry.
      if(id==='siam-muang'&&covers?.(a,b))return false;
      if(teaRoom&&(inRoom(dx-21.7,dz+10.2)||Math.hypot(dx-21,dz+24)<5.4))return false;
      if(rashi&&kind==='mapped')return true;
      if(terrace&&((dx>=-23&&dx<=23&&Math.abs(dz)<33)||
        (dx>=-18&&dx<=11&&Math.abs(dz)>=33&&Math.abs(dz)<42)||
        (dx>=35&&dx<=45&&Math.abs(dz)<34)))return false;
      if(work.model==='wall')return wallDistance(dx,dz)>7;
      if(edgeAt?edgeAt(dx,dz)<=1:Math.max(Math.abs(dx),Math.abs(dz))<=radius+1)return false;
      if(second&&Math.max(Math.abs(a-second[0]),Math.abs(b-second[1]))<=radius+1)return false;
      if(!corridor||kind==='mapped')return true;
      const t=Math.max(0,Math.min(1,(dx*ex+dz*ez)/(distance*distance)));
      return (dx-t*ex)**2+(dz-t*ez)**2>3.5**2;
    };
    for(const [cell,part] of (work.model==='fleming'?[]:parts)){
      if(covers&&part.houses.some(h=>covers(h.x,h.z))){
        const keep=part.houses.filter(h=>preserved(h)||h.authored||h.campusArt||h.model||h.residence||!covers(h.x,h.z));
        if(keep.length!==part.houses.length){
          part.houses=keep;
          changed.add(cell);
        }
      }
      // Ortho imagery supplies more trees at block bake time. Keep the same
      // low camera corridor for that pass, even in cells with no OSM trees.
      if((corridor||terrace||teaRoom)&&cellSize){
        const [i,j]=cell.split(',').map(Number);
        const reach=(terrace?46:teaRoom?36:bound)+cellSize*.5;
        if(Math.abs(x-(i+.5)*cellSize)<=reach&&Math.abs(z-(j+.5)*cellSize)<=reach){
          (part.artTreeChecks??=[]).push(treeFitsArt);
          changed.add(cell);
        }
      }
      const before=part.trees.length;
      if(!before)continue;
      part.trees=part.trees.filter(treeFitsArt);
      if(part.trees.length!==before)changed.add(cell);
    }
    const wheel=regional&&cellSize&&id==='siam-wheel'&&data.mask?.artCourts?.keys.has(work.pavedArea?.source);
    const grove=cellSize&&teaRoom;
    if(wheel||rashi||walking||grove){
      const reserve=(u,v,plant,pad)=>{
        const a=x+u,b=z+v,slot=key(a,b);
        if(data.mask.paving(a,b))return;
        for(const [,part] of nearby(a,b,pad)){
          if(part.trees.some(([m,n])=>(m-a)**2+(n-b)**2<pad*pad))return;
        }
        if(!data.cells.has(slot))data.cells.set(slot,{houses:[],roads:[],rails:[],trees:[],sites:[]});
        data.cells.get(slot).trees.push([a,b,'garden',plant]);
        changed.add(slot);
      };
      if(grove){
        for(const [u,v,h] of grove){
          if(!treeFitsArt([x+u,z+v,'garden']))continue;
          const tall=h>10,spread=Math.min(1.47,.48+h*.034);
          reserve(u,v,{kind:tall?'tree_round_b':'tree_round_a',spread,
            rise:h/(tall?9.18:7.02),evergreen:true,footwayRadius:.75*spread+.2,
            tint:h>20?'#315544':tall?'#48683c':'#658445'},3);
        }
      }else if(walking){
        // Paired beds west of the court, with a clear axial avenue.
        for(const side of [-1,1])for(let j=0;j<6;j++){
          const angle=side*(.27+j*.138)-.044;
          for(const r of [47,53]){
            const size=r===47?.74:.94;
            reserve(-r*Math.cos(angle),r*Math.sin(angle),{kind:'tree_round_b',spread:size,rise:size,evergreen:true,tint:'#53753d'},4);
          }
        }
      }else if(wheel){
        // Estimated broadleaf canopy around the court. The western spur,
        // outer footway and open line through the entrance stay clear.
        const grove=[
          [-13,-6,'round_b',1.14],[-8,-14,'round_a',1.07],[0,-16,'twisted_b',.94],
          [8,-12,'round_c',1.15],[14,-5,'round_b',1.09],[17,5,'twisted_b',.89],
          [10,12,'round_a',1.2],[3,16,'round_b',1.05],[-5,14,'round_c',1.13],
          [21,-9,'twisted_b',.92],[8,21,'twisted_b',.81],[23,2,'round_b',1.23]
        ];
        for(const [u,v,kind,size] of grove){
          reserve(u,v,{kind:'tree_'+kind,spread:size,rise:size,evergreen:true,tint:kind==='twisted_b'?'#436842':'#658448'},5);
        }
      }else{
        // Shylaja et al., fig. 2a from the great sundial. Low clipped
        // borders, open entrances and canopy back against the SW wall.
        // https://files.sciengine.com/pdfs/1440-2807/756168D023A844D0A30CE69641CBA33C.pdf#page=2
        // Photo estimates, never surveyed inventory. Use the existing
        // planted cell so tree clearance, terrain updates and LOD apply.
        reserve(-31,1.1,{kind:'tree_round_a',spread:.86,rise:.89,tint:'#587440'},6);
        reserve(-37.4,-.5,{kind:'tree_round_b',spread:.91,rise:.82,tint:'#466439'},6);
        const hedge={kind:'shrub',hedge:true,height:.84};
        const run=(u,v,m,n,count)=>{
          for(let j=0;j<count;j++){
            const t=j/(count-1);
            reserve(u+(m-u)*t,v+(n-v)*t,hedge,1.12);
          }
        };
        // Leave the gaps on 170189410/428 and 1545722068/70/72 open.
        run(-21.62,-15.4,-22.1,1.6,12);
        run(-10.3,-18.36,-3.1,-18.47,6);
        run(2.2,-18.52,8.1,-18.58,5);
        run(15.1,-18.64,20.2,-18.79,4);
        run(22.02,-16.6,21.88,-5.2,8);
        run(21.77,3.8,21.63,14.9,8);
      }
    }
    const site={...handmade,kind:'monument',id,x,z,work,draw:models[work.model]||draw,
      art:{...handmade,id,x,z,radius,work,second,edgeAt,view:frame.position(...work.view),square:['wall','pyramid','obelisk'].includes(work.model),wall:work.model==='wall'}};
    if(terrace)site.ring=terrace;
    if(id==='dc-washington')site.pavilion=dcEntry;
    if(work.model==='wall'&&ridgeCells&&cellSize){
      for(const [slot,ridge] of ridgeCells(x,z,key)){
        if(!data.cells.has(slot))data.cells.set(slot,{houses:[],roads:[],rails:[],trees:[],sites:[]});
        data.cells.get(slot).sites.push({...site,ridge});
        changed.add(slot);
      }
    }else data.cells.get(k).sites.push(site);
  }
  return changed;
}

export function draw({id,x,z,work:w,pavilion},ground,{box,quad,tri,parent},store,offset){
  const grade=ground(x,z);
  const entry=pavilion&&parent&&store?pavilion({x,z,base:grade,ground,parent,store,offset}):null;
  const base=entry?.datum??grade;
  const p=(a,h,b)=>[x+a,base+h,z+b];
  const block=(a,h,b,width,height,depth,color,yaw=0)=>box(...p(a,h,b),width,height,depth,yaw,color);
  function obstacle(a,b,width,depth,top,yaw=0,lo=-Infinity,extra){
    if(store)store.add(solid(offset.x+x+a,offset.z+z+b,width/2,depth/2,yaw,offset.y+base+lo,offset.y+base+top,'wall',extra));
  }
  const cream='#f3e6ce';
  function course(lo,hi,r,s,color){
    const corners=(y,d)=>[p(-d,y,-d),p(-d,y,d),p(d,y,d),p(d,y,-d)];
    const a=corners(lo,r),b=corners(hi,s);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      if(s)quad(a[i],a[j],b[j],b[i],color);
      else tri(a[i],a[j],b[i],color);
    }
  }
  if(id==='csula-golden-eagle'){
    // Bronze, tree snag and splayed flight feathers share the tile batch.
    const dark='#403932',bronze='#635240',edge='#867052';
    block(0,.08,0,1.22,.32,1.22,'#a36b54');
    course(.24,1.04,.57,.36,'#bd8467');
    block(0,1.07,0,.76,.06,.76,'#83543e');
    obstacle(0,0,1.22,1.22,1.1,0,-.1);
    obstacle(0,0,.71,.72,2.28,0,1.1);
    // Swept sections parallel to XZ. Offset successive rings toward the
    // walk (-X) for the hooked bill and back toward the library for the tail.
    function casting(rows,color,n=8){
      let prev;
      for(const [y,u,v,rx,rz] of rows){
        const ring=Array.from({length:n},(_,i)=>{
          const a=-i*2*Math.PI/n;
          return p(u+rx*Math.cos(a),y,v+rz*Math.sin(a));
        });
        if(prev)for(let i=0;i<n;i++){
          const j=(i+1)%n;
          if(prev.tip)tri(prev[i],ring[j],ring[i],color);
          else if(!rx)tri(prev[i],prev[j],ring[i],color);
          else quad(prev[i],prev[j],ring[j],ring[i],color);
        }
        ring.tip=!rx;
        prev=ring;
      }
    }
    casting([[1.08,0,0,.31,.28],[1.25,.05,0,.21,.19],[1.51,.14,0,.08,.10],[1.84,.03,0,0,0]],dark);
    casting([[1.16,.03,0,.12,.08],[1.32,-.13,0,.09,.07],[1.51,-.28,.07,0,0]],bronze);
    for(const side of [-1,1]){
      const s=side;
      casting([[1.54,-.18,s*.09,0,0],[1.61,-.14,s*.09,.045,.035],[1.87,.02,s*.08,.07,.05],[1.96,.06,s*.08,0,0]],edge);
      casting([[1.93,.02,s*.06,0,0],[2.18,.04,s*.25,.28,.11],[2.48,.11,s*.49,.25,.09],[2.78,.27,s*.77,0,0]],dark);
      for(let i=0;i<10;i++){
        const t=i/9,u=.35-.45*t;
        casting([[2.18,.04,s*.25,0,0],[2.42,u*.67,s*.46,.095,.065],
          [2.68+.19*t,u+.11,s*(.74+.12*t),.068,.045],
          [2.77+.30*t,u+.24,s*(.85+.21*t),0,0]],i%2?bronze:dark,6);
      }
    }
    for(let i=-2;i<=2;i++)casting([[1.91,.14,0,0,0],[2.035,.37,i*.052,.23,.055],[2.13,.71,i*.095,0,0]],dark,6);
    casting([[1.74,.04,0,0,0],[1.9,.03,0,.28,.16],[2.04,-.07,0,.33,.20],[2.17,-.1,0,.19,.14],[2.22,-.12,0,0,0]],bronze);
    casting([[1.87,-.43,0,0,0],[2,-.4,0,.14,.11],[2.1,-.36,0,.12,.1],[2.16,-.31,0,0,0]],edge);
    casting([[1.81,-.57,0,0,0],[1.94,-.545,0,.063,.053],[2.02,-.48,0,0,0]],dark);
    return;
  }
  if(w.model==='obelisk'){
    const r=w.width/2,h=w.height;
    const dc=id==='dc-washington';
    // NGS 2013–14 used the present public entrance as the zero. Keep the
    // historic 500 ft shoulder and 504 ft windows on the same shifted datum.
    // Buenos Aires: municipal Esquema de remate, 3.5 m square at +63 m.
    const shift=dc?(555*12+5.125)*.0254-h:0;
    const shoulder=dc?152.4-shift:63,top=dc?(34*12+5.5)*.0254/2:1.75;
    course(-4,0,r,r,cream);
    if(dc){
      const join=45.72-shift,mid=r+(top-r)*join/shoulder;
      if(entry)entry.shaft(r,top,join,shoulder,h);
      else{
        course(0,join,r,mid,'#eee3d1');
        course(join,shoulder,mid,top,'#e6daca');
      }
    }else course(0,shoulder,r,top,'#f1ece1');

    // Cut each face around the actual aperture. Window spacing, reveals,
    // and the size of the single Buenos Aires opening are approximations.
    const windows=glazing(parent);
    const sill=dc?504*.3048-shift:63.16;
    const half=dc?.4572:.5,ends=dc?[-1.45,1.45]:[0];
    const widthAt=y=>top*(h-y)/(h-shoulder);
    const head=dc?h-.225:h;
    const stone=dc?'#ebdcc4':'#f1ece1',reveal=dc?'#aa9981':'#c5bfaf';
    for(const sign of [-1,1])for(const eastWest of [true,false]){
      const high=sill+(dc?(eastWest&&sign>0?24.5:18)*.0254:.72);
      const pt=(u,y,d=0)=>{
        const edge=sign*(widthAt(y)-d);
        return eastWest?p(edge,y,u):p(u,y,edge);
      };
      function strip(y,t,l,m,a,b){
        quad(pt(l,y),pt(m,y),pt(b,t),pt(a,t),stone);
      }
      strip(shoulder,sill,-top,top,-widthAt(sill),widthAt(sill));
      let l=-widthAt(sill),a=-widthAt(high);
      for(const centre of ends){
        const u=centre-half,v=centre+half;
        strip(sill,high,l,u,a,u);
        const aperture=depth=>[pt(u,sill,depth),pt(v,sill,depth),pt(v,high,depth),pt(u,high,depth)];
        const outer=aperture(0),inner=aperture(.16);
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          quad(outer[i],outer[j],inner[j],inner[i],reveal);
        }
        windows.pane(...inner);
        l=a=v;
      }
      strip(sill,high,l,widthAt(sill),a,widthAt(high));
      if(dc)strip(high,head,-widthAt(high),widthAt(high),-widthAt(head),widthAt(head));
      else tri(pt(-widthAt(high),high),pt(widthAt(high),high),pt(0,h),stone);
    }
    if(dc)course(head,h,widthAt(head),0,'#b7b8b4');
    windows.finish();

    // Use the local width at each height. A single base-sized box used to
    // leave climbers standing several metres out in the air near the peak.
    function taper(lo,hi,a,b){
      if(!store)return;
      const n=Math.ceil((a-b)/.2),step=(hi-lo)/n;
      for(let i=0;i<n;i++){
        const width=2*(a+(b-a)*(i+.5)/n);
        const bottom=lo+i*step,end=lo+(i+1)*step;
        if(!dc||!entry){
          obstacle(0,0,width,width,end,0,bottom);
          continue;
        }
        // Same stepped exterior, with continuous clearances inside it.
        function ring(from,to,radius){
          if(to<=from)return;
          const span=width/2-radius,center=radius+span/2;
          for(const sign of [-1,1]){
            obstacle(sign*center,0,span,width,to,0,from);
            obstacle(0,sign*center,2*radius,span,to,0,from);
          }
        }
        ring(bottom,Math.min(end,shoulder),1.59);
        ring(Math.max(bottom,shoulder),Math.min(end,shoulder+2.9),3.7);
        if(end>shoulder+2.9)obstacle(0,0,width,width,end,0,Math.max(bottom,shoulder+2.9));
      }
    }
    const start=entry?.lid??0;
    if(!entry)obstacle(0,0,w.width,w.width,0);
    taper(start,shoulder,r+(top-r)*start/shoulder,top);
    taper(shoulder,h,top,0);
    return;
  }
}
