// Chollima, Mansu Hill. Single static casting in site metres. +X toward the muzzle.
// OSM 1279343685, OpenFreeMap 14/13915/6259. 32 m stone + 14 m bronze.
// Koryo Tours /travel-guide/north-korea-guide-chollima-statue
// Original profile study after Wikimedia Commons images by (stephan) (2604011966),
// John Pavelka (Chollima statue Pyongyang.jpg) and Uri Tours (13205468794).
export function chollimaBronze(T,coarse){
  const root=new T.Group();
  root.name='Chollima';
  const V=T.Vector3,pi=Math.PI;
  const positions=[],normals=[],colors=[],indices=[];
  const shade=new T.Color();
  function merge(g,col,gain=1){
    const base=positions.length/3,p=g.attributes.position,n=g.attributes.normal;
    shade.set(col).multiplyScalar(gain);
    for(let i=0;i<p.count;i++){
      positions.push(p.getX(i),p.getY(i),p.getZ(i));
      normals.push(n.getX(i),n.getY(i),n.getZ(i));
      colors.push(shade.r,shade.g,shade.b);
    }
    if(g.index)for(const k of g.index.array)indices.push(base+k);
    else for(let i=0;i<p.count;i++)indices.push(base+i);
    g.dispose();
  }
  function surface(p,idx,col,gain){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(idx);g.computeVertexNormals();merge(g,col,gain);
  }
  function flush(label,material){
    const g=new T.BufferGeometry();
    for(const [attr,list] of [['position',positions],['normal',normals],['color',colors]]){
      g.setAttribute(attr,new T.Float32BufferAttribute(list,3));list.length=0;
    }
    g.setIndex(indices.slice());indices.length=0;
    const mesh=new T.Mesh(g,material);
    mesh.name=label;mesh.receiveShadow=mesh.castShadow=true;root.add(mesh);
  }
  function block(x,y,z,w,h,d,col,rz=0,ry=0){
    merge(new T.BoxGeometry(w,h,d).rotateZ(rz).rotateY(ry).translate(x,y,z),col);
  }
  const ash=0xc8c2bb,sand=0xd7d2ca,ledge=0xded9d3,shadow=0x928c84;
  // The lower courses have shallow breaks at the buttresses and a projecting rear bay.
  block(.56,.29,0,10.38,.58,7.56,ash);
  block(-5.1,.29,0,2.04,.58,2.57,ash);
  block(.56,1.91,0,9.56,2.66,6.84,sand);
  block(-5.1,1.91,0,1.88,2.66,2.43,sand);
  for(const side of [-1,1]){
    for(const x of [-3.63,4.73])block(x,1.9,side*3.4,1.21,2.72,.47,ash);
    for(let i=-3;i<4;i++)block(i+.56,1.88,side*3.422,.018,2.6,.009,shadow);
    block(.56,1.82,side*3.422,7.6,.022,.012,shadow);
  }
  block(.56,3.28,0,9.95,.19,7.34,shadow);
  block(.56,3.58,0,10.18,.42,7.44,ledge);
  block(-5.11,3.51,0,1.92,.56,2.65,ledge);
  block(.36,4.17,0,8.94,.76,6.02,ash);
  block(.36,4.69,0,9.09,.28,6.3,sand);
  block(0,5.16,0,7.5,.66,4.73,ash);
  block(0,5.63,0,7.19,.28,4.25,ledge);
  // Individually coursed granite, slightly battered on all faces.
  const section=t=>[3.235-.95*t,1.79-.4*t];
  block(0,18.56,0,4.5,25.68,2.73,shadow);
  const count=33;
  for(let i=0;i<count;i++){
    const a=i/count,b=(i+1)/count,y=5.77+25.63*a,h=25.63/count;
    const [w,d]=section(a),[W,D]=section(b);
    for(let j=0;j<4;j++){
      const front=j%2===0,sign=j<2?1:-1,N=front?4:2;
      function point(t,u){
        const x=(w+(W-w)*t),z=(d+(D-d)*t),Y=y+t*h;
        return front?[sign*u*x,Y,sign*z]:[sign*x,Y,-sign*u*z];
      }
      const joints=[-1,...Array.from({length:N-(i%2===0?1:0)},(_,k)=>(k+(i%2?.5:1))*2/N-1),1];
      for(let k=1;k<joints.length;k++){
        const l=joints[k-1],r=joints[k],p=[];
        for(const [u,t] of [[l,0],[r,0],[r,1],[l,1],[l+.005,.02],[r-.005,.02],[r-.005,.98],[l+.005,.98]]){
          const v=point(t,u);
          if(p.length<12)v[front?2:0]-=.015*sign;
          p.push(...v);
        }
        surface(p,[0,1,5,0,5,4,1,2,6,1,6,5,2,3,6,3,7,6,3,0,4,3,4,7,4,5,6,4,6,7],sand,.94+.045*Math.sin(38*i+13*k+8*j));
      }
    }
  }
  block(0,31.47,0,4.91,.14,3.03,shadow);
  block(0,31.65,0,5.26,.22,3.31,ash);
  block(0,31.88,0,5.79,.24,3.64,ledge);
  flush('Granite',new T.MeshLambertMaterial({vertexColors:true}));

  // Bronze profiles use a transported oval normal to each curve. The
  // fourth ordinate is profile depth in the XY plane, the fifth lateral.
  const patina=0x55483c,shadeMetal=0x382e28,high=0x76614c,mid=0x665643;
  function sweep(col,rows,n=coarse?10:14,res=3){
    const p=[],idx=[],m=(rows.length-1)*res;
    const curve=new T.CatmullRomCurve3(rows.map(([x,y,z])=>new V(x,y,z)));
    const radius=new T.SplineCurve(rows.map(([,,,r,w=r])=>new T.Vector2(r,w)));
    let side=new V(0,0,1);
    for(let j=0;j<=m;j++){
      const t=j/m,center=curve.getPoint(t),tangent=curve.getTangent(t),r=radius.getPoint(t);
      if(Math.abs(tangent.dot(side))>.999)side.set(0,1,0);
      const up=side.clone().cross(tangent).normalize();
      side=tangent.clone().cross(up).normalize();
      for(let i=0;i<n;i++){
        const theta=i*2*pi/n,v=center.clone()
          .addScaledVector(up,Math.max(.003,r.x)*Math.cos(theta))
          .addScaledVector(side,Math.max(.003,r.y)*Math.sin(theta));
        p.push(v.x,v.y,v.z);
        const a=j*n+i,b=j*n+(i+1)%n;
        if(j<m)idx.push(a,b,b+n,a,b+n,a+n);
      }
    }
    for(let i=1,k=m*n;i<n-1;i++)idx.push(0,i+1,i,k,k+i,k+i+1);
    surface(p,idx,col);
  }
  function swell(col,x,y,z,a,b,c,rz=0,ry=0){
    merge(new T.SphereGeometry(1,coarse?12:18,coarse?8:12)
      .scale(a,b,c).rotateZ(rz).rotateY(ry).translate(x,y,z),col);
  }
  const line=(col,w,...pts)=>sweep(col,pts.map(row=>[...row,w]),7,2);
  // Broad bronze bed, casting ribs and the windswept cloud under the rear hooves.
  block(0,.075,0,5.52,.15,3.48,shadeMetal);
  sweep(shadeMetal,[[-2.66,.2,0,.13,.75],[-1.88,.32,0,.29,1.44],[-.72,.45,0,.45,1.58],
    [.09,.55,0,.51,1.51],[1.34,.34,0,.31,1.32],[2.58,.22,0,.09,.56]]);
  for(let j=-4;j<=4;j++){
    const z=j*.29,y=.55-.02*j*j;
    sweep(j%2?patina:mid,[[-2.6,y+.19,z,.035],[-1.55,y+.22,z,.17],[-.2,y+.35,z,.19],[1.22,y+.18,z,.18],[2.43,y,z,.035]],8,2);
  }

  // Croup, barrel and deep chest meet the upward curve of the neck.
  sweep(patina,[[-4.56,4.02,0,.22,.4],[-4.15,4.01,0,1,1.06],[-3.39,4.2,0,1.36,1.47],
    [-2.23,4.72,0,1.47,1.5],[-1.11,5.17,0,1.39,1.39],[.23,5.69,0,1.67,1.52],
    [1.45,6.16,0,1.72,1.57],[2.43,6.55,0,1.52,1.49],[3.09,6.86,0,1.09,1.14],[3.66,7.21,0,.2,.42]],24,4);
  sweep(patina,[[1.28,6.76,0,1,1.15],[2.05,7.38,0,1.57,1.35],[2.95,8.38,0,1.36,1.07],
    [3.74,9.59,0,1.09,.84],[4.49,10.26,0,.85,.65],[5.17,10.5,0,.47,.52]],22);
  for(const s of [-1,1]){
    swell(mid,-3.18,3.59,s*.88,1.39,.89,.87,-.68);
    swell(mid,2.36,6.7,s*.85,1.54,.94,.79,.98);
    sweep(mid,[[2.2,6.29,s*1.48,.06],[2.8,7.88,s*1.12,.24,.21],[3.6,8.87,s*.92,.23,.12],[4.69,9.78,s*.57,.05]]);
    sweep(high,[[-3.91,4.63,s*1.18,.02],[-3.48,4.36,s*1.52,.095],[-2.8,3.51,s*1.62,.12],[-2.38,3.35,s*1.31,.01]],8);
    // Folded hocks, fetlocks and square-toed hooves.
    const delta=s<0?0:.88;
    sweep(patina,[[-3.19,3.62,s*.95,.75],[-2.39+delta*.4,2.99,s*1.06,.79,.58],
      [-1.59+delta*.52,2.35,s*1.14,.56,.45],[-1.41+delta*.64,1.88,s*1.05,.43,.35],
      [-1.84+delta,1.02,s*.96,.34,.33],[-1.63+delta,.72,s*.92,.29,.32]]);
    sweep(mid,[[-1.98+delta,1.06,s*.96,.21],[-1.39+delta,.88,s*.91,.26],[-.12+delta,.88,s*.89,.19],
      [.14+delta,1.14,s*.84,.25],[.54+delta,1.26,s*.83,.19]]);
    sweep(shadeMetal,[[.48+delta,1.23,s*.83,.21,.18],[.69+delta,1.37,s*.83,.31,.27],[.94+delta,1.51,s*.83,.36,.31]],10);
    // The two forelegs are in different phases of the leap.
    const z=s*.86;
    if(s<0){
      sweep(mid,[[2.72,6.31,z,.7],[3.42,6.12,z,.6,.54],[4.23,6.49,z,.42],[4.87,6.77,z,.36],
        [5.17,6.54,z,.32],[4.97,5.98,z,.22],[4.67,5.16,z,.19],[4.79,4.81,z,.23]]);
      sweep(shadeMetal,[[4.74,4.92,z,.22],[4.71,4.64,z,.3],[4.65,4.37,z,.34,.29]]);
    }else{
      sweep(mid,[[2.72,6.24,z,.76],[3.77,6.16,z,.58],[5.31,6.58,z,.32],[5.83,6.67,z,.35],
        [6.24,6.42,z,.24],[7.36,5.65,z,.19],[7.66,5.36,z,.24],[7.56,5.09,z,.19]]);
      sweep(shadeMetal,[[7.61,5.26,z,.18],[7.49,5.02,z,.33,.29],[7.35,4.78,z,.36,.33]]);
    }
  }
  // Angular cheek bones, high poll, flared nostrils, bit and reins.
  sweep(mid,[[4.41,10.27,0,.4],[4.93,10.2,0,.84,.68],[5.49,10.23,0,.89,.72],
    [6.02,10.18,0,.64,.55],[6.59,9.92,0,.46,.43],[7.08,9.65,0,.47,.48],[7.31,9.54,0,.34,.36]]);
  swell(patina,6.67,9.41,0,.73,.25,.43,-.41);
  for(const s of [-1,1]){
    swell(patina,5.24,9.91,s*.45,.71,.64,.36,-.17);
    swell(shadeMetal,5.92,10.32,s*.57,.16,.105,.08,.17);
    line(high,.064,[5.68,10.4,s*.64],[5.94,10.51,s*.61],[6.14,10.39,s*.51]);
    swell(high,7,9.79,s*.38,.3,.22,.17,-.21);
    swell(shadeMetal,7.13,9.81,s*.501,.163,.088,.074,.32);
    sweep(mid,[[5.07,10.8,s*.32,.17],[5.16,11.18,s*.37,.185,.115],[5.32,11.62,s*.45,.008]]);
    line(shadeMetal,.06,[5.28,10.91,s*.43],[5.69,10.22,s*.72],[6.39,9.45,s*.48],[6.91,9.35,s*.45]);
    line(high,.056,[6.63,10.4,s*.14],[6.72,9.87,s*.46],[6.51,9.32,s*.43]);
    line(shadeMetal,.051,[6.55,9.36,s*.52],[5.48,8.74,s*.92],[4.21,8.74,s*1.14],[2.72,9.31,s*.81],[1.55,9.81,s*.54]);
  }
  // Strands swept across the crest and away from the haunch.
  for(let i=0;i<12;i++){
    const t=i/11,x=5.28-3.06*t,y=10.83-2.59*t*t,z=.28*Math.sin(i*4);
    sweep(i%2?mid:patina,[[x,y-.26,z,.24],[x-.45,y+.29,z,.36,.39],
      [x-1.18,y+.43,z-.14,.28,.35],[x-1.73,y+.23,z,.19],[x-2.24,y+.36,z,.015]],9);
  }
  for(let i=-5;i<=5;i++){
    const z=.139*i,d=.42*Math.sin(i*13),t=i/6;
    sweep(i%2?patina:mid,[[-3.82,4.42,z,.22],[-4.68,4.21+t*.28,z,.38],[-5.51,3.47+t*.41,z+.12,.33],
      [-6.31,3.76+d,z,.26],[-7.19,3.68-t*.43,z-.19,.21],[-8.1+.33*Math.abs(t),3.12+d,z,.013]],8);
  }

  // Paired wings, layered primaries and the short overlapping coverts.
  for(const s of [-1,1]){
    const z=s*1.13;
    sweep(patina,[[1.98,6.64,z,.36],[.78,6.68,z*1.3,.65,.43],[-.56,6.27,z*1.63,.9,.41],
      [-1.94,6.36,z*2.3,1.16,.36],[-3.28,6.97,z*2.7,1.27,.26],[-4.79,7.07,z*3.1,.21,.13]]);
    for(let layer=0;layer<3;layer++){
      const length=[1,.65,.35][layer],n=10+layer*2;
      for(let i=0;i<n;i++){
        const t=i/(n-1),x=-1.66+layer*.91+t*.52,y=7.34-2.03*t-.14*layer;
        const reach=(6.08-.89*t-.43*Math.cos(2*pi*t))*length;
        const rise=(3.35-3.45*t)*length;
        const r=.267-.037*layer,o=z*(2.01+.13*layer+.39*t);
        sweep(i%3?mid:patina,[[x+.53,y-.31,o*.85,.09],[x,y,o,r,.18],[x-reach*.36,y+rise*.29,o*1.31,r+.086,.18],
          [x-reach*.78,y+rise*.72,o*1.64,r*.93,.123],[x-reach,y+rise,o*1.85,.012,.016]],8,2);
      }
    }
  }
  // The worker raises a letter. The second rider carries a sheaf.
  function portrait(x,y,z,a,scarf){
    function P(u,v,w){return [x+a*u,y+a*v,z+a*w]}
    function relief(col,u,v,w,r,t,b,angle=0){swell(col,...P(u,v,w),a*r,a*t,a*b,angle)}
    relief(mid,0,0,0,.465,.556,.408,-.09);
    relief(mid,.2,-.164,0,.343,.359,.351,-.34);
    relief(patina,.51,-.009,0,.127,.107,.078,-.61);
    relief(mid,.438,.07,0,.093,.183,.086,.33);
    relief(shadeMetal,.517,-.224,0,.039,.023,.163);
    relief(patina,-.096,.239,0,.499,.438,.455,-.09);
    for(const s of [-1,1]){
      relief(mid,-.092,-.034,s*.386,.098,.166,.059,-.19);
      relief(shadeMetal,.404,.093,s*.182,.042,.037,.099);
      relief(high,.38,.167,s*.17,.073,.047,.14);
      relief(mid,.359,-.066,s*.189,.105,.119,.091);
      for(let j=0;j<4;j++){
        const t=j*.068;
        line(shadeMetal,.038,P(.317,.407+t,s*.16),P(-.12,.361+t,s*(.432-t)),P(-.452,.051+t,s*.23));
      }
    }
    if(scarf){
      relief(mid,-.14,.34,0,.5,.336,.491);
      relief(patina,-.57,.07,0,.27,.26,.24);
      for(const side of [-1,1])sweep(mid,[[...P(-.5,.09,0),.133],[...P(-1,.08,side*.26),.166,.094],
        [...P(-1.46,-.14,side*.32),.126],[...P(-1.98,-.024,side*.41),.018]]);
    }
  }
  for(const s of [-1,1]){
    // Seated thighs and split trouser hems remain visible ahead of the wings.
    sweep(patina,[[.13,7.61,s*.32,.51],[.87,7.36,s*.92,.45],[1.73,7.04,s*1.45,.42],
      [1.83,6.79,s*1.6,.37],[1.39,5.88,s*1.57,.32],[1.16,5.58,s*1.52,.26]]);
    swell(shadeMetal,1.41,5.51,s*1.53,.51,.204,.229,.12);
    sweep(mid,[[-1.89,6.53,s*.36,.46],[-1.26,6.27,s*1.03,.43],[-.48,5.72,s*1.51,.35],
      [-.62,5.11,s*1.55,.24],[-1.2,4.43,s*1.4,.21]]);
    swell(shadeMetal,-.99,4.31,s*1.44,.4,.172,.203,.09);
  }
  sweep(patina,[[.13,7.21,0,.61,.82],[.04,7.82,0,.58,.69],[.18,8.73,0,.46,.65],
    [.36,9.44,0,.594,.86],[.53,10.03,0,.57,1.02],[.61,10.29,0,.418,.721],[.67,10.75,0,.3,.33]]);
  portrait(.81,11.18,0,1,false);
  for(const s of [-1,1]){
    line(mid,.105,[.88,10.46,s*.24],[.98,10.04,s*.56],[.79,9.27,s*.13]);
    line(mid,.073,[.49,8.29,s*.49],[.61,8.51,s*.28],[.68,8.68,0]);
    // Ruffled fabric caught in the wind behind the work jacket.
    sweep(mid,[[.21,8.36,s*.55,.2],[-.52,8.15,s*.64,.214],[-1.11,8.23,s*.71,.049]]);
  }
  sweep(mid,[[.41,10.04,.7,.364],[.78,9.81,1,.35],[1.21,9.38,1.21,.266],[1.58,9.54,.91,.192],[1.71,9.79,.52,.137]]);
  swell(mid,1.7,9.81,.46,.22,.18,.14);
  sweep(mid,[[.47,10.08,-.72,.404],[.26,10.63,-1,.34],[.12,11.31,-1.13,.286],
    [.12,11.74,-1.19,.231],[.05,12.66,-1.38,.16],[.12,12.93,-1.41,.13]]);
  swell(mid,.09,13.04,-1.39,.242,.255,.18);
  for(let i=0;i<4;i++)swell(high,-.093+i*.104,13.11,-1.54,.061,.127,.066,.14);
  block(.196,13.53,-1.41,1.16,.811,.092,mid,-.102,.16);
  line(high,.027,[-.37,13.96,-1.36],[.129,13.49,-1.46],[.786,13.86,-1.55]);
  sweep(patina,[[-1.94,6.26,.09,.68,.87],[-1.86,7.1,.06,.62,.74],[-1.63,8.16,.06,.43,.594],
    [-1.47,8.88,.04,.539,.719],[-1.37,9.29,.04,.48,.82],[-1.31,9.62,.04,.266,.29],[-1.22,9.98,.04,.23,.26]]);
  portrait(-1.13,10.33,.04,.932,true);
  for(let j=-3;j<=3;j++){
    const z=j*.223;
    sweep(j%2?mid:patina,[[-1.89,7.87,z,.172],[-2.46,7.55,z,.245],[-3.16,7.36,z,.238],
      [-3.86,7.51,z,.119],[-4.32,7.53+.33*Math.cos(j),z,.031]],8);
  }
  sweep(mid,[[-1.47,9.25,-.56,.291],[-1.88,8.79,-.95,.278],[-2.03,8.16,-.96,.217],[-1.53,8.27,-1.06,.196],[-1.06,8.44,-.92,.135]]);
  swell(mid,-.96,8.49,-.87,.216,.136,.147);
  sweep(mid,[[-1.32,9.29,.61,.322],[-.96,8.71,.84,.274],[-.66,8.44,.87,.227],[-.18,8.69,.71,.168],[.12,8.84,.61,.13]]);
  swell(mid,.14,8.86,.61,.178,.127,.11);
  for(let j=-5;j<=5;j++){
    const t=j/5,z=-.75+t*.33;
    line(mid,.043,[-.53,7.84,z],[-1.28,8.43,z],[-2.08,9.09,z],[-2.88,9.48+t*.49,z]);
    sweep(j%2?high:mid,[[-2.47,9.39+t*.21,z,.057],[-2.99,9.51+t*.48,z,.102],[-3.66,9.43+t*.65,z,.045],[-3.94,9.31+t*.67,z,.012]],7,2);
  }
  flush('Cast bronze',new T.MeshPhongMaterial({vertexColors:true,specular:0x67594b,shininess:17,side:T.DoubleSide}));
  root.children[1].position.y=32;
  return root;
}
