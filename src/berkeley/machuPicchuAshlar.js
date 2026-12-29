// Shared by the Sacred Plaza halls. Coordinates in local metres.
export function draw(id,bearing,halfWidth,halfDepth,T,parent,X,Z,floor,blocks,court,detail){
  const pos=[],colors=[],uv=[];
  let seed=Number(id.slice(1));
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Project continuous granite grain in stone-local metres, including
  // the inner jambs and the underside of each lintel.
  function face(a,b,c,d,tint){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2];
    const nx=Math.abs(dy*ez-dz*ey),ny=Math.abs(dz*ex-dx*ez),nz=Math.abs(dx*ey-dy*ex);
    const axis=nx>ny&&nx>nz?2:0,other=ny>=nx&&ny>=nz?2:1;
    for(const p of a===d?[a,b,c]:[a,b,c,a,c,d]){
      pos.push(...p);colors.push(tint.r,tint.g,tint.b);
      uv.push(p[axis]/1.35,p[other===axis?0:other]/1.35);
    }
  }
  const stone=['#928a7e','#817e76','#9a9180','#78766f','#918e87','#a59f90','#898478'];
  for(const {l,r,z,d,bottom,top,left,right,shade,alongSide,fieldstone,peg,rim,x,levels} of blocks){
    const tint=new T.Color(stone[Math.floor(rand()*stone.length)]).multiplyScalar(shade);
    if(rim){
      // Each weathered perimeter carries its own crown height.
      const ring=(scale,y)=>rim.map(([u,v],k)=>[x+(u-x)*scale,y(k),z+(v-z)*scale]);
      const base=ring(.89,()=>-.1),belt=ring(1,k=>levels[k]*.28);
      const edge=ring(.97,k=>levels[k]-.075),cap=ring(.87,k=>levels[k]);
      const center=[x,levels.reduce((a,b)=>a+b,0)/levels.length+.024,z];
      for(let j=0;j<rim.length;j++){
        const k=(j+1)%rim.length;
        face(base[j],belt[j],belt[k],base[k],tint.clone().multiplyScalar(.62));
        face(belt[j],edge[j],edge[k],belt[k],tint);
        face(edge[j],cap[j],cap[k],edge[k],tint.clone().multiplyScalar(1.08));
        face(center,cap[k],cap[j],center,tint);
      }
      continue;
    }
    if(peg){
      const at=(i,v)=>[l+.072*Math.cos(i*Math.PI/4),bottom+.072*Math.sin(i*Math.PI/4),v];
      for(let j=0;j<8;j++)face(at(j,z),at(j+1,z),at(j+1,z+.23),at(j,z+.23),tint);
      const end=j=>at(j,z+.23);
      for(let j=1;j<7;j+=2)face(end(0),end(j),end(j+1),end(j+2),tint);
      continue;
    }
    const bevel=Math.min(.025+rand()*.032,d*.12,(top-bottom)*.12);
    const ring=(t,inset)=>{
      const a=l+(left-l)*t+inset,b=r+(right-r)*t-inset;
      const near=z-d/2+inset,far=z+d/2-inset,y=bottom+(top-bottom)*t;
      const cut=Math.min((b-a)*.15,(far-near)*.15,bevel*1.4);
      const points=[[a+cut,y,near],[b-cut,y,near],[b,y,near+cut],[b,y,far-cut],
        [b-cut,y,far],[a+cut,y,far],[a,y,far-cut],[a,y,near+cut]];
      return alongSide?points.map(([x,y,z])=>[z,y,x]).reverse():points;
    };
    const f=bevel/(top-bottom);
    // Small fieldstones use a single battered rim to keep the cost of
    // the many narrow courses down. Large temple blocks retain both bevels.
    const rings=fieldstone?
      [ring(0,bevel*.56),ring(.53,0),ring(1,bevel*.63)]:
      [ring(0,bevel),ring(f,0),ring(1-f,0),ring(1,bevel)];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      for(let k=0;k<rings.length-1;k++){
        const a=rings[k],b=rings[k+1];
        face(a[i],b[i],b[j],a[j],tint.clone().multiplyScalar(k===0 ? (fieldstone ? .84 : .68) : k===rings.length-2 ? 1.09 : 1));
      }
    }
    for(const [i,row] of [[0,rings[0]],[3,[...rings[rings.length-1]].reverse()]]){
      const tone=tint.clone().multiplyScalar(i===0 ? .76 : 1);
      face(row[0],row[1],row[2],row[3],tone);
      face(row[0],row[3],row[4],row[7],tone);
      face(row[4],row[5],row[6],row[7],tone);
    }
  }
  if(detail)detail(T,face);
  if(halfWidth)face([-halfWidth,0,-halfDepth],[-halfWidth,0,halfDepth],[halfWidth,0,halfDepth],[halfWidth,0,-halfDepth],new T.Color('#b09c7b'));
  if(court){
    const earth=new T.Color('#c4ac82');
    for(let j=1;j<court.length;j++){
      const a=court[j-1],b=court[j];
      for(let k=1;k<a.length;k++)face(a[k-1],b[k-1],b[k],a[k],earth);
    }
  }
  const geometry=new T.BufferGeometry();
  for(const [key,array,size] of [['position',pos,3],['color',colors,3],['uv',uv,2]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(array,size));
  geometry.computeVertexNormals();
  const grain=new Uint8Array(128*128*4);
  for(let k=0;k<grain.length;k+=4){
    const u=(k/4%128)*Math.PI/64,v=Math.floor(k/512)*Math.PI/64;
    const fleck=rand(),moss=Math.sin(u*4+Math.sin(v*5))*Math.cos(v*3-u*2)>.68;
    const g=Math.min(255,182+49*rand()+14*Math.sin(u*9+Math.cos(v*4))+(fleck<.09?-68:fleck>.94?40:0));
    grain.set([g*(moss ? .82 : 1),g*(moss ? .91 : 1),g*(moss ? .66 : 1),255],k);
  }
  const map=new T.DataTexture(grain,128,128);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
  const material=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.96,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,material);
  mesh.name=id;mesh.position.set(X,floor,Z);mesh.rotation.y=-bearing;
  mesh.castShadow=true;mesh.receiveShadow=true;
  parent.add(mesh);
  parent.addEventListener('removed',function release(){
    parent.removeEventListener('removed',release);
    geometry.dispose();material.dispose();map.dispose();
  });
}
