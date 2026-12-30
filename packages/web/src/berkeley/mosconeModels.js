import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Both works sit directly on the plaza. No runtime texture, light, reflection
// pass or animation. Each local mesh includes its own baked steel highlights.
const {sin,cos,PI}=Math,tau=PI*2;
const lerp=(a,b,t)=>a+(b-a)*t;

function geneses(g,w){
  // USGS CA_SanFrancisco_1_B23. The inner arc fits 4.44 m radius,
  // with the centre 4.64 m above grade. The lower arm ends in a flat
  // cut and the high end stops almost two metres left of the axis.
  const r=w.width/2,z=w.depth/2,cy=4.64,cutHeight=2.85;
  const start=PI-Math.asin((w.height-cy)/r);
  const end=tau-Math.asin((cy-cutHeight)/r);
  const steps=96;
  // Distance into the edge, depth, material of the following strip.
  const rim=[
    [0,-.96,0x919da5],[0,.96,0xe7ebec],[.055,1,0xb1bac2],
    [.61,1,0x9ba4a9],[.83,1,0x79756d],[.95,.992,0x574d42],
    [1,.958,0x8a7c6b],[1,-.958,0x534d46],[.95,-.992,0x777670],
    [.83,-1,0xa1a8ac],[.055,-1,0xe1e6e9]
  ];
  function station(t){
    const a=lerp(start,end,t);
    const stria=.009*sin(a*53)+.006*cos(a*97)+.003*sin(a*139);
    return rim.map(([f,d])=>{
      const radius=lerp(r,4.44,f)-stria*f**5;
      // Vary the angle across the last section so the short end is level.
      const angle=a+(tau-Math.asin((cy-cutHeight)/radius)-end)*t**6;
      const x=radius*cos(angle),y=cy+radius*sin(angle);
      return [x,y<.05?Math.min(y,g.grade(x,z*d)-.045):y,z*d];
    });
  }
  const rings=g.path(steps+1,(_,i)=>station(i/steps));
  // Each rolled section keeps its sharp plane changes. The small changes of
  // tone on the broad faces suggest reflections of the glazing across Howard.
  for(let j=0;j<rim.length;j++){
    const next=(j+1)%rim.length;
    const first=g.rgb.length;
    g.grid(steps,1,(u,v)=>rings[Math.round(u*steps)][v?next:j],rim[j][2]);
    for(let i=0;i<=steps;i++){
      const a=lerp(start,end,i/steps);
      const light=.8+.17*sin(a*2+.65)+.26*cos(a*3.5)**10+.06*Math.max(0,sin(a));
      for(let k=0;k<6;k++)g.rgb[first+i*6+k]*=light;
    }
  }
  for(const i of [0,steps]){
    const ring=rings[i],k=ring[0],l=ring[6];
    const mid=k.map((v,j)=>lerp(v,l[j],.5));
    for(let j=0;j<ring.length;j++){
      const a=ring[j],b=ring[(j+1)%ring.length];
      g.face(i?[mid,b,a]:[mid,a,b],j===0?0x9b9589:0x756d64);
    }
  }
  // Narrow joints across the faces of the rolled plates, inset from the lip.
  for(const i of [12,28,44,60,76,88]){
    const a=station((i-.021)/steps),b=station((i+.021)/steps);
    for(const [lo,hi,sign] of [[2,4,1],[9,10,-1]]){
      const lift=([x,y,z])=>[x,y,z+.002*sign];
      g.face([a[lo],b[lo],b[hi],a[hi]].map(lift),0x697279);
    }
  }
  // Bound short sections separately to leave the opening traversable.
  for(let i=0;i<steps;i+=4){
    const points=rings.slice(i,i+5).flatMap(p=>[p[0],p[6]]);
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const left=Math.min(...xs),right=Math.max(...xs),lo=Math.min(...ys);
    g.contact((left+right)/2,0,right-left,w.depth,Math.max(...ys),0,lo<.06?-Infinity:lo);
  }
}

