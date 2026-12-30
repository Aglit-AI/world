import {theatrePlanting as planting} from './theatrePlanting.js';
// Tongam postern. OFM z14 13915/6259 POI 4082548192, footpath 540395240.
// CyberNK DR010800053338 records a 5.1 m vault, 2.45 / 2.60 m clear
// heights and 22 cm arch stones. The raked crest, rough courses and trees
// follow Media Korean Studies F000280214 (2019). Width and steps estimated.
export const anchor=[637.79,-768.14];
const yaw=1.168,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[anchor[0]+x*c+z*s,anchor[1]-x*s+z*c];
function local(e,n){
  const x=e-anchor[0],z=n-anchor[1];
  return [x*c-z*s,x*s+z*c];
}
export function covers(e,n){
  const [x,z]=local(e,n);
  return Math.abs(x)<5.6&&Math.abs(z)<3.9;
}
export function hardscape(e,n){
  const [x,z]=local(e,n);
  return covers(e,n)||z>=-48.2&&z<=16&&Math.abs(x-Math.min(0,z*.024))<(z>2?4:1.68);
}
export const probes=[anchor,...[-47,-33,-20,-12,7].map(z=>at(0,z))];
function batch(T){
  const points=[],colors=[],tint=new T.Color();
  function face(a,b,c,d,color){
    tint.setHex(color);
    for(const v of [a,b,c,a,c,d]){points.push(...v);colors.push(tint.r,tint.g,tint.b)}
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.receiveShadow=true;
    const root=new T.Group();root.add(mesh);return root;
  }
  return {face,finish};
}
export function build(T,coarse){
  const {face,finish}=batch(T),blocks=[],rings=[];
  const r=.95,d=2.55,w=5.38,pi=Math.PI;
  const shoulder=z=>1.61+.15*(z+d)/5.1;
  const crest=x=>3.84-.184*Math.abs(x+.64);
  const granite=[0x959584,0x899195,0x777e78,0x9e9f92,0xa6a69b,0x8e8471,0x78796f];
  let seed=912;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const stone=()=>granite[Math.floor(rand()*granite.length)];
  const contact=(x,z,a,b,lo,hi)=>blocks.push([...at(x,z),a,b,yaw,lo,hi]);
  for(const k of [-1,1]){
    rings.push([[r,-d],[w,-d],[w,d],[r,d]].map(([x,z])=>at(k*x,z)));
    for(let j=0;j<6;j++){
      const dx=(w-r)/6,x=k*(r+(j+.5)*dx);
      contact(x,0,dx,2*d,-3,crest(x));
    }
    const core=(x,z,top)=>[x*k,top?crest(x*k):-2,z];
    face(core(w,-d,0),core(w,d,0),core(w,d,1),core(w,-d,1),0x77786d);
    face(core(0,-d,1),core(w,-d,1),core(w,d,1),core(0,d,1),0x939188);
    // Dressed inner jambs in alternating courses, receding into shade.
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const v=(i,j)=>[k*r,shoulder(j*d/4-d)*i/8,j*d/4-d];
      face(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),[0x64615a,0x595954,0x696962][(i+j)%3]);
    }
    for(const z of [-d,d]){
      const cut=y=>Math.sqrt(Math.max(0,(r+.22)**2-Math.max(0,y-shoulder(z))**2));
      // Two projecting courses at the crown. Recess mortar between chips.
      const strips=coarse?7:11;
      for(let j=0;j<20;j++){
        const a=-.56+j*.224,b=a+.224;
        const rim=(y,t)=>cut(y)+(w-cut(y))*t;
        const p=(t,y,v)=>[k*rim(y,t),Math.min(y,crest(k*rim(y,t))),z+Math.sign(z)*v];
        face(p(0,a,0),p(1,a,0),p(1,b,0),p(0,b,0),0x514f46);
        for(let i=0;i<strips;i++){
          const left=Math.max(0,(i-(j%2)*.45)/strips),right=i===strips-1?1:(i+1-(j%2)*.45)/strips;
          if(crest(k*rim(a,left))<a)continue;
          const off=.027+rand()*.045+(j===15?.05:0);
          const pts=[[left+.002,a+.009],[right-.002,a+.009],[right-.002,b-.006],[left+.002,b-.006]];
          const cap=pts.map(([t,y])=>p(t,y,off+rand()*.016));
          face(...cap,stone());
          for(let m=0;m<4;m++){
            const n=(m+1)%4;
            face(cap[m],cap[n],p(...pts[n],0),p(...pts[m],0),0x686556);
          }
        }
      }
      face([k*r,-.5,z],[k*(r+.23),-.5,z],[k*(r+.23),shoulder(z),z],[k*r,shoulder(z),z],0x939188);
    }
  }
  // Intrados continues all the way through. Clear central passage.
  const polar=(a,h,z)=>[Math.cos(a)*h,shoulder(z)+Math.sin(a)*h,z];
  for(let i=0;i<17;i++){
    const a=i*pi/17,b=(i+1)*pi/17;
    for(let j=0;j<8;j++){
      const z=j*d/4-d,Z=z+d/4;
      face(polar(a,r,z),polar(b,r,z),polar(b,r,Z),polar(a,r,Z),[0x69655a,0x565750,0x757065][(i+2*j)%3]);
    }
    for(const z of [-d,d]){
      const f=z+Math.sign(z)*.08;
      face(polar(a,r,z),polar(b,r,z),polar(b,r,f),polar(a,r,f),0x827e70);
      face(polar(a,r,f),polar(b,r,f),polar(b,r+.22,f),polar(a,r+.22,f),stone());
      face(polar(a,r+.22,f),polar(b,r+.22,f),polar(b,r+.22,z),polar(a,r+.22,z),0x787466);
    }
    const x=r*Math.cos(a),X=r*Math.cos(b);
    contact((x+X)*.5,0,x-X,2*d,shoulder(-d)+Math.min(Math.sin(a),Math.sin(b))*r,crest((x+X)*.5));
  }
  const root=finish();
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  root.name='Tongam Gate · 동암문';root.children[0].castShadow=!coarse;
  return {root,blocks,rings};
}
export function garden(T,ground){
  const {face,finish}=batch(T);
  // Follow actual hill triangles under each tread. The OFM footway runs
  // uphill to the service road, stopping at the gate on the river side.
  const p=(x,z,y)=>{const [e,n]=at(x+Math.min(0,z*.024),z);return [e,y,n]};
  for(let j=-120;j<20;j++){
    const z=j*.4,Z=z+.4,half=Math.abs(z)<2.8?.95:1.18;
    const v=(x,t,h)=>p(x,t,ground(...at(x+Math.min(0,z*.024),z+.2))+h);
    const a=v(-half,z,.11),b=v(half,z,.11),c=v(half,Z,.11),d=v(-half,Z,.11);
    face(a,d,c,b,[0xaaa18a,0x9b9584,0xb6ae9b,0xaaa28e][(j+120)%4]);
    face(d,c,v(half,Z,-.36),v(-half,Z,-.36),0x767063);
    face(a,b,v(half,z,-.36),v(-half,z,-.36),0x777067);
    for(const x of [-half,half])face(v(x,z,.11),v(x,Z,.11),v(x,Z,-.4),v(x,z,-.4),0x7d796b);
  }
  const root=finish();
  // Darker evergreen stand uphill. Leave both the arch and the river view open.
  planting(T,root,false,(tree,bush,rand)=>{
    for(const side of [-1,1]){
      for(const [offset,along] of [[7,-5],[5,-12],[10,-16],[6,-21],[9,-25],[5,-31],[11,-35],[7,-39]]){
        const [e,n]=at(side*(offset+rand())+along*.024,along+rand()*2);
        tree(e,ground(e,n)-.12,n,7+rand()*5,offset<9);
      }
      for(let j=0;j<11;j++){
        const z=-4-j*3.35-rand(),x=side*(3.1+rand()*2.6)+z*.024;
        for(let i=0;i<4;i++){
          const [e,n]=at(x+rand()*1.6-.8,z+rand()*2-1);
          bush(e,ground(e,n)-.09,n,.38+rand()*.65);
        }
      }
    }
  });
  return root;
}
