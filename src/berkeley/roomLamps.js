import * as T from 'three';

// Only explicit, fixed ceiling-light batches. Never infer lamps from a
// window colour, a white sign or an emissive surface sharing a room.
function collect(mesh,lights){
  const g=mesh.geometry;
  if(mesh.isInstancedMesh&&g.type==='BoxGeometry'){
    const pose=new T.Matrix4(),center=new T.Vector3();
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,pose);
      center.setFromMatrixPosition(pose).applyMatrix4(mesh.matrixWorld);
      lights.push(center.clone());
    }
    return;
  }
  // miniature() concatenates indexed BoxGeometry, 24 face vertices per
  // fixture. Reject mixed batches (cylinders, panels or freeform surfaces).
  const p=g.attributes.position;
  if(mesh.isInstancedMesh||p.count%24||g.index?.count!==p.count/24*36)return;
  const center=new T.Vector3(),point=new T.Vector3();
  for(let i=0;i<p.count;i+=24){
    center.set(0,0,0);
    for(let j=i;j<i+24;j++)center.add(point.fromBufferAttribute(p,j));
    lights.push(center.multiplyScalar(1/24).applyMatrix4(mesh.matrixWorld));
  }
}

// Audited local material ownership only. In particular Evans, the Stacks
// and library galleries already compute their own fixture illumination.
const sharedRooms=new Set(['campus-slot-56-south','campus-slot-57-north','mlk-lobby']);
const pitch=.25,reach=4.25;
// Reject a segment through a tall partition, in the partition's own
// frame. The light and receiver can see each other through actual gaps.
function blocked(walls,dx,dz){
  for(let i=0;i<walls.length;i++){
    const {x,z,c,s,hx,hz}=walls[i];
    const u=dx*c-dz*s,v=dx*s+dz*c;
    // Separating axes of a segment and rectangle, including the normal
    // to the segment. No per-texel object allocation or division.
    if(Math.abs(2*x-u)>2*hx+Math.abs(u)||Math.abs(2*z-v)>2*hz+Math.abs(v))continue;
    if(Math.abs(x*v-z*u)<=hx*Math.abs(v)+hz*Math.abs(u))return true;
  }
  return false;
}

function stamp(lamp,store,bytes,width,height,x0,z0,base){
  const {x,y,z}=lamp,walls=[],seen=new Set();
  store.near(x,z,reach,q=>{
    if(seen.has(q)||q.hx==null||q.sweepRadius!=null||q.top<y-1.35||q.lo>y-1.7||q.top-q.lo<1.45)return;
    seen.add(q);
    const dx=q.x-x,dz=q.z-z,c=q.c,s=q.s;
    const u=dx*c-dz*s,v=dx*s+dz*c;
    if(Math.abs(u)>q.hx+reach||Math.abs(v)>q.hz+reach)return;
    walls.push({x:u,z:v,c,s,hx:q.hx+.04,hz:q.hz+.04});
  });
  const cx=(x-x0)/pitch-.5,cz=(z-z0)/pitch-.5,r=reach/pitch;
  for(let j=Math.max(0,Math.ceil(cz-r));j<=cz+r&&j<height;j++){
    const dz=(j-cz)*pitch;
    for(let i=Math.max(0,Math.ceil(cx-r));i<=cx+r&&i<width;i++){
      const dx=(i-cx)*pitch,d2=dx*dx+dz*dz;
      if(d2>=reach*reach||blocked(walls,dx,dz))continue;
      const k=base+j*width+i;
      // Diffuse falloff with a smooth cutoff. Preserve overlapping pools.
      bytes[k]=Math.min(255,bytes[k]+198*(1-d2/(reach*reach))**2/(1+.11*d2));
    }
  }
}

