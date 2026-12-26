import {wallDistance} from './mutianyuPath.js';
import {box as solid} from '../climb/solids.js';

// Original stylized studies in local metres. Mount and unload with the street.
export async function placeOutdoor(data,frame,key,works,regional=false,signal){
  // Import the detailed model only when its own z14 tile arrives.
  const models=Object.create(null);
  const changed=new Set();
  if(regional){
    const names=new Set(works.map(([,w])=>w.model));
    for(const name of names){
      if(signal?.aborted)return;
      if(!/^[a-z][a-z0-9]*$/.test(name))throw Error('Invalid public art module');
      const module=await import('./'+name+'Models.js');
      if(typeof module[name]!=='function')throw Error('Missing sculpture '+name);
      models[name]=module[name];
    }
    if(signal?.aborted)return;
  }
  if(works.some(([,w])=>w.model==='bean'))models.bean=(await import('./cloudGate.js')).cloudGate;
  if(works.some(([,w])=>w.model==='pyramid'))models.pyramid=(await import('./giza.js')).giza;
  if(works.some(([,w])=>w.model==='liberty'))models.liberty=(await import('./liberty.js')).liberty;
  if(works.some(([,w])=>w.model==='wall'))models.wall=(await import('./mutianyu.js')).mutianyu;
  for(const [id,work] of works){
    const [x,z]=frame.position(...work.center),k=key(x,z);
    const radius=work.radius||work.width/2||({wall:6,liberty:40,bean:11})[work.model];
    changed.add(k);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    // Reuse the district renderer even on tiles missing the landmark POI.
    if(work.existing){
      let site;
      for(const cell of data.cells.values()){
        site=cell.sites.find(s=>s.type===work.existing&&Math.hypot(s.x-x,s.z-z)<80);
        if(site)break;
      }
      if(!site){
        site={kind:'monument',type:work.existing,x,z,name:work.name};
        data.cells.get(k).sites.push(site);
      }
      site.art={id,x:site.x,z:site.z,radius:work.radius,view:frame.position(...work.view)};
      continue;
    }
    for(const [cell,part] of data.cells){
      const before=part.trees.length;
      part.trees=part.trees.filter(([a,b])=>work.model==='wall'?
        wallDistance(a-x,b-z)>7:Math.max(Math.abs(a-x),Math.abs(b-z))>radius+1);
      if(part.trees.length!==before)changed.add(cell);
    }
    data.cells.get(k).sites.push({kind:'monument',id,x,z,work,draw:models[work.model]||draw,
      art:{id,x,z,radius,work,view:frame.position(...work.view),square:['wall','pyramid','obelisk'].includes(work.model),wall:work.model==='wall'}});
  }
  return changed;
}

function draw({id,x,z,work:w},ground,{box,quad,tri},store,offset){
  const base=ground(x,z);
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
  if(w.model==='obelisk'){
    const r=w.width/2,h=w.height;
    const dc=id==='dc-washington';
    // The stone break at 150 feet and windows at 500 feet belong to
    // Washington. Prebisch's much narrower shaft has one opening per side.
    const shoulder=dc?152.4:63.5,top=dc?5.23:2.43;
    course(-4,0,r,r,cream);
    if(dc){
      const join=45.72,mid=r+(top-r)*join/shoulder;
      course(0,join,r,mid,'#dacbbb');
      course(join,shoulder,mid,top,cream);
    }else course(0,shoulder,r,top,'#f1ece1');
    course(shoulder,h,top,0,'#ebdcc4');
    const y=dc?151.2:62.5,face=top+(r-top)*(1-y/shoulder);
    for(const side of [-1,1])for(const d of dc?[-1.45,1.45]:[0]){
      block(d,y,side*face,dc?.91:1,dc?1.22:.72,.12,'#4b4545');
      block(side*face,y,d,.12,dc?1.22:.72,dc?.91:1,'#4b4545');
    }
    obstacle(0,0,w.width,w.width,h);
    return;
  }
}
