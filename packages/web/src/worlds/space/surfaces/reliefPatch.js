import {finishSurface,rockGeometry} from './regolith.js';
import {missionSites,distanceToSite,placeHardware} from '../objects/missionHardware.js';
import {localGrids,loadSite,inSite,siteHeight} from './siteRelief.js';
import {sample,elevationSources} from './elevationGrid.js';
import {lunarColor} from '../objects/planet.js';
import * as T from 'three';
import {asset,dispose} from '../objects/models.js';

const rad=Math.PI/180,clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep;
const wrap=(x,n)=>x-n*Math.floor(x/n);

// A tangent surface with denser rings near the feet. Rebase the grid only
// after moving a fraction of a ring. Heights and collision use one sampler.
export function reliefPatch(body,signal){
  const R=body.radius,moon=body.id==='Moon',mars=body.id==='Mars';
  const source=elevationSources[body.id];
  const sites=localGrids(body),hardware=missionSites(body);
  function obstacle(y,x){
    return hardware.find(p=>distanceToSite(p,y,x,radius)<p.clearance);
  }
  let local,requested;
  function requestSite(y,x,now){
    const g=sites.find(g=>inSite(g,y,x));
    if(!g||local?.g===g||requested||retry.get(g)>now)return;
    requested=g;
    loadSite(g).then(heights=>{
      if(closed||signal.aborted)return;
      local={g,heights,at:performance.now(),blend:0};
    }).catch(()=>retry.set(g,performance.now()+30000)).finally(()=>{requested=null;});
  }
  const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff3df,2.45);
  const fill=new T.HemisphereLight(0xd7ddff,0x957586,1.2);
  scene.add(sun,fill);
  // Directional fill preserves slope contrast on the unlit hemisphere.
  if(source){
    const bounce=new T.DirectionalLight(moon?0xe0e6ff:0xffdac0,1.3);
    bounce.position.set(-1,.42,.6);scene.add(bounce);
  }
  // Stable orthographic footprint past the geometric horizon throughout the
  // local pass (up to 260 km plus relief). Ring count stays fixed even on approach.
  const radius=R*1000;
  const reach=moon?260:130;
  const horizon=radius*Math.sqrt(1-(radius/(radius+(reach+30)*1000))**2);
  const extent=Math.min(radius*.99999,horizon*1.15);
  // Resolve the native elevation grid across nearby crater walls.
  const segments=source?192:80,rings=source?176:72;
  const geo=new T.PlaneGeometry(1,1,segments,rings);
  const pos=geo.attributes.position,colors=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  geo.setAttribute('color',colors);
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:source?T.FrontSide:T.DoubleSide,transparent:true});
  const shift={value:new T.Vector2()};
  mat.onBeforeCompile=s=>{
    s.uniforms.shift=shift;
    s.uniforms.reach={value:extent};
    s.vertexShader='varying vec3 groundPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroundPoint=position;');
    s.fragmentShader='varying vec3 groundPoint;uniform vec2 shift;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=groundPoint.xz+shift;
      float grain=0.,footprint=max(fwidth(p.x),fwidth(p.y));
      for(int i=0;i<4;i++){
        if(footprint<1.25){
          vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          vec4 z=fract((a.x+vec4(0.,1.,0.,1.))*.1031+(a.y+vec4(0.,0.,1.,1.))*.11369);
          z=fract((z+13.61)*z*29.53);
          float detail=1.-smoothstep(.25,1.25,footprint);
          grain+=(mix(mix(z.x,z.y,f.x),mix(z.z,z.w,f.x),f.y)-.5)*detail;
        }
        footprint*=.137;p*=.137;
      }
      diffuseColor.rgb*=1.+grain*.24;
      diffuseColor.a*=1.-smoothstep(.94,1.,ring);`);
    s.vertexShader='uniform float reach;varying float ring;\n'+s.vertexShader.replace('groundPoint=position;','groundPoint=position;ring=length(position.xz)/reach;');
    s.fragmentShader='varying float ring;\n'+s.fragmentShader;
  };
  const finish=source&&finishSurface(scene,mat,sun,moon);
  mat.forceSinglePass=true;
  const land=new T.Mesh(geo,mat);land.frustumCulled=false;land.renderOrder=-2;scene.add(land);
  const tiles=new Map(),retry=new Map();
  let loading,grid,revision=0,closed=false,stamp=-1,lat=0,lon=0;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3(),ink=new T.Color();
  const tint=new T.Color(mars?0xd68254:body.tint|| (body.id==='Venus'?0xffbe6f:0xaba8b1));
  let seed=348577;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const stones=new T.InstancedMesh(source?rockGeometry():new T.DodecahedronGeometry(1),
    new T.MeshLambertMaterial({flatShading:true}),source?1950:540);
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.ShaderMaterial({transparent:true,depthWrite:false,
      vertexShader:'varying vec2 q;void main(){q=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 q;void main(){gl_FragColor=vec4(.045,.027,.037,.82*(1.-smoothstep(.07,1.,dot(q,q))));}'}),stones.count+169);
  shadows.renderOrder=-1;shadows.frustumCulled=false;scene.add(shadows);
  const pebble=new T.Object3D();
  stones.frustumCulled=false;scene.add(stones);
  function load(key,now){
    if(tiles.has(key))return false;
    if(loading!=null||closed||signal.aborted||retry.get(key)>now)return true;
    loading=key;
    const fetchTile=fetch(asset(source.folder+'/'+key+'.bin'),{signal}).then(async res=>{
      if(!res.ok)throw Error(res.status);
      const heights=new Int16Array(await res.arrayBuffer());
      if(heights.length!==512*512)throw Error(source.folder+' grid');
      return {heights,lat:75-30*Math.floor(key/12),lon:15+30*(key%12)};
    });
    fetchTile.then(src=>{
      if(closed||signal.aborted)return;
      if(tiles.size>=4)tiles.delete(tiles.keys().next().value);
      tiles.set(key,{...src,at:performance.now(),blend:0});
    }).catch(e=>{
      if(!signal.aborted&&!closed){console.warn('[space] relief',e);retry.set(key,performance.now()+30000);}
    }).finally(()=>{loading=null;});
    return true;
  }
  function request(y,x,h,now){
    if(source){
      const u=wrap(x,360)/30,v=clamp((90-y)/30,0,5.999999);
      const i=Math.floor(u),j=Math.floor(v),key=j*12+i;
      if(load(key,now)||h>80)return;
      // Keep both sides of a crossing. At most one in-flight request and
      // four resident tiles cover even a four-way corner at longitude zero.
      if(tiles.size===4&&tiles.keys().next().value===key){
        const current=tiles.get(key);tiles.delete(key);tiles.set(key,current);
      }
      const dx=u-i<.06?-1:u-i>.94?1:0;
      const dy=v-j<.06&&j>0?-1:v-j>.94&&j<5?1:0;
      const col=(i+dx+12)%12;
      if(dx&&load(j*12+col,now))return;
      if(dy&&load((j+dy)*12+i,now))return;
      if(dx&&dy)load((j+dy)*12+col,now);
    }
  }
  function elevation(y,x,detail=1){
    let z=grid?sample(grid,wrap(2*x-.5,720),clamp(2*(90-y)-.5,0,359),720):0;
    if(detail&&tiles.size){
      const half=255.5;
      let chosen,best=0,u,v;
      for(const tile of tiles.values()){
        const j=16*(tile.lat-y);
        if(Math.abs(j)>=half)continue;
        const i=16*(wrap(x-tile.lon+180,360)-180);
        const margin=half-Math.max(Math.abs(i),Math.abs(j));
        const weight=tile.blend*smooth(margin,0,14);
        if(weight>best){chosen=tile;best=weight;u=i+half;v=j+half;}
        if(best===1)break;
      }
      if(chosen)z+=(sample(chosen.heights,u,v,512)*source.unit-z)*best*detail;
    }
    if(local&&detail){
      const fine=siteHeight(local.g,local.heights,y,x,z);
      z+=(fine-z)*local.blend*detail;
    }
    // Only bodies without measured elevation use generated relief. Sample
    // in body coordinates to keep ridges fixed across longitude seams.
    if(!grid&&!source){
      const u=x*rad,t=y*rad;
      const a=R*Math.cos(t)*Math.cos(u),b=R*Math.sin(t),c=R*Math.cos(t)*Math.sin(u);
      if(body.id==='Venus'){
        // Broad volcanic rises, folded ridge belts and fractured lava plains.
        const fold=Math.sin(.042*a+.027*b+.035*c+1.7*Math.sin(.052*c-.031*b));
        const rise=.5+.5*Math.sin(.014*a-.009*c)*Math.cos(.017*b+.011*c);
        const crest=1-Math.sqrt(.008+fold*fold);
        return 920*(rise*rise-.25)+370*(crest*crest-.2)+detail*(
          62*Math.sin(.29*a+.16*c)*Math.cos(.23*b-.14*c)+
          11*Math.sin(1.2*c+.83*b)*Math.cos(.92*a)+
          1.8*Math.sin(6*a+3*b)*Math.cos(5*c-2*b));
      }
      z=Math.min(1,R/90)*(95*Math.sin(a*.27+c*.13)*Math.cos(b*.32)+
         29*Math.sin(a+c*.72)*Math.cos(1.6*b)+3.5*Math.cos(4.7*c+3.*b)*Math.sin(5.2*a));
    }
    return z;
  }
  function projectedHeight(x,z,up,detail){
    v.copy(b).multiplyScalar(up).addScaledVector(a,x).addScaledVector(c,z);
    const m=elevation(Math.asin(clamp(v.y/radius,-1,1))/rad,Math.atan2(-v.z,v.x)/rad,detail);
    return up-radius+m*up/radius;
  }
  // Reduce undersampled fine detail where rings are many kilometres apart.
  const detailAt=d2=>source?1-smooth(d2,60000**2,130000**2):1-smooth(d2,10000**2,48000**2);
  function heightAt(x,z){
    const d2=x*x+z*z;
    return projectedHeight(x,z,Math.sqrt(Math.max(0,radius*radius-d2)),detailAt(d2));
  }
  land.userData.heightAt=heightAt;
  // Ring positions stay fixed as the camera rises. Only heights and colours
  // change on a rebase, so compute trigonometry once per heading.
  const bearings=Array.from({length:segments+1},(_,i)=>{
    const angle=(i%segments)*2*Math.PI/segments;
    return {x:Math.sin(angle),z:Math.cos(angle)};
  });
  const curve=Math.log1p(extent/2);
  const profile=Array.from({length:rings+1},(_,j)=>{
    // Reserve rings for distant ridgelines instead of skipping several
    // kilometres between adjacent samples on crater rims.
    const r=source&&j>120?10000*Math.pow(extent/10000,(j-120)/(rings-120)):
      2*Math.expm1(source?j/120*Math.log1p(5000):j/rings*curve);
    return {r,up:Math.sqrt(Math.max(0,radius*radius-r*r)),detail:detailAt(r*r)};
  });
  const eastSouth=new T.Vector3();
  function rebuild(y,x){
    lat=y;lon=x;stamp=revision;
    const u=x*rad,t=y*rad;
    b.set(Math.cos(t)*Math.cos(u),Math.sin(t),-Math.cos(t)*Math.sin(u));
    a.set(-Math.sin(u),0,-Math.cos(u));c.crossVectors(a,b);
    shift.value.set((R*1000*u*Math.cos(t))%32768,(-R*1000*t)%32768);
    for(let j=0;j<=rings;j++){
      const {r,up,detail}=profile[j];
      for(let i=0;i<=segments;i++){
        const px=r*bearings[i].x,pz=r*bearings[i].z,k=j*(segments+1)+i;
        const py=projectedHeight(px,pz,up,detail);
        pos.setXYZ(k,px,py,pz);
        const altitude=py+radius-up;
        if(moon){
          lunarColor(ink,altitude);
          ink.multiplyScalar(.68+.32*smooth(altitude,-4600,-1400));
        }else if(body.id==='Venus'){
          ink.set(0x854127).lerp(tint,.15+.85*smooth(altitude,-260,550));
        }else ink.copy(tint).multiplyScalar(.78+.38*smooth(altitude,-3900,3800));
        colors.setXYZ(k,ink.r,ink.g,ink.b);
      }
    }
    pos.needsUpdate=colors.needsUpdate=true;geo.computeVertexNormals();
    // The plane topology duplicates the seam and the pole of the fan.
    // Share their normals so lighting cannot reveal a line down one azimuth.
    const normals=geo.attributes.normal;
    const array=normals.array;
    for(let j=1;j<=rings;j++){
      const k=j*(segments+1),end=k+segments;
      const i=k*3,l=end*3;
      v.set(array[i]+array[l],array[i+1]+array[l+1],array[i+2]+array[l+2]).normalize();
      normals.setXYZ(k,v.x,v.y,v.z);normals.setXYZ(end,v.x,v.y,v.z);
    }
    v.set(0,0,0);
    for(let k=segments+1;k<=2*segments;k++){
      v.x+=array[k*3];v.y+=array[k*3+1];v.z+=array[k*3+2];
    }
    v.normalize();
    for(let k=0;k<=segments;k++)normals.setXYZ(k,v.x,v.y,v.z);
    if(source){
      // Shade concave terrain from measured changes in slope along each
      // radial profile. No vertical exaggeration or generated landforms.
      for(let j=1;j<rings-1;j++){
        const stride=segments+1,span=Math.min(j,6,rings-j);
        const dr0=profile[j].r-profile[j-span].r,dr1=profile[j+span].r-profile[j].r;
        for(let i=0;i<=segments;i++){
          const k=j*stride+i,h=pos.getY(k);
          const bowl=(pos.getY(k-span*stride)-h)/dr0+(pos.getY(k+span*stride)-h)/dr1;
          const grade=Math.hypot(normals.getX(k),normals.getZ(k));
          const light=clamp(1-.95*bowl-.8*grade,.40,1.14);
          colors.setXYZ(k,colors.getX(k)*light,colors.getY(k)*light,colors.getZ(k)*light);
        }
      }
    }
    normals.needsUpdate=true;
    for(const p of hardware){
      if(distanceToSite(p,y,x,radius)>1200){
        if(p.mesh){dispose(p.mesh);dispose(p.shadow);p.mesh=p.shadow=null;}
        continue;
      }
      const t=p.lat*rad,u=p.lon*rad;
      v.set(Math.cos(t)*Math.cos(u),Math.sin(t),-Math.cos(t)*Math.sin(u));
      placeHardware(land,p,radius*v.dot(a),radius*v.dot(c));
    }
  }
  // Small illustrative samples, anchored to geographic cells like the
  // scree. Share two draws across all the clusters in a walking patch.
  const samples=[],kinds=['strata','crystals','impactGlass'];
  function batch(geometry,capacity){
    const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({
      flatShading:true,roughness:.55}),capacity);
    mesh.frustumCulled=false;
    land.add(mesh);
    return mesh;
  }
  const slabs=batch(new T.DodecahedronGeometry(1),13*13*6);
  const prisms=batch(new T.CylinderGeometry(.36,.73,1,6),13*13*6);
  function rebuildSamples(){
    samples.length=slabs.count=prisms.count=0;
    const north=-lat*rad*radius,cell=12;
    for(let j=-6;j<=6;j++){
      const row=Math.floor(north/cell)+j;
      const parallel=(row+.5)*cell/radius;
      if(Math.abs(parallel)>=Math.PI/2)continue;
      const span=2*Math.PI*radius*Math.cos(parallel);
      const count=Math.max(1,Math.round(span/cell));
      for(let i=0;i<Math.min(count,13);i++){
        const col=Math.floor(lon*count/360)+i-Math.min(6,Math.floor(count/2));
        seed=Math.imul(row,73856093)^Math.imul(wrap(col,count),19349663)^Math.round(radius);
        const u=(col+.25+.5*rand())/count*2*Math.PI,t=-(row+.25+.5*rand())*cell/radius;
        if(Math.abs(t)>=Math.PI/2||obstacle(t/rad,u/rad))continue;
        v.set(Math.cos(t)*Math.cos(u),Math.sin(t),-Math.cos(t)*Math.sin(u));
        const x=radius*v.dot(a),z=radius*v.dot(c);
        const kind=kinds[Math.floor(rand()*3)],size=.55+.65*rand();
        samples.push({x,z,kind,size});
        const crystal=kind==='crystals',layer=kind==='strata',mesh=crystal?prisms:slabs;
        const base=heightAt(x,z),tilt=rand()*.35-.175;
        for(let k=0;k<6;k++){
          const angle=k*2.4,r=layer?0:k*.115*size;
          const px=x+r*Math.sin(angle),pz=z+r*Math.cos(angle);
          const s=size*(1-k*.096);
          if(layer){
            pebble.scale.set(s,.21*size,.76*s);
            pebble.position.set(x+tilt*k*.14,base+size*(k*.176-.05),z);
            pebble.rotation.set(0,tilt+k*.05,tilt);
            ink.copy(tint).multiplyScalar(k%2?.68:1.34);
          }else{
            const h=s*(crystal?1.65:.62)*(.65+.45*rand());
            pebble.scale.set(s*.32,h,s*.32);
            pebble.position.set(px,heightAt(px,pz)+h*(crystal?.34:.18),pz);
            pebble.rotation.set(Math.cos(angle)*.38,angle,-Math.sin(angle)*.38);
            ink.set(crystal?(moon?0xbecffa:mars?0xf6d998:0x8fded8):0x424056).multiplyScalar(.65+rand());
          }
          pebble.updateMatrix();
          mesh.setMatrixAt(mesh.count,pebble.matrix);
          mesh.setColorAt(mesh.count++,ink);
        }
      }
    }
    for(const mesh of [slabs,prisms]){
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  }
  function sampleAhead(yaw){
    let best=30,kind;
    const sx=-Math.sin(yaw),sz=-Math.cos(yaw);
    for(const p of samples){
      const x=p.x+land.position.x,z=p.z+land.position.z;
      const d=Math.hypot(x,z),forward=x*sx+z*sz;
      if(d>19||forward<.82*d)continue;
      const score=d+6*(d-forward);
      if(score<best){best=score;kind=p.kind;}
    }
    return kind;
  }
  function rebuildStones(){
    rebuildSamples();
    seed=348577;
    if(source){
      // Seed by geographic cells rather than the camera. A mesh rebase
      // must not reshuffle the surrounding rocks under a walking player.
      const north=-lat*rad*radius;
      const normal=new T.Vector3(),up=new T.Vector3(0,1,0);
      let n=0;
      for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
        const row=Math.floor(north/12)+j;
        const circumference=2*Math.PI*radius*Math.cos((row+.5)*12/radius);
        const count=Math.max(1,Math.round(circumference/12));
        const col=Math.floor(lon*count/360)+i;
        seed=Math.imul(row,73856093)^Math.imul(wrap(col,count),19349663);
        const cluster=rand(),density=4+Math.floor(cluster*12);
        for(let k=0;k<density;k++){
          const x=((col+rand())/count-lon/360)*circumference,z=(row+rand())*12-north;
          const size=.027+rand()**5*(.24+.46*cluster),aspect=.5+rand()*.85;
          const yaw=rand()*6.28,tilt=(rand()-.5)*.47,value=.24+rand()*.68;
          if(Math.hypot(x,z)>64||hardware.some(p=>p.mesh&&Math.hypot(p.mesh.position.x-x,p.mesh.position.z-z)<p.clearance))continue;
          const y=heightAt(x,z);
          normal.set(heightAt(x-.5,z)-heightAt(x+.5,z),1,heightAt(x,z-.5)-heightAt(x,z+.5)).normalize();
          pebble.position.set(x,y+.012,z);
          pebble.scale.set(3.3*size,1,2.75*size*aspect);
          pebble.quaternion.setFromUnitVectors(up,normal);pebble.rotateY(yaw);
          pebble.updateMatrix();shadows.setMatrixAt(n,pebble.matrix);
          pebble.scale.set(size*1.32,size*(.36+aspect*.45),size*aspect);
          pebble.rotateZ(tilt);pebble.updateMatrix();stones.setMatrixAt(n,pebble.matrix);
          stones.setColorAt(n++,ink.set(moon?0xa29e9c:0x99583d).multiplyScalar(value));
        }
      }
      shadows.count=stones.count=n;
      shadows.instanceMatrix.needsUpdate=true;
    }else for(let i=0;i<stones.count;i++){
      const t=rand()*6.283,r=3.8+rand()**1.6*180,px=r*Math.sin(t),pz=r*Math.cos(t);
      const size=.045+rand()**6*(.24+r*.016);
      pebble.position.set(px,heightAt(px,pz),pz);
      pebble.scale.set(size*1.38,size*.87,size);
      pebble.rotation.set(rand(),rand()*6,rand());pebble.updateMatrix();
      stones.setMatrixAt(i,pebble.matrix);stones.setColorAt(i,ink.copy(tint).multiplyScalar(.34+.68*rand()));
    }
    if(!source)shadows.count=0;
    const upAxis=new T.Vector3(0,1,0),normal=new T.Vector3();
    for(const {x,z,size} of samples){
      normal.set(heightAt(x-.5,z)-heightAt(x+.5,z),1,heightAt(x,z-.5)-heightAt(x,z+.5)).normalize();
      pebble.position.set(x,heightAt(x,z)+.025,z);
      pebble.scale.set(3*size,1,2.8*size);
      pebble.quaternion.setFromUnitVectors(upAxis,normal);
      pebble.updateMatrix();
      shadows.setMatrixAt(shadows.count++,pebble.matrix);
    }
    shadows.instanceMatrix.needsUpdate=true;
    stones.instanceMatrix.needsUpdate=stones.instanceColor.needsUpdate=true;
  }
  function locate(y,x,h,mesh){
    if(!grid&&mesh?.geometry?.userData.heights){grid=mesh.geometry.userData.heights;revision++;}
    if(h<450&&source){
      const now=performance.now();
      request(y,x,h,now);
      requestSite(y,x,now);
      if(local&&local.blend<1){
        const blend=smooth(Math.floor((now-local.at)/90),0,8);
        if(blend!==local.blend){local.blend=blend;revision++;}
      }
      // Ease newly arrived detail into the same surface used by the walker.
      // Eight bounded revisions avoid tessellating on every animation frame.
      for(const tile of tiles.values())if(tile.blend<1){
        const blend=smooth(Math.floor((now-tile.at)/90),0,8);
        if(blend!==tile.blend){tile.blend=blend;revision++;}
      }
    }
    return elevation(y,x)*.001;
  }
  let stoneRevision=-1;
  function update(y,x,h){
    const travel=Math.hypot(y-lat,(wrap(x-lon+180,360)-180)*Math.cos(y*rad))*rad*radius;
    if(stamp!==revision||travel>clamp(h*95,source?24:60,Math.min(12000,radius*.012))){
      rebuild(y,x);stoneRevision=-1;
    }
    const u=x*rad,t=y*rad;
    eastSouth.set(Math.cos(t)*Math.cos(u),Math.sin(t),-Math.cos(t)*Math.sin(u));
    const dx=radius*eastSouth.dot(a),dz=radius*eastSouth.dot(c);
    land.position.set(-dx,-heightAt(dx,dz),-dz);
    finish?.update(h);
    slabs.visible=prisms.visible=h<.16;
    stones.visible=h<1.4;
    shadows.visible=source?stones.visible:slabs.visible;
    if(stones.visible&&stoneRevision!==stamp){rebuildStones();stoneRevision=stamp;}
    stones.position.copy(land.position);shadows.position.copy(land.position);
    mat.opacity=1-smooth(h,36,reach);
  }
  return {locate,elevation,obstacle,update,sampleAhead,land,scene,sun,fill,reach,dispose(){closed=true;finish?.dispose();dispose(scene);}};
}
