// transportation_name has independent geometry. Keep local line segments
// with the existing 128 m cells, without adding new blocks or frame work.
export function indexStreetNames(cells,names){
  for(const [name,,,,kind,,paths] of names){
    if(kind!=='street'||!paths||typeof name!=='string')continue;
    for(const path of paths)for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i],len=Math.hypot(a-x,b-z);
      if(len<.1)continue;
      const line={name,x,z,ux:(a-x)/len,uz:(b-z)/len,len};
      for(let u=Math.floor((Math.min(x,a)-8)/128);u<=Math.floor((Math.max(x,a)+8)/128);u++)
      for(let v=Math.floor((Math.min(z,b)-8)/128);v<=Math.floor((Math.max(z,b)+8)/128);v++){
        const part=cells.get(u+','+v);
        if(part?.roads.length)(part.streetLabels??=[]).push(line);
      }
    }
  }
}

const suffix={street:'St',avenue:'Ave',boulevard:'Blvd',road:'Rd',drive:'Dr',
  lane:'Ln',place:'Pl',court:'Ct',terrace:'Ter',parkway:'Pkwy',highway:'Hwy',circle:'Cir'};
function bladeName(raw){
  return raw.trim().replace(/\s+/g,' ').replace(/ (street|avenue|boulevard|road|drive|lane|place|court|terrace|parkway|highway|circle)\.?$/i,
    (_,word)=>' '+suffix[word.toLowerCase()]);
}

// Sample inside this arm rather than on the shared node. A road can
// change name across the junction. Never match a nearby parallel street.
function armName(arm,x,z,parts){
  if(arm.name)return bladeName(arm.name);
  x+=arm.ux*4;z+=arm.uz*4;
  let best=2.5,choice='',other=Infinity;
  for(const part of parts)for(const line of part.streetLabels||[]){
    const dot=Math.abs(arm.ux*line.ux+arm.uz*line.uz);
    if(dot<.93)continue;
    const dx=x-line.x,dz=z-line.z,t=Math.max(0,Math.min(line.len,dx*line.ux+dz*line.uz));
    const score=Math.hypot(dx-t*line.ux,dz-t*line.uz)+8*(1-dot);
    if(score<best){
      if(choice&&line.name!==choice)other=best;
      best=score;choice=line.name;
    }else if(line.name!==choice)other=Math.min(other,score);
  }
  return other-best<.35?'':bladeName(choice);
}

function connectedArms(paths,streets,x,z,parts){
  const arms=[];
  for(const i of streets){
    const s=paths[i],[a,b,dx,dz]=s;
    if(Math.abs(x-a)>2.5||Math.abs(z-b)>2.5)continue;
    const len=Math.hypot(dx,dz);
    if(len<.04)continue;
    const u=dx/len,v=dz/len,t=(a-x)*u+(b-z)*v;
    if(Math.abs(t)>len/2+.75||Math.abs((a-x)*v-(b-z)*u)>.75)continue;
    for(const side of [-1,1]){
      const ux=u*side,uz=v*side;
      if(t*side+len/2<.4||arms.some(q=>q.ux*ux+q.uz*uz>.92))continue;
      arms.push({ux,uz,name:s.road.name});
    }
  }
  if(arms.length>=3)for(const arm of arms)arm.name=armName(arm,x,z,parts);
  return arms;
}

export function nameSignalPosts(posts,paths,streets,parts){
  const junctions=[];
  for(const p of posts){
    if(p.type!=='light'&&p.type!=='stop'&&p.type!=='streetName')continue;
    const x=p.junctionX,z=p.junctionZ;
    let j=junctions.find(q=>(q.x-x)**2+(q.z-z)**2<4);
    if(!j){
      j={x,z,arms:connectedArms(paths,streets,x,z,parts),signed:[]};
      junctions.push(j);
    }
    const arms=j.arms;
    if(arms.length<3)continue;
    p.junctionType=arms.length===3?'three-way':arms.length===4?'four-way':'multi-way';
    // Prefer the two arms on this corner. Repeat a pair only across
    // the junction, where the original blades face away or are distant.
    const dx=p.x-x,dz=p.z-z;
    let incoming,cross;
    for(const arm of arms){
      const dot=arm.ux*p.ux+arm.uz*p.uz;
      if(dot<-.85)incoming=arm;
      if(Math.abs(dot)<.7&&(!cross||dx*(arm.ux-cross.ux)+dz*(arm.uz-cross.uz)>0))cross=arm;
    }
    const signs=[];
    for(const arm of [incoming,cross]){
      if(!arm?.name||signs.some(s=>s.name===arm.name))continue;
      if(j.signed.some(q=>q.name===arm.name&&q.dx*dx+q.dz*dz>-.35*Math.hypot(dx,dz)*Math.hypot(q.dx,q.dz)))continue;
      signs.push(arm);
      j.signed.push({name:arm.name,dx,dz});
    }
    if(signs.length)p.streetNames=signs;
  }
}
