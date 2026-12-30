// BCJ pavilion. See stanfordApplePlan for scale, anchors and public scope.
import {half,inDividerStone,front,back,depth,head,entry,returnAt,soffit,roofBase,id,threshold,normal,
  sales,service,cabinets,stripWidth,partition,runs,frontBays,frontFins,finDepth,finWidth,gardenDoor,exits,appleStudy,floorColumns as cols,sillOffsets} from './stanfordApplePlan.js';
import {miniature} from '../../../districts/miniatures.js';
import {sheet} from '../../../districts/glazing.js';
import {box as solid} from '../../../../../mechanics/climb/solids.js';
import {LANTERN} from '../../../../../characters/look/palette.js';
import {surface} from '../../../../../buildings/architecture/masonry.js';

const oak='#deb076',silver='#c8ced1',stone='#dfd5c3',metal='#8b9094';
export function pavilion(h,cell,art,frame){
  const ring=h.rim[0],edge=[...art.faces].find(([,v])=>v.main)[0];
  const next=(edge+1)%ring.length,[x,z]=ring[edge],[u,v]=ring[next];
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  if(l<35.8||l>36.4||dz<.98||edge!==4||ring.length!==9||h.rim.length!==1)return false;
  const cx=(x+u)/2,cz=(z+v)/2,at=(a,d)=>[cx+dx*a-dz*d,cz+dz*a+dx*d];
  const [tx,tz]=frame.position(...threshold);
  if(Math.hypot(cx-tx,cz-tz)>.35||Math.abs(Math.atan2(dz,-dx)-normal)>.012)return false;
  const anchor={x:cx,z:cz};
  h.anchor=anchor;
  h.rim=[ring.slice()];
  h.rim[0][edge]=at(-l/2,depth);
  h.rim[0][next]=at(l/2,depth);
  h.size=h.rim[0].reduce((s,[a,b],i,r)=>{
    const [c,d]=r[(i+1)%r.length];return s+(a-x)*(d-z)-(c-x)*(b-z);
  },0)/2;
  Object.assign(art,appleStudy(cx,cz,dx,dz),{entryId:id,approach:9.4,pitch:-.11});
  // Share the actual first-row floor vertices, extending just beyond
  // both jambs. The garden only uses these when the matching plaza loads.
  art.sill=sillOffsets.map(a=>at(a,0));
  // The entry grade is a model datum, not a surveyed floor height.
  // Fit the tile edges at all three public approaches to sampled terrain.
  cell.sites.push({kind:'monument',x:cx,z:cz,draw(site,ground){
    const elevation=ground(cx,cz);
    const heights=new Float32Array((cols+1)*(rows+1));
    for(let i=0;i<=cols;i++)for(let k=0;k<=rows;k++){
      const a=(2*i/cols-1)*half,d=k*depth/rows;
      const edge=Math.min(d,d<front?half-Math.abs(a):2);
      const blend=Math.max(0,Math.min(1,edge/1.6));
      heights[k*(cols+1)+i]=(1-blend)*ground(...at(a,d))+blend*elevation+.034;
    }
    art.floor=heights;
    art.walkAt=(X,Z)=>{
      if(Math.abs(X-cx)>24||Math.abs(Z-cz)>20)return;
      const a=(X-cx)*dx+(Z-cz)*dz,d=(Z-cz)*dx-(X-cx)*dz;
      if(d<0)return art.apronAt?.(X,Z);
      if(Math.abs(a)>half||d>depth||inDividerStone(a,d))return;
      const f=(1+a/half)*cols/2,g=d*rows/depth;
      const i=Math.min(cols-1,Math.floor(f)),j=Math.min(rows-1,Math.floor(g));
      const u=f-i,v=g-j,n=j*(cols+1)+i;
      // Same diagonal as miniature.surface.
      return u+v<=1?heights[n]*(1-u-v)+heights[n+1]*u+heights[n+cols+1]*v:
        heights[n+cols+2]*(u+v-1)+heights[n+1]*(1-v)+heights[n+cols+1]*(1-u);
    };
  }});
  // Cap only the front room. The rear roof is a separate glazed vault.
  const span=half+2.22;
  const rim=[at(-span,-2.24),at(span,-2.24),at(span,front),at(-span,front)];
  const [a,b]=at(0,front/2);
  cell.houses.push({x:a,z:b,anchor,rim:[rim],size:2*span*(front+2.24),
    height:soffit+.2,lift:soffit,tiered:true,part:'band',shape:'flat',
    colour:silver,tile:silver,campusArt:{wall(){}}});
  return true;
}

