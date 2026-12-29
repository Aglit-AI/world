// Pyongyang Ice Rink, OSM POI 23698122. Do not merge with the Indoor
// Stadium to the east or the rink at Ryugyong. OFM 14/13914/6260 parts
// 1212513226, 1212513254, 1213594172: 24 radial feet and 12 crown fins.
// Roof interpolation and finishes estimated from Raphael Olivier (2016),
// Pyongyang-Ice-Rink-2014 and satellite view of the southeast approach.
export const anchor=[-1875,1034.4];
const rad=Math.PI/180,step=15*rad,start=.95*rad,axis=38.6*rad;
function point(a,r,y,z=0){
  return [r*Math.cos(a)-z*Math.sin(a),y,r*Math.sin(a)+z*Math.cos(a)];
}
function world(p){return [anchor[0]+p[0],anchor[1]+p[2]]}
export const rings=[Array.from({length:24},(_,i)=>world(point(start+i*step,44.55,0)))];
export function covers(e,n){return Math.hypot(e-anchor[0],n-anchor[1])<58}
export function hardscape(e,n){
  const x=e-anchor[0],z=n-anchor[1],u=x*Math.cos(axis)+z*Math.sin(axis),v=z*Math.cos(axis)-x*Math.sin(axis);
  return Math.hypot(x,z)<68.7||(u>68&&u<120&&Math.abs(v)<14);
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],points=[],rgb=[],parts=[],rods=[],flowers=[];
  root.position.set(anchor[0],0,anchor[1]);root.name='Pyongyang Ice Rink';
  const chalk=0xe9e8dc,limestone=0xd5d4c9,cement=0xb8bab6,edge=0xf1f0e8,
    silver=0x8b989c,dark=0x474e50,glass=0x365762,green=0x557570,verm=0xaa3931,red=0x8a3029;
  const col=new T.Color();
  function face(a,b,c,d,tint){
    col.setHex(tint);
    for(const p of [a,b,c,a,c,d]){points.push(...p);rgb.push(col.r,col.g,col.b)}
  }
  function box(a,r,y,z,w,h,d,color){parts.push([point(a,r,y,z),a,w,h,d,color])}
  function contact(a,r,z,w,d,lo,hi){blocks.push([...world(point(a,r,0,z)),w,d,-a,lo,hi])}
  function beam(a,b,r,tint){rods.push([a,b,r,tint])}
  function strip(a,b,r,h,R,H,tint){
    face(point(a,r,h),point(b,r,h),point(b,R,H),point(a,R,H),tint);
  }
  // The measured radial profile passes the lower skylights at 43 m,
  // the paired upper vents at 35 m and the fin roots at 18.5 m.
  const profile=[[44.6,21],[43.6,22.12],[40.4,24.68],[37.6,27.24],[32.6,31.28],
    [26,38.12],[21,43.7],[18.5,46.6],[15,50.7],[11.58,55]];
  function height(r){
    for(let i=1;i<profile.length;i++){
      const [x,y]=profile[i-1],[u,v]=profile[i];
      if(r>=u)return y+(v-y)*(x-r)/(x-u);
    }
    return 55;
  }
  const entrances=new Set([1,2,3,6,10,14]);
  // Continuous foundations and the lower ring of red framed window bands.
  for(let i=0;i<24;i++){
    const a=start+i*step,b=a+step,m=a+step/2;
    contact(m,22,0,44.15,11.58,-5,20.95);
    for(const [y,t,col] of [[-4,1.74,cement],[1.74,2.04,edge],[2.04,6.46,glass],
      [6.46,6.96,verm],[6.96,8.12,limestone],[8.12,9.1,red],[9.1,13.64,green],
      [13.64,14.15,verm],[14.15,15.09,chalk],[15.09,20.98,glass]]){
      strip(a,b,44.5,y,44.5,t,col);
    }
    for(const y of [2.05,6.99,9.1,14.98]){
      box(m,44.17,y,0,.58,.16,11.62,edge);
    }
    for(let j=-4;j<=4;j++){
      box(m,44.19,4.25,j*1.28,.16,4.43,.089,verm);
      box(m,44.18,11.43,j*1.28,.15,4.5,.082,red);
    }
    // Cantilevered mezzanine deck, recessed clerestory and radial supports.
    strip(a,b,44.43,14.77,49.7,14.77,cement);
    strip(a,b,49.7,14.77,49.7,15.27,edge);
    strip(a,b,49.7,15.27,49.7,20.44,green);
    strip(a,b,49.7,20.44,49.7,21.13,limestone);
    strip(a,b,49.7,21.13,44.58,21,chalk);
    contact(m,46.6,0,5.28,12.42,14.77,21.13);
    for(let j=-3;j<=3;j++)box(m,49.33,17.87,j*1.57,.164,5.15,.111,chalk);
    box(m,49.34,18.43,0,.18,.135,12.88,edge);
    // Tapering concrete buttress with splayed foot, inclined outer edge
    // and soffit. Layered contact follows the narrowing open side.
    const rib=[[44.25,20.94,1.23],[49.55,21.18,2.44],[54.5,14.82,1.83],
      [60.2,6.88,1.06],[64.28,.48,.47],[64.28,-2,.47],[60.41,-2,.98],
      [58.86,3.76,1.01],[52.18,12.17,1.65],[48.51,15.07,1.34],[44.25,14.88,1.19]];
    const pt=(k,sign)=>point(a,rib[k][0],rib[k][1],sign*rib[k][2]);
    for(let j=0;j<rib.length;j++){
      const u=(j+1)%rib.length;
      face(pt(j,-1),pt(j,1),pt(u,1),pt(u,-1),j<4?edge:cement);
    }
    for(const k of [-1,1])for(const [f,g,h,l] of [[0,1,9,10],[1,2,8,9],[2,3,7,8],[3,4,6,7],[4,5,6,6]])
      face(pt(f,k),pt(g,k),pt(h,k),pt(l,k),chalk);
    for(const [r,w,d,y,t] of [[62.3,4,1.5,-2,5.2],[59,3,2,1.7,10],[55.4,4.3,3.04,6.6,15.9],
      [51.68,3.4,3.6,10.5,20],[48.21,3.6,3.05,13.3,21.14]])contact(a,r,0,w,d,y,t);
    // Smooth segmented cone, narrow drainage seams and triangular glazing.
    for(let j=1;j<profile.length;j++){
      const [r,y]=profile[j-1],[R,Y]=profile[j];
      strip(a,b,r,y,R,Y,i%3===1?0xdce0dc:0xe4e4df);
      beam(point(a,r,y+.065),point(a,R,Y+.065),.105,cement);
      if(!coarse)for(let l=1;l<4;l++){
        const t=a+step*l/4;
        beam(point(t,r,y+.042),point(t,R,Y+.042),.038,0xb3b9ba);
      }
    }
    const p=(r,z,up=.27)=>point(m,r,height(r)+up,z);
    face(p(43.28,-3.6),p(43.28,3.6),p(40.58,0),p(40.58,0),glass);
    for(const f of [-1,1]){
      beam(p(43.28,3.6*f),p(40.58,0),.095,edge);
      const x=f*1.49;
      face(p(37.5,x-.72),p(37.5,x+.72),p(32.7,x+.72),p(32.7,x-.72),dark);
      for(let j=0;j<5;j++)beam(p(33+j,x-.71,.35),p(33+j,x+.71,.35),.084,silver);
    }
    beam(p(43.28,-3.6),p(43.28,3.6),.076,edge);
    strip(a,b,11.58,54.92,11.58,60,cement);
    strip(a,b,11.58,59.66,11.58,60,edge);
    face(point(a,11.6,60),point(b,11.6,60),[0,60,0],[0,60,0],0xb4b9ba);
    if(i%2===1){
      const crest=[[18.6,46.2],[15.3,53],[13.1,57.5],[11.5,64],[11.2,55]];
      const v=(j,f)=>point(m,...crest[j],f*.67);
      for(let j=0;j<4;j++)face(v(j,1),v(j+1,1),v(j+1,-1),v(j,-1),edge);
      for(const k of [-1,1]){
        face(v(0,k),v(1,k),v(2,k),v(4,k),chalk);
        face(v(2,k),v(3,k),v(4,k),v(4,k),limestone);
      }
    }
    if(!entrances.has(i))continue;
    // Six mapped approach axes. Keep radial paths open under the terrace.
    for(let j=-2;j<=2;j++){
      box(m,44.35,3.72,j*1.66,.24,3.42,1.64,red);
      box(m,44.51,3.69,j*1.66,.104,3.15,1.42,glass);
      for(const k of [-1,1])box(m,44.61,3.5,j*1.66+k*.108,.076,.64,.042,edge);
    }
    box(m,44.58,5.67,0,.62,.24,9.32,edge);
    box(m,50.41,.816,0,12.58,2.25,9.2,limestone);
    contact(m,50.41,0,12.58,9.2,-.3,1.941);
    for(let j=0;j<10;j++){
      const x=56.7+j*.78,h=1.94-j*.029;
      box(m,x+.39,h/2,0,.78,h,9.17,j%2?0xbdbdb2:0xc6c5b9);
      contact(m,x+.39,0,.78,9.17,-.12,h);
    }
    for(let j=0;j<10;j++){
      const r=64.5+(j+.5)*.37,h=1.68-j*.163;
      box(m,r,h/2,0,.371,h,9.18,limestone);
      box(m,r+.14,h,0,.087,.018,9.18,edge);
      contact(m,r,0,.37,9.18,-.1,h);
    }
    for(const k of [-1,1]){
      const z=4.43*k;
      for(const [r,y] of [[46,1.96],[52,1.96],[56.7,1.94],[60.6,1.8],[64.5,1.68],[66.35,.87],[68.2,.05]])
        beam(point(m,r,y,z),point(m,r,y+.94,z),.054,edge);
      for(const h of [.51,.94]){
        beam(point(m,46,1.96+h,z),point(m,56.7,1.96+h,z),.053,edge);
        beam(point(m,56.7,1.96+h,z),point(m,64.5,1.68+h,z),.053,edge);
        beam(point(m,64.5,1.68+h,z),point(m,68.2,.05+h,z),.053,edge);
      }
    }
  }
  // Southeast planted median. The ring road at 73.5 m truncates the
  // observed capsule, so leave that lane clear and stop at its inner curb.
  box(axis,93.5,-.09,0,51,.26,15.2,0xbebbb2);
  box(axis,90,.08,0,15.2,.24,10.8,0xe0d6bf);
  for(const k of [-1,1]){
    const x=90+k*7.6;
    for(let j=0;j<20;j++){
      const p=(n,h)=>point(axis,x+k*5.4*Math.cos((n-10)*Math.PI/20),h,5.4*Math.sin((n-10)*Math.PI/20));
      face(p(j,.2),p(j+1,.2),point(axis,x,.2),point(axis,x,.2),0xe0d6bf);
      face(p(j,-.06),p(j+1,-.06),p(j+1,.2),p(j,.2),limestone);
    }
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3;
      flowers.push([point(axis,x+2*Math.cos(t),.27,2*Math.sin(t)),1.26,.29,.94,0x862c40,t]);
    }
    flowers.push([point(axis,x,.29),1.02,.31,1.02,0xb54b48,0]);
  }
  for(let i=-2;i<=2;i++){
    flowers.push([point(axis,90+i*1.8,.28),.59,.32,.59,0xab303d,0]);
    for(const k of [-1,1])flowers.push([point(axis,90+i*1.8-.35,.25,k*1.06),.64,.24,.38,0x4c763e,k*.76]);
  }
  contact(axis,90,0,15.2,10.8,-.14,.2);
  for(const k of [-1,1])for(let j=0;j<6;j++)
    contact(axis,90+k*(7.6+.9*(j+.5)),0,.9,10.8*Math.sqrt(1-((j+.5)/6)**2),-.14,.2);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  const shell=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  shell.castShadow=shell.receiveShadow=true;root.add(shell);
  const up=new T.Vector3(0,1,0),obj=new T.Object3D(),mat=new T.MeshLambertMaterial();
  function batch(geo,list,pose){
    const mesh=new T.InstancedMesh(geo,mat,list.length);
    list.forEach((p,i)=>{const col=pose(...p);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(col))});
    mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  }
  batch(new T.BoxGeometry(),parts,(p,a,w,h,d,color)=>{
    obj.position.set(...p);obj.scale.set(w,h,d);obj.rotation.set(0,-a,0);return color;
  });
  batch(new T.CylinderGeometry(1,1,1,6),rods,(a,b,r,color)=>{
    const x=new T.Vector3(...a),y=new T.Vector3(...b),dir=y.clone().sub(x);
    obj.position.lerpVectors(x,y,.5);obj.scale.set(r,dir.length()+.008,r);
    obj.quaternion.setFromUnitVectors(up,dir.normalize());return color;
  });
  batch(new T.SphereGeometry(1,10,6),flowers,(p,w,h,d,color,t)=>{
    obj.position.set(...p);obj.scale.set(w,h,d);obj.rotation.set(0,-axis-t,0);return color;
  });
  return {root,blocks,rings};
}
