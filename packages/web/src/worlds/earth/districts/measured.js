import * as T from 'three';
import {wallDetail} from '../../../buildings/architecture/wallDetail.js';
import {windowRows} from '../../../buildings/architecture/facades.js';
import {strips} from '../../../buildings/architecture/glassOpenings.js';
// One texture per tile, shared across block meshes. Let the surveyed wall
// imagery drive the glazing pattern, with a small palette of lit/shaded tones.
const sheets=new WeakMap();
export function paintWalls(parent,batches){
  for(const [bitmap,{positions,coords}] of batches){
    let sheet=sheets.get(bitmap);
    if(!sheet){
      const map=new T.Texture(bitmap);
      map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
      const material=new T.MeshToonMaterial({map,side:T.DoubleSide});
      if(!bitmap.wtwGrid)material.onBeforeCompile=shader=>{
        // Use only a fine neutral grain on mapped imagery. Keep its actual
        // windows, cladding and ornament in their measured positions.
        shader.uniforms.facadeGrain={value:wallDetail()};
        const data='varying vec2 wallPatch;\n';
        shader.vertexShader=data+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          wallPatch=vec2(dot(position.xz,vec2(normal.z,-normal.x)),position.y)/4.6;
        `);
        shader.fragmentShader=data+'uniform sampler2D facadeGrain;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          vec3 wallTone=diffuseColor.rgb;
          float lightness=dot(wallTone,vec3(.2126,.7152,.0722));
          float band=floor(sqrt(lightness)*8.+.5)/8.;
          vec3 ink=mix(vec3(.063,.102,.165),vec3(.99,.91,.77),band*band);
          float detail=texture2D(facadeGrain,wallPatch).r;
          diffuseColor.rgb=mix(ink,wallTone,.47)*(1.+(detail-.5)*1.16);
          diffuseColor.a=1.;
        `);
      };
      sheet={material,map,refs:0};sheets.set(bitmap,sheet);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
    geo.computeVertexNormals();geo.userData.blockOwned=true;sheet.refs++;
    geo.addEventListener('dispose',()=>{
      if(!--sheet.refs){sheet.material.dispose();sheet.map.dispose();sheets.delete(bitmap)}
    });
    const mesh=new T.Mesh(geo,sheet.material);
    mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
  }
}
// Repaint measured surfaces with the district palette. Use the upper envelope
// of the actual triangles for landings, including lower wings and terraces.
export function measuredShell(b,{coat,tile,frame,tri,box,quad,glassSheet,batches}){
  const {triangles:t,height,levels}=b.model;
  const base=b.base,roofs=[],edges=new Set();
  const halves=new Map(),walls=[];
  // Match the two opposing halves of a vertical rectangle by their
  // shared diagonal. Keep the original triangles for unmatched faces.
  function pair(a,c,d){
    if(!glassSheet||halves.size>=256||walls.length>=64)return false;
    const [low,mid,high]=[a,c,d].sort((p,q)=>p[1]-q[1]);
    if(high[1]<base+2.4||low[1]>base+.55)return false;
    const lower=mid[1]===low[1];
    if(!lower&&mid[1]!==high[1])return false;
    const end=lower?high:low;
    if(mid[0]!==end[0]||mid[2]!==end[2])return false;
    const left=lower?low:mid,right=lower?mid:high;
    if(Math.hypot(left[0]-right[0],left[2]-right[2])<2.4)return false;
    const key=[left[0],left[2],right[0],right[2],low[1],high[1]].join(',');
    const other=halves.get(key);
    if(other){
      if(other.lower===lower)return false;
      halves.delete(key);
      // Preserve the lower triangle's winding, including when the
      // diagonal comes first in the original index order.
      const bottom=lower?[a,c,d]:other.original;
      const i=bottom.findIndex(p=>p[1]===high[1]);
      walls.push([bottom[(i+1)%3],bottom[(i+2)%3],high[1]]);
    }else halves.set(key,{lower,original:[a,c,d]});
    return true;
  }
  const floors=windowRows(height,levels||b.levels||height/3.25);
  function vertex(i){return [t[i],base+t[i+1],t[i+2]]}
  for(let i=0;i<t.length;i+=9){
    const a=vertex(i),c=vertex(i+3),d=vertex(i+6);
    const ux=c[0]-a[0],uz=c[2]-a[2],vx=d[0]-a[0],vz=d[2]-a[2];
    const det=ux*vz-uz*vx;
    const top=Math.max(a[1],c[1],d[1]);
    // A tall nearly vertical wall can project to a large sliver on the
    // ground. Use the normal, so it never becomes a walkable roof triangle.
    const uy=c[1]-a[1],vy=d[1]-a[1];
    const horizontal=Math.hypot(uy*vz-uz*vy,ux*vy-uy*vx);
    if(Math.abs(det)>Math.max(.001,horizontal*.19)&&top>base+.45){
      roofs.push({a,c,d,ux,uz,vx,vz,det});
      tri(a,c,d,tile,true);continue;
    }
    const {bitmap,uv}=b.model,k=i/9*6;
    const mapped=bitmap&&uv[k]>=0;
    if(mapped){
      if(!batches.has(bitmap))batches.set(bitmap,{positions:[],coords:[]});
      const sheet=batches.get(bitmap);
      sheet.positions.push(...a,...c,...d);sheet.coords.push(...uv.subarray(k,k+6));
      b.model.mapped=true;
    }else if(!pair(a,c,d))tri(a,c,d,coat);
    // Only a wall triangle with a full foundation edge owns a row of bays.
    if(top<base+2.4||edges.size>64)continue;
    const [p,q]=[a,c,d].sort((u,v)=>u[1]-v[1]);
    if(q[1]>base+.55)continue;
    const dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz);
    if(len<.15)continue;
    const key=Math.round((p[0]+q[0])*20)+','+Math.round((p[2]+q[2])*20);
    if(edges.has(key))continue;
    edges.add(key);
    quad(p,q,[q[0],base-5,q[2]],[p[0],base-5,p[2]],coat);
  }
  for(const {original} of halves.values())tri(...original,coat);
  for(const [p,q,top] of walls){
    const dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz);
    const yaw=-Math.atan2(dz,dx),cols=Math.min(18,Math.max(1,Math.round(len/3)));
    const step=Math.min(4.1,height/floors),cuts=[];
    const at=(u,y)=>[p[0]+u*dx/len,y,p[2]+u*dz/len];
    box(...at(len/2,base+.21),len,.42,.24,yaw,frame);
    for(let row=0;row<Math.min(18,floors);row++){
      const y=base+(row+.54)*step;
      if(y+.94>=top)break;
      if(!row&&b.outlets?.length||y-.71<p[1])continue;
      for(let j=0;j<cols;j++){
        const u=(j+.5)*len/cols,w=Math.min(2.15,len/cols*.59);
        const l=u-w/2,r=u+w/2,lo=y-.71,hi=y+.71;
        cuts.push({l,r,lo,hi});
        glassSheet(at(l,lo),at(r,lo),hi-lo);
        box(...at(u,y-.77),w+.2,.13,.32,yaw,frame);
      }
    }
    strips(0,len,p[1],top,cuts,(l,r,lo,hi)=>quad(at(l,lo),at(r,lo),at(r,hi),at(l,hi),coat));
  }
  return projectedRoof(roofs,base+height,b.model.originalShape ? 1e-11 : 1e-7);
}

