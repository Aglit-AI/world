import {lunarColor} from './planet.js';
import * as T from 'three';
import {asset,data,dispose} from './models.js';

const rad=Math.PI/180,clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep;
const wrap=(x,n)=>x-n*Math.floor(x/n);
// Monotone cubic Hermite interpolation. Shared slopes remove the creases at
// DEM cell edges without inventing peaks or pits outside the measured range.
function cubic(a,b,c,d,t){
  const l=b-a,m=c-b,r=d-c;
  const u=l*m>0?2*l*m/(l+m):0,v=m*r>0?2*m*r/(m+r):0;
  return b+t*(u+t*(3*m-2*u-v+t*(u+v-2*m)));
}
function row(g,j,w,i,t){
  const k=j*w,global=w===720;
  const a=i?i-1:global?w-1:0,b=i+1<w?i+1:global?0:w-1;
  const c=b+1<w?b+1:global?0:w-1;
  return cubic(g[k+a],g[k+i],g[k+b],g[k+c],t);
}
function sample(g,x,y,w){
  const i=Math.floor(x),j=Math.floor(y),t=x-i,end=g.length/w-1;
  return cubic(row(g,Math.max(0,j-1),w,i,t),row(g,j,w,i,t),
    row(g,Math.min(end,j+1),w,i,t),row(g,Math.min(end,j+2),w,i,t),y-j);
}

// A tangent surface with denser rings near the feet. Rebase the grid only
// after moving a fraction of a ring. Heights and collision use one sampler.
export function reliefPatch(body,signal){
  const R=body.radius,moon=body.id==='Moon',mars=body.id==='Mars';
  const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff3df,2.45);
  const fill=new T.HemisphereLight(0xd7ddff,0x957586,1.2);
  scene.add(sun,fill);
  // Stable orthographic footprint past the geometric horizon throughout the
  // local pass (up to 260 km plus relief). Ring count stays fixed even on approach.
  const radius=R*1000;
  const reach=moon?260:130;
  const horizon=radius*Math.sqrt(1-(radius/(radius+(reach+30)*1000))**2);
  const extent=Math.min(radius*.99999,horizon*1.15);
  const segments=80,rings=72;
  const geo=new T.PlaneGeometry(1,1,segments,rings);
  const pos=geo.attributes.position,colors=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  geo.setAttribute('color',colors);
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true});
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
  mat.forceSinglePass=true;
  const land=new T.Mesh(geo,mat);land.frustumCulled=false;land.renderOrder=-2;scene.add(land);
  const tiles=new Map(),retry=new Map();
  let loading,grid,revision=0,closed=false,stamp=-1,lat=0,lon=0;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3(),ink=new T.Color();
  const tint=new T.Color(mars?0xd68254:body.tint|| (body.id==='Venus'?0xffbe6f:0xaba8b1));
  let seed=348577;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshLambertMaterial({flatShading:true}),540);
  const pebble=new T.Object3D();
  stones.frustumCulled=false;scene.add(stones);
  function load(key,now){
    if(tiles.has(key))return false;
    if(loading!=null||closed||signal.aborted||retry.get(key)>now)return true;
    loading=key;
    const fetchTile=moon?fetch(asset('lola/'+key+'.bin'),{signal}).then(async res=>{
      if(!res.ok)throw Error(res.status);
      const heights=new Int16Array(await res.arrayBuffer());
      if(heights.length!==512*512)throw Error('LOLA grid');
      return {heights,lat:75-30*Math.floor(key/12),lon:15+30*(key%12)};
    }):data(key,signal);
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
    if(moon){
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
    }else if(mars){
      if(Math.abs(y+4.59)<5&&Math.abs(x-137.44)<5)load('Mars-Gale',now);
      else if(Math.abs(y-18.44)<5&&Math.abs(x-77.45)<5)load('Mars-Jezero',now);
      else if(Math.abs(y-18.65)<5&&Math.abs(x+133.8)<5)load('Mars',now);
    }
  }
  function elevation(y,x,detail=1){
    let z=grid?sample(grid,wrap(2*x-.5,720),clamp(2*(90-y)-.5,0,359),720):0;
    if(detail&&tiles.size){
      const half=moon?255.5:80;
      let source,best=0,u,v;
      for(const tile of tiles.values()){
        const j=16*(tile.lat-y);
        if(Math.abs(j)>=half)continue;
        const i=16*(wrap(x-tile.lon+180,360)-180);
        const margin=half-Math.max(Math.abs(i),Math.abs(j));
        const weight=tile.blend*smooth(margin,0,14);
        if(weight>best){source=tile;best=weight;u=i+half;v=j+half;}
        if(best===1)break;
      }
      if(source)z+=(sample(source.heights,u,v,moon?512:161)*(moon ? .5 : 1)-z)*best*detail;
    }
    // Only bodies without measured elevation use generated relief. Sample
    // in body coordinates to keep ridges fixed across longitude seams.
    if(!grid&&!moon&&!mars){
      const u=x*rad,t=y*rad;
      const a=R*Math.cos(t)*Math.cos(u),b=R*Math.sin(t),c=R*Math.cos(t)*Math.sin(u);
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
  const detailAt=d2=>1-smooth(d2,10000**2,48000**2);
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
    const r=2*Math.expm1(j/rings*curve);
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
    normals.needsUpdate=true;
  }
  function rebuildStones(){
    seed=348577;
    for(let i=0;i<stones.count;i++){
      const t=rand()*6.283,r=3.8+rand()**1.6*180,px=r*Math.sin(t),pz=r*Math.cos(t);
      const size=.045+rand()**6*(.24+r*.016);
      pebble.position.set(px,heightAt(px,pz),pz);
      pebble.scale.set(size*1.38,size*.87,size);
      pebble.rotation.set(rand(),rand()*6,rand());pebble.updateMatrix();
      stones.setMatrixAt(i,pebble.matrix);stones.setColorAt(i,ink.copy(tint).multiplyScalar(.34+.68*rand()));
    }
    stones.instanceMatrix.needsUpdate=stones.instanceColor.needsUpdate=true;
  }
  function locate(y,x,h,mesh){
    if(!grid&&mesh?.geometry?.userData.heights){grid=mesh.geometry.userData.heights;revision++;}
    if(h<450&&(moon||mars)){
      const now=performance.now();
      request(y,x,h,now);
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
    if(stamp!==revision||travel>clamp(h*95,60,Math.min(12000,radius*.012))){
      rebuild(y,x);stoneRevision=-1;
    }
    const u=x*rad,t=y*rad;
    eastSouth.set(Math.cos(t)*Math.cos(u),Math.sin(t),-Math.cos(t)*Math.sin(u));
    const dx=radius*eastSouth.dot(a),dz=radius*eastSouth.dot(c);
    land.position.set(-dx,-heightAt(dx,dz),-dz);
    stones.visible=h<1.4;
    if(stones.visible&&stoneRevision!==stamp){rebuildStones();stoneRevision=stamp;}
    stones.position.copy(land.position);
    mat.opacity=1-smooth(h,36,reach);
  }
  return {locate,update,land,scene,sun,fill,reach,dispose(){closed=true;dispose(scene);}};
}
