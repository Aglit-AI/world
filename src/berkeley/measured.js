import * as T from 'three';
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
      material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          vec3 wallTone=diffuseColor.rgb;
          float lightness=dot(wallTone,vec3(.2126,.7152,.0722));
          float band=floor(sqrt(lightness)*8.+.5)/8.;
          vec3 ink=mix(vec3(.063,.102,.165),vec3(.99,.91,.77),band*band);
          diffuseColor.rgb=mix(ink,wallTone,.47);
          diffuseColor.a=1.;
        `);
      };
      sheet={material,map,refs:0};sheets.set(bitmap,sheet);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
    geo.computeVertexNormals();sheet.refs++;
    geo.addEventListener('dispose',()=>{
      if(!--sheet.refs){sheet.material.dispose();sheet.map.dispose();sheets.delete(bitmap)}
    });
    const mesh=new T.Mesh(geo,sheet.material);
    mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
  }
}
// Repaint measured surfaces with the district palette. Use the upper envelope
// of the actual triangles for landings, including lower wings and terraces.
export function measuredShell(b,{coat,tile,frame,tri,box,quad,batches}){
  const {triangles:t,height,levels}=b.model;
  const base=b.base,roofs=[],edges=new Set();
  const floors=levels>0&&levels<80?levels:Math.max(1,Math.round(height/3.25));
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
      tri(a,c,d,tile);continue;
    }
    const {bitmap,uv}=b.model,k=i/9*6;
    const mapped=bitmap&&uv[k]>=0;
    if(mapped){
      if(!batches.has(bitmap))batches.set(bitmap,{positions:[],coords:[]});
      const sheet=batches.get(bitmap);
      sheet.positions.push(...a,...c,...d);sheet.coords.push(...uv.subarray(k,k+6));
      b.model.mapped=true;
    }else tri(a,c,d,coat);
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
    if(mapped||len<2.4)continue;
    const yaw=-Math.atan2(dz,dx),cols=Math.min(18,Math.max(1,Math.floor(len/3)));
    const step=Math.min(4.1,Math.max(2.6,height/floors));
    const bay=(u,y,w,h,depth,color)=>box(p[0]+u*dx,y,p[2]+u*dz,w,h,depth,yaw,color);
    bay(.5,base+.21,len,.42,.24,frame);
    for(let row=0;row<Math.min(18,floors);row++){
      const y=base+(row+.54)*step;
      if(y+.94>=top)break;
      for(let j=0;j<cols;j++){
        const u=(j+.5)/cols,w=Math.min(2.15,len/cols*.59);
        if(!row&&b.outlets?.length)continue;
        bay(u,y,w,1.42,.14,'#475f72');
        bay(u,y-.77,w+.2,.13,.32,frame);
      }
    }
  }
  return {height(x,z){
    let y=base;
    for(const {a,c,d,ux,uz,vx,vz,det} of roofs){
      const dx=x-a[0],dz=z-a[2],u=(dx*vz-dz*vx)/det,v=(dz*ux-dx*uz)/det;
      if(u>=-.001&&v>=-.001&&u+v<=1.001)y=Math.max(y,a[1]+u*(c[1]-a[1])+v*(d[1]-a[1]));
    }
    return y>base+.45?y:base+height;
  }};
}
