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

export function moscone({id,x,z,work},ground,{parent},store,offset){
  if(id!=='moscone-10859142596'&&id!=='moscone-10857386260')return;
  const g=sculpture(x,z,ground,store,offset);
  g.frame(0,0,work.yaw);
  if(id==='moscone-10859142596')geneses(g,work);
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
