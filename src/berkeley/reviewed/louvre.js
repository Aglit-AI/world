// Cour Napoléon, local east and south axes rotated to the palace.
// Dimensions and glazing: https://www.louvre.fr/decouvrir/le-palais/une-pyramide-pour-symbole
// Basin layout and alignment estimated from overhead geometry. Exterior only.
import * as T from 'three';
import {box} from '../../climb/solids.js';

const pyramids=[[0,0,17.6,21.6,18],[0,-46,3.97,4.86,4],[45.8,0,3.97,4.86,4],[0,46,3.97,4.86,4]];
const pools=[
 [[18.8,-16.8],[18.8,16.8],[35.6,0]],
 ...[-1,1].flatMap(k=>[
   [[-36.3,37*k],[-2.9,37*k],[-19.6,20.3*k]],
   [[-16.8,18.8*k],[16.8,18.8*k],[0,35.6*k]],
   [[2.9,37*k],[37,37*k],[37,2.9*k]]
 ])
];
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
  for(const basin of p.pools){
    const mid=basin.reduce(([x,z],[u,v])=>[x+u/3,z+v/3],[0,0]);
    const ring=(t,h)=>basin.map(([x,z])=>[mid[0]+t*(x-mid[0]),h,mid[1]+t*(z-mid[1])]);
    const top=ring(1,.18),foot=ring(1,-1.36),inner=ring(.91,.18),water=ring(.91,.107);
    tri(frame,...water,0x649ea8);
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      quad(frame,top[i],top[j],inner[j],inner[i],stone);
      quad(frame,top[i],top[j],foot[j],foot[i],0x877b70);
      quad(frame,water[i],water[j],inner[j],inner[i],edge);
      const a=ring(.87,.115),b=ring(.85,.115);
      quad(frame,a[i],a[j],b[j],b[i],0x91c1bf);
    }
  }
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
}
