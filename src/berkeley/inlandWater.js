// Local World metres. Surface is an elevation, depth is positive down.
// OpenStreetMap / OpenFreeMap z14 outlines, Terrarium wet-pixel reference
// levels (2026-12-30). These short reaches are visual estimates, not gauges.
// Fade into the existing terrain at the ends rather than stepping at tile edges.
// lat, lon, radius m, surface m, mapped habitat, inferred depth limit m
const reaches=[
  [29.5577,106.583,1550,162,'stream',10], // Chongqing, local terrain estimate
  [25.27963,110.29827,570,147,'stream',5.5], // Li, Jiefang Bridge
  [31.235,121.491,3100,0,'stream',10],       // Huangpu, Bund
  [30.55066,114.28751,1250,16,'stream',10],   // Yangtze, Wuhan
  [30.24958,120.145,1750,10,'lake',2.5]      // West Lake
];
export const diveMinimum=4.4;

// Reuse the same paths as the map. Include the supporting corners of
// mixed 10 m triangles so the wet part cannot climb a dry vertex.
export function surfacePatch(frame,roads,cx,cz,dem){
  if(!roads||frame.home)return;
  const grade=waterGrade(roads,cx,cz,dem);
  for(const [lat,lon,radius,level,kind] of reaches){
    const [x,z]=frame.position(lat,lon);
    if(Math.max(Math.abs(cx-x),Math.abs(cz-z))>radius+1800)continue;
    // Bound the mask to the current terrain window, even on long reaches.
    const side=331,left=cx/10-165,top=cz/10-165;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=side;
    const ctx=canvas.getContext('2d');
    ctx.setTransform(.1,0,0,.1,.5-left,.5-top);
    ctx.lineWidth=24;ctx.lineJoin='round';
    roads.waterWindow(left*10,top*10,side*10,(path,w)=>{
      if(w.habitat!==kind)return;
      ctx.fill(path,'evenodd');ctx.stroke(path);
    });
    const pixels=ctx.getImageData(0,0,side,side).data;
    // Fade the terrain adjustment over three dry grid rows. Keep the
    // contact mask and all water-bearing triangles at their full weight.
    const weights=new Uint8Array(side*side);
    for(let k=0;k<weights.length;k++)if(pixels[4*k+3])weights[k]=4;
    for(let d=4;d>1;d--)for(let k=side+1;k<weights.length-side-1;k++){
      if(!weights[k]&&(weights[k-1]===d||weights[k+1]===d||
        weights[k-side]===d||weights[k+side]===d))weights[k]=d-1;
    }
    return (a,b,y)=>{
      if(grade)y=grade(a,b,y);
      const i=a/10-left,j=b/10-top;
      if(i<0||j<0||i>=side||j>=side||!weights[i+j*side])return y;
      const f=Math.min(1,Math.max(0,(radius+150-Math.hypot(a-x,b-z))/150));
      return y+(level-96-y)*f*f*(3-2*f)*weights[i+j*side]/4;
    };
  }
  return grade;
}

// Reduce DEM spikes on broad water outside reviewed sites. Sample only
// loaded wet pixels, never dry banks or unknown neighbouring tiles.
// Runs stop at islands. Two 60 m passes per axis, with a 120 m halo,
// keep the same answer when the 3200 m terrain window slides.
function waterGrade(roads,cx,cz,dem){
  const n=347,left=cx/10-173,top=cz/10-173;
  let ctx;
  roads.waterWindow(left*10,top*10,n*10,(path,w)=>{
    if(w.habitat!=='stream'&&w.habitat!=='lake')return;
    if(!ctx){
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=n;
      ctx=canvas.getContext('2d');
      ctx.setTransform(.1,0,0,.1,.5-left,.5-top);
    }
    ctx.fill(path,'evenodd');
  });
  if(!ctx)return;
  const pixels=ctx.getImageData(0,0,n,n).data;
  const wet=[],values=new Float32Array(n*n).fill(NaN),temp=values.slice();
  for(let k=0;k<values.length;k++){
    if(pixels[4*k+3]<128)continue;
    const h=dem((left+k%n)*10,(top+Math.floor(k/n))*10);
    if(!Number.isFinite(h))continue;
    values[k]=h;wet.push(k);
  }
  if(!wet.length)return;
  function smooth(src,dst,stride){
    for(const k of wet){
      let total=src[k],count=1;
      for(let sign=-1;sign<=1;sign+=2){
        const edge=stride===1?(sign<0?k%n:n-1-k%n):6;
        for(let d=1;d<=6&&d<=edge;d++){
          const h=src[k+sign*d*stride];
          if(!Number.isFinite(h))break;
          total+=h;count++;
        }
      }
      dst[k]=count>=5?total/count:src[k];
    }
  }
  for(let pass=0;pass<2;pass++){smooth(values,temp,1);smooth(temp,values,n)}
  return (x,z,y)=>{
    const i=x/10-left,j=z/10-top;
    if(i<0||j<0||i>=n||j>=n)return y;
    const h=values[j*n+i];
    // Preserve bespoke terrain cuts and cap changes along steep banks.
    if(!Number.isFinite(h)||Math.abs(y-dem(x,z))>.25)return y;
    return y+Math.min(4,Math.max(-4,h-y));
  };
}

