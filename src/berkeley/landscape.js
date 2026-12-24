import {factoryGround} from './gladeSite.js';
import {channel,streams} from './creeks.js';
import {pave as drape} from './pavement.js';
import * as T from 'three';
import { bakeGround, grassField, terrainMat } from '../anime/look/cohesion.js';
import { pavingMesh } from '../anime/env/paving.js';

// One repeating set of cedar boards. Recessed end bolts and joints stay
// in the mipmapped colour, so they fade gently at grazing angles.
function cedar(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  rect(0,0,256,256,'#594239');
  for(let k=0;k<8;k++){
    const y=k*32;
    rect(0,y+1,256,30,['#ae7957','#b9855d','#a87252','#b48055','#bb8a62'][k%5]);
    rect(0,y+1,256,2,'#d4a773');rect(0,y+29,256,2,'#926047');
    for(let i=0;i<6;i++){
      const u=(k*47+i*13)%97,v=y+5+i*4;
      ctx.strokeStyle='rgba(78,44,35,.23)';ctx.beginPath();ctx.moveTo(u,v);
      ctx.bezierCurveTo(u+38,v+2,u+56,v-3,214+u*.35,v);ctx.stroke();
    }
    for(const x of [12,244]){
      rect(x-2,y+15,4,4,'#d4a773');rect(x-2,y+14,4,4,'#5e4a41');
    }
  }
  const texture=new T.CanvasTexture(canvas);
  texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}

function crossings(city,paths,creeks,ground,wet){
  const pos=[],uv=[],centres=[],lift=.068;
  function face(...points){
    for(const p of points){pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}
  }
  function deck(x,z,dx,dz,half,span){
    // Survey polylines often meet at a shared vertex in the middle of the creek.
    if(centres.some(([u,v])=>(u-x)**2+(v-z)**2<4))return;
    centres.push([x,z]);
    const repeats=Math.round(span*2/.27)/8;
    const pt=(s,t)=>{
      const a=x+dx*t*span+dz*s*half,b=z+dz*t*span-dx*s*half;
      return [a,ground(a,b)+lift,b,(s+1)/2,(t+1)/2*repeats];
    };
    // Use the creek's exact terrain triangles. Wrap only boundary edges
    // down to grade so the deck meets the bank, without raised obstructions.
    drape([pt(-1,-1),pt(-1,1),pt(1,1),pt(1,-1)],lift,null,ground,(a,b,c)=>{
      face(a,b,c);
      const edge=(p,q)=>{
        if(!(p[3]===q[3]&&(p[3]===0||p[3]===1)||p[4]===q[4]&&(p[4]===0||p[4]===repeats)))return;
        const side=(r,h)=>[r[0],r[1]-h,r[2],r[3],0];
        const u=side(p,0),v=side(q,0),l=side(p,.09),r=side(q,.09);
        face(u,l,r);face(u,r,v);
      };
      edge(a,b);edge(b,c);edge(c,a);
    },0,2.5);
  }
  for(const [width,path] of paths)if(width>0&&width<5)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(len<.05||len>370)continue;
    // Reject dry paths cheaply before looking for a centreline intersection.
    let j=0,n=Math.ceil(len);
    while(j<=n&&!wet(x+dx*j/n,z+dz*j/n))j++;
    if(j>n)continue;
    for(const q of creeks){
      const [a,b]=q.a,ex=q.b[0]-a,ez=q.b[1]-b,det=dx*ez-dz*ex;
      if(Math.abs(det)<.001)continue;
      const t=((a-x)*ez-(b-z)*ex)/det,r=((a-x)*dz-(b-z)*dx)/det;
      if(t<0||t>1||r<0||r>1)continue;
      const sin=Math.abs(det)/(len*Math.hypot(ex,ez)),half=width*.5+.1;
      if(sin<.5)continue;
      const span=(q.width*.5+half*Math.sqrt(Math.max(0,1-sin*sin)))/sin+.65;
      deck(x+dx*t,z+dz*t,dx/len,dz/len,half,span);
    }
  }
  if(!pos.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:cedar()}));
  mesh.receiveShadow=true;city.add(mesh);
}

