// Home survey metres, same frame and clipping limits as streets.js.
// Only a mounted floor owns a room. Outdoor points never imply a floor.
import {undergroundName} from './campusMap.js';
import {isGenericHall,mapLabel} from '../submaps/circulation.js';

export function inSurvey(frame,x,z){
  return frame.home&&x>=-495&&x<=335&&z>=-435&&z<=345;
}

// Walk edges in model.json around the Glade. Exclude the Doe terrace
// and the underground stacks beneath the lawn. This is a label boundary.
const glade=[[[-182.2,-144.9],[-177.4,-147.7],[-168.4,-153.7],[-154.4,-159.8],
  [-138.6,-163.3],[-126,-162.1],[-113.8,-158.5],[-100.3,-149.6],[-90.5,-138.3],
  [-84.7,-123.7],[-78,-101.2],[-82.2,-100.1],[-100.1,-97.2],[-124.8,-89.4],
  [-138.7,-88.9],[-156.9,-92.8],[-178,-90.4],[-194.3,-84.1],[-201.2,-80.5],
  [-196.3,-95.3],[-193.7,-108.6],[-191.2,-117.2],[-188.3,-126.3],[-183,-139.8]]];

function contains(rings,x,z){
  let inside=false;
  for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside;
  }
  return inside;
}

// UC Library /visit/transportation-studies and /visit/engineering.
// These are tenants, never outdoor destinations. A pin is not a room
// boundary. Require a matching occupied room on the mounted plan.
const libraryHosts=new Map([
  ['Harmer E. Davis Transportation Library','McLaughlin Hall'], // 412
  ['Kresge Engineering & Mathematical Sciences Library','Grimes Engineering Center']
]);
const bent='The Bent of The Tau Beta Pi Association - CA Alpha Chapter';

export function roomAt(plan){
  const floor=plan.plans?.find(f=>f.id===plan.id);
  if(!floor)return '';
  const {x,z}=plan;
  // A floor title, stair run or lift departure floor is not a room.
  for(const r of floor.rooms||[]){
    if(r.planOnly||!r.name||r.kind==='stairs'||r.kind==='lift'||isGenericHall(r))continue;
    if(plan.room&&plan.room!==r.name)continue;
    if(x>=r.x&&z>=r.z&&x<r.x+r.w&&z<r.z+r.d)return mapLabel(r.name);
  }
  return '';
}

export function surveyPlaces(list,points,roads){
  const bins=new Map(),cell=v=>Math.floor(v/40),key=(i,j)=>i*1024+j;
  function index(item,l,t,r,b){
    for(let i=cell(l);i<=cell(r);i++)for(let j=cell(t);j<=cell(b);j++){
      const k=key(i,j);
      if(!bins.has(k))bins.set(k,[]);
      bins.get(k).push(item);
    }
  }
  const buildings=new Set();
  for(const h of list){
    if(!h.name||!h.rim?.length||undergroundName(h.name))continue;
    let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
    for(const ring of h.rim)for(const [x,z] of ring){
      l=Math.min(l,x);t=Math.min(t,z);r=Math.max(r,x);b=Math.max(b,z);
    }
    buildings.add(h.name);
    index({host:h,size:(r-l)*(b-t)},l,t,r,b);
  }
  for(const [name,x,z] of points){
    if(!name||undergroundName(name)||name==='Memorial Glade')continue;
    // Several Cory wayfinding pins are outside the wall, including on the
    // opposite approach. A building with a surveyed rim owns only that rim.
    if(buildings.has(name)||libraryHosts.has(name))continue;
    index({name,x,z},x-4,z-4,x+4,z+4);
  }
  let generation=-1,works=[];
  return function locate(x,z,plan,indoor,inside){
    const local=bins.get(key(cell(x),cell(z)));
    let host;
    if(local)for(const p of local){
      if(p.host&&(!host||p.size<host.size)&&contains(p.host.rim,x,z))host=p;
    }
    if(plan||inside||indoor){
      const room=plan&&roomAt(plan);
      // Preserve explicit, floor-aware room callbacks (e.g. Doe's annex).
      // A callback disagreeing with the live map cannot override that floor.
      const explicit=indoor&&(!plan||plan.room===indoor)&&mapLabel(indoor);
      const building=host?.host.name,heading=mapLabel(plan?.name);
      const label=room||explicit;
      const parent=libraryHosts.get(label);
      if(parent){
        if(room&&(!building||building===parent)&&heading.split(' · ')[0]===parent)return room;
      }else if(label&&label!==bent)return label;
      // The map may carry a display suffix (Cory Hall · Estimated).
      // Never turn a tenant title or an outdoor object into a building.
      if(heading&&!libraryHosts.has(heading)&&heading!==bent){
        if(building&&heading.startsWith(building+' · '))return building;
        return heading;
      }
      return building||'UC Berkeley';
    }
    if(host)return host.host.name;
    if(generation!==roads.artGeneration){
      generation=roads.artGeneration;
      works=roads.artPoints().filter(q=>q.edgeAt&&q.work);
    }
    for(const q of works){
      if(q.group.visible&&q.group.parent?.visible&&q.edgeAt(x-q.x,z-q.z)<=0){
        const title=q.work.title||q.work.name;
        if(title)return title;
      }
    }
    if(contains(glade,x,z))return 'Memorial Glade';
    let best,d2=16;
    if(local)for(const p of local){
      if(p.host)continue;
      const d=(p.x-x)**2+(p.z-z)**2;
      if(d<d2){best=p;d2=d}
    }
    return best?.name||'UC Berkeley';
  };
}