// Local origin is the center of the Garden Walk entrance. All glass,
// fittings and contacts follow this frame including the two side doors.
export function appleRoom(b,kit){
  const {x,z,u,v,l,base,store,offset,parent}=kit;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const {p,band}=surface(x,z,dx,dz,kit);
  const point=(a,d,y)=>p(l/2+a,base+y,depth-d);
  const piece=(a,d,y,w,h,t,color)=>band(l/2+a,base+y,depth-d,w,h,t,color);
  function block(a,d,w,t,lo,hi,kind='smooth',more={}){
    if(!store)return;
    const [px,,pz]=point(a,d,0);
    store.add(solid(offset.x+px,offset.z+pz,w/2,t/2,yaw,offset.y+base+lo,offset.y+base+hi,
      kind,{noGrip:true,...more}));
  }
  const [doorX,,doorZ]=point(gardenDoor.x,gardenDoor.d,0);
  b.doors.push({x:doorX,z:doorZ,length:gardenDoor.w,primary:true,normal:Math.atan2(dz,-dx)});

  const panes=miniature(),components=[];
  let index=0;
  function pane(name,columns,rows,vertex,collision='solid'){
    const count=columns*rows*6;
    components.push({id:id+'/'+name,first:index,count,glass:true,kind:'clear',
      estimated:true,visibility:.885,transmission:null,lightSource:false,collision});
    index+=count;
    panes.surface(columns,rows,(s,t)=>[...vertex(s,t),0xb6d8df],false);
  }
  function fixed(name,a,d,w,t,lo,hi){
    pane(name,1,1,(s,v)=>point(a+w*(s-.5),d+t*(s-.5),lo+(hi-lo)*v));
    block(a,d,w||.08,t||.08,lo,hi,'smooth',{id:id+'/'+name});
  }
  for(const [i,[a,w]] of runs.entries()){
    const side=i?'south':'north';
    const bays=frontBays[i],contact=id+'/'+side+'-front';
    // One uninterrupted solid per run. Separate sheets keep their own
    // glass ranges without snagging the player at coplanar seams.
    block(a+w/2,0,w,.08,-.16,soffit,'smooth',{id:contact});
    for(const {name,left,right,ordinal} of bays){
      pane(name,1,1,(s,t)=>point(left+(right-left)*s,0,(soffit+.16)*t-.16));
      Object.assign(components.at(-1),{contact,ordinal,role:'fixed',left,right});
    }
    for(const [j,k] of frontFins[i].entries()){
      // Keep the entire fin contact and its top clip on the fixed side
      // of each jamb, including the two ends beside the entry.
      const name=side+'-fin-'+j;
      pane(name,1,1,(s,t)=>point(k,finDepth*s,(soffit+.1)*t-.1));
      block(k,finDepth/2,finWidth,finDepth,-.1,soffit,'smooth',{id:id+'/'+name});
      // BCJ / Peter Aaron, 2017 publication, glass fin detail (observed, 2/4):
      // https://www.gooood.cn/en/apple-store-stanford-by-bohlin-cywinksi-jackson.htm
      // Polished arris and patch clamps. Hardware sizes and heights estimated
      // (1/4). Keep the exposed edge inside the fin's existing contact.
      piece(k,finDepth-.008,(soffit-.1)/2,finWidth,soffit+.1,.016,'#769691');
      piece(k,finDepth/2,soffit-.045,finWidth,.09,finDepth,metal);
      // Only internal joints get the wider fittings. No plates over the sill.
      if(j>0&&j<bays.length){
        for(const y of [head,soffit-.17]){
          piece(k,0,y,.106,.154,.066,'#596568');
          piece(k,-.036,y,.076,.112,.008,silver);
        }
      }
    }
    const e=exits[i+1],reach=(front-entry)/2;
    fixed(side+'-corner',e.x,reach/2,0,reach,-.16,soffit);
    fixed(side+'-return',e.x,front-reach/2,0,reach,-.16,soffit);
    fixed(side+'-transom',e.x,returnAt,0,entry,head,soffit);
    piece(e.x,returnAt,head+.04,.12,.08,entry,metal);
    for(const s of [-1,1]){
      piece(e.x,returnAt+s*(entry/2+.02),head/2,.06,head,.04,silver);
    }
  }
  // Garden Walk is the open state. Use the floor map's actual mouth for
  // both jambs and keep the entire transom contact at or above the head.
  // BCJ plan (2017 publication): 48 px at 32 ft / 102 px, estimated 4.59 m.
  const {x:doorA,d:doorD,w:clear}=gardenDoor;
  for(const sign of [-1,1]){
    const jamb=doorA+sign*(clear/2+finWidth/2);
    piece(jamb,doorD,head/2,finWidth,head,.08,silver);
  }
  fixed('front-transom',doorA,doorD,clear,0,head,soffit);
  piece(doorA,doorD,head+.04,clear,.08,.12,metal);

  // Keep both rear passages clear through the full depth of the display wall.
  const thick=back-front;
  for(const [a,w] of partition){
    piece(a,front+thick/2,2.89,w,6.12,thick,stone);
    block(a,front+thick/2,w,thick,-.17,6);
  }
  piece(0,front+thick/2,4.53,2*half,2.98,thick,stone);
  block(0,front+thick/2,2*half,thick,3.04,6.02);
  // Side envelopes and built-in stock displays. No public opening at rear.
  const span=depth-back;
  // Keep the exposed shelf noses inside the same cabinet outlines
  // used by the floor plan and the collision boxes.
  const rearReach=cabinets[2][3],sideReach=cabinets[3][2];
  for(const s of [-1,1]){
    piece(s*(half+.24),back+span/2,3.1,.48,6.6,span,stone);
    block(s*(half+.24),back+span/2,.48,span,-.2,6.4);
    piece(s*(half+.9),front+thick/2,3.1,1.8,6.6,thick,stone);
    block(s*(half+.9),front+thick/2,1.8,thick,-.2,6.4);
    for(let j=0;j<4;j++)piece(s*(half-.12),back+1.4+j*1.97,1.34,.24,2.61,1.82,'#78716b');
    for(let j=0;j<7;j++)piece(s*(half-sideReach+.08),back+span/2,.35+j*.34,.16,.048,span-.5,silver);

  }
  piece(0,depth-.09,3.1,2*half,6.6,.18,stone);
  for(let j=0;j<12;j++){
    const a=(j-5.5)*2.51;
    piece(a,depth-.22,1.36,2.38,2.45,.12,'#726a60');
    for(let k=0;k<6;k++)piece(a,depth-rearReach+.12,.32+k*.4,2.38,.044,.24,silver);
  }
  for(const [a,d,w,t,h] of cabinets)block(a,d,w,t,-.1,h,'thing');

  // Arch across the service room. No opaque roof behind the glass.
  const crown=t=>roofBase+.23*4*t*(1-t);
  pane('service-skylight',14,12,(s,t)=>point((2*s-1)*half,back+t*span,crown(t)));
  for(let j=0;j<=14;j++){
    const a=(j/7-1)*half;
    for(let k=0;k<6;k++){
      const y0=crown(k/6),y1=crown((k+1)/6);
      const pos=t=>point(a,back+span*t,crown(t)-.09);
      const left=pos(k/6),right=pos((k+1)/6);
      for(const s of [-1,1]){
        const corner=(p,y)=>[p[0]+s*.035*dx,p[1]+y,p[2]+s*.035*dz];
        kit.quad(corner(left,-.09),corner(right,-.09),corner(right,.09),corner(left,.09),silver);
      }
      piece(a,back+span*(k+.5)/6,(y0+y1)/2-.18,.08,.026,span/6,metal);
    }
  }
  block(0,back+span/2,2*half,span,roofBase-.22,crown(.5),'roof',{
    sampleTop:(px,pz)=>{
      const [a,,b]=point(0,back,0);
      const t=((pz-offset.z-b)*dx-(px-offset.x-a)*dz)/span;
      return offset.y+base+crown(Math.max(0,Math.min(1,t)));
    }});
  const glass=sheet(panes,parent,components);
  Object.assign(glass.userData.glazing,{revision:'stanford-apple-4',kind:'clear',
    evidence:'BCJ Stanford floor plan and section, Peter Aaron / Esto',lightSource:false});

  // One front display strip in the stone partition, and the reverse
  // display facing the service room. Neither crosses a passage.
  const strip=stripWidth;
  for(const s of [-1,1]){
    const d=s<0?front:back;
    piece(0,d+s*.04,2.49,strip,1.48,.07,LANTERN);
    piece(0,d+s*.24,.93,strip,.09,.48,oak);

    for(let j=0;j<26;j++){
      const x=(j-12.5)*strip/26;
      piece(x,d+s*.083,2.49,.54,.98,.014,'#393534');
      piece(x,d+s*.096,2.49,.47,.87,.014,['#7399ab','#e2aa72','#b86d68','#abc4b8'][j%4]);
    }
  }
  b.campusArt.rearDisplay={id:id+'/rear-display',lightSource:true,glass:null,
    center:point(0,front-.04,2.49),width:strip,height:1.48,slot:'lights'};
  b.campusArt.serviceDisplay={...b.campusArt.rearDisplay,id:id+'/service-display',
    center:point(0,back+.04,2.49)};
  piece(0,front/2-1.12,soffit-.05,2*half+4.44,.1,front+2.24,'#f3f0e6');
  const emitters=[b.campusArt.rearDisplay,b.campusArt.serviceDisplay];
  for(let j=0;j<14;j++){
    const a=(j-6.5)*2*half/14;
    piece(a,front/2,soffit-.112,.037,.026,front,metal);
    for(let k=0;k<6;k++){
      const d=(k+.5)*front/6;
      piece(a,d,soffit-.135,.085,.024,.085,LANTERN);
      emitters.push({id:id+'/ceiling-'+j+'-'+k,center:point(a,d,soffit-.135),glass:null,
        lightSource:true,slot:'lights'});
    }
  }
  b.campusArt.emitters=emitters;
  stoneFloor(kit,b.campusArt,point);
  for(const group of [sales,service]){
    const rear=group===service,sign=rear?-1:1;
    const source=rear?b.campusArt.serviceDisplay:b.campusArt.rearDisplay;
    const tops=kit.fixtureKit?.night?miniature():null,ids=[];
    for(const [i,[a,d,w,t]] of group.entries()){
      const top=.91;
      if(tops){
        ids.push(id+(rear?'/service-table-':'/table-')+i);
        tops.box(oak,sign*a,top-.06-2.49,sign*(d-(rear?back+.04:front-.04)),w,.12,t);
      }else piece(a,d,top-.06,w,.12,t,oak);
      block(a,d,w,t,-.06,top,'thing');
      for(const side of [-1,1])piece(a+side*(w/2-.064),d,.42,.12,.91,t-.04,oak);
      if(!rear)for(const j of [-1,0,1]){
        piece(a+j*.91,d,top+.02,.41,.04,.29,silver);
        piece(a+j*.91,d+.13,top+.15,.41,.27,.025,'#2e3741');
        piece(a+j*.91,d+.113,top+.15,.37,.23,.01,'#7195a7');
      }
    }
    if(tops)finishTables(tops,kit.fixtureKit,source,yaw+(rear?Math.PI:0),ids,
      rear?[]:emitters.filter(e=>!e.width));
  }
}

