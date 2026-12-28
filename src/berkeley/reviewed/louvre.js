// Cour Napoléon, local east and south axes rotated to the palace.
// Dimensions and glazing: https://www.louvre.fr/decouvrir/le-palais/une-pyramide-pour-symbole
// Basin layout and alignment estimated from overhead geometry. Exterior only.
import * as T from 'three';
import {box} from '../../climb/solids.js';

const pyramids=[[0,0,17.6,21.6,18],[0,-46,3.97,4.86,4],[45.8,0,3.97,4.86,4],[0,46,3.97,4.86,4]];
// Cour Napoléon. OSM ways 53815251–256 and 53815258, © OpenStreetMap
// contributors (ODbL). Fit the diagonals to the existing pyramid frame.
// Basin corners and the paving courses are estimates in local metres.
const pools=[
  [[18.25,-17.75],[18.25,17.75],[36,0]],
  ...[-1,1].flatMap(k=>[
    [[-37.4,37.4*k],[-1.1,37.4*k],[-19.25,19.25*k]],
    [[-17.75,18.25*k],[17.75,18.25*k],[0,36*k]],
    [[1.1,37.4*k],[37.4,37.4*k],[37.4,1.1*k]]
  ])
];
const paving=.065,lip=.235;
// Inner and outer edges satisfy |u| + |v| = 36 and 38.5 respectively.
// Clip the mitres at the axes. Never extend an end under a satellite.
const walks=[-1,1].flatMap(k=>[
  [[0,36*k],[36,0],[38.5,0],[0,38.5*k]],
  [[0,36*k],[-18,18*k],[-19.25,19.25*k],[0,38.5*k]]
]);
function rim(basin){
  const lengths=basin.map(([x,z],i)=>{
    const [a,b]=basin[(i+1)%3];
    return Math.hypot(a-x,b-z);
  });
  const perimeter=lengths.reduce((a,b)=>a+b,0);
  const [x,z]=basin.reduce(([u,v],[a,b],i)=>{
    const w=lengths[(i+1)%3]/perimeter;
    return [u+a*w,v+b*w];
  },[0,0]);
  const [[a,b],[c,d]]=basin,r=Math.abs((x-a)*(d-b)-(z-b)*(c-a))/lengths[0];
  return (inset,h)=>basin.map(([u,v])=>[u+(x-u)*inset/r,h,v+(z-v)*inset/r]);
}
const plan={yaw:-.361,pyramids,pools};
export default plan;

export function covers(b,x,z){
  const ring=b.rim?.[0];if(!ring?.length)return false;
  const c=Math.cos(plan.yaw),s=Math.sin(plan.yaw);
  let l=Infinity,r=-Infinity,t=Infinity,d=-Infinity;
  for(const [u,v] of ring){
    const a=(u-x)*c-(v-z)*s,h=(u-x)*s+(v-z)*c;
    l=Math.min(l,a);r=Math.max(r,a);t=Math.min(t,h);d=Math.max(d,h);
  }
  return pyramids.some(([a,h,w])=>{
    const tol=w>10?5:2.3;
    return Math.max(Math.abs((l+r)/2-a),Math.abs((t+d)/2-h))<tol&&
      Math.max(Math.abs((r-l)/2-w),Math.abs((d-t)/2-w))<tol;
  });
}

