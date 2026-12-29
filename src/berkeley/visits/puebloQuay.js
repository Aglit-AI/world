// Museum berth, Potong River. 147178950 OSM hull, 26369113 shoreline.
// 2014 Pueblo-at-Pyongyang-Museum-2014 and October 2018 USS Pueblo
// in Pyongyang 2 (Commons). NHHC 176'6" by 32'. Vertical dimensions,
// deck equipment, chain spacing and access ramp grade are estimates.
export const anchor=[-1143,-929];
const yaw=-Math.atan2(.741,.672),c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
export function covers(e,n){
  return Math.abs(c*(e+1143)-s*(n+929))<27&&Math.abs(s*(e+1143)+c*(n+929))<5.7;
}
export function hardscape(e,n){
  return Math.abs(c*(e+1143)-s*(n+929))<32&&Math.abs(s*(e+1143)+c*(n+929)-7)<17;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[],boxes=[],tubes=[];
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const grey=0x89919a,steel=0x636d77,edge=0xbac1c4,black=0x252930,deck=0x444856,stone=0xc6c1b6;
  function box(x,y,z,w,h,d,col){boxes.push([x,y,z,w,h,d,col])}
  function solid(x,z,w,d,a,b){blocks.push([...at(x,z),w,d,yaw,a,b])}
  function line(p,q,r,col){tubes.push([p,q,r,col])}
  const post=(x,z,a,b,r,col)=>line([x,a,z],[x,b,z],r,col);
  // Continuous transverse sections from the stem to the transom.
  const stations=[[-26.9,.12,6.6],[-24,2.65,6.33],[-19,4,6.1],[-13,4.8,5.95],
    [-10.6,4.88,5.9],[-10.59,4.88,3.92],[-4.6,4.88,3.92],[-4.59,4.88,5.82],
    [9.6,4.88,5.82],[9.61,4.88,3.73],[19,4,3.73],[24,2.98,3.78],[26.9,1.14,3.84]];
  const verts=[],colors=[];
  function face(a,b,d,f,col){
    const rgb=new T.Color(col);
    for(const p of [a,b,d,a,d,f]){verts.push(...p);colors.push(rgb.r,rgb.g,rgb.b)}
  }
  const ring=[];
  for(let i=1;i<stations.length;i++){
    const [x,w,h]=stations[i-1],[u,v,k]=stations[i];
    ring.push(at(x,w));ring.unshift(at(x,-w));
    face([x,h,-w],[x,h,w],[u,k,v],[u,k,-v],deck);
    if(u-x>.1)solid((x+u)/2,0,u-x+.04,w+v,-2,Math.max(h,k)+1);
    for(const sign of [-1,1]){
      const z=sign*w,t=sign*v;
      face([x,-1,z*.89],[u,-1,t*.89],[u,k,t],[x,h,z],grey);
      if(u-x<.1)continue;
      line([x,2.75,z*.97],[u,2.75,t*.97],.1,edge);
      for(const dy of [.04,.51,1.02])line([x,h+dy,z],[u,k+dy,t],.035,edge);
      const count=Math.ceil((u-x)/1.65);
      for(let j=0;j<count;j++){
        const f=j/count,y=h+(k-h)*f;
        post(x+(u-x)*f,z+(t-z)*f,y,y+1.03,.037,edge);
      }
    }
  }
  rings.push(ring);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
  const hull=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  hull.castShadow=hull.receiveShadow=true;root.add(hull);
  box(26.87,1.43,0,.09,4.8,2.32,grey);
  box(1,6.12,0,15.3,4.5,6.3,grey);
  box(3.5,8.81,0,7.8,1.12,7.4,steel);
  box(3.5,9.41,0,8.2,.13,7.87,edge);
  for(let i=0;i<8;i++)box(-.42,8.85,-3.05+i*.87,.06,.72,.72,black);
  for(const f of [-1,1]){
    for(let j=0;j<9;j++)box(.1+j*.86,8.85,3.71*f,.7,.72,.075,black);
    box(3.5,10.72,2.1*f,5,.12,3.1,deck);
    for(const x of [1.1,5.9])post(x,3.5*f,9.45,10.7,.052,edge);
    for(let j=0;j<5;j++)post(10.1+j*1.7,3.7*f,3.72,5.97,.065,edge);
    for(const x of [-1,10.5,13,15.5])line([x,3.21,f*4.43],[x,3.21,f*4.88],.23,black);
    box(13.42,5.94,2.23*f,8,.16,3.45,grey);
    const life=new T.Mesh(new T.TorusGeometry(.42,.11,7,24),new T.MeshLambertMaterial({color:0xb33422}));
    life.position.set(-5.3,5.06,f*3.25);root.add(life);
  }
  box(13,4.7,0,9,2,5.5,steel);
  post(10.9,0,5.9,8.34,1.22,grey);post(10.9,0,8.34,8.52,1.28,black);
  for(const x of [-12.8,8.2]){
    const top=x<0?17.4:16.3;
    post(x,0,5.8,top,.17,edge);post(x,0,top,top+1.66,.06,steel);
    for(const y of [top-3.2,top-.6]){
      box(x,y,0,.19,.14,5.25,steel);
      for(const f of [-1,1]){
        line([x,y-1.1,0],[x,y,2.5*f],.055,steel);
        post(x,2.22*f,y,y+1.28,y<top-2?.36:.058,grey);
      }
    }
    if(!coarse)for(let y=7;y<top;y+=.35)box(x,y,.23,.61,.043,.055,steel);
    for(const z of [-3,3])line([x,top,0],[x<0?-21:19,6,z],.021,black);
  }
  line([-12.8,17.2,0],[8.2,16.3,0],.018,black);
  // Raised hull identifier visible in the 2014 broadside.
  const cv=document.createElement('canvas');cv.width=512;cv.height=144;
  const ctx=cv.getContext('2d');ctx.font='bold 106px sans-serif';ctx.fillStyle='#151821';
  ctx.fillText('G E R 2',21,117);ctx.fillStyle='#eeeade';ctx.fillText('G E R 2',14,108);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const number=new T.Mesh(new T.PlaneGeometry(6.4,1.92),new T.MeshBasicMaterial({map,alphaTest:.48}));
  number.rotation.y=-.134;number.position.set(-16.48,4.42,4.53);root.add(number);
  // Closed berth with quay, stone posts and hanging dark chains.
  box(0,.02,7,62,2.66,2.5,steel);
  box(0,.97,11.6,60,.78,11.6,stone);solid(0,11.6,60,11.6,-1,1.36);
  box(0,.68,-7.05,62,1.92,1.12,stone);
  for(const x of [-30.4,30.4]){
    box(x,.68,0,1.2,1.92,14.6,stone);solid(x,0,1.2,14.6,-.6,1.64);
  }
  solid(0,-7.05,62,1.12,-.6,1.64);
  for(let x=-30;x<=30;x+=2)box(x,1.364,11.6,.022,.01,11.6,0x96928a);
  for(let x=-30;x<=30;x+=2.5){
    box(x,1.71,6.39,.31,.73,.31,stone);
    if(x<30)for(let j=0;j<6;j++){
      const chain=i=>[x+2.5*i/6,1.97-.39*Math.sin(i*Math.PI/6),6.39];
      line(chain(j),chain(j+1),.037,black);
    }
  }
  solid(0,6.39,60,.31,-.25,2.09);
  for(const x of [-8.3,17]){
    const a=[x,3.93,4.64],b=[x+4,1.42,11];
    for(let j=0;j<16;j++){
      const f=j/16;
      box(x+4*f,3.84-2.51*f,4.64+6.36*f,1.45,.19,.45,steel);
      if(j%3===0)for(const d of [-.66,.66])post(x+4*f+d,4.64+6.36*f,3.84-2.51*f,4.91-2.51*f,.041,edge);
    }
    for(const d of [-.66,.66])for(const h of [.48,1])line([x+d,a[1]+h,a[2]],[b[0]+d,b[1]+h,b[2]],.042,edge);
    for(let i=0;i<5;i++)solid(x+4*i/5,4.64+6.36*i/5,1.98,1.48,0,4.92-.502*i);
  }
  function batch(g,rows,pipe){
    const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),rows.length);
    const m=new T.Object3D(),up=new T.Vector3(0,1,0);
    rows.forEach((row,i)=>{
      if(pipe){
        const [p,q,r]=row,a=new T.Vector3(...p),b=new T.Vector3(...q),dir=b.clone().sub(a);
        m.position.lerpVectors(a,b,.5);m.scale.set(r,dir.length(),r);m.quaternion.setFromUnitVectors(up,dir.normalize());
      }else{m.position.set(...row.slice(0,3));m.scale.set(...row.slice(3,6))}
      m.updateMatrix();mesh.setMatrixAt(i,m.matrix);mesh.setColorAt(i,new T.Color(row[row.length-1]));
    });
    mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  }
  batch(new T.BoxGeometry(),boxes,false);batch(new T.CylinderGeometry(1,1,1,8),tubes,true);
  return {root,blocks,rings};
}
