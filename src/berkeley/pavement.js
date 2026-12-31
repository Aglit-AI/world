import {laneCount} from './roadLayout.js';
import {patchHeight,laneHeight} from './roadContact.js';
import {northRoadLift} from './northCampusWalks.js';
import {hasWalk} from '../worlds/earth/streets/streetLight.js';
import {markings,roadPaint} from './markings.js';
import {wallDetail} from '../worlds/earth/architecture/wallDetail.js';
import {G} from '../core.js';
// Split at exactly the same grid lines and diagonals as terrain.height.
// This keeps even narrow markings on the ground as a street crests a hill.
export function pave(poly,lift,tint,ground,tri,axis=0,step=10){
  for(;axis<3;axis++){
    const coord=axis===0?p=>p[0]:axis===1?p=>p[2]:p=>p[0]+p[2];
    let lo=Infinity,hi=-Infinity;
    for(const p of poly){const v=coord(p);lo=Math.min(lo,v);hi=Math.max(hi,v)}
    const cut=step*Math.ceil((lo+.0001)/step);
    if(cut>=hi-.0001)continue;
    const left=[],right=[];
    let a=poly[poly.length-1],u=coord(a)-cut;
    for(const b of poly){
      const v=coord(b)-cut;
      if(u*v<0){
        const t=u/(u-v),x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
        const p=[x,ground(x,z)+lift,z];
        for(let i=3;i<a.length;i++)p.push(a[i]+t*(b[i]-a[i]));
        left.push(p);right.push(p);
      }
      if(v<=0)left.push(b);
      if(v>=0)right.push(b);
      a=b;u=v;
    }
    pave(left,lift,tint,ground,tri,axis+1,step);
    pave(right,lift,tint,ground,tri,axis,step);
    return;
  }
  for(let i=2;i<poly.length;i++)tri(poly[0],poly[i-1],poly[i],tint);
}

// One tiled, linear-light detail map. The red channel carries fine asphalt
// aggregate, green the cast slabs, blue the curb grain, alpha broad patches.
// Keep the imprint in the surface itself so junctions need no extra decals.
let detailMap;
function pavementMap(T){
  if(detailMap)return detailMap;
  const size=256,data=new Uint8Array(size*size*4);
  let seed=341;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  function noise(n){
    const grid=Float32Array.from({length:n*n},()=>random()-.5);
    const at=(x,y)=>grid[(y%n)*n+x%n];
    return (x,y)=>{
      const a=x*n/size,b=y*n/size,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;
      return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;
    };
  }
  const wear=noise(8),sand=noise(64),patch=noise(4);
  const slabs=Array.from({length:16},()=>random()-.5);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=4*(x+y*size),grain=random()-.5,dust=sand(x,y),scuff=wear(x,y);
    const chip=grain<-.46?-17:grain>.47?13:0;
    const a=x%64,b=y%64,joint=Math.min(a,b,64-a,64-b);
    const slab=slabs[(x>>6)+4*(y>>6)];
    // Each 1.6 m slab gets a narrow cut and a lightly bevelled lip. Only
    // the groove is dark, so grazing angles filter to the original tone.
    const groove=joint===0?-49:joint===1?-9:joint===2?7:0;
    data[k]=125+grain*20+dust*18+scuff*13+chip;
    data[k+1]=130+slab*17+groove+grain*13+dust*10+scuff*8+chip*.4;
    data[k+2]=128+grain*13+dust*10+scuff*9;
    data[k+3]=128+patch(x,y)*19+scuff*7;
  }
  const map=new T.DataTexture(data,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return detailMap=map;
}

// OpenFreeMap may supply separate paved footway centrelines.
// Unlike a cycleway, platform or stair, a parallel walk may form the back
// half of the same sidewalk. Join narrow seams only, in the existing canvas.
function citySlabs(frame,x,z){
  if(!frame||frame.home)return false;
  const [lat,lon]=frame.coords(x,z);
  return lat>37.705&&lat<37.811&&lon>-122.515&&lon< -122.38||
    lat>40.685&&lat<40.79&&lon> -74.014+Math.max(0,lat-40.71)*.57&&lon< -73.88||
    lat>=40.79&&lat<40.87&&lon> -73.96&&lon< -73.85;
}

