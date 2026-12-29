import {box} from '../climb/solids.js';

// Five-metre map mask. Keep one byte per sample and discard the canvas.
const categories={
  urban:'residential commercial industrial retail railway airport hospital construction',
  grounds:'school university college',
  court:'pitch track stadium playground sports_centre',
  hard:'parking pedestrian',
  field:'farmland farm orchard vineyard farmyard',
  grass:'grass grassland park garden recreation_ground meadow village_green',
  woods:'wood forest',
  scrub:'scrub heath grassland_dry',
  sand:'sand beach dune desert',
  stone:'rock bare_rock scree shingle quarry stone gravel',
  snow:'ice glacier snow',
  water:'water wetland river lake reservoir ocean'
};
const kinds=new Map();
for(const [kind,keys] of Object.entries(categories))for(const k of keys.split(' '))kinds.set(k,kind);
const ids=['','urban','field','grass','woods','scrub','sand','stone','snow','water','rust','grounds','court','hard'];
export function coverBuilder(x0,z0,span,packIce=false){
  const layers=ids.map(()=>[]),waters=new WeakMap(),waterNames=new WeakMap();
  function add(layer,tags,paths){
    const kind=layer==='water'?'water':layer==='park'?'grass':
      ['landuse','landcover'].includes(layer)?kinds.get(tags.subclass)||kinds.get(tags.class):null;
    // Ice replaces the ocean polygon before rasterization. This also
    // keeps waves, fish, casts and Dive off the solid surface.
    if(packIce&&kind==='water'&&/^(ocean|sea)$/.test(tags.class)){
      layers[ids.indexOf('snow')].push(paths);
      return;
    }
    if(kind==='water'){
      const type=tags.class;
      waterNames.set(paths,tags.name||tags['name:en']);
      waters.set(paths,/^(ocean|sea)$/.test(type)?'ocean':/^(river|canal|stream)$/.test(type)?'stream':/^(lake|reservoir|pond)$/.test(type)?'lake':null);
    }
    if(kind)layers[ids.indexOf(kind)].push(paths);
  }
  function finish(names){
    const size=Math.ceil(span/5),canvas=document.createElement('canvas'),water=[];
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');
    ctx.scale(size/span,size/span);ctx.translate(-x0,-z0);
    const red=names.some(([name])=>/red (rock|cliff|mesa|canyon|sandstone)|roche rouge|roca roja|赤岩|丹霞/i.test(name));
    // Fine mapped regions override a larger parcel, even when a district
    // is also marked residential. The index is stable for surface queries.
    for(const i of [1,11,2,3,4,5,6,7,8,12,13,9]){
      ctx.fillStyle='rgb('+i*20+',0,0)';
      for(const paths of layers[i]){
        // The five-metre land classification is fine for tree placement,
        // but would turn a diagonal bank into stairs. Keep just the water
        // outlines for the camera's local mask. Preserve islands and holes.
        if(i===9){
          const path=new Path2D();
          let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
          for(const ring of paths){
            path.moveTo(...ring[0]);
            for(let j=0;j<ring.length;j++){
              const [x,z]=ring[j];
              if(j)path.lineTo(x,z);
              left=Math.min(left,x);right=Math.max(right,x);
              top=Math.min(top,z);bottom=Math.max(bottom,z);
            }
            path.closePath();
          }
          water.push({path,left,top,right,bottom,habitat:waters.get(paths),name:waterNames.get(paths)});
          ctx.fill(path,'evenodd');
          continue;
        }
        ctx.beginPath();
        for(const ring of paths){
          ctx.moveTo(...ring[0]);
          for(let j=1;j<ring.length;j++)ctx.lineTo(...ring[j]);
          ctx.closePath();
        }
        ctx.fill('evenodd');
      }
    }
    const raw=ctx.getImageData(0,0,size,size).data,grid=new Uint8Array(size*size);
    for(let k=0;k<grid.length;k++){
      const i=Math.round(raw[k*4]/20);
      if(raw[k*4+3]>125&&Math.abs(i*20-raw[k*4])<=2)grid[k]=i===7&&red?10:i;
    }
    canvas.width=canvas.height=1;
    return {grid,size,red,water};
  }
  return {add,finish};
}
export function coverAt(mask,u,v){
  const {grid,size}=mask;
  return ids[grid[Math.floor(u*size)+Math.floor(v*size)*size]];
}
export const tones={
  grounds:[.42,.403,.335],court:[.245,.435,.194],hard:[.295,.298,.306],
  urban:[.345,.323,.324],field:[.51,.44,.19],grass:[.22,.48,.115],woods:[.12,.29,.11],
  scrub:[.35,.39,.15],sand:[.73,.55,.31],stone:[.32,.31,.335],rust:[.55,.20,.105],
  snow:[.8,.86,.92],water:[.075,.39,.59]
};
// The shoulder is where a walker's shins meet the rock. Use its exact
// polygon for lateral clearance and the visible sloping faces for feet.
// A single indexed solid covers the entire boulder, including its crown.
function projectRock(x,z,out,force=false){
  const rim=this.rim;
  let best=Infinity,inside=false;
  for(let i=0,j=rim.length-1;i<rim.length;j=i++){
    const a=rim[j],b=rim[i],dx=b[0]-a[0],dz=b[2]-a[2],len=dx*dx+dz*dz;
    if((a[2]>z)!==(b[2]>z)&&x<a[0]+dx*(z-a[2])/dz)inside=!inside;
    const t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[2])*dz)/len));
    const u=a[0]+dx*t,v=a[2]+dz*t,d=(x-u)**2+(z-v)**2;
    if(d>=best)continue;
    best=d;out.x=u;out.z=v;
    if(force){
      const scale=1/Math.sqrt(len);
      out.nx=dz*scale;out.nz=-dx*scale;
    }
  }
  if(inside&&!force){out.x=x;out.z=z;best=0}
  out.u=out.x-this.x;out.v=out.z-this.z;
  return Math.sqrt(best);
}
function rockBoundary(x,z){
  const out={};
  this.project(x,z,out,true);
  return out;
}
function facet(x,z,a,b,c){
  const u=b[0]-a[0],v=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2],det=u*t-v*s;
  if(Math.abs(det)<1e-9)return -Infinity;
  const f=((x-a[0])*t-(z-a[2])*s)/det,g=((z-a[2])*u-(x-a[0])*v)/det;
  return f>=-1e-6&&g>=-1e-6&&f+g<=1.000001?a[1]+f*(b[1]-a[1])+g*(c[1]-a[1]):-Infinity;
}
function rockTop(x,z){
  const {rim,cap,peak}=this;
  let h=-Infinity;
  for(let i=0,j=rim.length-1;i<rim.length;j=i++){
    h=Math.max(h,facet(x,z,cap[j],peak,cap[i]));
    if(rim!==cap)h=Math.max(h,facet(x,z,rim[j],cap[j],rim[i]),facet(x,z,rim[i],cap[j],cap[i]));
  }
  return h;
}
export function addRock(store,offset,shoulder,top,crown=shoulder){
  const world=([x,y,z])=>[x+offset.x,y+offset.y,z+offset.z];
  const rim=shoulder.map(world),peak=world(top),cap=crown===shoulder?rim:crown.map(world);
  let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity,high=peak[1];
  for(let i=0;i<rim.length;i++){
    const [x,y,z]=rim[i];
    left=Math.min(left,x);right=Math.max(right,x);
    near=Math.min(near,z);far=Math.max(far,z);
    high=Math.max(high,y,cap[i][1]);
  }
  store.add(box((left+right)/2,(near+far)/2,(right-left)/2,(far-near)/2,0,-Infinity,high,
    'rock',{rim,cap,peak,project:projectRock,boundary:rockBoundary,sampleTop:rockTop}));
}
export function outcrop(x,z,y,red,seed,tri,store,offset,ground){
  const colors=red?['#863f37','#b95d41','#d48355','#f1aa6e']:['#555566','#726c76','#928895','#b1a5a4'];
  // Fractured base, an uneven shoulder and an inset crown. Avoid the
  // repeating six straight walls of a rock with only a base and a lid.
  const r=.5+seed*1.45,h=r*(.52+seed*.43);
  function point(i,level){
    const a=i*Math.PI/3+seed*9,warp=Math.sin(5*a+seed*17);
    const s=r*(1-level*.19)*(.92+.11*Math.sin(3*a+seed)+.09*warp);
    const lift=level===2?h*(.78+.09*warp):level?h*(.38+.12*Math.cos(2*a)):-r*.64;
    return [x+s*Math.cos(a)+r*.11*level,y+lift,z+s*Math.sin(a)*.76];
  }
  const ring=level=>Array.from({length:6},(_,i)=>point(i,level));
  const base=ring(0),rim=ring(1),cap=ring(2),peak=[x+r*.2,y+h,z];
  // Embed the downhill side on steep terrain as well.
  for(const p of base)p[1]=Math.min(p[1],ground(p[0],p[2])-.1);
  for(let i=0;i<6;i++){
    const k=(i+1)%6;
    tri(base[i],rim[i],base[k],colors[0]);tri(base[k],rim[i],rim[k],colors[1]);
    tri(rim[i],cap[i],rim[k],colors[1]);tri(rim[k],cap[i],cap[k],colors[2]);
    tri(cap[i],peak,cap[k],colors[i%3===1?3:2]);
  }
  if(store)addRock(store,offset,rim,peak,cap);
}
