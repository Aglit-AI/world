// Infer a small frontage only where a cluster of business points has no
// mapped buildings. Keep the real point inside its inferred footprint.
const shops=new Set(['cafe','restaurant','market','hotel','bank','clinic']);
export function infill({cells,places,names,at,owns,campus,x0,z0,span,clearings,routes,vegetation}){
  const dots=places.filter(p=>shops.has(p.kind)&&owns(p.x,p.z)&&!campus(p.x,p.z))
    .sort((a,b)=>a.x-b.x||a.z-b.z);
  const lanes=names.filter(([name])=>/胡同|古街|hutong/i.test(name));
  if(dots.length<2&&!lanes.length)return;
  const block=(i,j)=>cells.get(i+','+j);
  const candidates=[],cluster=new Set();
  for(let k=0;k<dots.length;k++){
    const p=dots[k],i=Math.floor(p.x/128),j=Math.floor(p.z/128);
    const homes=block(i,j)?.houses||[];
    if(homes.length>=6||homes.reduce((sum,h)=>sum+h.size,0)>2000)continue;
    // Co-located POIs may just be departments of a single building.
    for(let n=k+1;n<dots.length&&dots[n].x-p.x<86;n++){
      const q=dots[n],d=(p.x-q.x)**2+(p.z-q.z)**2;
      if(d>64&&d<86**2){cluster.add(p);cluster.add(q);break}
    }
    if(cluster.has(p))candidates.push({p,i,j});
  }
  // Reconstruct low street walls along historic lanes in footprint-poor
  // districts only. Never give these inferred homes a real business name.
  const housing=[];
  for(const data of cells.values()){
    if(!lanes.length||data.houses.length>3)continue;
    for(let j=0;j<data.roads.length;j+=5){
      const road=data.roads[j],[x,z,dx,dz,w]=road;
      if(w<3||w>7||!lanes.some(([,u,v])=>(x-u)**2+(z-v)**2<145**2))continue;
      const k=(w*.5+9.75)/Math.hypot(dx,dz);
      for(const dir of [1,-1]){
        const a=x+dir*k*dz,b=z-dir*k*dx;
        if(owns(a,b))housing.push({p:{x:a,z:b,kind:'residential'},i:Math.floor(a/128),j:Math.floor(b/128),fixed:road});
      }
    }
  }
  if(!candidates.length&&!housing.length)return;

  // A single occupancy snapshot covers tile buffers, holes and irregular
  // lots, including mapped buildings whose centres fall on the next tile.
  const canvas=document.createElement('canvas'),side=Math.ceil(span/2);
  canvas.width=canvas.height=side;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx){canvas.width=canvas.height=0;return}
  ctx.scale(.5,.5);ctx.translate(-x0,-z0);ctx.lineJoin=ctx.lineCap='round';
  function reserve({paths,shade,width}){
    ctx.beginPath();
    for(const path of paths){
      ctx.moveTo(...path[0]);
      for(let k=1;k<path.length;k++)ctx.lineTo(...path[k]);
      if(shade)ctx.closePath();
    }
    if(shade)ctx.fill('evenodd');
    if(width){ctx.lineWidth=width;ctx.stroke()}
  }
  // This occupancy copy outlives the canvas. Free its backing before the
  // same tile allocates another full-size mask for vegetation.
  let occupied;
  try{
    clearings.forEach(reserve);vegetation.forEach(reserve);routes.forEach(reserve);
    occupied=ctx.getImageData(0,0,side,side).data;
  }finally{canvas.width=canvas.height=0}
  let count=0;
  for(const {p,i,j,fixed} of candidates.concat(housing)){
    if(count>=(fixed?640:128)){if(fixed)break;continue}
    const {x,z,kind,style,name}=p;
    if((block(i,j)?.houses.length||0)>=(fixed?20:6))continue;
    let road=fixed,best=fixed?0:32**2;
    if(!fixed)for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      for(const r of block(a,b)?.roads||[]){
        const d=(x-r[0])**2+(z-r[1])**2;
        if(r[4]>=5&&d<best){road=r;best=d}
      }
    }
    if(!road)continue;
    const length=Math.hypot(road[2],road[3]),c=road[2]/length,s=road[3]/length;
    const direction=(x-road[0])*(-s)+(z-road[1])*c<0?-1:1;
    const large=kind==='hotel'||kind==='bank'||kind==='market';
    for(const [w,d] of fixed?[[11,9]]:large?[[16,12],[11,9]]:[[11,9],[8,7]]){
      // Make room for the pavement without relocating a business off its lot.
      const shift=fixed?0:direction*Math.min(d/2-1,Math.max(0,road[4]/2+d/2+3-Math.sqrt(best)));
      const u=x-s*shift,v=z+c*shift;
      const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
        [u+(c*w*a-s*d*b)/2,v+(s*w*a+c*d*b)/2]);
      if(ring.some(([a,b])=>!owns(a,b)||campus(a,b)))continue;
      const pixels=[];
      const radius=Math.hypot(w,d)/2+2;
      let fits=true;
      scan:for(let a=Math.floor((u-x0-radius)/2);a<=(u-x0+radius)/2;a++){
        for(let b=Math.floor((v-z0-radius)/2);b<=(v-z0+radius)/2;b++){
          const dx=x0+2*a+1-u,dz=z0+2*b+1-v;
          if(Math.abs(dx*c+dz*s)>w/2+1.5||Math.abs(-dx*s+dz*c)>d/2+1.5)continue;
          const k=(b*side+a)*4+3;
          if(a<0||b<0||a>=side||b>=side||occupied[k]){fits=false;break scan}
          pixels.push(k);
        }
      }
      if(!fits)continue;
      for(const k of pixels)occupied[k]=255;
      const height=fixed?4.2:kind==='hotel'?14:large?10.6:kind==='cafe'?4.4:7.6;
      at(u,v).houses.push({x:u,z:v,kind:fixed?null:kind,style,name,listing:p.listing,rim:[ring],size:w*d,height,pitched:height<10,inferred:true});
      clearings.push({paths:[ring],shade:'#000',width:2});
      count++;break;
    }
  }
}
