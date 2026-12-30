import {windowRows} from '../../../buildings/architecture/facades.js';
// Private WTW. Keep the original Pierpoint digest pinned. The sidecar is a masked 0.625 m material
// grid derived from indexed mesh UV samples. No source charts reach Dev.
const shape='88e991f0fa6b0b3128afecfeb8d11760cf915ba902ba4cfce3488930bffbe068';
const key='8503f67404f3a54e54fc07e290f674db7e2d65414461ae84512963d31b29fc73';
const body='03742ca4a48cfcc01003bd327ddd806d59c7268c997a940a06ca8752d2f799df';
const version='ca831c765567af7e757e41d635bb806998bd7c24db5f4421da9da6daa97926cb';
export async function appearance(tile,read,signal,frame,row){
  const legacy=tile.sha===shape;
  if(!legacy&&(!row.walls||row.version!==version))return;
  const hash=legacy?body:row.walls;
  const {data:m}=await read((legacy?key:hash)+'.walls.json',32768,signal,null,hash);
  if(m.shape!==tile.sha||m.source!==tile.source||m.crop!==tile.crop||m.weights!==tile.weights||
     !legacy&&(m.schema!==2||m.version!==version||m.lat!==tile.lat||m.lon!==tile.lon||m.ground!==tile.ground))
    throw Error('Wall capture registration changed');
  const basis=legacy?[.9968,.0798,-.0798,.9968]:m.basis;
  if(!Array.isArray(basis)||basis.length!==4||!basis.every(Number.isFinite)||
     Math.abs(basis[0]-basis[3])+Math.abs(basis[1]+basis[2])+Math.abs(Math.hypot(basis[0],basis[1])-1)>.001)
    throw Error('Invalid wall frame');
  const vector=(a,min,max)=>Array.isArray(a)&&a.length===3&&a.every(v=>Number.isFinite(v)&&v>=min&&v<=max);
  if(!Array.isArray(m.charts)||m.charts.length<2||m.charts.length>12||
     !m.charts.every(c=>[0,2].includes(c.axis)&&[-1,1].includes(c.sign)&&Number.isFinite(c.wall)&&
       Math.abs(c.wall)<=91&&Number.isFinite(c.start)&&Math.abs(c.start)<=110&&
       Number.isInteger(c.width)&&c.width>=7&&c.width<=216&&Number.isInteger(c.height)&&c.height>=6&&c.height<=192&&
       vector(c.fill,0,255)&&Array.isArray(c.palette)&&c.palette.length===8&&c.palette.every(p=>vector(p,-255,255))))
    throw Error('Invalid wall plane');
  const size=m.charts.reduce((n,c)=>n+c.width*c.height,0);
  if(size>36000)throw Error('Oversized wall grid');
  const bytes=Uint8Array.from(atob(m.data),s=>s.charCodeAt(0));
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const cells=new Uint8Array(size);
  let filled=0;
  try{
    while(true){
      const {value,done}=await reader.read();
      if(done)break;
      cells.set(value,filled);filled+=value.length;
    }
  }finally{await reader.cancel()}
  if(filled!==size||signal.aborted)throw Error('Incomplete wall grid');
  // Source texels span 625 mm. Average over a bay, never magnify them
  // into individual windows. Use the ordinary shell's storey and bay
  // conventions for the stylized grid, continuous across clipped edges.
  const width=m.charts.reduce((n,c)=>n+c.width+8,0),rows=Math.max(...m.charts.map(c=>c.height));
  const px=Math.min(legacy?6:4,Math.floor(2048/width),Math.floor(Math.sqrt(1120000/(width*rows))));
  if(px<3)throw Error('Material atlas limit');
  const sheet=document.createElement('canvas');
  sheet.width=width*px;sheet.height=rows*px;sheet.wtwGrid=true;
  const ctx=sheet.getContext('2d');
  let offset=0,at=0;
  for(const chart of m.charts){
    chart.left=offset+4;
    const {fill,width:w,height:h}=chart;
    const floors=windowRows(h*.625,h*.625/3.55);
    const bays=Math.max(1,Math.round(w*.625/3));
    const color=(source,gain,bias)=>'rgb('+source.map(c=>Math.round(c*gain+bias)).join(',')+')';
    const frame=color(fill,.65,83),shade=color(fill,.55,4);
    ctx.fillStyle=shade;
    ctx.fillRect(offset*px,0,(w+8)*px,sheet.height);
    for(let j=0;j<floors;j++){
      const y0=Math.round(h*j/floors),y1=Math.round(h*(j+1)/floors);
      const y=Math.round(h*px*j/floors),dy=Math.round(h*px*(j+1)/floors)-y;
      for(let i=0;i<bays;i++){
        const x0=Math.round(w*i/bays),x1=Math.round(w*(i+1)/bays);
        const x=Math.round((chart.left+w*i/bays)*px),dx=Math.round((chart.left+w*(i+1)/bays)*px)-x;
        const sums=[0,0,0];
        let n=0;
        for(let v=y0;v<y1;v++)for(let u=x0;u<x1;u++){
          const code=cells[at+v*w+u];
          if(!code)continue;
          for(let k=0;k<3;k++)sums[k]+=(code&31)*8+chart.palette[code>>5][k];
          n++;
        }
        const tone=fill.map((c,k)=>n>=3 ? .63*c+.37*sums[k]/n:c);
        ctx.fillStyle=color(tone,.89,22);
        ctx.fillRect(x+1,y+2,dx-2,dy-5);
        ctx.fillStyle=color(tone,.82,43);
        ctx.fillRect(x+1,y+dy-6,dx-2,3);
        ctx.fillStyle=frame;
        ctx.fillRect(x,y,dx,1);
        ctx.fillRect(x,y,1,dy);
        ctx.fillRect(x+Math.floor(dx/2),y+1,1,dy-3);
        ctx.fillStyle=shade;
        ctx.fillRect(x+1,y+dy-7,dx-2,1);
      }
    }
    at+=w*h;offset+=w+8;
  }
  const paintBuilding=(b,height)=>{
    if(b.lift||legacy&&height<45)return;
    const scale=frame.span*16384/(40075016.686*Math.cos(tile.lat*Math.PI/180));
    const [ox,oz]=frame.position(tile.lat,tile.lon);
    const local=(x,z)=>[(basis[0]*(x-ox)+basis[2]*(z-oz))/scale,(basis[1]*(x-ox)+basis[3]*(z-oz))/scale];
    const [cx,cz]=local(b.x,b.z);
    let charts=m.charts;
    if(legacy){
      if(cx< -39||cx>22||cz< -54||cz> -21)return;
    }else{
      // Require two independent outward planes on this parcel, identified
      // by its own outer ring, compatible height and supported edge spans.
      const ring=b.rim[0].map(([x,z])=>local(x,z));
      const winding=Math.sign(ring.reduce((sum,[x,z],i)=>{
        const [u,v]=ring[(i+1)%ring.length];
        return sum+x*v-z*u;
      },0));
      charts=charts.filter(c=>{
        if(Math.abs(c.height*.625-height)>Math.max(2.5,height*.16))return false;
        const axis=c.axis/2,k=1-axis;
        return ring.some((a,i)=>{
          const d=ring[(i+1)%ring.length];
          if(Math.max(Math.abs(a[axis]-c.wall),Math.abs(d[axis]-c.wall))>1.6||
            Math.abs(d[axis]-a[axis])>.25*Math.abs(d[k]-a[k])||
            Math.sign((d[k]-a[k])*winding*(axis?-1:1))!==c.sign)return false;
          const lo=Math.min(a[k],d[k]),hi=Math.max(a[k],d[k]);
          return Math.min(hi,c.start+c.width*.625)-Math.max(lo,c.start)>=Math.max(2,(hi-lo)*.7);
        });
      });
      if(!charts.some(c=>c.axis!==charts[0].axis))return;
    }
    const paint=(batches,x,y,z,u,h,v)=>{
      const a=local(x,z),d=local(u,v);
      let best,score=Infinity;
      for(const chart of charts){
        const axis=chart.axis/2,along=1-axis;
        const dist=Math.max(Math.abs(a[axis]-chart.wall),Math.abs(d[axis]-chart.wall));
        const lo=Math.min(a[along],d[along]),hi=Math.max(a[along],d[along]);
        if(dist>(legacy?3.2:1.6)||dist>=score||Math.abs(d[axis]-a[axis])>(legacy?1.25:.25)*(hi-lo)||
           lo<chart.start-1||hi>chart.start+chart.width*.625+1)continue;
        best=chart;score=dist;
      }
      if(!best)return false;
      const horizontal=p=>(best.left+Math.max(.5,Math.min(best.width-.5,
        (p[1-best.axis/2]-best.start)*1.6)))/width;
      const s=horizontal(a),t=horizontal(d),low=-8/rows;
      const topA=Math.min(best.height,(y-b.base)*1.6)/rows,topB=Math.min(best.height,(h-b.base)*1.6)/rows;
      if(!batches.has(sheet))batches.set(sheet,{positions:[],coords:[]});
      const batch=batches.get(sheet),bottom=b.base-5;
      batch.positions.push(x,y,z,u,h,v,u,bottom,v,x,y,z,u,bottom,v,x,bottom,z);
      batch.coords.push(s,topA,t,topB,t,low,s,topA,t,low,s,low);
      return true;
    };
    paint.fill='#'+charts[0].fill.map(c=>c.toString(16).padStart(2,'0')).join('');
    return paint;
  };
  // The private review pipeline projects each exterior onto its own ring.
  // Never transfer one parcel's glass to an adjacent office or across a span.
  const plans=m.materials;
  if(!legacy&&Array.isArray(plans)&&plans.length<=12){
    paintBuilding.bands=(rim,index)=>{
      const [ox,oz]=frame.position(tile.lat,tile.lon);
      const scale=frame.span*16384/(40075016.686*Math.cos(tile.lat*Math.PI/180));
      if(!(Math.abs(scale-1)<.003))return;
      for(const plan of plans){
        const ring=plan?.ring;
        if(!Array.isArray(ring)||ring.length!==rim.length||ring.length<3||ring.length>64||
          !ring.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(Number.isFinite)))continue;
        const ids=rim.map(([x,z])=>ring.findIndex(([a,b])=>Math.hypot(x-ox-a*scale,z-oz-b*scale)<.6));
        if(ids.includes(-1)||new Set(ids).size!==ids.length)continue;
        const i=ids[index],j=ids[(index+1)%ids.length];
        const edge=(i+1)%ids.length===j?i:(j+1)%ids.length===i?j:-1;
        const bands=plan.edges?.[edge];
        if(edge<0||!Array.isArray(bands)||!bands.length||bands.length>64||
          !bands.every((q,k)=>Array.isArray(q)&&q.length===7&&Number.isInteger(q[0])&&
          q[0]>(k?bands[k-1][0]:0)&&q[0]<=1200&&q.slice(1).every(c=>Number.isInteger(c)&&c>=0&&c<=255)))continue;
        return bands;
      }
    };
  }
  return paintBuilding;
}