// One receiver batch. Estimate diffuse light from the display strip at
// each vertex in facade metres. The insert alone remains in the light pass.
function finishTables(tops,fixture,source,yaw,ids,lamps){
  const mesh=tops.mesh(fixture.parent),material=mesh.material;
  mesh.name='Apple · Maple displays';
  mesh.position.set(...source.center);
  mesh.rotation.y=yaw;
  Object.assign(mesh.userData,{componentIds:ids,lightSource:false,glass:false,
    sourceRevision:'apple-tables-2',litBy:[source.id,...lamps.map(l=>l.id)]});
  // Transform the front-room fixtures to this batch's display-relative
  // frame once. The partition cuts their contribution to the rear room.
  const {T}=fixture,{position,normal}=mesh.geometry.attributes;
  const down=new Float32Array(position.count);
  const ray=new T.Vector3(),n=new T.Vector3(),vertex=new T.Vector3();
  const inverse=mesh.quaternion.clone().invert();
  const local=lamps.map(l=>new T.Vector3(...l.center).sub(mesh.position).applyQuaternion(inverse));
  for(let i=0;i<position.count;i++){
    vertex.fromBufferAttribute(position,i);
    n.fromBufferAttribute(normal,i);
    for(const lamp of local){
      ray.subVectors(lamp,vertex);
      const r2=Math.max(.01,ray.lengthSq());
      down[i]+=.37*Math.max(ray.y,0)*Math.max(n.dot(ray),0)/(r2*r2);
    }
  }
  mesh.geometry.setAttribute('downlight',new T.Float32BufferAttribute(down,1));
  material.customProgramCacheKey=()=> 'apple-maple-2';
  material.onBeforeCompile=shader=>{
    shader.uniforms.appleNight=fixture.night;
    shader.uniforms.appleHalfSpan={value:source.width/2};
    shader.vertexShader='attribute float downlight; varying float ceilingFlux; uniform float appleHalfSpan; varying float panelFlux; varying vec2 grainUV;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        ceilingFlux=downlight;
        grainUV=position.xz;
        panelFlux=0.0;
        for(int i=-2;i<=2;i++){
          float x=position.x+float(i)*1.4;
          if(abs(x)>appleHalfSpan)continue;
          vec3 ray=vec3(x,0.0,0.01)-position;
          float r2=max(dot(ray,ray),0.01);
          panelFlux+=max(dot(normal,ray),0.0)*max(ray.z,0.0)/(r2*r2);
        }`);
    shader.fragmentShader='uniform float appleNight; varying float ceilingFlux; varying float panelFlux; varying vec2 grainUV;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float grain=grainUV.y*190.0+1.2*sin(grainUV.x*3.2+grainUV.y*11.0);
        diffuseColor.rgb*=1.0+0.045*sin(grain)*exp(-fwidth(grain));`)
      .replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*appleNight*(
          vec3(1.0,0.58,0.24)*panelFlux+vec3(1.0,0.85,0.69)*ceilingFlux);
        #include <opaque_fragment>`);
  };
}