// A single signed distance field lets flagstones, the dirt margin and the
// grass cutoff share a boundary even where several survey paths intersect.
export function landscape(city,data,heightAt,kit,rand,offset,stream){
  const W=1701,H=1601;
  const lanes=new Float32Array(W*H).fill(-3);
  // Reuse the creek mask for the static road fallback. The detailed paint
  // arrives with the streamed road network, never as a second set of stripes.
  const creeks=[],surface=new Uint8Array(W*H);
  const colors=['','#819078','#597469','#bdbcb7','#97999e','#676d77','#555b68'];
  for(const [width,raw] of data.paths){
    const path=width?raw:channel(raw,3.7,q=>creeks.push(q));
    for(let k=1;k<path.length;k++){
      const [x,z]=path[k-1],[a,b]=path[k],dx=a-x,dz=b-z,len=dx*dx+dz*dz;
      if(!len||len>370*370)continue;
      const radius=width?width/2:1.85,pad=radius+2;
      const i0=Math.max(0,Math.floor((Math.min(x,a)+510-pad)*2)),i1=Math.min(W-1,(Math.max(x,a)+510+pad)*2);
      const j0=Math.max(0,Math.floor((Math.min(z,b)+445-pad)*2)),j1=Math.min(H-1,(Math.max(z,b)+445+pad)*2);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
        const u=i/2-510-x,v=j/2-445-z,t=Math.max(0,Math.min(1,(u*dx+v*dz)/len));
        const depth=radius-Math.hypot(u-t*dx,v-t*dz);
        const k=j*W+i;
        if(width)lanes[k]=Math.max(lanes[k],depth);
        if(width>=5&&depth>=-(width>=7?1.22:.45)){
          const type=depth<-.25?3:depth<.28?4:width>=9?6:5;
          surface[k]=Math.max(surface[k],type);
        }else if(!width&&depth>-.8)surface[k]=Math.max(surface[k],depth>0?2:1);
      }
    }
  }
  streams(city,creeks,heightAt,2.5);
  crossings(city,data.paths,creeks,heightAt,(x,z)=>{
    const i=Math.round((x+510)*2),j=Math.round((z+445)*2);
    return i>=0&&i<W&&j>=0&&j<H&&surface[j*W+i]===2;
  });
  // Adapt the landing to the width and heading of the actual entrance.
  for(const {a,c,nx,nz,l} of data.entries){
    const half=Math.min(10,l*.4),depth=Math.min(9,half+2);
    for(let j=Math.max(0,Math.floor(2*(c+421)));j<Math.min(H,2*(c+469));j++)
    for(let i=Math.max(0,Math.floor(2*(a+486)));i<Math.min(W,2*(a+534));i++){
      const dx=i*.5-510-a,dz=j*.5-445-c,f=dx*nx+dz*nz;
      const side=Math.abs(dx*nz-dz*nx);
      const dist=Math.max(Math.min(half-side,depth-f,f+1),Math.min(2.35-side,22-f,f+1));
      if(dist>-2&&!surface[j*W+i])lanes[j*W+i]=Math.max(lanes[j*W+i],dist);
    }
  }
  const inside=(x,z,stones=false)=>{
    const i=Math.round((x+510)*2),j=Math.round((z+445)*2);
    return i<0||i>=W||j<0||j>=H||stones&&surface[j*W+i]>=2?-3:lanes[j*W+i];
  };
  const flagstones=(x,z)=>inside(x,z,true);
  const res=offset?768:1024,ground=bakeGround({center:[-85,-45],size:[850,800],res,heightAt,
    colorAt:(x,z)=>{
      const d=inside(x,z),kind=surface[Math.round((z+445)*2)*W+Math.round((x+510)*2)];
      if(kind>=3||kind&&d<-.2)return colors[kind];
      if(d>=0)return d<.3?'#97999e':'#bdbcb7';
      if(d>=-.75)return {path:.48+d*.55,grass:d<-.38?1:0};
      // Shade the creek banks and steep hillside cuts as exposed stone.
      const slope=Math.abs(heightAt(x+1,z)-heightAt(x-1,z))+Math.abs(heightAt(x,z+1)-heightAt(x,z-1));
      if(slope>1.05)return {rock:Math.min(1,slope*.53),grass:0};
      return null;
    },
    occluders:data.trees.map(([x,z,h])=>({x,z,r:Math.min(6,h*.38),s:.65}))});
  // A literal terrain swatch keeps the meadow's grass tint at distance. Clear
  // just that alpha on the same samples used by bakeGround for paved ground.
  const alpha=ground.shade.image.data;
  for(let j=0;j<res;j++){
    const base=Math.round((j+.5)*(H-1)/res)*W;
    for(let i=0;i<res;i++){
      const k=base+Math.round((i+.5)*(W-1)/res);
      if(surface[k]||lanes[k]>=0)alpha[(j*res+i)*4+3]=0;
    }
  }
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
  let lastX,lastZ,lastRev,lastHeight,nextMask=0,hasGrass=false;
  function moveGrass(x,z){
    const a=Math.round(x/20)*20-50,b=Math.round(z/20)*20-50;
    const {roads,outer}=stream();
    const outside=a< -510||b< -445||a+100>340||b+100>355;
    const rev=outside?roads.generation+roads.coverVersion+outer.revision:0;
    const moved=a!==lastX||b!==lastZ;
    const regrade=moved||lastHeight!==outer.revision;
    const now=performance.now();
    if(!regrade&&(rev===lastRev||now<nextMask))return;
    lastX=a;lastZ=b;lastRev=rev;nextMask=now+200;lastHeight=outer.revision;
    lawn.rect.set(a+(offset?.x||0),b+(offset?.z||0),100,100);
    if(regrade)for(let j=0;j<=40;j++)for(let i=0;i<=40;i++){
      heights[j*41+i]=outer.height(a+i*2.5,b+j*2.5)+(offset?.y||0);
    }
    if(regrade)grid.needsUpdate=true;
    let cover;
    if(outside){
      ctx.setTransform(1.28,0,0,1.28,-a*1.28,-b*1.28);ctx.clearRect(a,b,100,100);ctx.lineCap='round';
      roads.draw((points,width,rail,plaza)=>{
        if(plaza){
          ctx.beginPath();
          for(const ring of plaza){ctx.moveTo(...ring[0]);for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i]);ctx.closePath()}
          ctx.fill('evenodd');return;
        }
        const [x,z]=points[0];
        if(width&&(x<a-16||x>a+116||z<b-16||z>b+116))return;
        ctx.beginPath();for(const [u,v] of points)ctx.lineTo(u,v);
        if(width){ctx.lineWidth=width+(width>=7?3.4:1.3);ctx.stroke()}else ctx.fill();
      },a-18,b-18,a+118,b+118);
      cover=ctx.getImageData(0,0,128,128).data;
    }
    const rgba=lawn.shade.image.data;
    hasGrass=false;
    for(let k=0;k<16384;k++){
      const u=a+((k%128)+.5)/1.28,v=b+(Math.floor(k/128)+.5)/1.28;
      const i=Math.round((u+510)*2),j=Math.round((v+445)*2);
      const streamBed=i>=0&&j>=0&&i<W&&j<H&&surface[j*W+i];

      const h=Math.floor(k/128*40/128)*41+Math.floor(k%128*40/128);
      if(streamBed||factoryGround(u,v)||heights[h]<=(offset?.y||0)-95.9||inside(u,v)>-.3||cover?.[k*4+3]){
        rgba[k*4+3]=0;continue;
      }
      const slope=Math.hypot(heights[h]-heights[h+1],heights[h]-heights[h+41])/2.5;
      const hard=outside?!['grass','woods','scrub','field'].includes(outer.material(u,v,slope)):slope>.47;
      rgba[k*4+3]=hard?0:255;
      if(!hard)hasGrass=true;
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
      const mesh=pavingMesh({matte:true,ground,heightAt,inside:flagstones,box:[u,v,u+70,v+70]});
      paving.add(mesh);patches.set(key,{i,j,mesh});return;
    }
  }
  if(!offset)paving.add(pavingMesh({matte:true,ground,heightAt,inside:flagstones,box:[-510,-445,340,355]}));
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
    if(walking)moveGrass(cam.position.x,cam.position.z);
    grass.group.visible=walking&&hasGrass;
    if(offset&&walking)pave(cam.position.x,cam.position.z);
    paving.visible=walking||cam.position.y-heightAt(cam.position.x,cam.position.z)<100;
  };
}
