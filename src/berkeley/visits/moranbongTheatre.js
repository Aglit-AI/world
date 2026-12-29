// Moranbong Theatre · 모란봉극장 · Q12595265. The public portico faces south.
// OFM 14/13915/6259, POI 2538937272. Outline measured in metres from
// Mansudae; the heights and unseen side bays are estimates. Front elevation:
// Commons File:Moranbong_Theatre.jpg and wanghongliu's 2008-12-06 park view.
// Upper roof finish: Pyongyang, pp.88–89. No reference imagery embedded.
export const anchor=[179.94645,-388.69335];
const yaw=-.119, c=Math.cos(yaw), s=Math.sin(yaw);
const locate=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const outline=[[174.38,-442.503],[227.261,-436.008],[225.87,-421.628],
  [196.182,-424.875],[195.254,-419.773],[199.893,-419.309],
  [192.007,-353.903],[187.832,-354.367],[186.441,-343.234],
  [162.783,-346.017],[164.175,-357.15],[160.464,-357.614],
  [168.35,-423.02],[172.061,-422.556]];
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[outline.map(p=>p.slice())];
  root.name='Moranbong Theatre · 모란봉극장';
  root.position.set(anchor[0],0,anchor[1]);
  root.rotation.y=yaw;
  const contact=(x,z,w,d,lo,hi)=>blocks.push([...locate(x,z),w,d,yaw,lo,hi]);
  const stone=0xeee9dd,white=0xfaf6eb,band=0xd8d3ca,shadow=0xb2aba0;
  const granite=0x99958e,base=0xb6b2ab,blue=0x348f99,ridge=0x276d78;
  const main=[],glass=[];
  // Batch repeated masonry and recessed glass separately.
  const cube=new T.BoxGeometry(), round=new T.CylinderGeometry(1,1,1,coarse?10:16);
  const globe=new T.SphereGeometry(1,coarse?8:12,6);
  const matrix=new T.Matrix4(),normal=new T.Matrix3(),q=new T.Quaternion();
  const point=new T.Vector3(),tint=new T.Color(),scale=new T.Vector3();
  const pos=new T.Vector3(),angles=new T.Euler();
  function piece(g,x,y,z,w,h,d,col,rx=0,ry=0,rz=0,bin=main){
    const {position,normal:n}=g.attributes;
    matrix.compose(pos.set(x,y,z),q.setFromEuler(angles.set(rx,ry,rz)),scale.set(w,h,d));
    normal.getNormalMatrix(matrix);tint.setHex(col);
    const [verts,norms,cols,idx]=bin.length?bin:(bin.push([],[],[],[]),bin);
    const start=verts.length/3;
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).applyMatrix4(matrix);
      verts.push(point.x,point.y,point.z);
      point.fromBufferAttribute(n,i).applyNormalMatrix(normal);
      norms.push(point.x,point.y,point.z);cols.push(tint.r,tint.g,tint.b);
    }
    if(g.index)for(const i of g.index.array)idx.push(start+i);
    else for(let i=0;i<position.count;i++)idx.push(start+i);
  }
  const box=(...a)=>piece(cube,...a);
  const disk=(x,y,z,r,h,col)=>piece(round,x,y,z,r,h,r,col);
  function finish([verts,norms,cols,idx],shine){
    const g=new T.BufferGeometry();
    for(const [k,a] of [['position',verts],['normal',norms],['color',cols]])
      g.setAttribute(k,new T.Float32BufferAttribute(a,3));
    g.setIndex(idx);
    const m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,
      shininess:shine?65:12,specular:shine?0x60787e:0x10100f}));
    m.receiveShadow=true;m.castShadow=!shine&&!coarse;root.add(m);
  }
  // Each longitudinal wing owns its plinth and projecting attic courses.
  // A deep foundation spans the hillside below the projecting eastern end.
  function wing(x,z,w,d,h){
    box(x,-4.45,z,w+.16,11.1,d+.16,granite);
    box(x,1.26,z,w+.35,.32,d+.35,base);
    box(x,(h+1.42)/2,z,w,h-1.42,d,stone);
    box(x,h-.95,z,w+.26,.23,d+.26,band);
    box(x,h-.42,z,w+.58,.42,d+.58,white);
    box(x,h-.105,z,w+1.04,.21,d+1.04,band);
    contact(x,z,w,d,-Infinity,h);
  }
  wing(.23,.22,31.78,65.84,15.1);
  wing(-.1,-35.34,23.6,5.28,13.7);
  wing(14.79,-45.32,53.38,14.68,12.9);
  function pitched(x,z,w,d,y,rise,alongX=false){
    const slope=Math.atan2(2*rise,w),length=Math.hypot(w/2,rise);
    const faces=new T.BufferGeometry();
    const v=[];
    for(const k of [-1,1]){
      const dx=k*w/4;
      box(x+(alongX?0:dx),y+rise/2,z+(alongX?dx:0),
        alongX?d:length,.18,alongX?length:d,blue,alongX?k*slope:0,0,alongX?0:-k*slope);
      for(let j=-d/2+.55;j<d/2;j+=1.08)
        box(x+(alongX?j:dx),y+rise/2+.11,z+(alongX?dx:j),
          alongX?.037:length,.052,alongX?length:.037,ridge,alongX?k*slope:0,0,alongX?0:-k*slope);
      const a=d/2*k;
      if(alongX)v.push(a,0,k*w/2,a,0,-k*w/2,a,rise,0);
      else v.push(-k*w/2,0,a,k*w/2,0,a,0,rise,a);
    }
    faces.setAttribute('position',new T.Float32BufferAttribute(v,3));faces.computeVertexNormals();
    piece(faces,x,y,z,1,1,1,band);faces.dispose();
    box(x,y+rise+.07,z,alongX?d:.31,.23,alongX?.31:d,ridge);
  }
  pitched(.23,.22,32.46,66.25,15.11,2.68);
  pitched(14.79,-45.32,15.3,54,12.91,1.55,true);
  box(-.1,13.79,-35.34,23.92,.18,5.28,blue);

  // Local wall coordinates: forward from masonry towards the street.
  function bay(x,z,y,w,h,angle,door=false){
    const C=Math.cos(angle),S=Math.sin(angle);
    function face(u,v,b,width,height,depth,col,bin=main){
      box(x+C*u+S*b,y+v,z-S*u+C*b,width,height,depth,col,0,angle,0,bin);
    }
    const frame=door?0x725641:0xd0cabd;
    face(0,0,.036,w+.08,h+.09,.07,0x655e57);
    face(0,0,.078,w-.12,h-.11,.014,door?0x3e5259:0x506673,glass);
    for(const k of [-1,1]){
      face(k*(w/2+.14),0,.14,.20,h+.24,.28,band);
      face(k*(w/2-.04),0,.112,.10,h,.062,frame);
      face(0,k*(h/2-.04),.109,w,.1,.048,frame);
      if(door){
        face(k*w*.24,-h*.38,.114,w*.44,h*.19,.07,frame);
        face(k*.105,-.46,.172,.034,.48,.059,0xc29655);
      }
    }
    face(0,0,.11,.074,h,.05,frame);
    face(0,h*.26,.117,w,.084,.053,frame);
    face(0,h/2+.17,.166,w+.71,.22,.35,white);
    if(!door)face(0,-h/2-.12,.18,w+.65,.18,.36,white);
  }
  for(let k=-1;k<=1;k++)bay(k*3.15,33.14,3.18,2.18,3.56,0,true);
  for(let k=-3;k<=3;k++){
    if(Math.abs(k)>1)bay(k*3.15,33.14,3.36,1.58,2.81,0);
    bay(k*3.15,33.14,8.27,1.63,3.38,0);
  }
  for(const k of [-1,1]){
    const side=.23+k*15.89;
    for(let j=-5;j<=5;j++){
      const z=.22+j*5.68;
      bay(side,z,3.83,1.86,3.05,k*Math.PI/2);
      bay(side,z,9.17,1.86,3.83,k*Math.PI/2);
    }
    for(let j=-6;j<=6;j++)
      box(side+k*.13,7.4,.22+j*5.13,.28,11.96,.54,band);
    box(side+k*.19,6.34,.22,.42,.24,65.86,white);
    for(const y of [3.98,9.11])bay(k*14.01,33.14,y,1.31,2.66,0);
    for(let j=0;j<11;j++){
      const x=-9.43+4.8*j;
      if(k>0&&x<13)continue;
      for(const y of [3.62,8.42])bay(x,-45.32+k*7.34,y,1.65,2.38,k>0?0:Math.PI);
    }
    for(let j=-1;j<=1;j++)for(const y of [3.62,8.42])
      bay(14.79+k*26.69,-45.32+j*4.4,y,1.65,2.38,k*Math.PI/2);
  }
  // Broad front steps and open return colonnades. No navigation barrier
  // across the porch. Only the shaft bases, flanking cheeks and hall stop feet.
  const deck=1.4;
  box(0,-2.3,38.78,23.84,7.4,11.28,base);
  contact(0,38.78,23.84,11.28,-Infinity,deck);
  for(let j=0;j<8;j++){
    const z=44.61+j*.38,y=deck-(j+1)*deck/9;
    box(0,y/2-.5,z,23.84,y+1,.38,band);
    contact(0,z,23.84,.38,-Infinity,y);
  }
  for(let j=-8;j<=8;j++)box(j*1.33,deck+.004,38.82,.016,.008,11,granite);
  for(let j=1;j<9;j++)box(0,deck+.005,33.16+j*1.25,23.8,.01,.015,granite);
  for(const side of [-1,1]){
    box(side*11.77,.46,45.94,.47,2.15,3.04,granite);
    box(side*11.77,1.58,45.94,.57,.15,3.12,band);
    contact(side*11.77,45.94,.57,3.12,-Infinity,1.655);
  }
  // Elliptical mouldings, lightly fluted tapered shaft and paired scrolls.
  const shaft=new T.CylinderGeometry(.445,.548,9.02,coarse?32:64);
  const a=shaft.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),z=a.getZ(i);
    const scallop=.987+.013*Math.cos(16*Math.atan2(x,z));
    a.setXYZ(i,x*scallop,a.getY(i),z*scallop);
  }
  shaft.computeVertexNormals();
  function column(x,z){
    box(x,1.59,z,1.43,.38,1.43,shadow);
    box(x,1.84,z,1.37,.12,1.37,white);
    disk(x,2,z,.65,.20,band);disk(x,2.15,z,.59,.10,white);
    piece(shaft,x,6.71,z,1,1,1,white);
    disk(x,11.27,z,.51,.10,band);disk(x,11.45,z,.56,.26,white);
    disk(x,11.65,z,.66,.14,band);
    for(const side of [-1,1])for(const front of [-1,1])
      piece(round,x+.48*side,11.65,z+.54*front,.18,.15,.18,white,Math.PI/2);
    box(x,11.83,z,1.38,.22,1.38,white);
    contact(x,z,1.43,1.43,-Infinity,11.94);
  }
  for(let i=0;i<8;i++)column((i-3.5)*3.10,43.29);
  for(const side of [-1,1])for(let j=1;j<=3;j++)column(side*10.85,43.29-3*j);
  shaft.dispose();
  box(0,12.07,38.84,23.81,.26,11.4,band);
  box(0,12.43,38.84,24.21,.46,11.4,white);
  box(0,13.12,38.84,23.98,.92,11.4,band);
  box(0,13.73,38.84,24.42,.30,11.69,white);
  box(0,13.96,38.84,24.84,.16,11.86,shadow);
  box(0,14.20,38.84,25.19,.32,12,white);
  contact(0,38.84,25.19,12,11.94,14.36);
  for(let i=-27;i<=27;i++)box(i*.44,13.52,44.58,.19,.18,.19,white);
  // Raking cornices and shallow raised ornament. No conjectural lettering.
  pitched(0,38.96,25.43,11.56,14.36,3.27);
  const slope=Math.atan2(3.27,12.715);
  for(const side of [-1,1]){
    for(const [dy,sz,depth,color] of [[0,.3,.54,white],[-.29,.16,.35,band],[-.47,.14,.28,white]]){
      box(side*6.358,16+dy,44.83,13.13,sz,depth,color,0,0,-side*slope);
    }
    for(let j=0;j<9;j++){
      const d=1.36+j*.81;
      piece(globe,side*d,14.73+(8.2-d)*.087,44.815,.41,.18+.02*(8-j),.13,white,0,0,side*.41);
    }
    // Flanking parapet rails and four tall corner finials.
    for(const z of [34.28,43.6]){
      box(side*11.91,14.85,z,.68,1.07,.66,stone);
      disk(side*11.91,15.46,z,.41,.18,band);
      piece(globe,side*11.91,15.79,z,.27,.28,.27,white);
    }
    box(side*12,14.88,38.94,.32,.18,9.2,white);
    for(let j=0;j<18;j++)disk(side*12,14.61,34.68+.50*j,.076,.46,band);
  }
  piece(round,0,15.62,44.82,.93,.15,.93,stone,Math.PI/2);
  piece(round,0,15.62,44.91,.73,.08,.73,band,Math.PI/2);
  piece(globe,0,15.62,44.95,.53,.53,.14,white);
  finish(main,false);finish(glass,true);
  cube.dispose();round.dispose();globe.dispose();
  return {root,blocks,rings};
}