function receive(mat,uniforms,count,columns,rows){
  const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'|ceiling-atlas-'+count;
  mat.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    const varying='varying vec3 roomLightCoord;\n';
    shader.vertexShader=varying+'uniform vec3 roomLightBase;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 fixtureLocal=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        fixtureLocal=instanceMatrix*fixtureLocal;
      #endif
      roomLightCoord=mat3(modelMatrix)*fixtureLocal.xyz+(modelMatrix[3].xyz-roomLightBase);
    `);
    shader.fragmentShader=varying+`
      uniform sampler2D roomLightMap;
      uniform vec2 roomLightScale;
      uniform float roomLightCeilings[${count}],roomLightNight;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 lampUv=roomLightCoord.xz*roomLightScale;
      if(all(greaterThan(lampUv,vec2(0.)))&&all(lessThan(lampUv,vec2(1.)))){
        for(int i=0;i<${count};i++){
          float below=roomLightCeilings[i]-roomLightCoord.y;
          if(below<-.04)continue;
          vec2 cell=vec2(mod(float(i),${columns}.0),floor(float(i)/${columns}.0));
          vec2 at=(lampUv+cell)/vec2(${columns}.0,${rows}.0);
          float pool=texture2D(roomLightMap,at).r;
          float facing=dot(normal,viewMatrix[1].xyz);
          float down=smoothstep(.0,.38,below)*(1.-smoothstep(5.3,5.7,below));
          outgoingLight+=diffuseColor.rgb*vec3(1.,.87,.67)*pool*down*
            smoothstep(-.95,.95,facing)*mix(.42,1.03,roomLightNight);
          break;
        }
      }
      #include <opaque_fragment>
    `);
  };
  mat.needsUpdate=true;
}

// Bake once before the first room upload, including parked residents.
// One lookup per shaded receiver, no live light list or new draw calls.
export async function illuminateRoom(room,night,budget,signal){
  const root=room.group;
  if(!root?.traverse||!room.store?.near||signal.aborted||!night)return;
  const id=room.glazedEntryId??root.userData.entrance;
  if(!sharedRooms.has(id)||root.userData.bakedLighting)return;
  const lamps=[],parents=new Set(),materials=new Set();
  let independent=false;
  root.traverse(mesh=>{
    if(mesh.isLight||mesh.userData.bakedLighting||mesh.userData.id==='evans-lamp')independent=true;
    if(independent)return;
    if(mesh.isMesh&&mesh.userData.lightSource===true&&mesh.visible&&
       !mesh.userData.glass&&(!mesh.userData.control||mesh.userData.control==='room')){
      const count=mesh.isInstancedMesh?mesh.count:mesh.geometry.attributes.position.count/24;
      if(lamps.length+count>768){independent=true;return}
      mesh.updateWorldMatrix(true,false);
      const before=lamps.length;
      collect(mesh,lamps);
      if(lamps.length>before)parents.add(mesh.parent);
    }
  });
  if(independent||!lamps.length)return;
  for(const parent of parents)for(const mesh of parent.children){
    const m=mesh.material;
    if(!mesh.isMesh||mesh.userData.lightSource||mesh.userData.glass||!m||m.transparent)continue;
    if(m.isMeshStandardMaterial||m.isMeshLambertMaterial)materials.add(m);
  }
  if(!materials.size)return;
  const levels=[];
  for(const lamp of lamps.sort((a,b)=>a.y-b.y)){
    if(!Number.isFinite(lamp.x+lamp.y+lamp.z))return;
    let level=levels.at(-1);
    if(!level||lamp.y-level.low>1.25)levels.push(level={low:lamp.y,lamps:[]});
    level.lamps.push(lamp);level.top=lamp.y;
  }
  const bounds=new T.Box3().setFromPoints(lamps).expandByScalar(reach+.5);
  const {x,z}=bounds.min,width=Math.ceil((bounds.max.x-x)/pitch),height=Math.ceil((bounds.max.z-z)/pitch);
  const columns=Math.ceil(Math.sqrt(levels.length)),rows=Math.ceil(levels.length/columns);
  const stride=columns*width;
  if(stride>2048||height*rows>2048||stride*height*rows>2097152||levels.length>12)return;
  const bytes=new Uint8Array(stride*height*rows);
  let start=performance.now();
  for(const [i,level] of levels.entries()){
    const base=Math.floor(i/columns)*height*stride+(i%columns)*width;
    for(const lamp of level.lamps){
      stamp(lamp,room.store,bytes,stride,height,x,z,base);
      if(performance.now()-start>2){
        await budget.pause();
        if(signal.aborted)return;
        start=performance.now();
      }
    }
  }
  const map=new T.DataTexture(bytes,stride,height*rows,T.RedFormat);
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const low=levels[0].low;
  const uniforms={
    roomLightMap:{value:map},roomLightNight:night,
    roomLightBase:{value:new T.Vector3(x,low,z)},
    roomLightScale:{value:new T.Vector2(1/(width*pitch),1/(height*pitch))},
    roomLightCeilings:{value:new Float32Array(levels.map(l=>l.top-low))}
  };
  for(const mat of materials)receive(mat,uniforms,levels.length,columns,rows);
  root.userData.bakedLighting={source:'roomLamps',emitters:lamps.length,
    layers:levels.length,bytes:bytes.length,receivers:materials.size};
  const dispose=room.dispose;
  room.dispose=function(){map.dispose();dispose.call(this)};
}
