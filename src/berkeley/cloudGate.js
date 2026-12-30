import * as T from 'three';
import {G} from '../core.js';
import {millenniumHall} from './millenniumHall.js';
import {box as solid} from '../climb/solids.js';

// Cloud Gate, Grainger Plaza. The envelope is 66 × 42 × 33 feet. A 12-foot
// arch opens into the deeper omphalos. Individual contours are estimates.
// https://pbcchicago.com/press_releases/millennium-park-sculpture-named-cloud-gate-by-artist-anish-kapoor/
// https://chicago.gov/city/en/depts/dca/supp_info/chicago_s_publicartcloudgateinmillenniumpark.html
// One meridian for the steel, the head clearance and the walkable crown.
// u is the north–south position divided by half the length.
function section(u){
  const r=Math.sqrt(Math.max(0,1-u*u));
  const crown=3.9+6.16*r;
  const sill=3.9-6.16*r+5.92*r**14*(1+6*u*u)-.60*r**22*(1+8*u*u);
  return {half:6.4*r,mid:(crown+sill)/2,rise:(crown-sill)/2,lift:3.55*r**24};
}
function shell(){
  const axial=80,around=112,positions=[-10.06,3.9,0],indices=[];
  // Cross sections shrink to a common tangent at either tip. Lift the
  // entrance and the inner chamber independently so both lips stay rounded.
  for(let i=1;i<axial;i++){
    const u=Math.sin(Math.PI*(i/axial-.5));
    const {half,mid,rise,lift}=section(u);
    for(let j=0;j<around;j++){
      const a=j*Math.PI*2/around,s=Math.sin(a);
      const chamber=lift*Math.max(0,-s)**23;
      positions.push(10.06*u,mid+rise*s+chamber,half*Math.cos(a));
    }
  }
  const last=positions.length/3;
  positions.push(10.06,3.9,0);
  // Weld the seam and share each pole, including its normal. Tiny normal
  // discontinuities are particularly visible against the mirrored horizon.
  for(let j=0;j<around;j++){
    const next=(j+1)%around;
    indices.push(0,1+j,1+next,last,last-around+next,last-around+j);
    for(let i=0;i<axial-2;i++){
      const a=i*around+1+j,b=i*around+1+next;
      indices.push(a,a+around,b,b,a+around,b+around);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// A small original panorama for the polished skin. Broad light over the
// lake to the east, a stepped skyline along Michigan Avenue to the west.
// The silhouettes suggest the park surround, not a survey of every tower.
function park(){
  const canvas=document.createElement('canvas'),w=canvas.width=1536,h=canvas.height=384;
  const g=canvas.getContext('2d'),horizon=h*.90;
  let seed=2006;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function rect(x,y,width,height,color){
    g.fillStyle=color;g.fillRect(x,y,width,height);
  }
  function oval(x,y,rx,ry,color){
    g.fillStyle=color;g.beginPath();
    g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
  }
  const sky=g.createLinearGradient(0,0,0,horizon);
  sky.addColorStop(0,'#5289c4');sky.addColorStop(.55,'#8fbee1');sky.addColorStop(1,'#fff4dd');
  rect(0,0,w,h,sky);
  for(let i=0;i<23;i++){
    const x=100+random()*(w-200),y=60+random()*208,r=12+random()*33;
    const cloud=g.createLinearGradient(0,y-r,0,y+r*.6);
    cloud.addColorStop(0,'#fffef7');cloud.addColorStop(.64,'#eff7fa');cloud.addColorStop(1,'#c6deef');
    oval(x,y,r*2,r*.48,cloud);
    for(let k=-1;k<=1;k++)oval(x+r*k*.78,y-r*.16,r*.78,r*(.45+.48*random()),cloud);
  }
  // Distant curtain walls, masonry piers and individual penthouses.
  for(let row=0;row<2;row++){
    for(let x=0;x<w;){
      const width=14+Math.floor(random()*36),west=x<w*.59||x>w*.89;
      const height=(west?62+random()*142:13+random()*17)*(row ? .68 : 1);
      const y=horizon-height,warm=random()>.56;
      const face=warm?'#c1ad92':row?'#6e858f':'#89a5bb';
      const shade=warm?'#665e5e':'#32475c';
      const front=width*(.5+random()*.33);
      rect(x+width*.21,y-6,width*.51,9,shade);
      rect(x,y,width,height,shade);
      rect(x,y,front,height,face);
      rect(x,y,front,2,'#f7e7c8');
      for(let a=x+2;a<x+front-1;a+=5)rect(a,y+4,2,height-4,shade);
      for(let b=y+8;b<horizon;b+=7)rect(x,b,width,1,row?'#242f3e':'#b2c5cf');
      if(west&&height>180)rect(x+width*.5,y-24,1,24,shade);
      x+=width+Math.floor(random()*9);
    }
  }
  // A broken tree line and the pale plaza rim sit below the windows.
  rect(0,horizon-6,w,h,'#353e44');
  for(let i=0;i<220;i++){
    const x=random()*w,y=horizon-9-random()*11,r=6+random()*14;
    rect(x-1,y,3,28,'#393c3e');
    oval(x,y,r,r*.87,'#253b40');
    oval(x-3,y-r*.3,r*.86,r*.56,random()>.4?'#516953':'#789067');
  }
  rect(0,horizon+4,w,2,'#e0d5bb');
  rect(0,horizon+6,w,34,'#565c64');
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=T.RepeatWrapping;
  return texture;
}

function polishedSteel(panorama,night){
  const material=new T.MeshPhongMaterial({shininess:104,specular:0xe4efff});
  material.onBeforeCompile=shader=>{
    shader.uniforms.gatePark={value:panorama};
    shader.uniforms.gateNight=night;
    shader.vertexShader='varying vec3 gatePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ngatePoint=mat3(modelMatrix)*position;');
    shader.fragmentShader='varying vec3 gatePoint; uniform sampler2D gatePark; uniform float gateNight;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 p=gatePoint;
        vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        float shade=1.;
        // Inside the concavity, approximate one further reflection in
        // the opposite lobe before the ray reaches the plaza or skyline.
        if(abs(p.z)<4.8&&p.y<7.){
          vec3 center=vec3(0.,3.5,sign(ray.z)*6.35);
          vec3 scale=vec3(1./4.84,1./3.68,1./3.38);
          vec3 o=(p-center)*scale,d=ray*scale;
          float a=dot(d,d),b=dot(o,d),disc=b*b-a*(dot(o,o)-1.);
          if(disc>0.&&b<0.){
            float t=(-b-sqrt(disc))/a;
            if(t>.04){
              p+=t*ray;
              ray=reflect(ray,normalize((p-center)*scale*scale));
              shade=.69;
            }
          }
        }
        vec2 uvGate=vec2(.5+atan(ray.x,ray.z)*.15915494,.1+.9*ray.y);
        vec3 mirrored=texture2D(gatePark,uvGate).rgb;
        // The near paving has parallax. Filter its joints at grazing angles.
        vec2 floorXZ=p.xz+ray.xz*max(p.y,0.)/max(-ray.y,.015);
        vec2 tile=(floorXZ+vec2(${(-W).toFixed(4)},${D.toFixed(4)}))/${tile};
        vec2 seam=abs(fract(tile+.5)-.5)/max(fwidth(tile),vec2(.008));
        float joint=1.-smoothstep(.1,1.1,min(seam.x,seam.y));
        float nearGate=1.-smoothstep(.48,1.18,length(floorXZ*vec2(.17,.096)));
        vec3 plaza=mix(vec3(.61,.566,.488),vec3(.105,.122,.149),nearGate);
        plaza*=1.-.32*joint*(1.-smoothstep(.04,.36,length(fwidth(tile))));
        mirrored=mix(mirrored,plaza,smoothstep(.023,.115,-ray.y));
        // The district can replace the entire Three fog chunk.
        vec3 daylight=mix(vec3(1.),vec3(.13,.16,.24),gateNight);
        outgoingLight=shade*mirrored*daylight+reflectedLight.directSpecular+.028*outgoingLight;
        #include <opaque_fragment>
      `);
  };
  return material;
}

// Retain the existing roof envelope and Cloud Gate anchor above Millennium Hall.
// IMI, 2025-01-28, installer interview: nominal 24-inch porcelain, 1/8-inch
// open joints. Registration to the west edge and tread breaks is inferred.
// https://info.imiweb.org/blog/anchoring-the-bean-the-new-porcelain-tile-plaza-in-chicagos-millennium-park
// https://archatrak.com/products/3cm-porcelain-pavers/
// Aspect, offsets, approach grades, tree and lamp spacing are estimates.
// City plan: https://www.chicago.gov/content/dam/city/depts/dca/MillenniumPark/map/mpmap.jpg
// Aerial: https://content.r9cdn.net/rimg/dimg/87/01/89108978-lm-7155-164b877fb35.jpg
// NE stairs: https://unsplash.com/photos/MMWFV6O2VTE
// West: https://cdn.choosechicago.com/uploads/2019/05/RP_MIL-PARK-SKATING-2.jpg-1800x1202.jpg
// https://en.wikipedia.org/wiki/Grainger_Plaza • OSM way 137060274
// Chase Promenade Central, west apron only. Same perimeter for site.ring
// (street map), vegetation mask and the two lower turning pads.
// https://www.rudybruneraward.org/wp-content/uploads/2016/08/06-Millennium-Park.pdf#page=21
// Cast concrete. Joint spacing and transitions are interpretive. Keep the
// roof and Hall fixed. Clear pavement.js's .082 road and .012 paint lifts.
const tile=.6096,W=-19.812,E=16.764,D=32.004,finish=.12,rise=.96-finish;
const flight=16,run=1.75,toe=E+run,outer=E+12,end=35,blend=2.5;
cloudGate.outline=[[W,-D],[E,-D],[E,-end],[outer,-end],[outer,end],
  [E,end],[E,D],[W,D],[W,-D]];

function grainger(x,z,ground,kit,store,offset){
  const {parent,box,lighting}=kit;
  const grade=ground(x+17,z),base=grade+.96,low=-4.1-.96;
  const stone=0xcac1b4,cap=0xe3dac9,iron=0x344044,steel=0x9aa7ab;
  const block=(a,y,b,w,h,d,c)=>box(x+a,base+y,z+b,w,h,d,0,c,'windowFrame');
  function barrier(a,b,w,d,top,bottom=-6){
    if(store)store.add(solid(offset.x+x+a,offset.z+z+b,w/2,d/2,0,
      offset.y+base+bottom,offset.y+base+top,'wall'));
  }
  // Local meshes are owned by the same street block as the artwork.
  function add(name,geo,mat,a=0,y=0,b=0){
    const m=new T.Mesh(geo,mat);
    m.name=name;m.position.set(x+a,base+y,z+b);m.receiveShadow=true;
    parent.add(m);
    geo.addEventListener('dispose',()=>mat.dispose());
    return m;
  }
  // Single roof surface. Filter the aggregate and joints with mipmaps.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const pen=canvas.getContext('2d');
  let seed=137060274;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Subpixel joint coverage, shared at both sides of the repeating grid.
  const gap=64*.003175/tile;
  pen.fillStyle='#584f46';pen.fillRect(0,0,512,512);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const v=193+Math.floor(rand()*14);
    pen.fillStyle='rgb('+v+','+(v-4)+','+(v-10)+')';
    pen.fillRect(i*64+gap/2,j*64+gap/2,64-gap,64-gap);
  }
  for(let i=0;i<31000;i++){
    pen.fillStyle=rand()<.5?'#44353026':'#ffffff55';
    pen.fillRect(rand()*512,rand()*512,1.5,1.5);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set((E-W)/(8*tile),2*D/(8*tile));map.anisotropy=4;
  const paving=lighting.receive(new T.MeshLambertMaterial({map}));
  paving.addEventListener('dispose',()=>map.dispose());
  const roof=new T.PlaneGeometry(E-W,2*D).rotateX(-Math.PI/2);
  add('Grainger Plaza',roof,paving,(W+E)/2);
  // Only vertical edges block the lower walk. The roof and approach
  // profile feed campusWalk directly, including the Popular landing.
  const stepRise=rise/6;
  // The two accessible turns wrap around the sides of the ramp. At the
  // stairs the slab begins exactly at the last riser. No face below a tread.
  function inner(b){return b<flight?toe:b<30?E+3:E}
  // The adjacent terrain vertices can already be in the DEM transition.
  // Sample the actual mounted perimeter on each bake, independently north
  // and south. Hold the six rises, both ramp toes and the roof datum fixed.
  // The last 4 mm keep the finish clear of coincident flat terrain.
  const xs=[E,toe,E+3,outer-blend,outer],bs=[0,flight,30,end-blend,end];
  function subdivide(axis){
    const out=[axis[0]];
    for(let i=1;i<axis.length;i++){
      const l=axis[i-1],r=axis[i],n=Math.ceil((r-l)/1.25);
      for(let j=1;j<n;j++)out.push(l+(r-l)*j/n);
      out.push(r);
    }
    return out;
  }
  const east=subdivide(xs),south=subdivide(bs);
  const profile=side=>south.map(b=>east.map(a=>{
    const inset=Math.min(outer-a,end-b);
    if(inset>=blend)return -rise;
    const seam=ground(x+a,z+side*b)-base+.004;
    return T.MathUtils.lerp(seam,-rise,inset/blend);
  }));
  const northPad=profile(-1),southPad=profile(1);
  function cell(axis,q){
    let lo=0,hi=axis.length-1;
    while(hi-lo>1){
      const m=(lo+hi)>>1;
      if(axis[m]<=q)lo=m;else hi=m;
    }
    return lo;
  }
  // Match the NW-SE diagonal used by panel in unsigned local coordinates.
  function apronY(a,b,side){
    if(a<=outer-blend&&b<=end-blend)return -rise;
    const i=cell(east,a),j=cell(south,b),pad=side<0?northPad:southPad;
    const u=(a-east[i])/(east[i+1]-east[i]),v=(b-south[j])/(south[j+1]-south[j]);
    const tl=pad[j][i],br=pad[j+1][i+1];
    return v>=u?tl*(1-v)+pad[j+1][i]*(v-u)+br*u:
      tl*(1-u)+pad[j][i+1]*(u-v)+br*v;
  }
  parent.userData.graingerWalk=(px,pz)=>{
    const a=px-x,b=Math.abs(pz-z);
    if(b>D||a<W)return;
    if(a<=E)return base;
    if(b<=flight&&a<E+run)return base-stepRise*Math.min(5,Math.floor((a-E)/.35+1));
    if(b>flight&&b<30&&a<=E+3)return base-rise*T.MathUtils.clamp((b-flight-2)/12,0,1);
  };
  // Rink overlook. Three recessed bays, fixed glazing, copper-green
  // canopy, limestone end wings and the iron pickets between the piers.
  const bay=7.8;
  // Retain both wings and continuous roof guard. The center bay now
  // owns its sidelights, jambs, transom, floor and moving leaf contacts.
  // Stop the old solid backing at the two outer piers. Retain all
  // three glazed bays, their shared roof guard and the end wings.
  const half=bay*1.5-.35;
  for(const k of [-1,1]){
    const center=k*(D+half)/2;
    block(W+1,low/2,center,1,-low-.08,D-half,0x4d4840);
    barrier(W+.25,center,.5,D-half,1.06,low);
  }
  const hall=millenniumHall(x+W+.29,z,base,base+low,kit,store,offset,bay);
  // McCormick Tribune Plaza, west return to the single Millennium Hall
  // threshold. Retain the 3.8 x 1.7 m level pad and both real leaf sweeps.
  // SCALA+MANA /millennium-hall; paving modules and tie-in lengths inferred.
  const sill=hall.door,level=sill.y-base;
  const lip=1.7,apronHalf=1.9,edgeWidth=D+2.55,reach=4.25;
  // u west from the door, v south. The last grid row meets the terrain
  // independently on three sides. Never stack triangles over the level pad.
  const us=[.10,.31,1,lip,2.55,3.4,reach];
  // Carry the sill course along both stone wings. Ease to the park
  // before the end walls stop, then follow grade around each corner.
  const northSouth=[.95,apronHalf,2.625,3.35];
  for(let j=4;j<=30;j++)northSouth.push(j*.95);
  northSouth.push(D-2.55,D-1.7,D-.85,D,D+.85,D+1.7,edgeWidth);
  const vs=[...northSouth.map(v=>-v).reverse(),0,...northSouth];
  const elevations=us.map(u=>vs.map(v=>{
    const fade=Math.min(1,Math.max(0,(u-lip)/(reach-lip),(Math.abs(v)-(D-2.55))/2.55));
    if(!fade)return level;
    return T.MathUtils.lerp(level,ground(sill.x-u,sill.z+v)-base+.004,fade);
  }));
  const landing=[],joints=[],faces=[],tones=[];
  for(let i=0;i<us.length;i++)for(let j=0;j<vs.length;j++){
    const u=us[i],v=vs[j],n=i*vs.length+j;
    landing.push(sill.x-x-u,elevations[i][j],v);
    joints.push(u/8.5,(v+apronHalf)/1.9);
    // Cooler stone at the two grade crossings, on the same triangles.
    const band=Math.abs(Math.abs(v)-D)<=.86;
    tones.push(band ? .74:1,band ? .79:1,band ? .83:1);
    if(i===0||j===0||u<=lip&&Math.abs((v+vs[j-1])/2)<apronHalf)continue;
    const k=n-vs.length-1;
    faces.push(k,n-1,n,k,n,k+1);
  }
  // PBC Chicago, McCormick Tribune Ice Skating Rink, 200 x 80 ft.
  // Leave the entire middle free for seasonal use. Inferred offsets.
  // Three disjoint fields share both end seams with the Hall strip.
  const innerEnd=D-.85,west=reach+46*.85,insideWest=west-3.4;
  function course(u0,u1,v0,v1,nu,nv,cross){
    const axis=(a,b,n)=>Array.from({length:n+1},(_,k)=>k===n?b:a+(b-a)*k/n);
    const xs=axis(u0,u1,nu),zs=axis(v0,v1,nv);
    const start=landing.length/3,stride=nv+1,heights=[];
    for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
      const u=xs[i],v=zs[j],k=start+i*stride+j;
      const across=cross?u-insideWest:Math.abs(v)-innerEnd;
      const along=cross?v:u-reach;
      // Four warm courses, darker granite margins and transverse joint
      // bands at the Michigan turns. Keep the drain on the Hall side.
      joints.push((5.1+across)/8.5,along/1.9);
      const turn=!cross&&u>=insideWest-.001;
      tones.push(turn ? .78:1,turn ? .82:1,turn ? .87:1);
      const margin=Math.min(across,3.4-across);
      const ramp=Math.min(1,Math.max(0,margin/.85),
        cross?Math.min(v-v0,v1-v)/.85:(u-reach)/.85);
      const y=ground(sill.x-u,sill.z+v)-base+.004+.018*ramp;
      heights.push(y);
      landing.push(sill.x-x-u,y,v);
      if(i&&j)faces.push(k-stride-1,k-1,k,k-stride-1,k,k-stride);
    }
    return (u,v)=>{
      const i=cell(xs,u),j=cell(zs,v),k=i*stride+j;
      const r=(u-xs[i])/(xs[i+1]-xs[i]),t=(v-zs[j])/(zs[j+1]-zs[j]);
      const a=heights[k],b=heights[k+stride],c=heights[k+stride+1],d=heights[k+1];
      return base+(r>=t?a*(1-r)+b*(r-t)+c*t:a*(1-t)+d*(t-r)+c*r);
    };
  }
  const northRun=course(reach,west,-edgeWidth,-innerEnd,92,4,false);
  const southRun=course(reach,west,innerEnd,edgeWidth,92,4,false);
  const westRun=course(insideWest,west,-innerEnd,innerEnd,8,80,true);
  function rinkReturn(px,pz){
    const u=sill.x-px,v=pz-sill.z;
    if(u<=reach||u>west||Math.abs(v)>edgeWidth)return;
    if(v<=-innerEnd)return northRun(u,v);
    if(v>=innerEnd)return southRun(u,v);
    if(u>=insideWest)return westRun(u,v);
  }
  // © OpenStreetMap contributors, kerb 765441651, sidewalk 914504810.
  // Lowered nodes 7131957880 and 258922812 bound this park-side block.
  // Stop on their landings. Roadway and crosswalk stripes stay street-owned.
  const avenueEnd=edgeWidth+3.4,northKerb=-51.14,southKerb=53.18;
  const kerbOffset=v=>v< -9.7?70.77-.70*(v-northKerb)/41.44:
    v<25.53?70.07-.77*(v+9.7)/35.23:69.30-.59*(v-25.53)/27.65;
  const rows=[northKerb,northKerb+.65,northKerb+1.3];
  for(let j=1;j<16;j++)rows.push(northKerb+1.3+(-avenueEnd-northKerb-1.3)*j/16);
  for(let j=0;j<=8;j++)rows.push(-avenueEnd+j*.85);
  for(let j=1;j<80;j++)rows.push(-innerEnd+2*innerEnd*j/80);
  for(let j=0;j<=8;j++)rows.push(innerEnd+j*.85);
  for(let j=1;j<18;j++)rows.push(avenueEnd+(southKerb-1.3-avenueEnd)*j/18);
  rows.push(southKerb-1.3,southKerb-.65,southKerb);
  const curbAt=v=>kerbOffset(v)-(x-sill.x);
  const fractions=[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,.966,1];
  // Inferred detectable warning modules use a spare part of the same
  // atlas. Split UVs only. Each triangle still has exactly one top.
  const warningFaces=[],warningCells=[];
  function warningTile(k){
    const w=landing.length/3;
    const lo=(k-first)%stride===stride-1?721:658;
    const hi=lo===721?754:721;
    for(const id of [k-stride-1,k-stride,k,k-1]){
      landing.push(landing[3*id],landing[3*id+1],landing[3*id+2]);
      tones.push(1,1,1);
    }
    joints.push(lo/1280,.01,hi/1280,.01,hi/1280,.51,lo/1280,.51);
    warningFaces.push(w,w+1,w+2,w,w+2,w+3);
  }
  const stride=fractions.length,first=landing.length/3,heights=[];
  for(let j=0;j<rows.length;j++){
    const v=rows[j],span=curbAt(v)-west;
    const toEnd=Math.min(v-northKerb,southKerb-v);
    const taper=T.MathUtils.clamp((toEnd-1.3)/4.8,0,1);
    const corner=Math.abs(v)>=innerEnd&&Math.abs(v)<=edgeWidth;
    const joint=corner?(v<0?northRun:southRun)(west,v)-base:
      ground(sill.x-west,sill.z+v)-base+.004;
    const edgeRise=joint-(ground(sill.x-west,sill.z+v)-base);
    for(let i=0;i<stride;i++){
      const f=fractions[i],u=west+span*f,k=first+j*stride+i;
      // Broad shallow transition on the park side. End tapers hand back
      // to terrain. Keep the narrow street edge visually distinct.
      const rise=T.MathUtils.lerp(edgeRise,.004+.096*taper,Math.min(1,f/.5));
      const y=i?ground(sill.x-u,sill.z+v)-base+rise:joint;
      heights.push(y);
      landing.push(sill.x-x-u,y,v);
      joints.push((5.1+3.4*f)/8.5,(v+innerEnd)/1.9);
      const entry=Math.abs(v+16.67)<1.6||Math.abs(v-17.72)<1.6;
      const tint=i>=stride-2 ? .62:corner||entry ? 1:.84;
      tones.push(tint,tint,tint);
      if(i&&j){
        const warning=(j<=2||j>=rows.length-2)&&i>=stride-2;
        if(!warning)faces.push(k-stride-1,k-stride,k,k-stride-1,k,k-1);
        else warningCells.push(k);
      }
    }
  }
  for(const k of warningCells)warningTile(k);
  faces.push(...warningFaces);
  // Join the top to grade with a vertical granite face. The low curb
  // is a step in the surface query, never a climb wall or hidden rail.
  const rim=landing.length/3;
  for(let j=0;j<rows.length;j++){
    const v=rows[j],u=curbAt(v),k=rim+2*j;
    landing.push(sill.x-x-u,heights[(j+1)*stride-1],v,
      sill.x-x-u,ground(sill.x-u,sill.z+v)-base-.025,v);
    joints.push(5.95/8.5,v/1.9,5.82/8.5,v/1.9);
    tones.push(.63,.64,.65,.38,.39,.4);
    if(j)faces.push(k-2,k-1,k,k,k-1,k+1);
  }
  function avenueAt(px,pz){
    const u=sill.x-px,v=pz-sill.z;
    if(u<west||v<northKerb||v>southKerb)return;
    const j=cell(rows,v),t=(v-rows[j])/(rows[j+1]-rows[j]);
    const a=curbAt(rows[j])-west,b=curbAt(rows[j+1])-west;
    const d=u-west,i=cell(fractions,d/((1-t)*a+t*b)),k=j*stride+i;
    const f=fractions[i],delta=fractions[i+1]-f;
    if(d>(1-t)*a+t*b)return;
    // Horizontal widths differ across each trapezoid. Solve for the
    // vertex weight in metres against the exact emitted diagonal.
    const dx=d-f*((1-t)*a+t*b);
    const r=(dx-t*delta*b)/(delta*a);
    if(r>=0)return base+(1-t-r)*heights[k]+r*heights[k+1]+t*heights[k+stride+1];
    const q=dx/(delta*b);
    return base+(1-t)*heights[k]+(t-q)*heights[k+stride]+q*heights[k+stride+1];
  }
  const pad=new T.BufferGeometry();
  pad.setAttribute('position',new T.Float32BufferAttribute(landing,3));
  pad.setAttribute('uv',new T.Float32BufferAttribute(joints,2));
  pad.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  pad.setIndex(faces);pad.computeVertexNormals();
  // Warm honed paving with aggregate, thin dark joints and worn edges.
  const surface=document.createElement('canvas');
  surface.width=1280;surface.height=256;
  const brush=surface.getContext('2d');
  brush.fillStyle='#766e63';brush.fillRect(0,0,768,256);
  let grit=42046089;
  const speck=()=>((grit=(Math.imul(grit,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
    brush.fillStyle='#c9bdab';brush.fillRect(i*128+.45,j*128+.45,127.1,127.1);
    brush.fillStyle=i===4?'#918c84':i%2===j?'#aea697':'#b0a89b';brush.fillRect(i*128+1,j*128+1,126,126);
  }
  for(let i=0;i<16200;i++){
    brush.fillStyle=speck()<.5?'#423d3324':'#fff5df41';
    brush.fillRect(768*speck(),256*speck(),1.15,1.15);
  }
  // Flush slotted channel at the rink edge. No raised lip or decal.
  brush.fillStyle='#696b69';brush.fillRect(505,0,14,256);
  brush.fillStyle='#c2c2ba';brush.fillRect(506,0,1,256);
  brush.fillStyle='#373b3a';
  for(let j=0;j<32;j++)brush.fillRect(508,j*8+1,9,4);
  // Separate atlas panel for the return paths. Honed granite borders,
  // exposed aggregate centre and narrow brass-coloured dividing fillet.
  brush.fillStyle='#635f58';brush.fillRect(768,0,512,256);
  for(let col=0;col<4;col++)for(let row=0;row<2;row++){
    const l=768+128*col,t=row*128;
    brush.fillStyle='#d4ccba';brush.fillRect(l+.6,t+.6,126.8,126.8);
    brush.fillStyle=col===0||col===3?'#8d8b83':row===col-1?'#bab2a3':'#b6ad9f';
    brush.fillRect(l+1.5,t+1.5,125,125);
  }
  for(const l of [896,1152]){
    brush.fillStyle='#a4885c';brush.fillRect(l-2,0,4,256);
    brush.fillStyle='#dac59b';brush.fillRect(l-1,0,1,256);
  }
  for(let i=0;i<10800;i++){
    brush.fillStyle=speck()<.5?'#423d3324':'#fff5df41';
    brush.fillRect(768+512*speck(),256*speck(),1.15,1.15);
  }
  // Tactile paving, ochre and raised-dot shading inferred. The Hall
  // apron ends at texel 640, the return panel starts at 768.
  brush.fillStyle='#b78a4c';brush.fillRect(650,0,112,256);
  for(let i=0;i<12;i++)for(let j=0;j<26;j++){
    const l=662+8*i,t=9+10*j;
    brush.fillStyle='#865c30';brush.beginPath();brush.arc(l,t,2.9,0,Math.PI*2);brush.fill();
    brush.fillStyle='#e2b976';brush.beginPath();brush.arc(l-.6,t-.9,2.2,0,Math.PI*2);brush.fill();
  }
  const stoneMap=new T.CanvasTexture(surface);
  stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;
  stoneMap.anisotropy=4;stoneMap.colorSpace=T.SRGBColorSpace;
  const landingMat=lighting.receive(new T.MeshLambertMaterial({map:stoneMap,vertexColors:true}));
  landingMat.addEventListener('dispose',()=>stoneMap.dispose());
  add('McCormick Tribune Plaza · rink walks',pad,landingMat);
  // Rink-facing rest stops against solid wing masonry only. Inferred
  // placement, outside the operable frontage and corner crossing bands.
  for(const sign of [-1,1])for(const distance of [16.15,24.7]){
    const v=sign*distance,a=sill.x-x-.82;
    for(const side of [-1,1]){
      block(a,level+.17,v+side*1.02,.46,.34,.22,stone);
      block(a,level+.36,v+side*1.02,.42,.04,.18,iron);
    }
    block(a,level+.425,v,.58,.09,2.78,cap);
    fixed(a,v,.58,2.78,level,level+.47);
    if(!offset)continue;
    const access={get inside(){
      const actor=G.player,p=actor?.pos;
      if(!p||Math.abs(p.y-offset.y-sill.y)>.24)return false;
      const along=p.z-offset.z-sill.z-v,front=offset.x+x+a-p.x;
      if(Math.abs(along)>1.39)return false;
      if(actor.seat?.bench)return Math.abs(front)<.24;
      return front>=.34+(actor.shape?.r??.4)&&front<=1.46;
    }};
    kit.addBench(parent,new T.Matrix4().makeRotationY(-Math.PI/2)
      .scale(new T.Vector3(1,.47/.52,1)).setPosition(x+a,sill.y,sill.z+v),offset,access);
  }
  const originalFloor=hall.lowerAt;
  hall.lowerAt=(px,pz)=>{
    const existing=originalFloor.call(hall,px,pz);
    // Keep the original probes behind the facade, but sample the new
    // sloping shoulders ahead of glass instead of the old .31 m margin.
    const u=sill.x-px,v=pz-sill.z;
    if(u<us[0]||u>reach||Math.abs(v)>edgeWidth||
      u<=lip&&Math.abs(v)<=apronHalf||!offset||!G.player?.pos||
      G.player.pos.y-offset.y>=base-1.95)return existing;
    const i=cell(us,u),j=cell(vs,v);
    const r=(u-us[i])/(us[i+1]-us[i]),t=(v-vs[j])/(vs[j+1]-vs[j]);
    const h=elevations[i],next=elevations[i+1];
    // Same lower-left to upper-right diagonal as the emitted faces.
    return base+(r>=t?h[j]*(1-r)+next[j]*(r-t)+next[j+1]*t:
      h[j]*(1-t)+h[j+1]*(t-r)+next[j+1]*r);
  };
  // The Hall belongs to an art block, not a house. Publish one mounted
  // outside marker in district coordinates. The inside plan already
  // names this same paired opening at (0,0) on rink level 1.
  if(store&&offset){
    const entries=parent.userData.miniDoorways??=[];
    if(!entries.some(d=>Math.hypot(d.x-sill.x,d.z-sill.z)<.02))
      entries.push({x:sill.x,z:sill.z,normal:sill.normal,width:sill.length});
  }
  // Share the mounted study lifecycle without enlarging indoor membership.
  // campusWalk checks the deck and ramp first, then mounted walkAt owners.
  function approach(px,pz){
    const a=px-x,b=Math.abs(pz-z);
    if(b<=end&&a>=(b===flight?toe:inner(b))&&a<=outer)return base+apronY(a,b,pz-z);
  }
  // The outer return can climb above the under-deck feet cutoff.
  // Its footprint is wholly west of the upper deck and restaurant.
  hall.walkAt=(px,pz)=>rinkReturn(px,pz)??avenueAt(px,pz)??approach(px,pz);
  hall.outdoorTitleAt=(px,pz,feet)=>{
    const walk=rinkReturn(px,pz);
    if(walk!=null&&feet>=walk-.35&&feet<=walk+2.4)return 'McCormick Tribune Plaza';
    const avenue=avenueAt(px,pz);
    if(avenue!=null&&feet>=avenue-.35&&feet<=avenue+2.4)return 'Michigan Avenue';
    const h=approach(px,pz);
    if(h!=null&&feet>=h-.35&&feet<=h+2.4)return 'Chase Promenade Central';
    const u=sill.x-px;
    if(u>=.31&&u<=reach&&Math.abs(pz-sill.z)<=edgeWidth&&
      feet>=sill.y-.45&&feet<=sill.y+2.4)return 'McCormick Tribune Plaza';
  };
  if(store&&offset)parent.userData.rinkHall=hall;

  // One buffered surface. Split both outside corners on the actual hip,
  // so the triangles and the continuous walking profile agree.
  const vertices=[],texels=[];
  function panel(l,r,n,s,side){
    const corners=[[l,n],[l,s],[r,s],[r,n]];
    for(const k of (side===1?[0,1,2,0,2,3]:[0,2,1,0,3,2])){
      const [a,b]=corners[k];
      vertices.push(a,apronY(a,b,side),side*b);
      texels.push((a-E)/6,side*b/6);
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<south.length-1;j++){
      const n=south[j],s=south[j+1],start=inner(n);
      for(let i=0;i<east.length-1;i++)
        if(east[i]>=start)panel(east[i],east[i+1],n,s,side);
    }
  }
  const apron=new T.BufferGeometry();
  apron.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  apron.setAttribute('uv',new T.Float32BufferAttribute(texels,2));
  apron.computeVertexNormals();
  const slab=document.createElement('canvas');
  slab.width=slab.height=512;
  const ctx=slab.getContext('2d');
  ctx.fillStyle='#756f69';ctx.fillRect(0,0,512,512);
  let fleck=6089;
  const grain=()=>((fleck=Math.imul(fleck,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    ctx.fillStyle=['#bdb6aa','#c4bdb2','#c1baad','#bfb8ae'][(i+3*j)%4];
    ctx.fillRect(i*128+.55,j*128+.55,126.9,126.9);
  }
  for(let i=0;i<16000;i++){
    ctx.fillStyle=grain()<.5?'#514b402d':'#fffff350';
    ctx.fillRect(grain()*512,grain()*512,1+grain(),1);
  }
  const concrete=new T.CanvasTexture(slab);
  concrete.colorSpace=T.SRGBColorSpace;
  concrete.wrapS=concrete.wrapT=T.RepeatWrapping;
  concrete.anisotropy=4;
  const finishMat=lighting.receive(new T.MeshLambertMaterial({map:concrete}));
  finishMat.addEventListener('dispose',()=>concrete.dispose());
  add('Chase Promenade Central · west approach',apron,finishMat);
  block(W+.2,-.46,0,.4,.52,2*D,stone);
  block(W+.18,-.11,0,.54,.18,2*D,cap);
  barrier(W+.25,0,.5,2*half,1.06,-1.65);
  const panes=[],lights=[];
  for(let i=-1;i<=1;i++){
    const b=i*bay;
    block(W+.25,-1.08,b,.45,.72,bay-.7,0xb8a790);
    block(W-.67,-1.55,b,1.8,.2,bay-.72,0x215452);
    block(W-1.52,-1.75,b,.1,.2,bay-.72,0x143f40);
    for(let j=-2;j<=2;j++)if(i||Math.abs(j)===2)panes.push([W+.29,(low-1.65)/2,b+j*1.42]);
    for(let j=-2.5;j<=2.5;j++)if(i||Math.abs(j)>1)block(W+.29,(low-1.65)/2,b+j*1.42,.17,-low-1.65,.08,iron);
    for(const y of [.17,.77,1.02])block(W+.21,y,b,.075,.055,bay-.7,iron);
    for(let j=-15;j<=15;j++)block(W+.21,.59,b+j*.224,.027,.82,.027,iron);
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    block(W+.18,(low+1)/2,i*bay,.63,1-low,.7,stone);
    block(W+.18,1.04,i*bay,.78,.08,.84,cap);
  }
  for(const s of [-1,1]){
    const len=D-12.05,b=s*(12.05+len/2);
    block(W+.25,(low-.72)/2,b,.5,-low-.72,len,stone);
    block(W+.21,.96,b,.38,.16,len,cap);
    for(let i=0;i<44;i++)block(W+.21,.44,s*(12.05+(i+.5)*len/44),.21,.88,.17,stone);
    block((W+E)/2,(low+.2)/2,s*(D-.2),E-W,.2-low,.4,stone);
    barrier((W+E)/2,s*(D-.2),E-W,.4,.2,low-.2);
  }
  function instances(name,geo,mat,points){
    const mesh=new T.InstancedMesh(geo,mat,points.length);
    mesh.name=name;
    points.forEach(([a,y,b],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x+a,base+y,z+b)));
    mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});
    parent.add(mesh);
    return mesh;
  }
  const glass=instances('Rink frontage',new T.BoxGeometry(.035,-low-1.69,1.34),
    new T.MeshPhongMaterial({color:0x739399,transparent:true,opacity:.34,depthWrite:false,shininess:80}),panes);
  glass.userData.components=panes.map((_,i)=>({id:'grainger-window-'+i,instance:i,glass:true,lightSource:false}));

  // Wide six-rise flight. Leave each level landing open at both ends.
  // Promenade paving itself forms the bottom landing.
  // Precast panel breaks meet the same tile lines as the handrails.
  const cuts=[-flight,-24*tile,-17*tile,-10*tile,-3*tile,3*tile,10*tile,17*tile,24*tile,flight];
  for(let i=0;i<5;i++){
    const top=-stepRise*(i+1),a=E+.35*i+.175;
    for(let j=1;j<cuts.length;j++){
      const left=cuts[j-1],right=cuts[j];
      block(a,top-.09,(left+right)/2,.35,.18,right-left-.005,(i+j)%2?0xbeb9af:stone);
      if(j>1)block(a,top-.094,left,.35,.172,.005,0x716c63);
    }
  }
  block(E-.12,-.56,0,.24,1.08,2*D,stone);
  for(const s of [-1,1]){
    block(E+1.5,-.55,s*17,3,1.1,2,stone);
    block(E+2.92,-.08,s*17,.16,1.76,2,stone);
    fixed(E+2.92,s*17,.16,2,-rise,.8);
    // The side of the last ramp landing meets the full-height deck.
    block(E-.12,.25,s*31,.24,.5,2,stone);
    fixed(E-.12,s*31,.24,2,-rise,.5);
    const angle=Math.atan(rise/12),length=Math.hypot(12,rise);
    const ramp=new T.BoxGeometry(3,.16,length).translate(0,-.08,0).rotateX(s*angle);
    add('Chase Promenade ramp',ramp,lighting.receive(new T.MeshLambertMaterial({color:stone})),E+1.5,-rise/2,s*24);
    for(const a of [E+.08,E+2.92]){
      const rail=new T.CylinderGeometry(.035,.035,length,8).rotateX(Math.PI/2+s*angle);
      add('Ramp handrail',rail,new T.MeshPhongMaterial({color:steel}),a,.94-rise/2,s*24);
      for(let j=0;j<=6;j++)block(a,.47-rise*j/6,s*(18+2*j),.05,.94,.05,steel);
      for(let j=0;j<12;j++)fixed(a,s*(18.5+j),.08,1,-rise*(j+1)/12,.975-rise*j/12);
    }
    // Close the exposed ramp cheek and the drop beside each upper
    // turn. Guard the flight side only, leaving the west turn open.
    const cheek=new T.BufferGeometry();
    const u=E+3,under=.16/Math.cos(angle);
    const bottom=30-under*12/rise;
    cheek.setAttribute('position',new T.Float32BufferAttribute([
      u,-under,s*18,u,-rise,s*18,u,-rise,s*bottom],3));
    cheek.computeVertexNormals();
    add('Ramp edge · precast return',cheek,lighting.receive(
      new T.MeshLambertMaterial({color:stone,side:T.DoubleSide})));
    block(E+1.42,.405,s*(flight+.07),2.84,.81,.14,stone);
    block(E+1.42,.835,s*(flight+.07),2.84,.05,.16,cap);
    fixed(E+1.42,s*(flight+.07),2.84,.16,-rise,.86);
    // End beds and layered canopy at the sides of the promenade.
    for(let i=0;i<3;i++){
      const a=-12+8*i,b=s*36,y=ground(x+a,z+b)-base;
      block(a,y+.22,b,7.6,.44,4.6,stone);
      block(a,y+.48,b,7.28,.08,4.28,0x514638);
      barrier(a,b,7.6,4.6,y+.52,y-.1);
    }
  }
  for(let i=-2;i<=2;i++){
    const b=i*7.5,a=E+2.62;
    block(a,-rise+.25,b,.42,.5,.42,iron);
    block(a,2.45-rise,b,.115,3.9,.115,iron);
    block(a,4.44-rise,b,.28,.08,.28,iron);
    for(const s of [-1,1]){
      block(a,4.11-rise,b+s*.48,.05,.05,.96,iron);
      block(a,3.1-rise,b+s*.54,.032,1.96,.76,s<0?0x20445d:0x934438);
    }
    lights.push([a,4.84-rise,b]);
    barrier(a,b,.42,.42,4.54-rise,-rise);
  }
  const bulb=new T.MeshLambertMaterial({color:0xfff5dd,emissive:0xffcc87});
  const globes=instances('Grainger Plaza opal globes',new T.SphereGeometry(.28,14,10).scale(1,1.24,1),bulb,lights);
  globes.onBeforeRender=()=>{bulb.emissiveIntensity=1.6*lighting.night.value};
  globes.userData.components=lights.map(([a,y,b],i)=>({id:'grainger-globe-'+i,instance:i,glass:true,
    lightSource:true,kind:'streetlamp',position:[x+a,base+y,z+b],scope:'outdoor',
    control:'dusk',color:0xffcc87,groupId:'grainger-east'}));

  // ULI plan, sheet 2: rink to west, Chase Promenade Central to east.
  // https://casestudies.uli.org/wp-content/uploads/2016/06/MillenniumParkPDF.pdf#page=2
  // City reopening June 2024, precast stairs, ramps and new surfacing.
  // https://www.linkedin.com/posts/chicagodcase_selfie-activity-7210595954452832256-CaGr
  // https://unsplash.com/photos/r5I5zyDgB0A and https://unsplash.com/photos/MMWFV6O2VTE
  // Steel returns flanking the approach. Stations inferred, leaving the
  // arch axis clear and the feet inboard of the existing banner lights.
  let gardenSeed=2025;
  const gardenRandom=()=>((gardenSeed=Math.imul(gardenSeed,1664525)+1013904223>>>0)/4294967296);
  const metal=[],wood=[],foliage=[];
  function rod(batch,a,y,b,u,h,v,r,color){
    const delta=new T.Vector3(u-a,h-y,v-b);
    const m=new T.Matrix4().makeRotationFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()));
    m.scale(new T.Vector3(r,delta.length,r));
    batch.push([m.setPosition(x+(a+u)/2,base+(y+h)/2,z+(b+v)/2),color]);
  }
  function fixed(a,b,w,d,lo,hi){
    if(store)store.add(solid(offset.x+x+a,offset.z+z+b,w/2,d/2,0,
      offset.y+base+lo,offset.y+base+hi,'smooth',{noGrip:true}));
  }
  for(const s of [-1,1])for(const b of [s*10*tile,s*24*tile]){
    const foot=E+run;
    for(const [a,y] of [[E-.36,0],[foot+.36,-rise]]){
      rod(metal,a,y,b,a,y+.94,b,.026,steel);
      block(a,y+.012,b,.128,.024,.128,iron);
    }
    for(const y of [.58,.94]){
      rod(metal,E-.36,y,b,E,y,b,.027,steel);
      rod(metal,E,y,b,foot,y-rise,b,.027,steel);
      rod(metal,foot,y-rise,b,foot+.36,y-rise,b,.027,steel);
    }
    fixed(E-.18,b,.36,.075,0,.967);
    fixed(foot+.18,b,.36,.075,-rise,.967-rise);
    for(let k=0;k<5;k++)fixed(E+(k+.5)*.35,b,.35,.075,
      -stepRise*(k+1),.967-rise*k/5);
  }
  // Grainger Plaza Gardens, site design group, completed 2025.
  // https://www.site-design.com/case-study/millennium-park-cloud-gate-grainger-plaza-gardens
  // https://www.hinesinc.com/signatureprojects (plaza planters)
  // https://www.emol.com/noticias/Tendencias/2019/09/04/960082/Fotos-arte-urbano.html
  // Keep the lower tree line and both ramp heads clear.
  // Raised planting and seat coping in the end bays, kept inside the
  // existing deck. Positions, stone profiles and branch forms estimated.
  function tuft(a,y,b,w,h,d,color,angle=0){
    const m=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(w,h,d));
    foliage.push([m.setPosition(x+a,base+y,z+b),color]);
  }
  function specimen(a,b,pine){
    const brown=pine?0x654a37:0x77563e,H=pine?3.74:1.85;
    rod(wood,a,.38,b,a+.18,H,b,.105,brown);
    for(let k=0;k<9;k++){
      const angle=k*2.4,len=(pine?1.57:1.09)*(.83+gardenRandom()*.22);
      const u=a+.18+Math.cos(angle)*len,v=b+Math.sin(angle)*len;
      const y=H*(.66+k*.041);
      rod(wood,a+.18*y/H,y-.48,b,u,y,v,pine?.046:.032,brown);
      tuft(u,y+.14,v,pine?1.03:.74,pine?.54:.33,.72,
        pine?[0x284b36,0x345741,0x43654c][k%3]:[0x688039,0x87934b,0x536832][k%3],angle);
      if(!pine)tuft(u,y+.5,v,.073,.17,.073,0x993a2d);
    }
    tuft(a+.18,H+.23,b,1,.54,1,pine?0x385e46:0x81964d);
    fixed(a+.08,b,.38,.28,.38,H);
  }
  for(const s of [-1,1]){
    const start=W+1.5,end=E-3.65,span=end-start,mid=(start+end)/2;
    const edge=D-10*tile,back=D-.4,front=edge+.64;
    // A continuous low wall has four usable sections per end. Each one
    // faces the steel. addBench uses the same centre and finished height.
    block(mid,.17,s*(edge+.32),span,.34,.56,0xb4aa99);
    for(let n=0;n<12;n++){
      const a=start+(n+.5)*span/12;
      block(a,.405,s*(edge+.32),span/12-.008,.13,.64,n%3?cap:0xd9cfc0);
    }
    fixed(mid,s*(edge+.32),span,.64,0,.47);
    if(offset)for(let n=0;n<4;n++){
      const a=start+(n+.5)*span/4;
      // Only the plaza side has a standing lane. Never offer the seat
      // from inside the raised bed or the lower path around an end.
      const access={get inside(){
        const actor=G.player,p=actor?.pos;
        if(!p||Math.abs(p.y-offset.y-base)>.24)return false;
        const along=p.x-offset.x-x-a;
        if(Math.abs(along)>span/8)return false;
        const front=edge+.28-s*(p.z-offset.z-z);
        if(actor.seat?.bench)return Math.abs(front)<.24;
        return front>=.30+(actor.shape?.r??.4)&&front<=1.46;
      }};
      kit.addBench(parent,new T.Matrix4().makeRotationY(s>0?Math.PI:0)
        .scale(new T.Vector3((span/4-.06)/2.78,.47/.52,1))
        .setPosition(x+a,base,z+s*(edge+.28)),offset,access);
    }
    const depth=back-front,b=s*(back+front)/2;
    block(mid,.19,b,span-.48,.38,depth,0x554436);
    for(const a of [start+.12,end-.12])block(a,.235,b,.24,.47,depth,stone);
    fixed(mid,b,span-.48,depth,0,.38);
    for(const a of [start+.12,end-.12])fixed(a,b,.24,depth,0,.47);
    for(let j=0;j<5;j++)specimen(start+span*(j+.5)/5,b+s*(j%2?.46:-.32),j%2===0);
    // Scalloped drifts of low foliage with seed heads on the seat side.
    for(let j=0;j<40;j++)for(let row=0;row<3;row++){
      const a=start+1+j*(span-2)/39,v=s*(front+.84+row*1.55+.22*Math.sin(.57*j));
      const h=.26+.13*gardenRandom()+row*.06;
      tuft(a,.38+h*.56,v,.73,h,.66,[0x7b9047,0x596d36,0x879955][(row+Math.floor(j/5))%3],j);
      if(!row)for(let k=-1;k<=1;k++){
        const u=a+k*.17,t=.95+gardenRandom()*.32;
        rod(wood,u,.51,v,u+.09,t,v,.009,0x9a9252);
        tuft(u+.09,t,v,.046,.118,.046,j%7<4?0xdac492:0x9c80ae);
      }
    }
  }
  function detailBatch(name,geo,rows,mat){
    const mesh=new T.InstancedMesh(geo,mat,rows.length);
    mesh.name=name;
    rows.forEach(([matrix,color],i)=>{
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color));
    });
    mesh.receiveShadow=true;mesh.castShadow=true;
    mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});
    parent.add(mesh);
  }
  detailBatch('Grainger · east stair returns',new T.CylinderGeometry(1,1,1,10),metal,
    new T.MeshPhongMaterial({shininess:48}));
  detailBatch('Grainger · pine and sumac branches',new T.CylinderGeometry(.76,1,1,6),wood,
    new T.MeshLambertMaterial());
  detailBatch('Grainger · canopy and understory',new T.IcosahedronGeometry(1,1),foliage,
    new T.MeshLambertMaterial({flatShading:true}));

  const crowns=[],bark=[];
  function tree(a,b,bed){
    const y=ground(x+a,z+b)-base+(bed ? .52 : 0),h=4+rand()*1.6;
    bark.push([a,y+h/2,b,h]);
    barrier(a,b,.38,.38,y+h,y);
    for(let k=0;k<8;k++){
      const t=k*2.4,r=k===7?0:1.6+rand()*.45;
      crowns.push([a+r*Math.sin(t),y+h+(k===7?3:rand()*1.8),b+r*Math.cos(t),1.65+rand()*.72]);
    }
  }
  for(const s of [-1,1])for(let j=-1;j<=1;j++)tree(-4+8*j,s*36,true);
  for(let j=-4;j<=4;j++)tree(40,j*7.4,false);
  for(const [rows,geo,name] of [[bark,new T.CylinderGeometry(.13,.25,1,9),'Trunks'],
    [crowns,new T.IcosahedronGeometry(1,1),'Chase Promenade crowns']]){
    const leaves=rows===crowns;
    const mesh=instances(name,geo,new T.MeshLambertMaterial({flatShading:true}),rows);
    rows.forEach(([a,y,b,h],i)=>{
      const matrix=new T.Matrix4().makeRotationY(rand()*6.28);
      matrix.scale(leaves?new T.Vector3(h,h*1.2,h):new T.Vector3(1,h,1));
      mesh.setMatrixAt(i,matrix.setPosition(x+a,base+y,z+b));
      mesh.setColorAt(i,leaves?new T.Color().setHSL(.21+rand()*.08,.34,.09+rand()*.12):new T.Color(0x665546));
    });
    mesh.castShadow=true;
  }
  return base;
}

export function cloudGate({x,z},ground,kit,store,offset){
  const {parent}=kit;
  const base=grainger(x,z,ground,kit,store,offset),geometry=shell(),panorama=park(),steel=polishedSteel(panorama,kit.lighting.night);
  const mesh=new T.Mesh(geometry,steel);
  mesh.name='Cloud Gate';
  // 2017 Cook County (USGS 3DEP). The principal axis of high steel
  // returns runs north–south. Local +X points south, +Z faces the plaza.
  const yaw=-Math.PI/2;
  mesh.position.set(x,base,z);mesh.rotation.y=yaw;mesh.castShadow=true;
  parent.add(mesh);
  // Streets release block geometries. The local shader and panorama share
  // that lifetime, with no extra render pass, scene hooks or global cache.
  geometry.addEventListener('dispose',()=>{steel.dispose();panorama.dispose()});
  if(!store)return;
  const X=offset.x+x,Y=offset.y+base,Z=offset.z+z;
  function sampleTop(x,z){
    const {half,mid,rise}=section((z-Z)/10.06);
    return Y+mid+rise*Math.sqrt(Math.max(0,1-((x-X)/(half||1))**2));
  }
  // Local detail grid only. Sample more finely where the lip drops towards
  // the paving. The hollow under the centre stays open from either plaza.
  const knots=[0,1.5,2.75,3.35,3.85,4.25,4.56,4.65,4.78,4.92,5.05,5.5,6.1,6.9,7.6,8.2,8.8,9.4,9.82,10.06];
  for(let i=1;i<knots.length;i++){
    const a=knots[i-1],b=knots[i],z=(a+b)/2;
    const {half,mid,rise,lift}=section(z/10.06);
    const n=Math.ceil(half/.8),step=half/n;
    for(let j=0;j<n;j++){
      const x=(j+.5)*step,s=Math.sqrt(1-(x/half)**2);
      const lo=Y+mid-rise*s+lift*s**23;
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const q=solid(X+sx*x,Z+sz*z,step/2,(b-a)/2,0,lo,Y+10.06,'wall',
          {sampleTop,crossbar:true,material:'metal'});
        store.addDetail(q);
      }
    }
  }
}
