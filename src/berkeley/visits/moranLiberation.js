// Haebangtap on Moran Hill. OpenFreeMap 14/13915/6259, OSM 408269419,
// 408269420 and 1064398922–25. The three-arm base opens to the south.
// Height and materials: koryogroup.com/travel-guide/liberation-tower-north-korea-travel-guide
// Study from Nicor's Liberation Monument photographs, 2012-08-05,
// Tatarstan's delegation in DPRK 2014 12 and 13, and Koryo Tours images 946–947.
export const anchor=[507.9,-324.2];
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[];
  const [e,s]=anchor,yaw=-.115,c=Math.cos(yaw),h=Math.sin(yaw),pi=Math.PI;
  root.rotation.y=yaw;root.position.set(e,0,s);root.name='Haebangtap';
  const V=T.Vector3,rgb=new T.Color(),p=[],norm=[],colour=[],idx=[];
  function project(x,z){return [e+c*x+h*z,s+c*z-h*x]}
  function solid(x,z,w,d,lo,hi,a=0){blocks.push([...project(x,z),w,d,yaw+a,lo,hi])}
  function merge(g,tint,gain=1){
    const o=p.length/3,P=g.attributes.position,N=g.attributes.normal;
    rgb.set(tint).multiplyScalar(gain);
    for(let i=0;i<P.count;i++){
      p.push(P.getX(i),P.getY(i),P.getZ(i));norm.push(N.getX(i),N.getY(i),N.getZ(i));
      colour.push(rgb.r,rgb.g,rgb.b);
    }
    if(g.index)for(const i of g.index.array)idx.push(o+i);
    else for(let i=0;i<P.count;i++)idx.push(o+i);
    g.dispose();
  }
  function quad(a,b,c,d,tint,gain=1){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();merge(g,tint,gain);
  }
  function box(x,y,z,w,l,d,tint,a=0,gain=1){
    merge(new T.BoxGeometry(w,l,d).rotateY(a).translate(x,y,z),tint,gain);
  }
  function rod(a,b,r,col,n=8){
    const A=new V(...a),B=new V(...b),mid=A.clone().lerp(B,.5);
    const g=new T.CylinderGeometry(r,r,A.distanceTo(B)+.003,n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),B.sub(A).normalize()));
    merge(g.translate(mid.x,mid.y,mid.z),col);
  }
  function run(a,b,width,depth,y1,y2,col,collide=true){
    const [x,z]=a,[X,Z]=b,u=(x+X)/2,v=(z+Z)/2;
    const yaw=Math.atan2(X-x,Z-z),length=Math.hypot(X-x,Z-z)+depth;
    box(u,(y1+y2)/2,v,width,y2-y1,length,col,yaw);
    if(collide)solid(u,v,width,length,y1,y2,yaw);
  }
  const white=0xdddcd5,beige=0xc4c1ba,stone=0xb1ada5,grey=0x8e8980,dark=0x5d5a53;
  const red=0x92372c,rose=0xc36b52,rust=0x71342b,ochre=0xd9a055,sides=[-1,1];
  const shaft=-.61;
  // Octagonal terrace. The treads continue all the way across the central
  // gap between the two railings. A band of paving remains outside the steps.
  const deck=1.12,outline=[[-5.8,-12.1],[5.8,-12.1],[12.74,-5.05],[12.74,5.29],
    [5.64,12.19],[-5.64,12.19],[-12.74,5.29],[-12.74,-5.05]];
  const terrace=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
  merge(new T.ExtrudeGeometry(terrace,{depth:deck+1,bevelEnabled:false})
    .rotateX(-pi/2).translate(0,-1,0),beige);
  solid(0,.12,25.48,10.34,-Infinity,deck);
  for(const sign of sides)for(let i=0;i<14;i++){
    const depth=(sign<0?7.05:6.9)/14,z=(sign<0?-5.05:5.29)+sign*(i+.5)*depth;
    solid(0,z,2*(12.74-(i+.5)*(sign<0?6.94:7.1)/14),depth,-Infinity,deck);
  }
  for(let i=0;i<8;i++){
    const x=0,z=12.39+i*.4,y=deck-(i+1)*.14+.025;
    box(x,y/2-.15,z,8.5,y+.3,.4,white,0,i%2?.99:.94);
    solid(x,z,8.5,.4,-Infinity,y);
    for(let j=-3;j<=3;j++)box(j*1.09,y-.062,z+.201,.01,.124,.004,stone);
    for(const side of sides){
      box(side*4.47,y/2-.03,z,.44,y+.61,.4,beige);
      solid(side*4.47,z,.44,.4,-Infinity,y+.275);
    }
  }
  for(let i=1;i<7;i++){
    const u=outline[i],v=outline[(i+1)%8];
    if(i===4)continue;
    const n=Math.ceil(Math.hypot(v[0]-u[0],v[1]-u[1])/1.7);
    const X=t=>u[0]+(v[0]-u[0])*t,Z=t=>u[1]+(v[1]-u[1])*t;
    run(u,v,.28,0,deck,deck+.13,stone);
    run(u,v,.16,0,deck+.74,deck+.9,white,false);
    for(let j=0;j<=n;j++){
      const x=X(j/n),z=Z(j/n);
      box(x,deck+.51,z,.33,1.02,.33,white);
      box(x,deck+1,z,.41,.12,.41,beige);
      solid(x,z,.37,.37,deck,deck+1.06);
      if(j===n)continue;
      for(let k=1;k<5;k++){
        const t=(j+k/5)/n;
        box(X(t),deck+.43,Z(t),.105,.65,.105,white);
      }
    }
    const a=Math.atan2(v[0]-u[0],v[1]-u[1]);
    solid(X(.5),Z(.5),.23,Math.hypot(v[0]-u[0],v[1]-u[1]),deck,deck+.9,a);
  }
  // Pierced base with two freestanding piers. Keep the passages under
  // the outreach lintels clear, and protect the inscribed centre.
  const footprint=[[-4,-10.16],[4,-10.16],[4,-3.2],[8.35,4.36],[6.79,6.17],
    [2.89,2.52],[-2.89,2.52],[-6.79,6.17],[-8.35,4.36],[-4,-3.2]];
  rings.push(footprint.map(([x,z])=>project(x,z)));
  solid(0,-6.56,7.9,7.1,deck,4.6);
  box(0,2.81,-6.56,7.9,3.38,7.1,beige);
  box(0,4.42,-6.56,8.05,.36,7.25,white);
  for(let k=0;k<3;k++){
    box(0,deck+.073+.146*k,shaft,6.4-k*.38,.146,6.4-k*.38,white);
  }
  box(0,2.91,shaft,5.27,2.77,5.27,beige);
  solid(0,shaft,5.92,5.92,deck,Infinity);
  for(const side of sides){
    const x=side*7.03,z=4.79,a=side*.78;
    run([side*2.18,-4.22],[x,z],2.41,1.93,3.65,4.46,white);
    run([side*2.18,-4.22],[x,z],2.51,2.06,4.46,4.61,beige);
    box(x,2.46,z,2.05,2.68,1.84,white,a);
    solid(x,z,2.12,1.92,deck,4.61,a);
    box(x,1.24,z,2.21,.24,2,beige,a);
    box(x,3.6,z,2.2,.18,1.96,beige,a);
    for(let j=1;j<=4;j++)box(x,1.32+j*.44,z,2.056,.015,1.846,stone,a);
  }
  box(0,4.106,shaft,5.65,.758,5.68,white);
  box(0,4.557,shaft,5.88,.144,5.93,beige);
  box(0,2.67,2.046,4.37,2.05,.089,white);
  box(0,1.65,2.065,4.53,.082,.116,stone);
  // The full bilingual inscription is left unlettered until both faces
  // can be transcribed reliably from current, legible reference photographs.

  // Red sculpture panel. Profiles, flag folds and clustered figures are a
  // relief study of the photographed public face. Rear details are unknown.
  box(0,4.76,shaft,4.59,.26,4.59,stone);
  box(0,6.33,shaft,4.19,2.88,4.19,rust);
  box(0,4.96,shaft,4.42,.16,4.42,red);
  box(0,7.79,shaft,4.28,.14,4.28,red);
  const face=shaft+2.095;
  for(let i=-23;i<23;i++){
    const u=i*.09,v=(i+1)*.09;
    const crease=(x,y)=>face+.047+.028*Math.sin(9*x+3*y);
    for(let j=0;j<8;j++){
      const y=5+j*.34,Y=y+.34;
      quad([u,y,crease(u,y)],[v,y,crease(v,y)],[v,Y,crease(v,Y)],[u,Y,crease(u,Y)],red);
    }
  }
  function ellipse(x,y,z,rx,ry,rz,tint,a=0){
    merge(new T.SphereGeometry(1,coarse?9:14,coarse?6:9).scale(rx,ry,rz).rotateZ(a).translate(x,y,z),tint);
  }
  for(const sign of sides){
    const point=(t,y)=>[sign*(.14+t*1.91),y+.19*t+.081*Math.sin(t*8),face+.125+.032*Math.cos(11*t)];
    for(let i=0;i<12;i++){
      const t=i/12,u=(i+1)/12;
      quad(point(t,6.61),point(u,6.61),point(u,7.46),point(t,7.46),i%3?red:rose,.87);
      rod(point(t,7.43),point(u,7.43),.039,rose);
    }
    rod([sign*.83,5.12,face+.173],[sign*.14,7.71,face+.173],.037,rose);
  }
  for(let i=-3;i<=3;i++){
    const x=i*.578,y=5.04+.037*Math.abs(i),z=face+.179+(3-Math.abs(i))*.042;
    const scale=[.64,.77,.84,.996,.8,.74,.67][i+3];
    const at=(u,v,w)=>[x+u*scale,y+v*scale,z+w*scale];
    const body=i%2?rose:red;
    for(const sign of sides){
      const j=sign*((i+4)%3===1?.34:.24);
      rod(at(sign*.115,.93,0),at(j,.39,.014),.114*scale,body);
      rod(at(j,.39,.014),at(j+.03,.079,.052),.095*scale,body);
      ellipse(...at(j+.026,.05,.083),.122*scale,.06*scale,.093*scale,rust);
      const elbow=at(sign*.364,1.35+sign*.18,.054);
      const wrist=at(sign*.41,sign===1&&i%2===0?2.33:1.16+.21*Math.cos(i*3),.108);
      rod(at(sign*.24,1.55,0),elbow,.102*scale,body);
      rod(elbow,wrist,.075*scale,body);
      ellipse(...wrist,.086*scale,.109*scale,.095*scale,rose);
    }
    ellipse(...at(0,1.24,.009),.266*scale,.501*scale,.18*scale,body,.08*i);
    ellipse(...at(0,1.91,0),.188*scale,.246*scale,.149*scale,rose);
    ellipse(...at(0,2.08,.005),.224*scale,.106*scale,.181*scale,rust,.07*i);
    ellipse(...at(.008,1.93,.131),.036*scale,.062*scale,.052*scale,rose);
    rod(at(-.193,1.45,.116),at(.126,1.01,.177),.021,rose);
  }
  // White square title stage with a flared cornice and a red lower course.
  box(0,7.94,shaft,4.04,.165,4.04,white);
  box(0,8.112,shaft,3.7,.18,3.7,red);
  box(0,9.33,shaft,3.58,2.26,3.58,white);
  box(0,10.46,shaft,3.76,.12,3.76,beige);
  box(0,10.585,shaft,3.98,.13,3.98,stone);
  box(0,10.714,shaft,4.18,.132,4.18,white);
  for(const side of sides){
    for(let j=0;j<4;j++){
      box(side*1.72,8.48+j*.5,shaft,.17,.473,3.61,beige);
      box(0,8.441+j*.51,shaft+side*1.791,3.34,.011,.009,beige);
    }
  }
  // 해방탑, three dark Hangul syllables on the front of the upper tier.
  const letters=[
    [[[1,1,3,1],[0,2.5,4,2.5],[5.3,1,5.3,9],[5.3,4.4,7.6,4.4],[7.6,.8,7.6,9.4]],[[2,5.66,1.76,1.98]]],
    [[[.46,.68,.46,4.84,4.2,4.84,4.2,.68],[.46,2.58,4.2,2.58],[6.12,.43,6.12,5.76],[6.12,2.64,8.02,2.64]],[[3.86,7.85,2.61,1.58]]],
    [[[4.25,.63,.37,.63,.37,4.95,4.25,4.95],[.37,2.7,4.1,2.7],[6.25,.33,6.25,5.77],[6.25,2.72,8.08,2.72],
      [1.58,6.14,1.58,9.53,6.25,9.53,6.25,6.14],[1.58,7.72,6.25,7.72]],[]]
  ];
  letters.forEach(([strokes,loops],i)=>{
    const at=(u,v)=>[(i-1)*.975+(u-4)*.086,9.82-.105*v,shaft+1.809];
    for(const stroke of strokes)for(let j=2;j<stroke.length;j+=2){
      rod(at(stroke[j-2],stroke[j-1]),at(stroke[j],stroke[j+1]),.039,0x383639,6);
    }
    for(const [u,v,w,d] of loops)for(let j=0;j<18;j++){
      const q=k=>at(u+w*Math.cos(k*pi/9),v+d*Math.sin(k*pi/9));
      rod(q(j),q(j+1),.039,0x383639,6);
    }
  });
  // Jointed, tapered granite, with broader shoulders over the title stage.
  box(0,10.965,shaft,3.08,.37,3.08,stone);
  box(0,11.21,shaft,2.77,.13,2.77,white);
  for(let i=0;i<19;i++){
    const a=i/19,b=(i+1)/19,r=.995-a*.432,R=.995-b*.432;
    const y=11.264+15.526*a,Y=11.264+15.526*b;
    for(const sign of sides){
      quad([-r,y,shaft+sign*r],[r,y,shaft+sign*r],[R,Y,shaft+sign*R],[-R,Y,shaft+sign*R],white,.94+.034*Math.cos(i*113));
      quad([sign*r,y,shaft-r],[sign*r,y,shaft+r],[sign*R,Y,shaft+R],[sign*R,Y,shaft-R],beige,.97+.033*Math.cos(i*71));
    }
    box(0,y,shaft,2*r+.006,.012,2*r+.006,stone);
  }
  box(0,26.81,shaft,1.19,.078,1.19,beige);
  box(0,26.906,shaft,1.33,.113,1.33,white);
  box(0,27.399,shaft,.31,.896,.31,grey);
  // A faceted five-pointed red star. The raised centre catches the sun
  // independently from the darker return surfaces and reverse.
  const tip=(j,z)=>{
    const a=j*pi/5,r=j%2?.672:1.568;
    return [r*Math.sin(a),28.432+r*Math.cos(a),shaft+z];
  };
  for(let j=0;j<10;j++){
    for(const sign of sides){
      const a=tip(j,sign*.105),b=tip(j+1,sign*.105),centre=[0,28.432,shaft+sign*.436];
      quad(a,b,centre,centre,j%2?0xc11223:0xa51420);
    }
    quad(tip(j,.105),tip(j+1,.105),tip(j+1,-.105),tip(j,-.105),0x841421);
  }

  const g=new T.BufferGeometry();
  for(const [key,list] of [['position',p],['normal',norm],['color',colour]])g.setAttribute(key,new T.Float32BufferAttribute(list,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