// Build a small distance field only on first contact. One connected mask
// across tile boundaries, including islands. Unknown neighbours act as
// banks until loaded. The 72 m halo exceeds the longest inferred slope.
export function inlandBed(frame,roads){
  // Wet pixels only. Historical 2 m pond report (Seoul Shinmun 1997-10-15),
  // and a modeled channel at the five bridges. Neither is a sounding.
  let courts=[];
  const n=200,step=2;
  let left,top,version,profile,dist;
  function refresh(x,z){
    left=Math.round(x/64)*64-n;top=Math.round(z/64)*64-n;
    version=roads.waterVersion;
    profile=null;
    courts=[[37.57975,126.97563,104,84,2],[39.91335,116.39091,128,44,1.8]]
      .map(([lat,lon,w,h,d])=>[...frame.position(lat,lon),w,h,d])
      .filter(([a,b,w,h])=>a+w>=left&&a-w<=left+n*step&&b+h>=top&&b-h<=top+n*step);
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=n;
    const ctx=canvas.getContext('2d');
    ctx.setTransform(.5,0,0,.5,-left/2,-top/2);
    roads.waterWindow(left,top,n*step,(path,w)=>{
      if(w.habitat==='stream'||w.habitat==='lake')ctx.fill(path,'evenodd');
    });
    const pixels=ctx.getImageData(0,0,n,n).data;
    dist=new Float32Array(n*n);
    for(let k=0;k<dist.length;k++)if(pixels[4*k+3]>=128)dist[k]=70;
    // Two chamfer passes approximate distance to the nearest dry sample.
    for(const s of [1,-1])for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
      const k=s>0?j*n+i:n*n-1-j*n-i;
      if(dist[k])dist[k]=Math.min(dist[k],dist[k-s]+step,dist[k-s*n]+step,
        dist[k-s*(n+1)]+Math.SQRT2*step,dist[k-s*(n-1)]+Math.SQRT2*step);
    }
    for(const [lat,lon,radius,,,cap] of reaches){
      const [a,b]=frame.position(lat,lon);
      if(cap<10&&Math.hypot(a-x,b-z)<radius+850)profile={a,b,radius,cap};
    }
  }
  function depth(x,z){
    if(version!==roads.waterVersion||x<left+72||z<top+72||x>left+328||z>top+328)refresh(x,z);
    const u=(x-left)/step-.5,v=(z-top)/step-.5,i=Math.floor(u),j=Math.floor(v);
    const k=j*n+i,f=u-i,g=v-j;
    const bank=(dist[k]*(1-f)+dist[k+1]*f)*(1-g)+(dist[k+n]*(1-f)+dist[k+n+1]*f)*g;
    // A shifting cache must never change the depth at the same point.
    // Ease the regional cap out beyond the reviewed reach.
    let limit=10;
    if(profile){
      const {a,b,radius,cap}=profile;
      const blend=Math.min(1,Math.max(0,(Math.hypot(x-a,z-b)-radius-350)/250));
      limit=cap+(10-cap)*blend;
    }
    const ordinary=Math.max(0,Math.min(limit,(bank-1)*.16));
    for(const [a,b,w,h,d] of courts){
      const blend=Math.min(1,Math.max(0,Math.min(w-Math.abs(x-a),h-Math.abs(z-b))/10));
      if(blend>0)return ordinary+blend*(Math.min(d,Math.max(0,bank-1)*.45)-ordinary);
    }
    return ordinary;
  }
  return depth;
}


// Shared query for line channels, handmade creeks, mapped polygons and
// open sea. All public coordinates and elevations are in World metres.
// null depth means no sounding or model. A dry point has no water object.
export class Water {
  constructor({frame,roads,origin,local,creek,district,chart,swimDepth,blocked,marine,invalidate}){
    Object.assign(this,{frame,roads,origin,local,creek,district,chart,swimDepth,blocked,marine,invalidate});
    // The dense dive mesh samples the same bed without repeating point-in-path.
    this.bed=inlandBed(frame,roads);
  }
  at(x,z){
    if(!this.local(x,z))return;
    const {frame,roads,origin,creek}=this;
    x-=origin.x;z-=origin.z;
    const campus=frame.home&&x>=-510&&x<=340&&z>=-445&&z<=355;
    const pool=campus&&this.district.city?.userData.gymPools?.(x,z);
    if(pool){
      if(!pool.name)return;
      const surface=pool.y+origin.y,depth=1.55;
      return {type:'water',kind:'pool',name:pool.name,fresh:true,channel:false,chart:false,
        surface,depth,bottom:surface-depth,source:'inferred',depthSource:'inferred',
        canSwim:depth>=this.swimDepth,canDive:false};
    }
    const channelDepth=campus?creek.depth(x,z):0;
    const area=channelDepth?{habitat:'stream',channelDepth}:roads.swimArea(x,z);
    const kind=area?.habitat;
    if(!kind)return;
    const channel=!!area.channelDepth,fresh=kind==='lake'||kind==='stream';
    const surface=this.district.ground(x,z)+origin.y+(channel?.032:0);
    const coords=fresh&&!channel&&frame.coords(x,z);
    const chart=!!coords&&this.chart(coords);
    if(chart&&!this.sound&&!this.pending){
      this.pending=import('./dives/visit.js').then(m=>{
        this.sound=m.lakeSounding;
        this.invalidate();
      }).catch(()=>{this.pending=null});
    }
    const sea=kind==='ocean'?this.marine(...frame.coords(x,z)):null;
    const depth=channel?area.channelDepth:chart?this.sound?.(...coords)??null:fresh?this.bed(x,z):sea;
    const source=depth==null?'missing':chart?'survey':fresh?'inferred':'marine-grid';
    return {type:'water',kind,name:area.name,channel,chart,fresh,surface,depth,
      bottom:depth==null?null:surface-depth,source,depthSource:source,
      canSwim:kind==='ocean'||(chart&&depth==null)||depth>=this.swimDepth,
      canDive:kind==='ocean'||depth>=diveMinimum};
  }
  depthAt(x,z){return this.at(x,z)?.depth??null}
  contact(x,z,feet){
    const c=this.at(x,z);
    if(c&&Math.abs(feet-c.surface)<=.08&&!this.blocked(x,z))return c;
  }
}
