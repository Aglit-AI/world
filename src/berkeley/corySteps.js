// West of Cory Hall. © OpenStreetMap contributors, ODbL 1.0, 2026-12-25.
// https://www.openstreetmap.org/copyright — ways 44075184, 1377317326,
// 1377317325. Along-track profile from USGS 3DEP CA_AlamedaCo_3_2021,
// tools/berkeley-stair-profile.py. Heights relative to the 96 m datum.
// Short drops and level stretches are visible, not individual risers or rails.
const x0=-26.6,z0=-350.3,dx=9.4,dz=37.2,length=Math.hypot(dx,dz);
const nx=dx/length,nz=dz/length;
const along=(x,z)=>(x-x0)*nx+(z-z0)*nz;
// Conservative strip common to the flights. West of -.5 m at station 32
// the returns fall to a different path almost a metre below the landing.
const west=-.5,east=1.9,start=-4;
export function onCorySteps(x,z){
  if(x< -29||x> -15||z< -355||z> -312)return false;
  const t=along(x,z),u=(x-x0)*nz-(z-z0)*nx;
  return t>=start&&t<=length&&u>=west&&u<=east;
}

// The 2.1 m centreline misses the east side of the modeled stairs.
// Extend the existing half-metre path mask only on that side. Cap at
// zero so the terrain gets the edge tone without adding flagstone faces.
export function maskCorySteps(lanes,stride){
  for(let z=-355;z<=-312;z+=.5)for(let x=-29;x<=-14;x+=.5){
    const t=along(x,z),u=(x-x0)*nz-(z-z0)*nx;
    if(t<start||t>length||u<0||u>east+.75)continue;
    const k=(z+445)*2*stride+(x+510)*2;
    lanes[k]=Math.max(lanes[k],Math.min(0,east-u));
  }
}

export function corySteps(ground,group,box,quad){
  const X=(t,u)=>x0+nx*t+nz*u,Z=(t,u)=>z0+nz*t-nx*u,yaw=Math.atan2(nx,nz);
  const point=(t,u,y)=>[X(t,u),y,Z(t,u)];
  const grade=t=>Math.max(ground(X(t,west),Z(t,west)),ground(X(t,east),Z(t,east)))+.05;
  group(X(21,0),Z(21,0));
  // Station in metres, elevation, estimated risers from previous station.
  // The 5 m terrain grid stands above the scan at 7.5, 16 and 35 m.
  // Clear it at these transitions and feather both ends into the live mesh.
  const profile=[
    [start,grade(start)],[0,17.23],[5.8,16.80],[7.5,16.25,4],
    [12.4,16.08],[13.3,15.62,3],[14.9,15.62],[16,15.28,3],
    [20.4,15.12],[21.4,14.65,3],[23.45,14.65],[24.55,14.22,3],
    [26,14.22],[27,13.76,3],[28.8,13.76],[31.1,12.77,7],
    [33,12.77],[35.1,12.15,5],[length,grade(length)]
  ];
  const metal='#40515a',runs=[];
  function slab(a,b,h,k,color){
    quad(point(a,west,h),point(b,west,k),point(b,east,k),point(a,east,h),color);
    for(const u of [west,east]){
      const p=point(a,u,h),q=point(b,u,k),r=point(b,u,k-1.25),s=point(a,u,h-1.25);
      if(u===west)quad(s,r,q,p,color);else quad(p,q,r,s,color);
    }
  }
  const first=profile[0][1],last=profile[profile.length-1][1];
  quad(point(start,east,first),point(start,east,first-.4),point(start,west,first-.4),point(start,west,first),'#aa9f92');
  quad(point(length,west,last),point(length,west,last-.4),point(length,east,last-.4),point(length,east,last),'#aa9f92');
  for(let n=1;n<profile.length;n++){
    const [a,top]=profile[n-1],[b,bottom,count]=profile[n];
    runs.push({a,b,top,bottom,count});
    if(!count){
      slab(a,b,top,bottom,'#c7bfb0');
      continue;
    }
    const depth=(b-a)/count,rise=(top-bottom)/count;
    for(let i=0;i<count;i++){
      const t=a+i*depth,y=top-i*rise;
      slab(t,t+depth,y,y,i%2?'#c3bbaf':'#c9c1b4');
      quad(point(t+depth,west,y),point(t+depth,west,y-rise),
        point(t+depth,east,y-rise),point(t+depth,east,y),'#aa9f92');
    }
    // Keep side paths open across each landing.
    for(const u of [west+.07,east-.07]){
      for(const [t,h] of [[a,top],[b,bottom]])box(...point(t,u,h+.45),.065,1.02,.065,yaw,metal);
      const p=(s,h)=>point(a,u+s,top+h),q=(s,h)=>point(b,u+s,bottom+h);
      quad(p(-.04,.96),q(-.04,.96),q(.04,.96),p(.04,.96),metal);
      quad(p(-.04,.88),q(-.04,.88),q(-.04,.96),p(-.04,.96),metal);
      quad(q(.04,.88),p(.04,.88),p(.04,.96),q(.04,.96),metal);
    }
  }
  return (x,z,treads)=>{
    const t=along(x,z);
    for(const {a,b,top,bottom,count} of runs)if(t<=b){
      const f=(t-a)/(b-a);
      return top+(bottom-top)*(treads&&count?Math.floor(f*count)/count:f);
    }
  };
}
