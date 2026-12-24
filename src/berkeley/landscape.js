import * as T from 'three';
import { bakeGround, grassField, terrainMat } from '../anime/look/cohesion.js';
import { pavingMesh } from '../anime/env/paving.js';

// A single signed distance field lets flagstones, the dirt margin and the
// grass cutoff share a boundary even where several survey paths intersect.
export function landscape(city,data,heightAt,kit,rand,offset,stream){
  const W=1701,H=1601;
  const lanes=new Float32Array(W*H).fill(-3);
  const creek=new Uint8Array(W*H);
  for(const [width,path] of data.paths){
    for(let k=1;k<path.length;k++){
      const [x,z]=path[k-1],[a,b]=path[k],dx=a-x,dz=b-z,len=dx*dx+dz*dz;
      if(!len||len>370*370)continue;
      const radius=width?width/2:1.85,pad=radius+2;
      const i0=Math.max(0,Math.floor((Math.min(x,a)+510-pad)*2)),i1=Math.min(W-1,(Math.max(x,a)+510+pad)*2);
      const j0=Math.max(0,Math.floor((Math.min(z,b)+445-pad)*2)),j1=Math.min(H-1,(Math.max(z,b)+445+pad)*2);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
        const u=i/2-510-x,v=j/2-445-z,t=Math.max(0,Math.min(1,(u*dx+v*dz)/len));
        const depth=radius-Math.hypot(u-t*dx,v-t*dz);
        if(width)lanes[j*W+i]=Math.max(lanes[j*W+i],depth);
        else if(depth>-.8)creek[j*W+i]=Math.max(creek[j*W+i],depth>0?2:1);
      }
    }
  }
  // Adapt the landing to the width and heading of the actual entrance.
  for(const {a,c,nx,nz,l} of data.entries){
    const half=Math.min(10,l*.4),depth=Math.min(9,half+2);
    for(let j=Math.max(0,Math.floor(2*(c+421)));j<Math.min(H,2*(c+469));j++)
    for(let i=Math.max(0,Math.floor(2*(a+486)));i<Math.min(W,2*(a+534));i++){
      const dx=i*.5-510-a,dz=j*.5-445-c,f=dx*nx+dz*nz;
      const side=Math.abs(dx*nz-dz*nx);
      const dist=Math.max(Math.min(half-side,depth-f,f+1),Math.min(2.35-side,22-f,f+1));
      if(dist>-2&&!creek[j*W+i])lanes[j*W+i]=Math.max(lanes[j*W+i],dist);
    }
  }
  const inside=(x,z)=>{
    const i=Math.round((x+510)*2),j=Math.round((z+445)*2);
    return i<0||i>=W||j<0||j>=H?-3:lanes[j*W+i];
  };
  const ground=bakeGround({center:[-85,-45],size:[850,800],res:offset?768:1024,heightAt,
    colorAt:(x,z)=>{
      const d=inside(x,z),water=creek[Math.round((z+445)*2)*W+Math.round((x+510)*2)];
      if(water&&d<-.2)return water===2?'#429baf':'#869687';
      if(d>3)return '#ada096';
      if(d>=-1)return {path:.85+d*.65,grass:d<-.48?1:0};
      // Shade the creek banks and steep hillside cuts as exposed stone.
      const slope=Math.abs(heightAt(x+1,z)-heightAt(x-1,z))+Math.abs(heightAt(x,z+1)-heightAt(x,z-1));
      if(slope>1.05)return {rock:Math.min(1,slope*.53),grass:0};
      return null;
    },
    occluders:data.trees.map(([x,z,h])=>({x,z,r:Math.min(6,h*.38),s:.65}))});
  const geo=new T.PlaneGeometry(850,800,340,320);geo.rotateX(-Math.PI/2);geo.translate(-85,0,-45);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,heightAt(p.getX(i),p.getZ(i)));
  if(offset){ground.rect.x+=offset.x;ground.rect.y+=offset.z}
  geo.computeVertexNormals();
  const turf=new T.Mesh(geo,terrainMat(ground));turf.receiveShadow=true;city.add(turf);
  // One rolling 100 m grass patch covers both surveyed and live tile terrain.
  // Keep the height grid aligned with both the 2.5 m and the 10 m triangles.
  const lawn=bakeGround({size:100,res:128});
  const heights=new Float32Array(41*41);
  const grid=new T.DataTexture(heights,41,41,T.RedFormat,T.FloatType);
  lawn.uniforms.uHT={value:grid};
  lawn.uniforms.uHG={value:new T.Vector3(50,2.5,40)};
  const grass=grassField({ground:lawn,density:.94,radius:38});
  for(const ring of grass.group.children){
    const blade=ring.material.userData.look.u.uBlade.value;
    blade.x*=1.35;blade.y*=.73;
  }
  city.add(grass.group);
  const mask=document.createElement('canvas');mask.width=mask.height=128;
  const ctx=mask.getContext('2d',{willReadFrequently:true});
  let lastX,lastZ,lastRev;
  function moveGrass(x,z){
    const a=Math.round(x/20)*20-50,b=Math.round(z/20)*20-50;
    const {roads,outer}=stream();
    const outside=a< -510||b< -445||a+100>340||b+100>355;
    const rev=outside?roads.generation+roads.coverVersion+outer.revision:0;
    if(a===lastX&&b===lastZ&&rev===lastRev)return;
    lastX=a;lastZ=b;lastRev=rev;
    lawn.rect.set(a+(offset?.x||0),b+(offset?.z||0),100,100);
    for(let j=0;j<=40;j++)for(let i=0;i<=40;i++){
      heights[j*41+i]=outer.height(a+i*2.5,b+j*2.5)+(offset?.y||0);
    }
    grid.needsUpdate=true;
    let cover;
    if(outside){
      ctx.setTransform(1.28,0,0,1.28,-a*1.28,-b*1.28);ctx.clearRect(a,b,100,100);ctx.lineCap='round';
      roads.draw((points,width)=>{
        const [x,z]=points[0];
        if(width&&(x<a-16||x>a+116||z<b-16||z>b+116))return;
        ctx.beginPath();for(const [u,v] of points)ctx.lineTo(u,v);
        if(width){ctx.lineWidth=width+(width>=7?3.4:1.3);ctx.stroke()}else ctx.fill();
      });
      cover=ctx.getImageData(0,0,128,128).data;
    }
    const rgba=lawn.shade.image.data;
    for(let k=0;k<16384;k++){
      const u=a+((k%128)+.5)/1.28,v=b+(Math.floor(k/128)+.5)/1.28;
      const i=Math.round((u+510)*2),j=Math.round((v+445)*2);
      const streamBed=i>=0&&j>=0&&i<W&&j<H&&creek[j*W+i];
      const wet=heights[Math.floor(k/128*40/128)*41+Math.floor(k%128*40/128)]<=(offset?.y||0)-95.9;
      const h=Math.floor(k/128*40/128)*41+Math.floor(k%128*40/128);
      const slope=Math.hypot(heights[h]-heights[h+1],heights[h]-heights[h+41])/2.5;
      const hard=outside?!['grass','woods','scrub','field'].includes(outer.material(u,v,slope)):slope>.47;
      rgba[k*4+3]=hard||wet||streamBed||inside(u,v)>-.3||cover?.[k*4+3]?0:255;
    }
    lawn.shade.needsUpdate=true;
  }
  const paving=new T.Group(), patches=new Map();
  // 100 paving steps per patch. Keep the joints aligned across patch boundaries.
  function pave(x,z){
    const a=Math.round(x/70),b=Math.round(z/70);
    for(const [key,p] of patches){
      if(Math.abs(p.i-a)<=1&&Math.abs(p.j-b)<=1)continue;
      paving.remove(p.mesh);p.mesh.geometry.dispose();patches.delete(key);
    }
    for(const di of [0,-1,1])for(const dj of [0,-1,1]){
      const i=a+di,j=b+dj,u=i*70-35,v=j*70-35,key=i+','+j;
      if(u>340||u+70< -510||v>355||v+70< -445||patches.has(key))continue;
      const mesh=pavingMesh({matte:true,ground,heightAt,inside,box:[u,v,u+70,v+70]});
      paving.add(mesh);patches.set(key,{i,j,mesh});return;
    }
  }
  if(!offset)paving.add(pavingMesh({matte:true,ground,heightAt,inside,box:[-510,-445,340,355]}));
  city.add(paving);
  for(const [x,z,h] of data.trees){
    const y=heightAt(x,z),n=rand();
    const key=h>13?(n<.5?'tree_twisted_a':'tree_twisted_b'):n<.33?'tree_round_c':n<.68?'tree_round_a':'tree_round_b';
    if(data.entries?.some(({a,c,nx,nz})=>{
      const dx=x-a,dz=z-c,d=dx*nx+dz*nz;
      return d>0&&d<24&&Math.abs(dx*nz-dz*nx)<Math.min(4,1.5+h*.12);
    }))continue;
    const scale=Math.min(1.85,h/({tree_twisted_a:16.52,tree_twisted_b:15.46,tree_round_a:7.02,tree_round_b:9.18,tree_round_c:6.76})[key]);
    const tone=rand()<.04?'#ffa0c0':['#68bb53','#abce4d','#47ae79','#97c53e'][Math.floor(rand()*4)];
    kit.put(key,x,y-.18,z,rand()*6.28,scale*(.82+.26*n),scale,scale*(1.07-.23*n),tone);
    for(let j=0;j<3;j++){
      const a=rand()*6.28,r=rand()*3+1,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      if(inside(u,v)>-1.25)continue;
      const size=.55+rand()*.68;
      kit.put(j===0?'bush_flowers':'bush',u,heightAt(u,v)-.13,v,a,size,size,size,'#85c34d');
    }
  }
  kit.flush(city);
  return (cam,walking)=>{
    kit.follow(cam.position);
    grass.group.visible=walking;
    if(walking)moveGrass(cam.position.x,cam.position.z);
    if(offset&&walking)pave(cam.position.x,cam.position.z);
    paving.visible=walking||cam.position.y-heightAt(cam.position.x,cam.position.z)<100;
  };
}
