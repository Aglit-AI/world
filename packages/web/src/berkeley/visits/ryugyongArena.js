// Ryugyong Jong Ju Yong Indoor Stadium. OFM 14/13914/6259, POI 1212970162.
// Plan and section from the 63346810 outline and 12794829xxx building parts.
// Engelhardt (2019) and Uri Tours (2014) inform the glazed drum and dome.
// NW doors, stairs, balustrades and panel divisions are architectural estimates.
export const anchor=[-1533.4,-885.9];
const yaw=42.1*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw);
const world=([x,z])=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const outline=[[-60,26],[-51,42],[-37,54],[-29,58],[-27,54],[-19,57],[-3,60],[5,60],[21,56],[23,62],[39,53],[52,41],[61,25],[56,23],[58,16],[60,-1],[60,-53],[31,-52],[20,-57],[10,-60],[10,-66],[-11,-66],[-11,-59],[-32,-51],[-66,-51],[-66,0],[-63,18]];
export function covers(e,n){
  const dx=e-anchor[0],dz=n-anchor[1],x=c*dx-s*dz,z=s*dx+c*dz;
  return Math.hypot(x,z)<66.5||(x>=-66.4&&x<=60.6&&z>=-54&&z<=0)
    ||(Math.abs(x)<12&&z>=-67&&z<0);
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[outline.map(world)];
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const masonry=[],glass=[],tau=Math.PI*2;
  const stone=0xd5cfc3,white=0xeeeae0,shadow=0x736e68,metal=0xaab1ae,blue=0x264654;
  const box=(x,y,z,w,h,d,col,a=0,bin=masonry)=>bin.push([x,y,z,w,h,d,col,a]);
  const hit=(x,z,w,d,lo,hi,a=0)=>blocks.push([...world([x,z]),w,d,yaw+a,lo,hi]);
  const radial=(a,r,y,w,h,d,col,bin)=>box(Math.sin(a)*r,y,Math.cos(a)*r,w,h,d,col,a,bin);
  const vertices=[],colors=[],color=new T.Color();
  function quad(a,b,c,d,tint){
    color.setHex(tint);
    for(const v of [a,b,d,b,c,d]){vertices.push(...v);colors.push(color.r,color.g,color.b);}
  }
  const point=(r,h,a)=>[r*Math.sin(a),h,r*Math.cos(a)];
  const N=coarse?56:168;
  function band(r,y,R,Y,tint){
    for(let i=0;i<N;i++){
      const a=i*tau/N,b=(i+1)*tau/N;
      quad(point(r,y,a),point(r,y,b),point(R,Y,b),point(R,Y,a),tint);
    }
  }
  // Twenty-eight primary bays. The roof progressively flares outside the piers.
  for(let i=0;i<28;i++){
    const a=(i+.5)*tau/28;
    radial(a,51.94,9,1.65,18,1.42,white);
    radial(a,51.99,21.4,.82,7.3,1.17,stone);
    radial(a,52.52,17.55,1.84,.86,1.14,white);
    for(let j=0;j<(coarse?2:6);j++){
      const t=a+j*tau/(coarse?56:168);
      radial(t,51.84,11.15,coarse?.2:.105,21.9,.25,metal);
    }
    if(!coarse)for(const y of [2.7,7.4,11.55,15.6,20.7])
      radial(a,51.8,y,1.71,.06,1.77,stone);
  }
  band(51.79,-3,51.79,24.5,blue);
  for(const y of [0,5,9,13,18,23]){
    band(52,y-.4,52,y+.44,white);
    if(!coarse)for(const t of [y+1.4,y+2.65,y+3.55])
      band(51.88,t,51.88,t+.092,0x819299);
  }
  for(let i=0;i<14;i++){
    const a=i*tau/28;
    hit(0,0,11.75,103.25,-Infinity,25,a);
  }
  band(51.8,23.5,52,25,white);
  for(let j=0;j<4;j++){
    const r=52+2*j,h=24.35+1.33*j;
    band(r,h,r+2,h+.53,shadow);
    band(r+2,h+.53,r+2,h+1.52,j===3?white:stone);
  }
  band(60,29.8,60,30.4,metal);
  // Shallow spherical cap with standing seams and a raised circular lantern.
  const height=r=>Math.sqrt(10000-r*r)-49.6;
  const courses=coarse?9:23;
  for(let i=0;i<courses;i++){
    const r=60-i*54.5/courses,R=r-54.5/courses;
    band(r,height(r),R,height(R),i%2?0xd2c5b5:0xd6cabc);
    if(!coarse)for(let j=0;j<84;j++){
      const a=j*tau/84,w=.047/r,W=.047/R;
      quad(point(r,height(r)+.057,a-w),point(r,height(r)+.057,a+w),
        point(R,height(R)+.057,a+W),point(R,height(R)+.057,a-W),0xb4aa9f);
    }
  }
  band(5.51,50,5.51,51.5,shadow);
  band(5.5,51,7,51.18,metal);
  band(7,51.18,7,52.56,stone);band(7,52.56,0,53,white);
  // Low service wings, built from the mapped concave terrace boundaries.
  function wing(path){
    const shape=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)));
    const slab=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:10,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:stone}));
    slab.rotation.x=-Math.PI/2; slab.position.y=-3;slab.receiveShadow=true;root.add(slab);
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],w=Math.hypot(u-x,v-z);
      const a=Math.atan2(z-v,u-x),X=(x+u)/2,Z=(z+v)/2;
      if(Math.hypot(X,Z)<51)continue;
      hit(X,Z,w,1.05,-Infinity,7,a);
      box(X,6.91,Z,w+.14,.55,.58,white,a);
      box(X,1.03,Z,w,2.16,.18,0xbab2a7,a);
      box(X,3.91,Z,w,2.97,.14,blue,a,glass);
      const count=Math.ceil(w/4);
      for(let j=0;j<count;j++){
        const t=j/count;
        box(x+t*(u-x),3.69,z+t*(v-z),.59,6.1,.49,white,a);
      }
    }
  }
  wing([[-26,-43],[-32,-51],[-66,-51],[-66,0],[-63,18],[-60,26],[-51,42],[-37,54],[-29,58],[-22,45],[-34,37],[-43,26],[-49,14],[-51,0],[-49,-13],[-43,-27],[-35,-37]]);
  wing([[17,48],[23,62],[31,58],[46,47],[52,41],[61,25],[56,23],[58,16],[60,-1],[60,-53],[31,-52],[26,-44],[39,-32],[43,-26],[49,-14],[51,-8],[51,7],[47,19],[40,31],[30,41]]);
  hit(-57,-26,18,48,-Infinity,7);hit(52,-26,15,49,-Infinity,7);
  // NW portico projects to the plaza. The two stair pairs follow 1212970210.
  box(-.5,7.55,-58.5,21,2.9,15,white);
  box(-.5,6.07,-58.5,21.3,.19,15.2,shadow);
  box(-.5,8.95,-58.5,21.3,.2,15.2,metal);
  hit(-.5,-58.5,21,15,6,9);
  for(const x of [-9.65,8.65])for(const z of [-63.8,-55.6]){
    box(x,3,z,.98,6.3,.98,white);hit(x,z,1,1,-Infinity,6.2);
  }
  box(-.5,2.98,-51.67,19.3,6,1.99,blue,0,glass);
  hit(-.5,-51.68,19.3,2,-Infinity,6);
  for(let i=-7;i<=7;i++){
    const x=-.5+i*1.25;
    box(x,2.94,-52.72,.105,5.93,.12,metal);
    if(!coarse&&Math.abs(i)<7)box(x+.19,1.31,-52.86,.054,.75,.09,white);
  }
  box(-.5,3.35,-52.74,19.3,.24,.2,white);
  for(const x of [-53,-41,34,45.5]){
    const end=x<0?-51:-53,steps=coarse?14:42,L=79+end;
    for(let i=0;i<steps;i++){
      const h=7*(i+1)/steps,z=-79+(i+.5)*L/steps;
      box(x,h/2-.15,z,10.75,h+.3,L/steps+.02,i%2?stone:0xc6bfb4);
      if(!coarse)box(x,h,z-L/(2*steps),10.76,.047,.07,white);
    }
    for(const sign of [-1,1]){
      const X=x+sign*5.33;
      for(let j=0;j<=10;j++)box(X,7*j/10+.45,-79+L*j/10,.09,1.37,.09,metal);
      for(const y of [.54,1.1]){
        const p=new T.Vector3(X,y,-79),q=new T.Vector3(X,y+7,end);
        const t=q.clone().sub(p).normalize(),b=new T.Vector3(.067,0,0),d=b.clone().cross(t);
        quad(p.clone().sub(b).toArray(),q.clone().sub(b).toArray(),q.clone().add(b).toArray(),p.clone().add(b).toArray(),metal);
        quad(p.clone().sub(d).toArray(),q.clone().sub(d).toArray(),q.clone().add(d).toArray(),p.clone().add(d).toArray(),metal);
      }
    }
    hit(x,-79+L/2,10.75,L,-Infinity,7);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const shell=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:22}));
  shell.castShadow=!coarse;shell.receiveShadow=true;root.add(shell);
  function batch(items,reflect){
    const g=new T.BoxGeometry(),mat=new T.MeshPhongMaterial({
      shininess:reflect?65:10,specular:reflect?0x628791:0x121315});
    const mesh=new T.InstancedMesh(g,mat,items.length);
    const m=new T.Matrix4(),color=new T.Color(),size=new T.Vector3();
    items.forEach(([x,y,z,w,h,d,col,a],i)=>{
      mesh.setMatrixAt(i,m.makeRotationY(a).scale(size.set(w,h,d)).setPosition(x,y,z));
      mesh.setColorAt(i,color.setHex(col));
    });
    mesh.receiveShadow=true;mesh.castShadow=!reflect&&!coarse;root.add(mesh);
  }
  batch(masonry,false);batch(glass,true);
  return {root,blocks,rings};
}