function joinSidewalks(ctx,strokes,roads,slabs,grade){
  const paths=strokes.get(2.3);
  if(!paths)return;
  // Keep the wider local treatment in SF and NYC. Elsewhere admit only
  // sub-metre slivers. OFM 20261227, 14/14553/6450: footway 321327010
  // runs parallel to 227206760 and 3285318022. Paris 14/8298/5636:
  // 42213860 beside 346817050. No centreline or end-cap extension.
  if(!slabs&&!paths.some(p=>!p[7]&&!p.deck&&p.road?.kind==='footway'&&p.road.surface==='paved'))return;
  const bins=new Map(),walks=new Set(),seams=new Path2D();
  const key=(i,j)=>i*65536+j,bin=x=>Math.floor(x/12);
  for(const [w,segments] of strokes)if(w>=7&&w<=12)for(const s of segments){
    if(!hasWalk(s))continue;
    const id=key(bin(s[0]),bin(s[1]));
    if(!bins.has(id))bins.set(id,[]);
    bins.get(id).push(s);
  }
  if(!bins.size)return;
  let checks=0;
  for(const foot of paths){
    if(foot[7]||foot.deck||foot.road?.ramp||foot.road?.kind!=='footway'||foot.road.surface!=='paved')continue;
    const [a,b,dx,dz]=foot,l=Math.hypot(dx,dz);
    if(l<.25||l>3.01)continue;
    let nearest=Infinity,nx,nz;
    for(let i=bin(a)-1;i<=bin(a)+1;i++)for(let j=bin(b)-1;j<=bin(b)+1;j++){
      const rows=bins.get(key(i,j));
      if(!rows)continue;
      for(const [x,z,u,v,w] of rows){
        const t=Math.hypot(u,v);
        // Reject transverse crossings and pairs with no longitudinal overlap.
        if(t<.1||Math.abs(dx*u+dz*v)<.993*l*t||
           Math.abs((a-x)*u+(b-z)*v)>t*(t/2+.4))continue;
        const d=((a-x)*v-(b-z)*u)/t,offset=Math.abs(d)-w/2;
        if(offset<1.2||offset>=nearest||offset>4.3)continue;
        nearest=offset;nx=Math.sign(d)*v/t;nz=-Math.sign(d)*u/t;
      }
    }
    if(!Number.isFinite(nearest))continue;
    if(slabs)walks.add(foot);
    // The roadside stroke extends 1.95 m beyond asphalt. The mapped
    // footway extends 1.15 m either way. Never expand its outer edge.
    const gap=nearest-3.1;
    if(gap<-.16||checks>=64)continue;
    if(!slabs&&(gap<=0||gap>.7))continue;
    checks++;
    const inset=nearest-1.2;
    let clear=true;
    for(const f of [-1/3,0,1/3]){
      const x=a+dx*f-nx*inset,z=b+dz*f-nz*inset;
      if(!slabs){
        // Check the actual gap as well as the road verge. Narrow planted
        // strips, water and abrupt changes of grade must stay separate.
        const middle=.75+gap*.5;
        const u=x+nx*middle,v=z+nz*middle;
        const kind=roads.surface(u,v);
        const rise=Math.abs(grade(x,z)-grade(a+dx*f,b+dz*f));
        if(kind&&kind!=='urban'&&kind!=='hard'&&kind!=='grounds'||
           !Number.isFinite(rise)||rise>.24){clear=false;break}
      }
      const surface=roads.surface(x,z);
      if(surface&&surface!=='urban'&&surface!=='hard'&&surface!=='grounds'||
         !roads.treeFits(x,z,1.19+Math.max(0,gap))){clear=false;break}
    }
    if(!clear)continue;
    const f=nx*dz-nz*dx>0 ? .51 : -.51;
    const left=a-dx*f,top=b-dz*f,right=a+dx*f,bottom=b+dz*f;
    seams.moveTo(left,top);seams.lineTo(right,bottom);
    seams.lineTo(right-nx*inset,bottom-nz*inset);
    seams.lineTo(left-nx*inset,top-nz*inset);seams.closePath();
  }
  if(checks){ctx.fillStyle=slabs?'#d3cfc5':'#d5c6af';ctx.fill(seams)}
  return walks;
}