function node(g,w){
  // One steel shoot. Each row gives a centre and radius in metres. The axis
  // changes direction in depth as well as in the plane of the street view.
  const rows=[
    [0,-.07,0,.6096],[0,.13,0,.6096],[-.03,.53,.03,.608],
    [-.08,1.39,.08,.602],[.02,2.58,.14,.582],[.47,3.83,.03,.553],
    [.48,4.51,-.12,.522],[-.12,5.64,-.65,.483],[-.24,6.76,-.93,.451],
    [.19,7.83,-1.48,.43],[1.21,8.74,-1.74,.399],[1.53,9.35,-1.85,.38],
    [1.38,10.27,-1.49,.36],[1.7,11.47,-1.22,.345],[2.55,12.88,-.81,.319],
    [2.69,13.73,-.32,.302],[1.96,14.54,.06,.287],[1.63,15.93,.22,.27],
    [.81,16.51,.91,.249],[.42,17.41,1.71,.226],[.46,18.26,2.06,.202],
    [-.33,19.14,1.97,.175],[-1.42,19.84,1.25,.154],[-1.63,20.79,.75,.144],
    [-2.17,21.54,.78,.134],[-2.84,22,.92,.118],[-2.96,22.54,.66,.11],
    [-2.32,23.41,.03,.097],[-2.18,24.38,.07,.083],[-1.43,25.12,-.13,.074],
    [-1.27,25.68,-.34,.064],[-1.37,26.31,-.32,.053],[-.75,27.12,.04,.043],
    [-.5,28.17,.11,.032],[-.08,28.96,-.06,.023],[-.23,29.77,-.2,.016],
    [.04,30.44,-.24,.01],[.13,w.estimatedHeight,-.21,.00635]
  ];
  const curve=new T.CatmullRomCurve3(rows.map(([x,y,z])=>new T.Vector3(x,y,z)));
  const hand=new T.Vector3(0,0,1),side=new T.Vector3();
  const sides=16,steps=(rows.length-1)*3;
  // Transport the radial frame along the bends. Vertices shared across
  // successive rings keep the polished surface continuous at the elbows.
  const first=g.vertices.length/3;
  for(let i=0;i<=steps;i++){
    const t=i/steps,p=curve.getPoint(t),axis=curve.getTangent(t);
    side.crossVectors(axis,hand).normalize();
    hand.crossVectors(side,axis).normalize();
    const k=Math.min(rows.length-2,Math.floor(i/3));
    const r=lerp(rows[k][3],rows[k+1][3],i/3-k);
    for(let j=0;j<sides;j++){
      const a=j*tau/sides,c=cos(a),s=sin(a);
      const dx=c*side.x+s*hand.x,dy=c*side.y+s*hand.y,dz=c*side.z+s*hand.z;
      const sky=.5+.5*dy,glint=Math.max(0,dz*.87-dx*.49)**12;
      const light=.61+.55*sky+.56*glint+.21*cos(5*a+.36*p.y);
      g.vertex(p.x+r*dx,p.y+r*dy,p.z+r*dz);
      // vertex already reserved a colour for this exact position.
      const at=g.rgb.length-3;
      g.rgb[at]=.49*light;
      g.rgb[at+1]=.52*light;
      g.rgb[at+2]=.51*light+.105*sky;
      if(i){
        const x=first+i*sides+j,y=first+i*sides+(j+1)%sides;
        g.indices.push(x-sides,x,y,y,y-sides,x-sides);
      }
    }
  }
  const tip=first+steps*sides;
  for(let j=1;j<sides-1;j++)g.indices.push(tip,tip+j+1,tip+j);
  g.post(-.03,.06,.64,2.65);
  g.post(.32,-.09,.62,5.18,2.65);
}