const rows=26;
// Evaluate fixture-to-floor transfer once per vertex. Only the shared
// time-of-day uniform changes during play. No extra light or shadow passes.
function stoneFloor({parent,base,fixtureKit},art,point){
  const floor=miniature(),flux=[],uv=[];
  floor.surface(cols,rows,(s,t)=>{
    const a=(s*2-1)*half,d=t*depth;
    const tile=Math.round(t*rows)*(cols+1)+Math.round(s*cols);
    const p=point(a,d,0);p[1]=art.floor?.[tile]??base+.034;
    let light=0;
    if(d<front)for(const lamp of art.emitters){
      if(lamp.width)continue;
      const [x,y,z]=lamp.center;
      const dy=y-p[1],r2=(x-p[0])**2+dy*dy+(z-p[2])**2;
      light+=.37*dy*dy/(r2*r2);
    }
    const gap=d<front?front-d:d>back?d-back:0;
    if(gap>0){
      const span=art.rearDisplay.width/2;
      for(let i=-2;i<=2;i++){
        if(Math.abs(a+i*1.4)>span)continue;
        light+=2.49*gap/(2.49**2+gap**2+(i*1.4)**2)**2;
      }
    }
    flux.push(light);
    uv.push(a,d);
    return [...p,0xd9d3c7];
  },false);
  const mesh=floor.mesh(parent);
  mesh.name='Stanford · Stone floor';
  Object.assign(mesh.userData,{componentId:id+'/floor',lightSource:false,glass:false,
    litBy:art.emitters.map(e=>e.id),sourceRevision:'stanford-floor-1'});
  if(!fixtureKit?.night)return;
  const {T,night}=fixtureKit;
  mesh.geometry.setAttribute('spill',new T.Float32BufferAttribute(flux,1));
  mesh.geometry.setAttribute('metres',new T.Float32BufferAttribute(uv,2));
  mesh.material.customProgramCacheKey=()=> 'stanford-floor-1';
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.appleNight=night;
    shader.vertexShader='attribute float spill; attribute vec2 metres; varying vec3 slabData;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nslabData=vec3(metres,spill);');
    shader.fragmentShader='uniform float appleNight; varying vec3 slabData;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 slab=slabData.xy/0.76;
        vec2 seam=abs(fract(slab+0.5)-0.5)/max(fwidth(slab),vec2(0.0001));
        float variation=sin(dot(floor(slab),vec2(9.8,31.7)));
        diffuseColor.rgb*=0.97+0.026*variation-0.18*(1.0-smoothstep(0.0,0.85,min(seam.x,seam.y)));`)
      .replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*vec3(1.0,0.85,0.69)*slabData.z*appleNight;
        #include <opaque_fragment>`);
  };
}
