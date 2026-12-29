// East Pyongyang Grand Theatre · 동평양대극장 · Q711058
// Main and rear pins 319627132 / 8292427542 are connected by two links.
// OFM 14/13915–13916/6259. Curved frontage after Commons photos
// East_Pyongyang_Grand_Theater_facade.jpg and ..._side.jpg, uploaded 2006.
// Glazing informed by Pyongyang, pp.92–93; elevations are estimates.
export const anchor=[1504,122];
const yaw=-.234,c=Math.cos(yaw),s=Math.sin(yaw);
const world=([x,z])=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const outline=[
  [[-50.1,-47.6],[-50.1,-33.1],[-61.6,-33.5],[-61.9,29.1],[-50.4,29.2],
   [-50.4,41.1],[-4.7,41.2],[-4.6,53.6],[13.1,53.7],[13.5,41.2],[20.6,40.9],
   [20.7,45.6],[44.1,45.8],[44.2,38.1],[63.2,37.9],[63,20.8],[62.1,21],
   [62.2,-28.6],[64.5,-28.7],[64,-44.8],[44.4,-44.9],[44.4,-53],[21,-53.1],[21,-47.4]],
  [[95.1,49.4],[56.9,49.4],[57,37.9],[52.3,38.1],[52,50.6],[50.5,50.5],
   [50.2,59.1],[108.3,59.1],[108.4,-66.8],[50.2,-66.8],[50,-57.7],[52.4,-57.8],
   [52.6,-44.9],[57.4,-44.6],[57.1,-56],[94.8,-55.9]]
];
export function covers(e,n){
  const dx=e-anchor[0],dz=n-anchor[1],x=c*dx-s*dz,z=s*dx+c*dz;
  // The single C-shaped rear footprint has its own centroid in its court.
  return (x>=-62.3&&x<=65&&z>=-54&&z<=54)||(x>49&&x<109&&z>-67&&z<60);
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=outline.map(r=>r.map(world)),masonry=[],glass=[];
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  root.name='East Pyongyang Grand Theatre · 동평양대극장';
  const box=(x,y,z,w,h,d,tint,turn=0,bin=masonry)=>bin.push([x,y,z,w,h,d,tint,turn]);
  const hit=(x,z,w,d,lo,hi,a=0)=>blocks.push([...world([x,z]),w,d,yaw+a,lo,hi]);
  const granite=0xa59b91,grey=0xc6c5bd,white=0xeeeae1,shadow=0x878583;
  const frames=0xdeddd2,roof=0x8c9698,edge=0x52686b,plinth=0x9a9389;
  function wing(x0,z0,x1,z1,h,col=grey){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
    box(x,-3.38,z,w,9.24,d,granite);
    box(x,(h+.55)/2,z,w,h-1.93,d,col);
    box(x,h-.53,z,w,.32,d,white);
    box(x,h-.185,z,w,.37,d,roof);
    hit(x,z,w,d,-Infinity,h);
  }
  // The stage house, side service wings and opposite loading court.
  wing(19.2,-28.7,56,20.9,36.7,0xdbd8d0);
  wing(56,-28.7,62.2,20.9,14.5);
  wing(21,-53.1,44.4,-28.7,21.5);
  wing(44.4,-44.8,64.2,-28.7,16.4);
  wing(21,20.9,44.2,45.7,21.5);
  wing(44.2,20.9,63.1,38,16.4);
  wing(-4.6,41.1,13.2,53.65,13.25);
  wing(95,-66.8,108.35,59.1,11);
  wing(50.1,-66.8,95,-56,11);
  wing(50.35,49.4,95,59.1,11);
  wing(52.48,-56,57.2,-44.8,10.4);
  wing(52.2,38,57,49.4,10.4);
  // Narrow returns between the middle stage block and lateral wings.
  for(const [z,d] of [[-36.35,15.3],[29.8,17.8]]){
    box(20.1,11.74,z,1.8,18.44,d,grey);
    box(20.1,21.23,z,1.8,.54,d,white);
    hit(20.1,z,1.8,d,-Infinity,21.5);
  }
  // Repeating service windows vary the reflection on the two long elevations.
  function windows(x,z,side,count,rows,step,angle=0){
    for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
      const a=(i-(count-1)/2)*step,u=x+(angle?a:0),v=z+(angle?0:a);
      const y=2.47+j*3.34;
      function trim(t,dy,w,h,d,col,bin=masonry){
        box(u+(angle?0:side*t),y+dy,v+(angle?side*t:0),angle?w:d,h,angle?d:w,col,0,bin);
      }
      trim(.044,0,2.26,1.93,.09,frames);
      trim(.097,.03,2.04,1.61,.026,[0x405d63,0x587478,0x65868b][(i+3*j)%3],glass);
      trim(.13,0,.071,1.79,.053,frames);
      if(!coarse)trim(.131,-.88,2.33,.13,.26,white);
    }
  }
  windows(108.35,-3.85,1,40,3,3.09);
  windows(95,-3.3,-1,32,3,3.18);
  windows(79.2,-66.8,-1,17,3,3.34,1);windows(79.2,59.1,1,17,3,3.34,1);
  windows(62.2,-3.9,1,14,3,3.34);
  for(const k of [-1,1]){
    windows(32.55,k<0?-53.1:45.7,k,7,5,3.09,1);
    windows(54.05,k<0?-44.8:38,k,5,4,3.3,1);
    for(let j=0;j<17;j++){
      box(19.56+j*2.25,28.47,k<0?-28.875:21.075,.39,14.41,.35,white);
    }
  }
  // Wide stairs and a raised terrace under the curved facade. The public
  // path across the plaza remains continuous beyond the first riser.
  const floor=2.52;
  box(-14.55,-2.74,-3.25,71.1,10.52,88.7,plinth);
  hit(-14.55,-3.25,71.1,88.7,-Infinity,floor);
  box(-55.95,-2.74,-2.1,11.7,10.52,62.4,granite);
  hit(-55.95,-2.1,11.7,62.4,-Infinity,floor);
  for(let i=0;i<15;i++){
    const x=-62.04-i*.48,y=floor-(i+1)*.1575;
    box(x,y/2-1.4,-2.1,.48,y+2.8,61.76,i%2?0xbab4ad:0xc4bfb8);
    hit(x,-2.1,.48,61.76,-Infinity,y);
    for(const k of [-1,1]){
      box(x,y-.35,-2.1+31*k,.48,1.5,.72,granite);
      box(x,y+.45,-2.1+31*k,.48,.10,.81,white);
      hit(x,-2.1+31*k,.48,.81,-Infinity,y+.5);
    }
  }
  for(let i=-14;i<=14;i++)box(-57.62,2.526,2*i-2,8.1,.012,.027,shadow);
  // A single semicircular hall closes with a straight stage connection.
  // Chords are surveyed against the mapped west tangent and side returns.
  const cx=-12.1,cz=-2.65,R=41.35,N=48,step=Math.PI/N;
  const shell=new T.Shape();shell.moveTo(cx,cz-R);
  for(let i=1;i<=N;i++){
    const a=-Math.PI/2+i*step;shell.lineTo(cx-R*Math.cos(a),cz+R*Math.sin(a));
  }
  shell.lineTo(19.2,cz+R);
  shell.lineTo(19.2,cz+23.55);shell.lineTo(19.2,cz-26.05);
  shell.lineTo(19.2,cz-R);shell.closePath();
  const g=new T.ExtrudeGeometry(shell,{depth:20.4,bevelEnabled:false});
  g.rotateX(Math.PI/2);g.translate(0,22.9,0);
  const drum=new T.Mesh(g,new T.MeshPhongMaterial({color:grey,shininess:14}));
  drum.castShadow=!coarse;drum.receiveShadow=true;root.add(drum);
  hit(3.55,cz,31.3,82.7,-Infinity,22.9);
  for(let i=0;i<28;i++){
    const z=R*(2*(i+.5)/28-1),w=Math.sqrt(R*R-z*z);
    hit(cx-w/2,cz+z,w,R/14,-Infinity,22.9);
  }
  // Recessed, blue-green glazing, deep pale pilasters and narrow paired fins.
  for(let i=0;i<N;i++){
    const a=-Math.PI/2+(i+.5)*step,cs=Math.cos(a),sn=Math.sin(a);
    function arc(r,y,d,h,col,bin=masonry,factor=1){
      box(cx-r*cs,y,cz+r*sn,d,h,2*r*Math.tan(step/2)*factor,col,a,bin);
    }
    const pane=[0x3e656d,0x47767b,0x54848c,0x386470,0x507780][i%5];
    arc(R+.08,11.22,.19,17.39,pane,glass);
    for(let j=0;j<10;j++)arc(R+.21,2.73+j*1.84,.096,.075,frames);
    const doors=i>=17&&i<=30;
    if(doors){
      arc(R+.27,4.18,.10,3.18,0x29454b,glass);
      arc(R+.35,5.85,.15,.19,frames);
      arc(R+.386,4.18,.14,3.2,frames,masonry,.042);
      arc(R+.43,3.86,.1,.75,0xb89e69,masonry,.09);
    }
    for(const [r,y,d,h,mat] of [[.72,6.87,1.68,.41,white],[.43,7.25,.98,.35,shadow],[.5,19.96,1.3,.36,white],[.24,21.37,.74,2.47,grey],[.78,22.76,1.77,.39,white],[.42,23.07,.99,.23,shadow]])
      arc(R+r,y,d,h,mat);
    arc(R+.65,21.31,.15,2.09,white,masonry,.133);
    const u=a-step/2;
    const fin=(radius,y,depth,h,width,col)=>box(cx-radius*Math.cos(u),y,cz+radius*Math.sin(u),depth,h,width,col,u);
    fin(R+.245,11.12,.23,17.21,.109,frames);
    if(i%2===0){
      fin(R+.59,13.56,1.25,12.16,1.11,white);
      fin(R+1.26,13.53,.12,11.78,.64,0xcecec5);
      fin(R+1.34,13.44,.052,11.37,.122,shadow);
    }
    if(i%4===0){
      fin(R+.37,4.59,.78,4.11,.55,white);
      hit(cx-(R+.37)*Math.cos(u),cz+(R+.37)*Math.sin(u),.78,.55,2.52,6.7,u);
    }
  }
  for(const k of [-1,1]){
    const z=cz+k*R;
    box(3.6,13.21,z+k*.068,31.4,12.94,.145,0x4b747a,0,glass);
    for(let i=0;i<6;i++){
      const x=cx+2.28+5.15*i;
      box(x,13.48,z+k*.62,1.07,12.19,1.35,white);
      box(x,13.41,z+k*1.32,.18,11.61,.12,grey);
    }
    for(const y of [6.91,19.82,22.75])box(3.6,y,z+k*.48,31.4,.36,1.22,white);
    for(let j=0;j<6;j++)box(3.6,7.56+2.18*j,z+k*.21,31.4,.087,.17,frames);
  }
  // Auditorium roof and upstand set back behind the curved foyer.
  wing(-27.1,-24.3,19.2,17.41,27.46,0xd4d1c9);
  for(let i=0;i<13;i++)box(-27.24,25.03,-23+i*3.1,.29,3.72,.46,white);
  box(37.6,36.89,-3.9,37.35,.38,50.28,white);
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
