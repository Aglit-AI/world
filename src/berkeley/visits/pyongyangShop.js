// 평양상점 · OpenFreeMap 14/13915/6260. Shop 1323140252 and restaurant
// 30906890211 share way 132314025. Three grey hips and a dark radial roof
// from z18 aerial review. Height and bays estimated. Exterior only.
export const anchor=[868,2006];
const yaw=-.24,c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const edge=[[-32.16,-15.72],[-32.04,6.22],[-29.68,6.12],[-29.78,27.16],[.82,27.31],
  [.61,24.5],[23.56,24.61],[23.32,4.13],[28.16,4.38],[28.1,-5.63],[30.01,-5.62],
  [29.81,-10.35],[27.9,-10.36],[28.06,-21.38],[27.63,-25.1],[25.96,-28.03],
  [23.83,-30.85],[17.67,-34.6],[10.58,-34.29],[7.08,-32.96],[4.26,-30.84],
  [.97,-24.78],[.27,-19.83],[2.18,-19.82],[2.27,-15.55]];
export const rings=[edge.map(([x,z])=>world(x,z))];
function local(e,n){
  const a=e-anchor[0],b=n-anchor[1];
  return [c*a-s*b,s*a+c*b];
}
export function covers(e,n){
  const [x,z]=local(e,n);
  if(x>31||x< -33||z< -35||z>28)return false;
  let hit=false;
  for(let i=0,j=edge.length-1;i<edge.length;j=i++){
    const [a,b]=edge[i],[u,v]=edge[j];
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit;
  }
  return hit;
}
export function hardscape(e,n){
  const [x,z]=local(e,n);
  return covers(e,n)||(x>=23&&x<=36&&z>=-22&&z<=25)||(x>=-30&&x<=28&&z>=26&&z<=32);
}
export function build(T,coarse){
  const root=new T.Group(),site=new T.Group(),blocks=[];
  root.name='평양상점';site.position.set(anchor[0],0,anchor[1]);site.rotation.y=yaw;root.add(site);
  const limestone=0xe7dfce,cream=0xf1eee5,sand=0xcac1ad,granite=0x998e83;
  const roof=0x777e83,seam=0x919799,slate=0x555e63;
  const steel=0xb3bcb9,frame=0x36474a,glass=0x44616a,sky=0x627f89;
  const p=[],v=[],n=[],idx=[],rgb=new T.Color();
  const cube=new T.BoxGeometry();
  function stamp(g,x,y,z,w,h,d,col,yaw=0,roll=0){
    const start=p.length/3,c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(roll),b=Math.sin(roll);
    const pos=g.attributes.position,norm=g.attributes.normal;
    rgb.set(col);
    for(let k=0;k<pos.count;k++){
      const u=w*pos.getX(k),r=h*pos.getY(k),t=d*pos.getZ(k),f=a*u-b*r;
      p.push(x+c*f+s*t,y+b*u+a*r,z-s*f+c*t);
      const l=norm.getX(k),m=norm.getY(k),o=norm.getZ(k),q=a*l-b*m;
      n.push(c*q+s*o,b*l+a*m,-s*q+c*o);
      v.push(rgb.r,rgb.g,rgb.b);
      if(!g.index)idx.push(start+k);
    }
    if(g.index)for(const k of g.index.array)idx.push(start+k);
  }
  function box(...a){stamp(cube,...a)}
  function solid(x,z,w,d,hi,lo=-8){blocks.push([...world(x,z),w,d,yaw,lo,hi])}
  function tri(a,b,d,col){
    const start=p.length/3,normal=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a));
    normal.cross(new T.Vector3().subVectors(new T.Vector3(...d),new T.Vector3(...a))).normalize();
    if(normal.y<0){[b,d]=[d,b];normal.negate()}
    rgb.set(col);
    for(const pt of [a,b,d]){p.push(...pt);n.push(normal.x,normal.y,normal.z);v.push(rgb.r,rgb.g,rgb.b)}
    idx.push(start,start+1,start+2);
  }
  function block(l,r,f,b,h){
    const x=(l+r)/2,z=(b+f)/2,w=r-l,d=b-f;
    box(x,(h-8)/2,z,w,h+8,d,limestone);
    box(x,-3.74,z,w+.06,8.52,d+.06,granite);
    box(x,4.31,z,w+.23,.4,d+.23,sand);
    box(x,4.53,z,w+.36,.12,d+.36,cream);
    box(x,h-.13,z,w+.5,.26,d+.5,cream);
    solid(x,z,w,d,h);
  }
  function hip(l,r,f,b,h,rise){
    block(l,r,f,b,h);
    l-=.32;r+=.32;f-=.32;b+=.32;
    const run=(b-f)*.46,z=(b+f)*.5,w=r-l;
    const nw=[l,h,f],ne=[r,h,f],se=[r,h,b],sw=[l,h,b],a=[l+run,h+rise,z],t=[r-run,h+rise,z];
    tri(nw,ne,t,roof);tri(t,a,nw,roof);tri(sw,se,t,roof);tri(sw,t,a,roof);
    tri(nw,a,sw,roof);tri(ne,t,se,roof);
    box((r+l)/2,h+rise,z,w-2*run+.24,.18,.24,seam);
    // Match contact to the slope on all four sides.
    for(let i=0;i<8;i++){
      const u=(i+.5)/8;
      solid((l+r)/2,z,w-2*run*u,(b-f)*(1-u),h+rise*(i+1)/8,h);
    }
    if(!coarse)for(const x of [l,r])for(const dz of [f,b]){
      const dx=x===l?run:-run,angle=Math.atan2(dz-z,dx),len=Math.hypot(dx,dz-z);
      box(x+dx/2,h+rise/2+.035,(z+dz)/2,Math.hypot(len,rise),.115,.145,seam,angle,Math.atan2(rise,len));
    }
  }
  hip(-32.1,2.2,-15.64,6.14,8.85,2.48);
  hip(-29.74,.71,6.14,27.2,8.55,2.36);
  hip(.71,23.43,4.25,24.55,8.36,2.09);
  block(2.2,28,-20.9,4.25,9.4);
  box(15.1,9.43,-8.325,25.94,.12,25.15,slate);

  function windows(x,z,width,angle,bays){
    const a=Math.cos(angle),b=Math.sin(angle),pitch=width/bays;
    function pane(u,y,r,w,h,d,col){
      box(x+a*u+b*r,y,z-b*u+a*r,w,h,d,col,angle);
    }
    for(let j=0;j<bays;j++){
      const u=(j+.5)*pitch-width/2;
      for(const y of [2.33,6.32]){
        const w=pitch-(y<4?.45:.79),h=y<4?2.99:2.45;
        pane(u,y,.066,w+.16,h+.16,.13,frame);
        pane(u,y,.14,w,h,.035,y<4?glass:sky);
        pane(u,y+.64,.18,w,.086,.07,steel);
        pane(u,y-h/2-.12,.16,w+.32,.15,.36,cream);
        if(!coarse)for(const dir of [-1,1])pane(u+dir*w/6,y,.17,.07,h,.086,steel);
      }
    }
  }
  const east=Math.PI/2;
  windows(-32.1,-4.75,21.35,-east,6);
  windows(-29.74,16.67,20.51,-east,6);
  windows(-14.95,-15.64,33.4,Math.PI,9);
  windows(-14.51,27.2,29.8,0,8);
  windows(12.07,24.55,22.02,0,6);
  windows(23.43,14.4,19.4,east,5);
  windows(28,-15.79,9.2,east,3);
  windows(28,-.58,8.85,east,3);
  // The rounded north wing carries the restaurant POI. Keep the whole
  // glazing band tangent to its drum, with radial joints across the top.
  const center=14.16,north=-20.9,r=13.85,count=20;
  // Build the solid curved wall in plan so the glazed faces and cap share
  // precisely the same twenty segments.
  const outline=[];
  for(let i=0;i<=count;i++){
    const t=i*Math.PI/count;
    outline.push(new T.Vector2(center-r*Math.cos(t),-north+r*Math.sin(t)));
  }
  const shell=new T.ExtrudeGeometry(new T.Shape(outline),{depth:1,bevelEnabled:false});
  shell.rotateX(-Math.PI/2);
  stamp(shell,0,-8,0,1,17.34,1,limestone);
  shell.dispose();
  for(let j=0;j<count;j++){
    const t=(j+.5)*Math.PI/count,a=-Math.cos(t),b=-Math.sin(t),width=2*r*Math.sin(Math.PI/(2*count));
    const angle=Math.atan2(a,b),radius=r*Math.cos(Math.PI/(2*count));
    function arc(y,off,w,h,d,col){
      box(center+a*(radius+off),y,north+b*(radius+off),w,h,d,col,angle);
    }
    arc(.19,.05,width+.03,.63,.14,granite);
    arc(4.37,.16,width+.09,.46,.42,sand);
    arc(9.15,.15,width+.11,.38,.44,cream);
    arc(9.43,.14,width+.09,.18,.34,slate);
    for(const y of [2.35,6.61]){
      arc(y,.045,width-.19,3.15,.14,frame);
      arc(y,.13,width-.32,2.96,.05,y>4?sky:glass);
      arc(y+.69,.177,width-.29,.082,.069,steel);
      if(!coarse)arc(y,.174,.068,2.96,.066,steel);
    }
    const point=u=>[center-r*Math.cos(u),9.41,north-r*Math.sin(u)];
    tri([center,9.41,north],point(j*Math.PI/count),point((j+1)*Math.PI/count),slate);
    if(j%2===0)box(center+a*r*.52,9.44,north+b*r*.52,.076,.067,r*.97,roof,angle);
    const dz=r*(j+.5)/count;
    solid(center,north-dz,2*Math.sqrt(r*r-dz*dz),r/count,9.5);
  }
  // East canopy follows the small mapped projection at the service lane.
  // Exterior scope ends at the glazed threshold.
  box(28.96,.055,-7.99,1.92,.11,4.8,granite);
  solid(28.96,-7.99,1.92,4.8,.11);
  box(28.05,2.09,-7.99,.12,4.1,4.6,frame);
  box(28.15,3.62,-7.99,.13,.74,4.36,glass);
  for(let i=0;i<4;i++){
    const z=-7.99+(i-1.5)*1.075;
    box(28.17,1.65,z,.18,3.07,1.045,steel);
    box(28.28,1.75,z,.07,2.62,.88,glass);
    box(28.36,1.3,z,.093,.076,.94,steel);
    if(!coarse)box(28.44,1.5,z+(i%2?-.32:.32),.083,.65,.057,cream);
  }
  solid(28.14,-7.99,.32,4.63,4);
  for(const z of [-10.22,-5.76]){
    box(29.53,1.99,z,.25,3.97,.25,steel);
    solid(29.53,z,.25,.25,4);
  }
  box(29,4.03,-7.99,2.23,.31,4.93,cream);
  box(29,4.23,-7.99,2.32,.1,5.02,slate);
  solid(29,-7.99,2.32,5.02,4.28,3.87);
  box(28.08,6.49,-7.99,.19,2.62,4.17,frame);
  for(let i=-1;i<=1;i++)box(28.19,6.49,-7.99+i*1.36,.056,2.41,1.27,sky);
  cube.dispose();
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['normal',n],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:0x171919,shininess:16}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;site.add(mesh);
  return {root,blocks,rings};
}