// The map polygon only located this building. Its actual walkable outline
// is the union of the surveyed roof triangles, including separate wings,
// open courtyards and overlapping eaves at different heights.
function projectedRoof(roofs,fallback,epsilon){
  if(!roofs.length)return {height:()=>fallback};
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for(const q of roofs){
    const {a,c,d}=q;
    q.left=Math.min(a[0],c[0],d[0]);q.right=Math.max(a[0],c[0],d[0]);
    q.near=Math.min(a[2],c[2],d[2]);q.far=Math.max(a[2],c[2],d[2]);
    x0=Math.min(x0,q.left);x1=Math.max(x1,q.right);
    z0=Math.min(z0,q.near);z1=Math.max(z1,q.far);
  }
  const w=x1-x0,d=z1-z0,cell=Math.max(5,w/32,d/32);
  const ix=x=>Math.floor((x-x0)/cell),iz=z=>Math.floor((z-z0)/cell);
  const bins=[];
  for(const q of roofs){
    for(let j=iz(q.near);j<=iz(q.far);j++)for(let i=ix(q.left);i<=ix(q.right);i++){
      (bins[j*34+i]??=[]).push(q);
    }
  }
  // A collision query usually asks for occupancy and then the height at
  // exactly the same position. Cache that one vertical ray.
  let lastX,lastZ,lastY;
  function cast(x,z){
    if(x===lastX&&z===lastZ)return lastY;
    lastX=x;lastZ=z;lastY=-Infinity;
    if(x<x0||x>x1||z<z0||z>z1)return lastY;
    const bin=bins[iz(z)*34+ix(x)];
    if(bin)for(const {a,c,d,ux,uz,vx,vz,det} of bin){
      const dx=x-a[0],dz=z-a[2],u=(dx*vz-dz*vx)/det,v=(dz*ux-dx*uz)/det;
      if(u>=-epsilon&&v>=-epsilon&&u+v<=1+epsilon)
        lastY=Math.max(lastY,a[1]+u*(c[1]-a[1])+v*(d[1]-a[1]));
    }
    return lastY;
  }
  const edges=[],seen=new Set();
  // Orient each edge with the triangle to its left. Clip off portions
  // covered on the right by another triangle. This also removes internal
  // diagonals when a long edge adjoins several shorter edges.
  function exterior(p,r,neighbors){
    const x=p[0],z=p[2],dx=r[0]-x,dz=r[2]-z,len=Math.hypot(dx,dz);
    if(len<.001)return;
    const cx=x+dz*1e-6/len,cz=z-dx*1e-6/len;
    const covered=[];
    let lo,hi;
    // Barycentric coordinate a + t*b must be nonnegative.
    function clip(a,b){
      if(Math.abs(b)<1e-12)return a>=-1e-12;
      if(b>0)lo=Math.max(lo,-a/b);else hi=Math.min(hi,-a/b);
      return lo<hi;
    }
    for(const {a,ux,uz,vx,vz,det} of neighbors){
      const ax=cx-a[0],az=cz-a[2],u=(ax*vz-az*vx)/det,v=(az*ux-ax*uz)/det;
      const du=(dx*vz-dz*vx)/det,dv=(dz*ux-dx*uz)/det;
      lo=0;hi=1;
      if(!clip(u,du)||!clip(v,dv)||!clip(1-u-v,-du-dv))continue;
      if(lo*len<.001&&(1-hi)*len<.001)return;
      covered.push([lo,hi]);
    }
    function emit(s,t){
      if((t-s)*len<.001)return;
      const edge=[x+s*dx,z+s*dz,x+t*dx,z+t*dz];
      const id=edge.map(v=>Math.round(v*1000)).join(',');
      if(!seen.has(id)){
        // Sampling the highest coincident point at a tier junction would
        // stretch the lower wall up to the neighbouring tower.
        edge.y0=p[1]+s*(r[1]-p[1]);edge.y1=p[1]+t*(r[1]-p[1]);
        seen.add(id);edges.push(edge);
      }
    }
    let start=0;
    covered.sort((a,b)=>a[0]-b[0]);
    for(const [s,t] of covered){emit(start,s);start=Math.max(start,t)}
    emit(start,1);
  }
  const neighbors=new Set();
  for(const q of roofs){
    neighbors.clear();
    for(let j=iz(q.near);j<=iz(q.far);j++)for(let i=ix(q.left);i<=ix(q.right);i++){
      for(const n of bins[j*34+i]){
        if(n!==q&&n.left<=q.right&&n.right>=q.left&&n.near<=q.far&&n.far>=q.near)neighbors.add(n);
      }
    }
    const a=q.a,b=q.det>0?q.c:q.d,c=q.det>0?q.d:q.c;
    exterior(a,b,neighbors);exterior(b,c,neighbors);exterior(c,a,neighbors);
  }
  seen.clear();neighbors.clear();
  if(!edges.length)return {height:()=>fallback};
  function boundary(x,z){
    let best=Infinity,edge;
    for(const [a,b,u,v] of edges){
      const dx=u-a,dz=v-b,len2=dx*dx+dz*dz;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/len2));
      const fx=a+t*dx,fz=b+t*dz,dist=(fx-x)**2+(fz-z)**2;
      if(dist>=best)continue;
      best=dist;
      const k=1/Math.sqrt(len2);
      edge={x:fx,z:fz,nx:dz*k,nz:-dx*k};
    }
    return edge;
  }
  function height(x,z){
    const y=cast(x,z);
    if(y!==-Infinity)return y;
    // A padded wall contact can be just outside the polygon. Project it
    // back to the local eave, not the tallest point of the whole building.
    const e=boundary(x,z),rim=cast(e.x,e.z);
    if(rim!==-Infinity)return rim;
    const inward=cast(e.x-e.nx*1e-5,e.z-e.nz*1e-5);
    return inward!==-Infinity?inward:fallback;
  }
  return {height,footprint:(x,z)=>cast(x,z)!==-Infinity,bounds:{x0,z0,w,d},boundary,edges};
}
