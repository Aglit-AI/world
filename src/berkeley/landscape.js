import * as T from 'three';
import { bakeGround, grassField, terrainMat } from '../anime/look/cohesion.js';
import { pavingMesh } from '../anime/env/paving.js';

// A single signed distance field lets flagstones, the dirt margin and the
// grass cutoff share a boundary even where several survey paths intersect.
export function landscape(city,data,heightAt,kit,rand,offset){
  const W=1701,H=1601;
  const lanes=new Float32Array(W*H).fill(-3);
  for(const [width,path] of data.paths){
    if(!width)continue;
    for(let k=1;k<path.length;k++){
      const [x,z]=path[k-1],[a,b]=path[k],dx=a-x,dz=b-z,len=dx*dx+dz*dz;
      if(!len||len>370*370)continue;
      const radius=width/2,pad=radius+2;
      const i0=Math.max(0,Math.floor((Math.min(x,a)+510-pad)*2)),i1=Math.min(W-1,(Math.max(x,a)+510+pad)*2);
      const j0=Math.max(0,Math.floor((Math.min(z,b)+445-pad)*2)),j1=Math.min(H-1,(Math.max(z,b)+445+pad)*2);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
        const u=i/2-510-x,v=j/2-445-z,t=Math.max(0,Math.min(1,(u*dx+v*dz)/len));
        lanes[j*W+i]=Math.max(lanes[j*W+i],radius-Math.hypot(u-t*dx,v-t*dz));
      }
    }
  }
  const inside=(x,z)=>{
    const i=Math.round((x+510)*2),j=Math.round((z+445)*2);
    return i<0||i>=W||j<0||j>=H?-3:lanes[j*W+i];
  };
  const ground=bakeGround({center:[-85,-45],size:[850,800],res:offset?768:1024,heightAt,
    colorAt:(x,z)=>{const d=inside(x,z);return d< -1?null:{path:.85+d*.65,grass:d<-.48?1:0}},
    occluders:data.trees.map(([x,z,h])=>({x,z,r:Math.min(6,h*.38),s:.65}))});
  const geo=new T.PlaneGeometry(850,800,340,320);geo.rotateX(-Math.PI/2);geo.translate(-85,0,-45);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,heightAt(p.getX(i),p.getZ(i)));
  // The lawn shader samples the exact triangles, including the diagonal.
  // Its square lookup needs 20 extra rows beyond the southern survey edge.
  const heights=new Float32Array(341*341);
  for(let i=0;i<heights.length;i++)heights[i]=p.getY(Math.min(i,320*341+i%341));
  if(offset){
    ground.rect.x+=offset.x;ground.rect.y+=offset.z;
    for(let i=0;i<heights.length;i++)heights[i]+=offset.y;
  }
  const grid=new T.DataTexture(heights,341,341,T.RedFormat,T.FloatType);
  grid.needsUpdate=true;
  ground.uniforms.uHT={value:grid};
  ground.uniforms.uHG={value:new T.Vector3(425,2.5,340)};
  geo.computeVertexNormals();
  const turf=new T.Mesh(geo,terrainMat(ground));turf.receiveShadow=true;city.add(turf);
  const grass=grassField({ground,density:.66,radius:30});
  city.add(grass.group);
  const paving=new T.Group(), patches=new Map();
  // 100 paving steps per patch. Keep the joints aligned across patch boundaries.
  function pave(x,z){
    const a=Math.round(x/70),b=Math.round(z/70);
    for(const [key,p] of patches){
      if(Math.abs(p.i-a)<=1&&Math.abs(p.j-b)<=1)continue;
      paving.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();patches.delete(key);
    }
    for(const di of [0,-1,1])for(const dj of [0,-1,1]){
      const i=a+di,j=b+dj,u=i*70-35,v=j*70-35,key=i+','+j;
      if(u>340||u+70< -510||v>355||v+70< -445||patches.has(key))continue;
      const mesh=pavingMesh({ground,heightAt,inside,box:[u,v,u+70,v+70]});
      paving.add(mesh);patches.set(key,{i,j,mesh});return;
    }
  }
  if(!offset)paving.add(pavingMesh({ground,heightAt,inside,box:[-510,-445,340,355]}));
  city.add(paving);
  for(const [x,z,h] of data.trees){
    const y=heightAt(x,z),wide=rand()<.22;
    const key=wide?'tree_twisted_b':rand()<.55?'tree_round_a':'tree_round_b';
    const scale=h/(wide?15.46:key==='tree_round_a'?7.02:9.18);
    const tone=rand()<.13?'#ffa0c0':['#68bb53','#abce4d','#47ae79','#97c53e'][Math.floor(rand()*4)];
    kit.put(key,x,y-.18,z,rand()*6.28,scale,scale,scale,tone);
    for(let j=0;j<3;j++){
      const a=rand()*6.28,r=rand()*3+1,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      if(inside(u,v)>-1.25)continue;
      const size=.55+rand()*.68;
      kit.put(j===0?'bush_flowers':'bush',u,heightAt(u,v)-.13,v,a,size,size,size,'#85c34d');
    }
  }
  kit.flush(city);
  return (cam,walking)=>{
    grass.group.visible=walking&&cam.position.x>-506&&cam.position.x<336&&cam.position.z>-441&&cam.position.z<351;
    if(offset&&walking)pave(cam.position.x,cam.position.z);
    paving.visible=walking||cam.position.y-heightAt(cam.position.x,cam.position.z)<100;
  };
}