export function sculpt(p,coarse){
  const root=new T.Group(),frame=[[],[]],glass=[[],[]],col=new T.Color();
  const silver=0x9caeb6,edge=0x5c727e,stone=0xd5c9b3;
  function tri(group,a,b,c,k){
    group[0].push(...a,...b,...c);col.set(k);
    for(let i=0;i<3;i++)group[1].push(col.r,col.g,col.b);
  }
  function quad(group,a,b,c,d,k){tri(group,a,b,c,k);tri(group,c,d,a,k)}
  function bar(a,b,width,k){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const t=new T.Vector3(Math.abs(v.y)>.95?1:0,Math.abs(v.y)>.95?0:1,0).cross(v).normalize();
    const l=v.clone().cross(t);
    const sides=[t,l,t.clone().negate(),l.clone().negate()].map(n=>n.multiplyScalar(width*.68).toArray());
    const at=(a,i)=>a.map((e,j)=>e+sides[i%4][j]);
    for(let i=0;i<4;i++)quad(frame,at(a,i),at(a,i+1),at(b,i+1),at(b,i),k);
  }
  for(const [x,z,w,height,n] of p.pyramids){
    const base=.22;
    for(let f=0;f<4;f++){
      const [nx,nz]=[[-1,0],[0,1],[1,0],[0,-1]][f];
      const door=n===18&&f===0;
      const at=(u,j,offset=0)=>{
        const q=w*(1-j/n)+offset;
        return [x+nx*q+nz*u*w/n,base+height*j/n,z+nz*q-nx*u*w/n];
      };
      // Diamond centres alternate by half a pane. The visible lattice is a
      // set of continuous diagonals, independent of pixel resolution.
      for(let i=-n+1;i<n;i+=2){
        if(door&&Math.abs(i)===1)continue;
        tri(glass,at(i-1,0),at(i+1,0),at(i,1),0x9bc4ca);
      }
      for(let j=1;j<n;j++)for(let u=-n+j+1;u<n-j;u+=2){
        const recess=door&&((j===1&&Math.abs(u)<=2)||(j===2&&Math.abs(u)<=1)||
          (j===3&&Math.abs(u)<=2)||(j===4&&Math.abs(u)<=1));
        const k=recess?0x2a434e:[0xa4c8ce,0xadced1,0x99bcc8,0xabc6d3][(f*3+j*5+u*3)&3];
        quad(glass,at(u,j-1),at(u+1,j),at(u,j+1),at(u-1,j),k);
      }
      for(let i=0;i<n;i++)for(const sign of [-1,1]){
        const u=sign*(-n+2*i),end=n-i;
        const begin=door&&i>=6&&i<=10?[0,2,3,2,0][i-6]:0;
        const point=(j,t)=>at(u+sign*j+t,j,.026);
        const a=i===0?.094:.043;
        quad(frame,point(begin,-a),point(begin,a),point(end,a),point(end,-a),i%3?edge:silver);
        if(!coarse&&n===18&&i%3===0)
          bar(at(u+sign*begin,begin,-.24),at(u+sign*end,end,-.24),.082,edge);
      }
      bar(at(-n,0),at(0,n),.14,silver);
      const foot=(j,h)=>{const a=at(j,0);a[1]=h;return a};
      quad(frame,foot(-n,-1.8),foot(n,-1.8),at(n,0),at(-n,0),edge);
      bar(at(-n,0),at(n,0),.17,silver);
      if(door){
        // Recessed vestibule with a thin metal canopy.
        const a=-w-.6,b=-w+3.8,h=3.35,r=3.1;
        quad(frame,[a,h,-r],[a,h,r],[b,h,r],[b,h,-r],silver);
        quad(frame,[b,0,-r],[b,0,r],[b,h,r],[b,h,-r],0x304658);
        for(let i=-3;i<=3;i++)bar([a,base,i],[a,h,i],.09,silver);
        for(const k of [-r,r]){
          bar([a,.06,k],[a,h,k],.18,edge);
          quad(glass,[a,base,k],[b,base,k],[b,h,k],[a,h,k],0x86b2bb);
        }
        bar([a,h,-r],[a,h,r],.17,edge);
        bar([a,2.57,-r],[a,2.57,r],.11,edge);
      }
    }
    quad(frame,[x-w,.16,z-w],[x-w,.16,z+w],[x+w,.16,z+w],[x+w,.16,z-w],0x485564);
  }
  // One opaque batch for the stone. UVs use metres so the paving rhythm
  // carries through the midpoint of a walk and the ends meet on a mitre.
  const vertices=[],uv=[],colors=[];
  function stoneFace(a,b,c,d,t,project){
    col.set(t);
    for(const v of [a,b,c,a,c,d]){
      vertices.push(...v);colors.push(col.r,col.g,col.b);
      uv.push(...project(v));
    }
  }
  for(const walk of walks){
    const sign=Math.sign(walk[1][0]*walk[0][1]),scale=Math.SQRT1_2;
    const surface=walk.map(([u,v])=>[u,paving,v]);
    stoneFace(...surface,0xbeb9b1,([u,,v])=>[(u-sign*v)*scale,
      (Math.abs(u)+Math.abs(v)-36)*scale]);
    for(let i=0;i<4;i++){
      const a=surface[i],b=surface[(i+1)%4];
      quad(frame,a,b,[b[0],-.88,b[2]],[a[0],-.88,a[2]],0x756f68);
    }
  }
  for(const basin of p.pools){
    const ring=rim(basin),water=ring(.4,.159);
    tri(frame,...water,0x80a6a2);
    // Dark rolled nose, a lighter crown and a short reveal down to water.
    const profile=[[0,-1.36],[0,.158],[.018,.20],[.058,.229],[.10,lip],[.37,lip],[.40,.21],[.40,.159]];
    const rims=profile.map(([inset,h])=>ring(inset,h));
    for(let i=0;i<3;i++){
      const j=(i+1)%3,[x,z]=basin[i],[a,b]=basin[j],len=Math.hypot(a-x,b-z);
      const project=([u,h,v])=>[((u-x)*(a-x)+(v-z)*(b-z))/len,
        Math.abs((v-z)*(a-x)-(u-x)*(b-z))/len+h-.5];
      for(let k=1;k<rims.length;k++){
        const prev=rims[k-1],next=rims[k];
        stoneFace(prev[i],prev[j],next[j],next[i],k===1?0x444748:k===5?0x565a5b:0x4b5053,project);
      }
      const near=ring(.56,.164),far=ring(.64,.164);
      quad(frame,near[i],near[j],far[j],far[i],0x92b4af);
    }
  }
  // Two longitudinal slab rows, tight cross joints and flecked coping.
  const geo=new T.BufferGeometry();
  for(const [key,data,n] of [['position',vertices,3],['color',colors,3],['uv',uv,2]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
  geo.computeVertexNormals();
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73});
  material.customProgramCacheKey=()=> 'cour-napoleon-stone-1';
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 courtUv;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n courtUv = uv;');
    shader.fragmentShader='varying vec2 courtUv;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 unit=courtUv / vec2(1.17,.88388);
      vec2 width=max(fwidth(unit),vec2(.0001));
      vec2 seams=abs(fract(unit+.5)-.5)/width;
      float joint=1.-smoothstep(.0,.84,min(seams.x,seams.y));
      float fade=1.-smoothstep(.08,.44,max(width.x,width.y));
      float variation=fract(sin(dot(floor(unit),vec2(13.87,87.53)))*317.5);
      float grain=fract(sin(dot(floor(courtUv*134.),vec2(18.53,9.42)))*781.73);
      diffuseColor.rgb*=1.+fade*((variation-.5)*.135-.35*joint)
        +(grain-.5)*.24*(1.-smoothstep(.003,.018,max(width.x,width.y)));
    `);
  };
  const pavingMesh=new T.Mesh(geo,material);
  pavingMesh.name='Cour Napoléon · basin coping and diagonal walks';
  pavingMesh.receiveShadow=true;root.add(pavingMesh);
  for(const data of [frame,glass]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(data[0],3));
    g.setAttribute('color',new T.Float32BufferAttribute(data[1],3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const mat=data===frame?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):
      new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
        depthWrite:false,opacity:.59,specular:0x252c31,shininess:23,emissive:0x172532});
    mat.forceSinglePass=true;
    const mesh=new T.Mesh(g,mat);
    mesh.receiveShadow=data===frame;root.add(mesh);
  }
  root.rotation.y=p.yaw;return root;
}

export function contacts(p,solids,o,cx,cz,y){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  for(const [u,v,w,h] of p.pyramids){
    const x=o.x+cx+u*c+v*s,z=o.z+cz+v*c-u*s,base=o.y+y+.22;
    solids.add(box(x,z,w,w,p.yaw,base-2,base+h,'wall',{sampleTop:(a,b)=>{
      const X=(a-x)*c-(b-z)*s,Z=(a-x)*s+(b-z)*c;
      return base+h*Math.max(0,1-Math.max(Math.abs(X),Math.abs(Z))/w);
    }}));
  }
  // These low contacts end at the visible edges. A rectangular collider
  // over the whole basin would also cover the neighbouring crossing.
  function patch(points,h){
    const ring=points.map(([u,v])=>[o.x+cx+c*u+s*v,o.z+cz+c*v-s*u]);
    const xs=ring.map(a=>a[0]),zs=ring.map(a=>a[1]);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
    function footprint(x,z){
      let inside=false;
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,d]=ring[i],[m,n]=ring[j];
        if((d>z)!==(n>z)&&x<(m-a)*(z-d)/(n-d)+a)inside=!inside;
      }
      return inside;
    }
    // If streamed terrain falls below an edge, resolve toward the actual
    // diagonal rather than ejecting the walker to a bounding-box side.
    const winding=Math.sign(ring.reduce((sum,[x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length];
      return sum+x*v-z*u;
    },0));
    function boundary(x,z){
      let best=Infinity,result;
      for(let i=0;i<ring.length;i++){
        const [a,d]=ring[i],[m,n]=ring[(i+1)%ring.length],dx=m-a,dz=n-d;
        const l=dx*dx+dz*dz;
        if(l<1e-8)continue;
        const k=Math.max(0,Math.min(1,((x-a)*dx+(z-d)*dz)/l));
        const px=a+k*dx,pz=d+k*dz,dist=(px-x)**2+(pz-z)**2;
        if(dist>=best)continue;
        const f=winding/Math.sqrt(l);
        result={x:px,z:pz,nx:dz*f,nz:-dx*f};best=dist;
      }
      return result;
    }
    solids.add(box((l+r)/2,(t+b)/2,(r-l)/2,(b-t)/2,0,o.y+y-.88,o.y+y+h,'smooth',{footprint,boundary,noGrip:true}));
  }
  for(const walk of walks)patch(walk,paving);
  for(const basin of p.pools){
    const inner=rim(basin)(.4,lip).map(([u,,v])=>[u,v]);
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      patch([basin[i],basin[j],inner[j],inner[i]],lip);
    }
  }
}