// Six related open cages, estimated from the SF Planning view and
// Kenneth Baker's 2003 account. Local +Z looks out to Howard Street.
function foundryTread(x,z,work,ground,parent,store,offset){
  const g=sculpture(x,z,ground,store,offset),uv=[];
  g.frame(0,0,work.yaw);
  // The existing Howard arcade owns its stone dais. Never add another.
  const radius=.154,flat=radius*Math.sqrt(3)/2;
  const low=.48+flat,high=low+2.16,mid=high+flat;
  const colors=[0xbcc4c7,0xf2f2eb,0xd6d7ce,0x9ca6ae,0x818d93,0xbcc6cc];
  function member(a,b){
    const A=new T.Vector3(...a),B=new T.Vector3(...b);
    const axis=B.clone().sub(A),length=axis.length();
    const horizontal=Math.hypot(axis.x,axis.z);
    const side=new T.Vector3(-axis.z,0,axis.x).normalize();
    const up=side.clone().cross(axis.normalize());
    const ring=Array.from({length:6},(_,i)=>{
      const t=i*PI/3;
      return side.clone().multiplyScalar(radius*cos(t)).addScaledVector(up,radius*sin(t));
    });
    const ends=[A.addScaledVector(axis,-.045),B.addScaledVector(axis,.045)].map(o=>
      ring.map(r=>o.clone().add(r).toArray()));
    const [p,q]=ends;
    for(let j=0;j<6;j++){
      const k=(j+1)%6;
      g.face([p[j],q[j],q[k],p[k]],colors[j]);
      uv.push(0,0,0,length+.09,radius,length+.09,radius,0);
    }
    for(const [i,cap] of ends.entries()){
      g.face(i?cap.slice().reverse():cap,0xb1b8bc);
      for(const pt of cap)uv.push(pt[0]+pt[1],pt[2]);
    }
    // Leave the hollow centers open. Follow the inclined members with
    // short finite-height contacts instead of boxing the entire work.
    const n=Math.abs(b[1]-a[1])>.2?4:1,angle=Math.atan2(a[2]-b[2],b[0]-a[0]);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,y=lerp(a[1],b[1],t),dy=Math.abs(a[1]-b[1])/(2*n)+flat;
      g.contact(lerp(a[0],b[0],t),lerp(a[2],b[2],t),horizontal/n+(n===1?.09:.28),
        2*radius,y+dy,angle,y-dy);
    }
  }
  const profile=[[-.52,-.9],[.52,-.9],[1,-.37],[.86,.18],[1,.55],[.34,.99],[-.34,.99],[-1,.55],[-.86,.18]];
  for(const [cx,cz,turn,flip] of [[0,.98,0,false],[-1.21,-.82,-2.12,true],[1.21,-.82,2.12,true]]){
    for(const inverted of [false,true]){
      const loops=[0,1].map(i=>{
        const r=Boolean(i)===flip?1.15:.78;
        const h=i?high:low;
        return profile.map(([u,v])=>[cx+r*(u*cos(turn)+v*sin(turn)),
          inverted?2*mid-h:h,cz+r*(v*cos(turn)-u*sin(turn))]);
      });
      for(const line of loops)line.forEach((p,i)=>member(p,line[(i+1)%9]));
      // Braces spring from the faces, away from the bends in the rail.
      const at=(line,i)=>line[i].map((v,j)=>lerp(v,line[(i+1)%9][j],.5));
      for(const i of [0,1,3,5,6,8])member(at(loops[0],i),at(loops[1],i));
    }
  }
  // Alternating raised lozenges, 48 mm pitch. One repeating relief map.
  const N=128,data=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const a=x%32-15.5,b=y%32-15.5,s=((x>>5)^(y>>5))&1?1:-1;
    const h=Math.max(0,1-Math.abs(a+s*b)/6-Math.abs(a-s*b)/22);
    const i=(y*N+x)*4;
    data[i]=data[i+1]=data[i+2]=Math.round(255*Math.sqrt(h));data[i+3]=255;
  }
  const bump=new T.DataTexture(data,N,N);
  bump.wrapS=bump.wrapT=T.RepeatWrapping;
  bump.generateMipmaps=true;bump.minFilter=T.LinearMipmapLinearFilter;bump.magFilter=T.LinearFilter;
  bump.repeat.set(1/.192,1/.192);bump.needsUpdate=true;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(g.indices);geo.computeVertexNormals();
  const mat=reliefFinish(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    bumpMap:bump,bumpScale:.0024,specular:0x929da4,shininess:43}));
  const mesh=new T.Mesh(geo,mat);
  mesh.position.set(x,g.base,z);mesh.name=work.name;
  mesh.userData.glass=false;mesh.userData.lightSource=false;
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>{bump.dispose();mat.dispose()});
  parent.add(mesh);
}

export function moscone({id,x,z,work},ground,{parent},store,offset){
  if(id==='moscone-11019019812')return foundryTread(x,z,work,ground,parent,store,offset);
  if(id!=='moscone-7631027124'&&id!=='moscone-10859142596'&&id!=='moscone-10857386260')return;
  const g=sculpture(x,z,ground,store,offset);
  g.frame(0,0,work.yaw);
  if(id==='moscone-7631027124')responderPlaza(g);
  else if(id==='moscone-10859142596')geneses(g,work);
  else node(g,work);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const finish=reliefFinish(new T.MeshPhongMaterial({
    vertexColors:true,side:T.DoubleSide,specular:0x686b71,shininess:61
  }));
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}