// Composite the street network in plan view. Every square of ground belongs
// to just one patch, even when roads arrive from several streamed map cells.
// Geometry follows the terrain grid and only exists under painted squares.
export function roadSurface(T,city,ground,lighting,frameInfo,streetIndex){
  lighting?.connectSurface(ground);
  const patches=new Map(),dirty=new Set(),size=120,guard=2;
  const pavingBase=ground.pavingBase??ground;
  const pavement=new T.Group();
  city.add(pavement);
  const roadLift=(x,z)=>frameInfo.home?northRoadLift(x,z):.082;
  // Keep tire contact on the rendered ribbon, including rounded ends,
  // crossings and sidewalks. Sample only patches actually reached by a bike.
  function roadHeight(x,z){
    const tile=patches.get(Math.floor(x/size)+','+Math.floor(z/size));
    if(!tile?.mesh)return -Infinity;
    const {ox,oz,pixels}=tile.mesh.userData;
    const canvas=tile.mesh.material.map.image;
    const i=Math.floor((x-ox)*pixels),j=Math.floor((z-oz)*pixels);
    if(i<0||j<0||i>=canvas.width||j>=canvas.height)return -Infinity;
    if(!tile.cover){
      // One read per patch lifetime, never one canvas read per tire per frame.
      const {width,height}=canvas;
      const rgba=canvas.getContext('2d').getImageData(0,0,width,height).data;
      const cover=new Uint8Array(width*height);
      for(let p=0;p<cover.length;p++)cover[p]=rgba[p*4+3];
      tile.cover=cover;
    }
    return tile.cover[j*canvas.width+i]>=255*tile.mesh.material.alphaTest?patchHeight(tile.mesh,x,z):-Infinity;
  }
  const detail=pavementMap(T);
  function discard(mesh){
    if(!mesh)return;
    mesh.removeFromParent();
    mesh.geometry.dispose();
    const map=mesh.material.map;
    mesh.material.dispose();map.dispose();
    // Each patch owns its canvas. Release the backing store immediately
    // on WebKit too, even if the renderer still holds its last draw list.
    map.image.width=map.image.height=0;
  }
  function build(tile){
    const {x,z,sources}=tile;
    const strokes=new Map(),squares=new Set(),plazas=new Map();
    let promenade,left=size,right=0,near=size,far=0;
    for(const rows of sources.values())for(const s of rows){
      let [a,b,dx,dz,w]=s.plaza?[(s.x0+s.x1)/2,(s.z0+s.z1)/2,s.x1-s.x0,s.z1-s.z0,0]:s;
      if(s.plaza){
        if(!plazas.has(s.plaza))plazas.set(s.plaza,[]);
        plazas.get(s.plaza).push(s);
      }else if(w===2.3&&s.road?.kind==='pedestrian'&&s.road.surface==='paved'&&!s[7]&&!s.road.ramp){
        // Some pedestrian streets have only a centreline. Reuse the full
        // grass clearance (2.3 m + 1.3 m) without widening ordinary footways.
        promenade??=new Path2D();
        promenade.moveTo(a-dx/2,b-dz/2);promenade.lineTo(a+dx/2,b+dz/2);
      }else{
        if(!strokes.has(w))strokes.set(w,[]);
        strokes.get(w).push(s);
      }
      // Round the crop out to whole 10 m DEM cells. A small border of
      // neighbouring paint keeps bilinear samples seamless across crops.
      const r=w/2+(w>=7&&w<=12?2:1.3)+guard;
      const u=Math.abs(dx)*.5+r,v=Math.abs(dz)*.5+r;
      const x0=Math.max(0,10*Math.floor((a-u-x)/10)),x1=Math.min(size,10*Math.ceil((a+u-x)/10));
      const z0=Math.max(0,10*Math.floor((b-v-z)/10)),z1=Math.min(size,10*Math.ceil((b+v-z)/10));
      left=Math.min(left,x0);right=Math.max(right,x1);near=Math.min(near,z0);far=Math.max(far,z1);
      for(let i=x0;i<x1;i+=10)for(let j=z0;j<z1;j+=10)squares.add(i*size+j);
    }
    if(!squares.size)return;
    const ox=x+left-guard,oz=z+near-guard;
    const width=right-left+2*guard,depth=far-near+2*guard;
    const pixels=2.5;
    const canvas=document.createElement('canvas');
    canvas.width=width*pixels;canvas.height=depth*pixels;
    const ctx=canvas.getContext('2d');
    ctx.setTransform(pixels,0,0,pixels,-ox*pixels,-oz*pixels);
    const widths=[...strokes.keys()].sort((a,b)=>a-b);
    // Stroke each class together so adjacent three-metre samples form a
    // single ribbon. Pave the entire junction before painting the lines.
    const paving='#d4c3ab';
    // Give mapped plaza surfaces and outlines priority over a centreline,
    // then let intersecting streets carry their own asphalt and markings.
    if(promenade){
      ctx.lineCap='round';ctx.lineWidth=3.6;ctx.strokeStyle=paving;ctx.stroke(promenade);
    }
    for(const [plaza,areas] of plazas){
      ctx.save();ctx.beginPath();
      for(const p of areas)ctx.rect(p.x0,p.z0,p.x1-p.x0,p.z1-p.z0);
      ctx.clip();ctx.beginPath();
      for(const ring of plaza.paths){
        ctx.moveTo(...ring[0]);
        for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i]);
        ctx.closePath();
      }
      ctx.fillStyle=plaza.surface==='unpaved'?'#be9468':paving;
      ctx.fill('evenodd');ctx.lineWidth=.36;ctx.strokeStyle='#958c89';ctx.stroke();ctx.restore();
    }
    const slabs=citySlabs(frameInfo,x+size/2,z+size/2);
    const parallel=!frameInfo.home&&strokes.has(2.3)?joinSidewalks(ctx,strokes,streetIndex(),slabs,pavingBase):null;
    function stroke(w,d,color,walk=false){
      const groups=new Map();
      for(const s of strokes.get(w)){
        if(walk&&!hasWalk(s))continue;
        const [a,b,dx,dz]=s;
        // Let the existing slab grain read across the joined surface.
        // The final road pass still owns the entire asphalt and crossing.
        const tint=w===2.3&&parallel?.has(s)?'#d3cfc5':
          slabs&&color&&!walk&&hasWalk(s)?'#b5b5b2':color||roadPaint(w,s.road);
        if(!groups.has(tint))groups.set(tint,new Path2D());
        const path=groups.get(tint);
        path.moveTo(a-dx/2,b-dz/2);path.lineTo(a+dx/2,b+dz/2);
      }
      ctx.lineCap='round';ctx.lineWidth=d;
      for(const [tint,path] of groups){ctx.strokeStyle=tint;ctx.stroke(path)}
    }
    // Ground-conforming slabs, broad enough to walk beside traffic.
    // Paint the border into the same patch so no overlapping planes flicker.
    // A warm perimeter course follows the whole sidewalk, including
    // bends. Fill all centres last so no border crosses another walk.
    for(const w of widths)if(w>=7&&w<=12)stroke(w,w+3.9,slabs?'#bdaea0':'#b19279',true);
    for(const w of widths)if(w>=7&&w<=12)stroke(w,w+3.05,slabs?'#d3cfc5':'#d5c6af',true);
    for(const w of widths)stroke(w,w+.5,w>=5?'#97999e':'#aaa69c');
    for(const w of widths)stroke(w,w);
    // Bake a pair of wheel paths per lane into the existing patch.
    // Follow the same mitres and junction cuts as the lane dividers.
    const tracks=new Path2D();
    for(const [w,rows] of strokes)if(w>=5)for(const s of rows){
      if(!s.road?.drivable||s.road.surface==='unpaved'||s.deck||s.crossing)continue;
      const lo=s.start||0,hi=s.end??1;
      if(hi<=lo)continue;
      const [a,b,dx,dz]=s,len=Math.hypot(dx,dz)||1;
      const reserve=s.reserve||0,n=laneCount(s.road,w),width=(w-Math.abs(reserve))/n;
      const [u,v]=s.outOf??[dz/len,-dx/len],[r,t]=s.into??[dz/len,-dx/len];
      for(let i=0;i<n;i++)for(const side of [-1,1]){
        const d=(i+.5-n/2)*width-reserve*.5+side*.74;
        tracks.moveTo(a+dx*(lo-.5)+d*(u+(r-u)*lo),b+dz*(lo-.5)+d*(v+(t-v)*lo));
        tracks.lineTo(a+dx*(hi-.5)+d*(u+(r-u)*hi),b+dz*(hi-.5)+d*(v+(t-v)*hi));
      }
    }
    ctx.lineWidth=.88;ctx.strokeStyle='rgba(24,31,42,.10)';ctx.stroke(tracks);
    ctx.lineWidth=.43;ctx.strokeStyle='rgba(18,24,29,.14)';ctx.stroke(tracks);
    // Site-specific inlay belongs to the road surface. Keep streamed
    // ownership clipped to the same cells as the underlying plaza.
    for(const [plaza,areas] of plazas)if(plaza.finish){
      ctx.save();ctx.beginPath();
      for(const p of areas)ctx.rect(p.x0,p.z0,p.x1-p.x0,p.z1-p.z0);
      ctx.clip();plaza.finish(ctx);ctx.restore();
    }

    ground.cutPaths?.(ctx,ox,oz,ox+width,oz+depth);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const mat=new T.MeshLambertMaterial({map,alphaTest:.44});
    mat.onBeforeCompile=shader=>{
      lighting?.attach(shader);
      shader.uniforms.roadGrain={value:detail};
      shader.vertexShader='attribute vec2 stripe; varying vec2 paintBand,roadUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n roadUV=position.xz/6.4; paintBand=vec2(stripe.x/127.,stripe.y);');
      // Discard unpainted corners before sampling the two detail layers.
      shader.fragmentShader='varying vec2 paintBand,roadUV; uniform sampler2D roadGrain;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
        #include <alphatest_fragment>
        vec4 pattern=texture2D(roadGrain,roadUV);
        // Reconstruct the asphalt/curb boundary at screen resolution.
        // The composited base still joins roads at intersections. Only
        // sharpen the transition between cool asphalt and cast concrete.
        float red=diffuseColor.r, dist=1./gl_FragCoord.w;
        float feather=clamp(.72*fwidth(red),.009,.084);
        float curb=smoothstep(.211-feather,.211+feather,red);
        float lip=1.-smoothstep(.022,.022+feather,abs(red-.239));
        float edge=smoothstep(.132,.18,red)*(1.-smoothstep(.36,.48,red));
        edge*=smoothstep(-.006,.017,diffuseColor.b-red)*(1.-smoothstep(16.,55.,dist));
        vec3 raised=mix(vec3(.108,.122,.158),vec3(.342,.345,.365)+.12*lip,curb);
        diffuseColor.rgb=mix(diffuseColor.rgb,raised,edge);
        float slab=smoothstep(.24,.41,diffuseColor.r);
        float wear=texture2D(roadGrain,roadUV.yx*.375).a;
        // Shift weathered asphalt toward blue slate before painting lane markings.
        diffuseColor.rgb*=mix(vec3(.89,.98,1.14),vec3(1.04,1.,.97),slab)+(wear-.502)*vec3(1.2,.1,-1.05);
        // Broken shadow along the road side of the lip. Use the same
        // weathering field across tiles and keep paint above the wear.
        float gutter=edge*(1.-curb)*smoothstep(.135,.19,red);
        diffuseColor.rgb*=1.-gutter*clamp(.29+3.*(wear-.502),.12,.46);
        if(paintBand.y>.5){
          // Filter at pixel scale, then let the unmarked asphalt take
          // over before a subpixel line can shimmer at grazing angles.
          float footprint=fwidth(paintBand.x);
          float aa=clamp(.58*footprint,.014,.49);
          float coverage=1.-smoothstep(.5-aa,.5+aa,abs(paintBand.x));
          coverage*=(1.-smoothstep(.6,2.,footprint))*(1.-smoothstep(50.,108.,dist));
          if(coverage<.01)discard;
          vec3 paint=paintBand.y<1.5?vec3(.84,.84,.73):paintBand.y<2.5?vec3(1.,.56,.05):vec3(.81,.45,.06);
          if(paintBand.y>6.5){
            float across=paintBand.x*(paintBand.y<7.5?-1.:1.);
            float bevel=smoothstep(-.26,-.11,across);
            float joint=max(abs(fract(roadUV.x*3.2)-.5),abs(fract(roadUV.y*3.2)-.5));
            float crack=smoothstep(.48,.499,joint)*(1.-smoothstep(4.,19.,dist));
            paint=mix(vec3(.055,.066,.075),vec3(.56,.54,.49),bevel);
            paint*=1.-.56*crack-.33*smoothstep(.22,.49,across);
          }else if(paintBand.y>5.5){
            paint=vec3(.056,.277,.19);
          }else if(paintBand.y>4.5){
            paint=vec3(.063,.073,.091);
          }else if(paintBand.y>3.5){
            // Four longitudinal ribs per guidance tile. Fade before aliasing.
            float rib=cos(25.132741*paintBand.x);
            paint=vec3(.95,.57,.065)*(1.+.16*rib*(1.-smoothstep(.025,.125,footprint)));
          }
          diffuseColor.rgb=mix(diffuseColor.rgb,paint,coverage*.94);
        }
        float aggregate=mix(pattern.r,pattern.g,slab);
        float relief=(aggregate-.502)*(1.-.44*smoothstep(2.,18.,dist));
        diffuseColor.rgb*=clamp(1.+2.65*relief+1.7*(wear-.502),.49,1.42);
      `);
    };
    const geometry=new T.BufferGeometry(),positions=[],uv=[],normals=[],index=[],vertices=new Map();
    function vertex(a,b){
      const key=(a-x)*64+b-z;
      if(vertices.has(key))return vertices.get(key);
      const id=positions.length/3;
      vertices.set(key,id);
      positions.push(a,pavingBase(a,b)+roadLift(a,b),b);
      uv.push((a-ox)/width,1-(b-oz)/depth);
      const nx=pavingBase(a-3,b)-pavingBase(a+3,b),nz=pavingBase(a,b-3)-pavingBase(a,b+3);
      const k=1/Math.hypot(nx,6,nz);
      normals.push(nx*k,6*k,nz*k);
      return id;
    }
    for(const key of squares){
      const a=x+Math.floor(key/size),b=z+key%size;
      // The home survey uses a finer 2.5 m grid.
      const step=a>=-510&&a<340&&b>=-450&&b<355?2.5:10;
      for(let u=a;u<a+10;u+=step)for(let v=b;v<b+10;v+=step){
        const i=vertex(u,v),j=vertex(u+step,v),k=vertex(u,v+step),l=vertex(u+step,v+step);
        index.push(i,k,j,j,k,l);
      }
    }
    // A patch owns all triangles inside its boundary. pave splits on
    // every boundary as well as the internal terrain grid. Reuse the
    // surface texture, lighting, and draw call for the paint.
    const stripe=new Array(positions.length/3*2).fill(0);
    // Interpolate the existing triangle's height and normals. This avoids
    // more terrain lookups and keeps the gap exactly 12 mm, even on slopes.
    function paintVertex(p,tint,ax,az,step,i,j,k){
      if(p.id!==undefined)return p.id;
      const [a,,b,t]=p;
      const u=(a-ax)/step,v=(b-az)/step;
      const y=positions[i*3+1]*(1-u-v)+positions[j*3+1]*u+positions[k*3+1]*v;
      p.id=positions.length/3;
      positions.push(a,y+.012,b);stripe.push(Math.round(t*127),tint);
      uv.push((a-ox)/width,1-(b-oz)/depth);
      for(let n=0;n<3;n++)normals.push(normals[i*3+n]*(1-u-v)+normals[j*3+n]*u+normals[k*3+n]*v);
      return p.id;
    }
    function face(a,b,c,tint){
      const u=(a[0]+b[0]+c[0])/3-x,v=(a[2]+b[2]+c[2])/3-z;
      if(u<0||v<0||u>=size||v>=size)return;
      let step=x+u>=-510&&x+u<340&&z+v>=-450&&z+v<360?2.5:10;
      let dx=Math.floor(u/step)*step,dz=Math.floor(v/step)*step;
      if(u-dx+v-dz>step){dx+=step;dz+=step;step=-step}
      const key=dx*64+dz;
      const i=vertices.get(key),j=vertices.get(key+step*64),k=vertices.get(key+step);
      if(i===undefined||j===undefined||k===undefined)return;
      for(const p of [a,b,c])index.push(paintVertex(p,tint,x+dx,z+dz,step,i,j,k));
    }
    const flat=()=>0;
    function edge(a,b,t){return [a,0,b,t]}
    markings(strokes,(a,b,c,d,u,v,r,t,tint)=>{
      // Neighbouring patches share asphalt samples for texture filtering.
      // Reject paint outside this patch before allocating and splitting quads.
      const left=Math.min(a-Math.abs(u),c-Math.abs(r)),right=Math.max(a+Math.abs(u),c+Math.abs(r));
      const near=Math.min(b-Math.abs(v),d-Math.abs(t)),far=Math.max(b+Math.abs(v),d+Math.abs(t));
      if(right<=x||left>=x+size||far<=z||near>=z+size)return;
      const step=right>-510&&left<340&&far>-450&&near<360?2.5:10;
      pave([edge(a-u,b-v,-1),edge(c-r,d-t,-1),edge(c+r,d+t,1),edge(a+u,b+v,1)],
        0,tint,flat,face,0,step);
    },hasWalk);
    geometry.setAttribute('stripe',new T.Int8BufferAttribute(stripe,2));
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geometry.setIndex(index);
    const mesh=new T.Mesh(geometry,mat);
    // Retain only the small grid lookup and road identities. No per-car
    // canvas readback or terrain rebuild is needed to sample this patch.
    const lanes=new Set();
    for(const rows of sources.values())for(const s of rows)if(s.road?.drivable&&!s.deck)lanes.add(s);
    Object.assign(mesh.userData,{ox,oz,pixels,x,z,vertices,lanes});
    mesh.receiveShadow=true;return mesh;
  }
  const frustum=new T.Frustum(),projection=new T.Matrix4(),area=new T.Sphere();
  area.radius=size*.8;
  let frame=null;
  function nearest(now){
    const camera=G.three.camera,origin=city.parent?.position;
    if(!camera||!origin||dirty.size===1)return dirty.values().next().value;
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const u=camera.position.x-origin.x,v=camera.position.z-origin.z;
    let best,distance=Infinity;
    for(const tile of dirty){
      // Don't starve a patch on the far side of a busy intersection.
      if(now-tile.since>550)return tile;
      const x=tile.x+size*.5,z=tile.z+size*.5;
      const dx=Math.max(0,Math.abs(u-x)-size*.5),dz=Math.max(0,Math.abs(v-z)-size*.5);
      area.center.set(origin.x+x,origin.y+ground(x,z),origin.z+z);
      const d=dx*dx+dz*dz+(frustum.intersectsSphere(area)?0:4*size*size);
      if(d<distance){best=tile;distance=d}
    }
    return best;
  }
  function flush(){
    frame=null;
    const until=performance.now()+1.5;
    try{
      // A single incoming block can touch nine patches. Finish one at a
      // time and let adjacent source changes coalesce before its turn.
      for(let n=0;n<3&&dirty.size;n++){
        const tile=nearest(performance.now());
        dirty.delete(tile);
        const mesh=build(tile),old=tile.mesh;
        if(mesh)pavement.add(mesh);
        tile.mesh=mesh;tile.cover=null;discard(old);
        if(performance.now()>=until)break;
      }
    }finally{
      if(dirty.size&&frame===null)frame=requestAnimationFrame(flush);
    }
  }
  function invalidate(tile){
    if(!tile.sources.size){
      dirty.delete(tile);patches.delete(tile.id);
      discard(tile.mesh);tile.mesh=null;
      if(!dirty.size&&frame!==null){cancelAnimationFrame(frame);frame=null}
      return;
    }
    if(!dirty.has(tile)){tile.since=performance.now();dirty.add(tile)}
    if(frame===null)frame=requestAnimationFrame(flush);
  }
  function draw(owner,segments,sites){
    const used=new Set();
    function include(s,a,b,dx,dz,w){
      const r=w/2+(w>=7&&w<=12?2:1.3)+guard;
      const u=Math.abs(dx)*.5+r,v=Math.abs(dz)*.5+r;
      for(let i=Math.floor((a-u)/size);i<=Math.floor((a+u)/size);i++)
      for(let j=Math.floor((b-v)/size);j<=Math.floor((b+v)/size);j++){
        const id=i+','+j;
        if(!patches.has(id))patches.set(id,{id,x:i*size,z:j*size,sources:new Map()});
        const tile=patches.get(id);
        if(!tile.sources.has(owner)){tile.sources.set(owner,[]);used.add(tile);invalidate(tile)}
        tile.sources.get(owner).push(s);
      }
    }
    // fitDecks can revise the shared segment while the old geometry
    // remains on screen. Pin the profiles to this block's lifetime.
    const decks=new Map();
    for(const s of segments){
      if(s.deck)decks.set(s,s.deck);
      else include(s,s[0],s[1],s[2],s[3],s[4]);
    }
    owner.userData.trafficHeight=(s,x,z)=>{
      if(!owner.visible)return -Infinity;
      const deck=decks.get(s);
      if(deck)return laneHeight(s,deck,ground,x,z);
      const mesh=patches.get(Math.floor(x/size)+','+Math.floor(z/size))?.mesh;
      return pavement.visible&&mesh?.userData.lanes.has(s)?patchHeight(mesh,x,z):-Infinity;
    };
    for(const p of sites)if(p.plaza)include(p,(p.x0+p.x1)/2,(p.z0+p.z1)/2,p.x1-p.x0,p.z1-p.z0,0);
    if(used.size)owner.addEventListener('removed',function detach(){
      owner.removeEventListener('removed',detach);
      for(const tile of used){tile.sources.delete(owner);invalidate(tile)}
    });
  }
  draw.roadHeight=roadHeight;
  draw.surfaceVisible=visible=>{pavement.visible=visible};
  return draw;
}

export function pavementMaterial(T,halfColors=false){
  const mat=new T.MeshToonMaterial({side:T.DoubleSide,vertexColors:true});
  // Pack stone and roof relief into one mipmapped texture. Keep the mapped hue.
  const pixels=new Uint8Array(256*256*4);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const i=(y*256+x)*4,u=(x+16*(y>>5))%32,v=y%32;
    const roll=Math.cos(u*Math.PI/16);
    // Course relief and a small colour shift for each fired tile, baked
    // into the mipmaps so distant roofs stay calm when the camera pans.
    const tile=((x+16*(y>>5))>>5)%8+8*(y>>5);
    const firing=((Math.imul(tile+193,2654435761)>>>23)%17)-8;
    // Sparse pale crystals, dark flecks and soft, continuous bands in the stone.
    const a=x*Math.PI/128,b=y*Math.PI/128;
    const seed=Math.imul((i>>>2)^0x6395,0x45d9f3b);
    const fleck=(seed^(seed>>>15))&255;
    const grain=4*Math.sin(a*2+Math.sin(3*b))+3*Math.sin(7*b+Math.cos(a*5));
    const stone=128+grain+(fleck<14?-23:fleck>243?22:(fleck-128)*.1);
    const clay=126+firing+grain*.8+(fleck-128)*.07;
    pixels[i]=v<2?68:v<4?177:u===0?83:clay-22*roll+v*.34+(v>28&&fleck<58?-21:0);
    const seam=x%64,lap=y%128;
    const sheet=(x>>6)+4*(y>>7);
    pixels[i+1]=seam<2||lap<2?81:seam<4||lap===2?165:
      130+grain+((sheet*13)%9-4)*2+(fleck-128)*.09;
    pixels[i+2]=y%128===0?80:y%128===1?158:stone;
    const course=y>>5,joint=(x+(course%2)*32)&255,j=joint%64,k=y%32;
    const block=(((joint>>6)*7+course*11+course*course)%13)-6;
    pixels[i+3]=j===0||k===0?81+fleck*.034:j===1||k===1?155:
      stone+block*1.65+(j===63||k===31?-10:1);
  }
  const surface=new T.DataTexture(pixels,256,256,T.RGBAFormat);
  surface.wrapS=surface.wrapT=T.RepeatWrapping;surface.generateMipmaps=true;
  surface.minFilter=T.LinearMipmapLinearFilter;surface.magFilter=T.LinearFilter;
  surface.anisotropy=4;surface.needsUpdate=true;
  const map=pavementMap(T);
  // district.js batches roads and walls together. Match only its reserved
  // paving swatches in linear RGB at vertices. Match the actual buffer
  // precision instead of broadening the tolerance to include other faces.
  const channel=v=>(halfColors?T.DataUtils.fromHalfFloat(T.DataUtils.toHalfFloat(v)):v).toFixed(7);
  const matches=(...swatches)=>swatches.map(hex=>{
    const rgb=new T.Color(hex).toArray().map(channel).join(',');
    return 'all(lessThan(abs(color.rgb-vec3('+rgb+')),vec3(0.000001)))';
  }).join(' || ');
  const varying='varying vec3 pavingDetail;\n';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float roofFace;\n'+varying+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float pavingKind=0.0;
      if(${matches('#656574','#797682','#555b68','#676d77')})pavingKind=1.0;
      else if(${matches('#ad977c','#b29f8e','#bdbcb7','#b5a89c','#aa9e94')})pavingKind=2.0;
      else if(${matches('#968e8b','#9c896f','#97999e')})pavingKind=3.0;
      else if(${matches('#6d9e58','#76aa60','#559468','#5e9e6e','#457f91','#508fa3','#b65442','#c45f47')})pavingKind=1.0;
      pavingDetail=vec3(position.xz/6.4,pavingKind);
      if(roofFace>4.5){
        vec2 along=vec2(normal.z,-normal.x);
        vec2 span=roofFace<5.5?vec2(4.6):roofFace<6.5?vec2(2.58,1.92):
          roofFace<7.5?vec2(5.6,5.6):vec2(4.8,3.12);
        pavingDetail=vec3(vec2(dot(position.xz,along),position.y)/span,4.+roofFace);
      }else if(roofFace>3.5){
        // One oblique projection keeps mineral bands continuous from a
        // boulder's side to its crown, using the same packed stone grain.
        pavingDetail=vec3((position.x+.43*position.z)/2.7,
          (position.y-.19*position.z+.08*position.x)/1.7,8.);
      }else if(roofFace>1.5){
        vec2 tangent=vec2(normal.z,-normal.x);
        // A flat stone tread has no horizontal wall tangent. Lay the
        // same courses across the step, in the staircase's local axes.
        vec2 stoneUV=abs(normal.y)>.99?position.zx:vec2(dot(position.xz,tangent),position.y);
        pavingDetail=vec3(stoneUV/3.4,4.+roofFace);
      }else if(roofFace>.5){
        vec3 n=normal*sign(normal.y);
        if(n.y<.992 && n.y>.01){
          vec3 along=normalize(vec3(n.z,0.,-n.x));
          vec3 up=cross(n,along);
          pavingDetail=vec3(dot(position,along)/2.65,dot(position,up)/3.15,4.);
        }else pavingDetail=vec3(position.xz/5.6,5.);
      }
    `);
    shader.uniforms.pavingMap={value:map};
    shader.uniforms.roofMap={value:surface};
    shader.uniforms.wallMap={value:wallDetail()};
    shader.fragmentShader=varying+'uniform sampler2D roofMap,pavingMap,wallMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(pavingDetail.z>8.5){
        vec4 skin=texture2D(wallMap,pavingDetail.xy);
        float detail=pavingDetail.z<9.5?skin.r:pavingDetail.z<10.5?skin.g:pavingDetail.z<11.5?skin.b:skin.a;
        diffuseColor.rgb*=1.+(detail-.5)*2.23;
      }else if(pavingDetail.z>7.5){
        vec4 flecks=texture2D(roofMap,pavingDetail.xy);
        float noise=texture2D(pavingMap,pavingDetail.yx*.47).a-.5;
        float strata=sin(26.*pavingDetail.y+13.*noise+sin(4.*pavingDetail.x));
        float vein=smoothstep(.76,.99,strata)*(1.-smoothstep(.006,.065,fwidth(pavingDetail.y)));
        diffuseColor.rgb*=.35+1.24*flecks.b+noise*3.+.18*vein;
      }else if(pavingDetail.z>3.5){
        vec4 relief=texture2D(roofMap,pavingDetail.xy);
        diffuseColor.rgb*=1.992*(pavingDetail.z<4.5?relief.r:pavingDetail.z<5.5?relief.g:pavingDetail.z<6.5?relief.b:relief.a);
      }else if(pavingDetail.z>0.5){
        vec4 imprint=texture2D(pavingMap,pavingDetail.xy);
        float tint=pavingDetail.z<1.5?imprint.r:(pavingDetail.z<2.5?imprint.g:imprint.b);
        float patchTone=texture2D(pavingMap,pavingDetail.yx*0.375).a;
        diffuseColor.rgb*=max(0.42,(tint+patchTone-0.502)*1.992);
      }
    `);
  };
  return mat;
}
