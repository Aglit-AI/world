// Pubyok Pavilion, Moran Hill. OpenStreetMap way 408251212.
// AKS E0071268 plan, interior, eave and ceiling studies. Front and colours
// estimated from KFA España, Mirador Pubyok (2022). Dimensions in metres.
export const anchor=[801.1,-1036.7];
const yaw=-1.897,C=Math.cos(yaw),S=Math.sin(yaw);
export function covers(e,n){
  const x=e-anchor[0],z=n-anchor[1];
  return Math.abs(C*x-S*z)<10.59&&Math.abs(S*x+C*z)<8.05;
}
export function build(T,coarse){
  const [e,s]=anchor,root=new T.Group(),blocks=[],rings=[],sides=[-1,1];
  root.position.set(e,0,s);
  root.rotation.y=yaw;
  root.name='Pubyok Pavilion';
  const world=(x,z)=>[e+C*x+S*z,s+C*z-S*x];
  const p=[],rgb=[],norm=[],idx=[],tone=new T.Color(),V=T.Vector3;
  function add(g,col,gain=1){
    const k=p.length/3,P=g.attributes.position,N=g.attributes.normal;
    tone.set(col).multiplyScalar(gain);
    for(let i=0;i<P.count;i++){
      p.push(P.getX(i),P.getY(i),P.getZ(i));norm.push(N.getX(i),N.getY(i),N.getZ(i));
      rgb.push(tone.r,tone.g,tone.b);
    }
    if(g.index)for(const a of g.index.array)idx.push(k+a);
    else for(let j=0;j<P.count;j++)idx.push(k+j);
    g.dispose();
  }
  function box(x,y,z,w,h,d,col,gain=1){
    add(new T.BoxGeometry(w,h,d).translate(x,y,z),col,gain);
  }
  function panel(a,b,c,d,col,gain=1){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(g,col,gain);
  }
  function beam(a,b,r,col,n=6){
    const A=new V(...a),B=new V(...b),mid=A.clone().lerp(B,.5);
    const g=new T.CylinderGeometry(r,r,A.distanceTo(B)+.006,n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),B.sub(A).normalize()));
    add(g.translate(mid.x,mid.y,mid.z),col);
  }

  const red=0x9e3927,ochre=0xd49f58,jade=0x285c4e,mint=0x75a691,blue=0x305274;
  const white=0xe9dfc9,base=0xb4a99a,cap=0xcac2b4,tile=0x32353a,wood=0x714230;
  function solid(x,z,w,d,lo,hi){blocks.push([...world(x,z),w,d,yaw,lo,hi])}
  function ring(x,z,X,Z){rings.push([[-X,-Z],[X,-Z],[X,Z],[-X,Z]].map(([a,b])=>world(x+a,z+b)))}
  function bracket(x,z,y){
    for(let k=0;k<3;k++){
      const w=.46+.237*k,d=.43+.26*k,b=y+k*.143;
      box(x,b,z,w,.137,.146,k===1?red:jade);
      box(x,b+.053,z,.145,.139,d,k===1?blue:jade);
      for(const side of sides){
        box(x+side*(w/2-.043),b,z,.086,.14,.155,mint);
        box(x,b+.048,z+side*(d/2-.047),.152,.14,.095,mint);
        box(x,b+.048,z+side*d/2,.08,.09,.016,ochre);
      }
    }
  }
  // Hip-and-gable roof with bowed eaves, raised arrises, exposed rafters
  // and a short vertical triangular tympanum.
  function roof(X,Z,y,rise){
    const inset=Z*.62;
    const edge=t=>X-inset*Math.min(1,t*1.71);
    const up=(u,t)=>y+rise*Math.max(0,t)**1.65+(.155+.418*(1-t))*u**4;
    const point=(u,t,side,v=0)=>[u*edge(t),up(u,t)+v,Z*side*(1-t)];
    const n=2*Math.round(X/(coarse?.36:.265)),m=12;
    for(const side of sides){
      for(let i=0;i<n;i++){
        const a=i*2/n-1,b=(i+1)*2/n-1;
        for(let j=0;j<m;j++){
          const t=j/m,T=(j+1)/m,A=point(a,t,side),B=point(b,t,side),D=point(a,T,side);
          panel(A,B,point(b,T,side),D,tile,1+.049*Math.sin(i*13+j));
          panel(point(a,t,side,-.17),point(b,t,side,-.17),point(b,T,side,-.17),point(a,T,side,-.17),jade);
          beam(A,D,.057,0x55555b);
          if(j<m*.35&&i%2===0)beam(point(a,t,side,-.228),point(a,T,side,-.228),.073,wood);
        }
        panel(point(a,0,side),point(b,0,side),point(b,0,side,-.188),point(a,0,side,-.188),tile);
        beam(point(a,0,side,-.17),point(b,0,side,-.17),.058,mint);
        beam(point(a,0,side),point(a,-.012,side),.067,0x646168,8);
        if(i%2===0)beam(point(a,0,side,-.228),point(a,-.009,side,-.228),.077,white);
      }
      for(let j=0;j<m;j++){
        const lo=j/m,hi=(j+1)/m,A=point(side,lo,1),B=point(side,hi,1);
        for(const k of sides)beam(point(side,lo,k,.081),point(side,hi,k,.081),.118,tile,8);
        const axis=a=>[a[0],a[1],0];
        for(const k of sides){
          const a=point(side,lo,k),b=point(side,hi,k);
          if(j<7){
            panel(a,b,axis(B),axis(A),tile);
            for(let i=1;i<Math.ceil(Z/.25);i++){
              const z=k*i*.25;
              if(Math.abs(z)<Math.abs(b[2]))beam([a[0],a[1],z],[b[0],b[1],z],.06,0x515357);
            }
          }else{
            const baseY=up(1,7/m)-.09;
            panel(a,b,[b[0],baseY,b[2]],[a[0],baseY,a[2]],red);
            beam([a[0]+side*.03,a[1]-.18,a[2]],[b[0]+side*.03,b[1]-.18,b[2]],.081,jade);
          }
        }
      }
      for(let i=0;i<5;i++)for(let j=0;j<6;j++){
        const u=(i+.5)/5,t=(j+.5)/6,w=edge(t);
        solid((u*2-1)*w,Z*side*(1-t),2*w/5,Z/6,up(2*u-1,j/6)-.22,up(2*u-1,(j+1)/6)+.11);
      }
    }
    for(let i=-12;i<12;i++){
      const ridge=(k,v)=>[edge(1)*k/12,up(k/12,1)+.33*(k/12)**8+v,0];
      beam(ridge(i,.09),ridge(i+1,.09),.194,tile,8);
      beam(ridge(i,.284),ridge(i+1,.284),.077,0x656568,8);
    }
  }

  // Low ashlar platform, broad treads on the approach and dressed slabs.
  ring(0,0,10.19,7.75);
  box(0,-.31,0,17.5,1.04,10.42,base);
  solid(0,0,17.5,10.42,-Infinity,.31);
  for(let i=0;i<18;i++)for(let j=0;j<11;j++){
    const x=(i-8.5)*.982,z=(j-5)*.96;
    box(x,.25,z,.974,.12,.952,cap,.915+.068*Math.sin(127*i+43*j));
  }
  box(0,-.13,5.57,16.64,.566,.59,cap);
  solid(0,5.57,16.64,.59,-Infinity,.153);
  for(let i=0;i<16;i++)for(let j=0;j<6;j++){
    box((i-7.5)*1.044,-.042,6.267+j*.825,1.039,.138,.82,0xb7ac9a,.967+.04*Math.sin(52*i+71*j));
  }
  // Five bays with wider centre, three deep. Sixteen perimeter posts
  // leave the stone floor clear. Turned shafts with gentle entasis.
  const cols=[-7.29,-4.55,-1.64,1.64,4.55,7.29],rows=[-3.84,-1.36,1.36,3.84];
  for(const x of cols)for(const z of rows){
    if(Math.abs(x)<7&&Math.abs(z)<3)continue;
    box(x,.378,z,.619,.143,.619,base);
    add(new T.CylinderGeometry(.279,.306,.14,10).translate(x,.50,z),cap);
    const curve=[[.208,.55],[.227,1.46],[.205,2.54],[.181,3.77]];
    add(new T.LatheGeometry(curve.map(([r,y])=>new T.Vector2(r,y)),coarse?10:16).translate(x,0,z),red);
    solid(x,z,.468,.468,.31,4.3);
    for(const [y,r,c] of [[3.404,.191,mint],[3.478,.19,blue],[3.55,.193,ochre],[3.62,.192,jade]]){
      beam([x,y-.037,z],[x,y+.037,z],r,c,12);
    }
    bracket(x,z,3.676);
    for(const k of sides){
      if(Math.abs(z)>3){
        beam([x,3.62,z],[x,4.06,z+.77*k],.083,jade);
        box(x,3.94,z+.48*k,.204,.175,.19,red);
      }
      if(Math.abs(x)>7){
        beam([x,3.62,z],[x+.77*k,4.06,z],.083,jade);
        box(x+.48*k,3.94,z,.19,.175,.204,red);
      }
    }
  }
  // Exposed roof frame. The transverse ties carry the three upper purlins.
  for(const x of cols){
    box(x,4.19,0,.32,.34,9.58,jade);
    box(x,4.04,0,.335,.054,9.6,ochre);
    if(Math.abs(x)>7)continue;
    for(const k of sides){
      box(x,4.81,k*2.39,.27,.99,.29,red);
      box(x,4.48,k*2.39,.35,.24,.71,jade);
      for(let j=0;j<9;j++){
        box(x,4.196,k*(2.63+.128*j),.325,.313,.079,[mint,red,white,blue,ochre][j%5]);
      }
    }
    box(x,5.24,0,.29,.29,5.64,jade);
    box(x,5.94,0,.24,1.35,.24,red);
    for(const k of sides)beam([x,5.39,k*1.4],[x,6.38,0],.113,jade);
  }
  for(const k of sides){
    for(const [y,z,w,r,c] of [[3.85,3.84,15.55,.15,red],[4.26,4.32,16.55,.151,jade],[5.38,2.39,12.48,.148,jade]]){
      beam([-w/2,y,k*z],[w/2,y,k*z],r,c,10);
    }
    box(0,4.005,k*3.84,14.7,.08,.293,mint);
    for(let i=0;i<5;i++){
      const m=(cols[i]+cols[i+1])/2;
      for(const d of sides)for(let j=0;j<6;j++){
        const x=m+d*(.644+.09*j);
        box(x,3.85,k*3.84,.078,.25,.265,[ochre,mint,jade,blue,white,red][j]);
      }
      box(m,4.048,k*3.84,.297,.198,.331,red);
      box(m,4.14,k*3.84,.589,.098,.346,jade);
    }
    // Low stone seating visible along the short edges.
    box(7.29*k,.672,0,.44,.144,7.61,base);
    solid(7.29*k,0,.44,7.61,.31,.744);
    for(const z of [-2.64,0,2.64])box(k*7.29,.463,z,.32,.295,.31,cap);
  }
  beam([-5.79,6.655,0],[5.79,6.655,0],.16,jade,12);
  roof(10.19,7.75,4.36,2.93);

  // Wide exposed rafters between the purlins. The front board reads
  // 浮碧樓 from right to left, as in the AKS facade photograph.
  for(let i=-13;i<=13;i++)for(const k of sides){
    const x=i*.395;
    beam([x,6.893,0],[x,5.648,2.39*k],.125,jade,8);
    beam([x,5.648,2.39*k],[x,4.644,4.32*k],.125,jade,8);
    beam([x,4.644,4.32*k],[x,4.15,7.29*k],.116,wood,8);
    beam([x,5.648,2.39*k],[x,5.514,2.647*k],.13,mint,8);
  }
  box(0,3.738,4.584,2.49,.885,.113,wood);
  box(0,3.738,4.649,2.364,.782,.04,0x28251d);
  for(const k of sides){
    box(k*.77,4.082,4.449,.089,.41,.264,wood);
    box(0,3.738+k*.399,4.668,2.39,.026,.032,ochre);
    box(k*1.18,3.738,4.668,.026,.811,.032,ochre);
  }
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=256;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle='#24221b';
      ctx.fillRect(0,0,768,256);
      ctx.fillStyle='#f2e7d0';
      ctx.font='bold 209px "Kaiti SC", "AppleMyungjo", "Noto Serif CJK KR", serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      [...'樓碧浮'].forEach((letter,i)=>ctx.fillText(letter,141+i*243,136));
      const map=new T.CanvasTexture(canvas);
      if(T.SRGBColorSpace)map.colorSpace=T.SRGBColorSpace;
      const sign=new T.Mesh(new T.PlaneGeometry(2.318,.758),new T.MeshLambertMaterial({map}));
      sign.position.set(0,3.738,4.677);root.add(sign);
    }
  }
  const g=new T.BufferGeometry();
  for(const [key,values] of [['position',p],['normal',norm],['color',rgb]]){
    g.setAttribute(key,new T.Float32BufferAttribute(values,3));values.length=0;
  }
  g.setIndex(idx.slice());idx.length=0;
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));

  mesh.name='Open hall';root.add(mesh);
  return {root,blocks,rings};
}