// Paul Kos, SFAC 4377. +x follows China Basin east along the old engine
// house. Profiles are original approximations. One static indexed batch.
function responderPlaza(g){
  const red=0xbd4029,shadow=0x74271c,rust=0xe46141
  // Paired flanges and recessed web. Keep the central pedestrian path open.
  for(const [x,width,r,t,ink] of [[0,.34,1.68,.095,shadow],[-.18,.055,1.68,.31,red],[.18,.055,1.68,.31,rust]]){
    for(const side of [-1,1]){
      const z=side*r,bottom=Math.min(-.08,g.grade(x,z)-.09)
      g.block(x,(bottom+3.8)/2,z,width,3.8-bottom,t,ink)
    }
    const arc=(u,v,w)=>[x+u*width,3.8+(r+v*t)*sin(w*PI),(r+v*t)*cos(w*PI)]
    for(const k of [-.5,.5]){
      g.grid(40,1,(w,u)=>arc(u-.5,k,w),k>0?ink:shadow)
      g.grid(40,1,(w,v)=>arc(k,v-.5,w),ink)
    }
  }
  for(const side of [-1,1])g.contact(0,1.68*side,.415,.31,3.86)
  g.contact(0,0,.42,3.36,5.64,0,3.73)
  // Hollow cast profile, 100 in lip, 84 in height, underside at 120 in.
  const rim=3.048,bronze=0xb2855b
  const profile=[[0,2.1336],[.615,2.1336],[.693,2.09],[.707,2.035],[.721,1.83],
    [.742,1.57],[.79,1.18],[.826,.99],[.884,.81],[.96,.63],[1.058,.49],
    [1.15,.38],[1.19,.35],[1.205,.28],[1.27,.025],[1.27,0],[1.096,0],
    [1.056,.22],[.942,.43],[.765,.73],[.682,1.04],[.588,1.83],[.556,1.97],[0,1.97]]
  for(let j=1;j<profile.length;j++){
    const [r,h]=profile[j-1],[s,b]=profile[j]
    g.grid(64,1,(u,v)=>{
      const a=tau*u,f=lerp(r,s,v)
      return [cos(a)*f,rim+lerp(h,b,v),sin(a)*f]
    },j>15?0x493626:j===12||j===3?0xe0ba81:j===14?0x986f46:bronze)
  }
  g.disk(0,0,5.17,.22,.15,0x584237)
  g.disk(0,0,2.38,2.72,.074,0x564333)
  g.oval(0,2.8,0,.21,.21,.21,0xcfb48d,0,0,24)
  g.disk(0,0,2.34,.07,.146,0xb1966a)
  g.post(0,0,1.27,5.18,rim)
  g.post(0,0,.21,rim,2.34)
  for(const r of [.87,1.78,2.61]){
    g.grid(64,1,(u,v)=>{
      const x=cos(tau*u)*(r+v*.08),z=sin(tau*u)*(r+v*.08)
      return [x,g.grade(x,z)+.022,z]
    },0x965f51)
  }
  // Fourteen alternating vertices. Grade below each tip, crown at 22 in.
  const sx=-5.05,sz=.14,datum=g.grade(sx,sz)
  const star=(j,f)=>{
    const a=tau*j/14+.15,r=(j%2?.956:1.524)*f
    return [sx+r*cos(a),datum+.5588-.192*f*f,sz+r*sin(a)]
  }
  for(let j=0;j<14;j++){
    const A=star(j,1),B=star(j+1,1),toe=([x,y,z])=>[x,Math.min(y-.1,g.grade(x,z)-.09),z]
    g.face([A,B,toe(B),toe(A)],j%2?0x343439:0x202125)
    g.grid(1,6,(u,v)=>star(j+u,v),0x404144)
  }
  g.post(sx,sz,.95,datum+.5588)
  for(let j=0;j<7;j++){
    const a=tau*j/7+.15
    g.contact(sx+1.13*cos(a),sz+1.13*sin(a),.7,.46,datum+.46,-a)
  }
  // Narrow silhouette behind the arch. The actual tree can grow or change.
  const x=5.46,z=-.36,y=g.grade(x,z)
  g.disk(x,z,y-.09,4.02,.108,0x675043,.032)
  g.post(x,z,.124,y+3.92)
  for(let k=0;k<19;k++){
    const a=k*2.4,H=y+.62+k*.18,r=1.05-.048*k
    for(let j=0;j<7;j++){
      const t=a+tau*j/7,l=r*(.9+.1*cos(j+k))
      g.beam([x,H+.36,z],[x+l*cos(t),H-.14,z+l*sin(t)],.245-.007*k,
        [0x2a4838,0x435d43,0x355840,0x536a45][(j+3*k)%4],.012,6)
    }
  }
}
