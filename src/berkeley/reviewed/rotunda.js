import {round,box} from '../../climb/solids.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Same radial extents for the visible masonry and the walk around each foot.
// The inner plinth projects beyond the longer pedestal on the plaza side.
function pierCourses(p){
 const end=p.outer-p.col*2.08,deck=p.outer+p.col*.63;
 return [
  [p.inner-.30,end+.30,p.baseHalf*1.16,0,.67,'shade'],
  [p.inner-.24,end+.24,p.baseHalf*1.11,.66,.95,'stone'],
  [p.inner,deck,p.half+.275,0,p.shaft1-p.floor-.64,'wall'],
  [p.inner-.245,deck+.245,p.half+.465,0,.54,'shade'],
  [p.inner-.17,deck+.17,p.half+.355,.54,.79,'stone']
 ];
}
export function sketch(p){
 const {floor:F,crown:H,inner:I,outer:O,drum:R,cap:C,eave:E,n:N,col:D,half:B,shaft1:L,shaft2:U,phase}=p,turn=2*Math.PI/N,base=new T.Group();
 base.position.set(p.c[0],0,p.c[1]);
 const materials=new Map();
 // Finish and mouldings are design choices. The scan supplies positions and proportions.
 const wall=0xe5b486,shade=0xd59168,shadow=0xa65f4a,stone=0xf7d6a6,cream=0xffe7bf,red=0xe49265,trim=0xb87048;
 function piece(g,m,color,x,y,z,rot=0){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.86,side:T.DoubleSide}));
  const o=new T.Mesh(g,materials.get(color));o.position.set(x,y,z);o.rotation.y=rot;m.add(o);return o;
 }
 function box(g,x,r,yl,yh,w,d,col){return piece(new T.BoxGeometry(w,yh-yl,d),g,col,x,(yl+yh)/2,r)}
 function drum(yl,yh,rad,col,seg=96,x=0,r=0,g=base,top=rad){
   return piece(new T.CylinderGeometry(top,rad,yh-yl,seg),g,col,x,(yh+yl)*.5,r);
 }
 const finishes={shade,stone,wall},courses=pierCourses(p);
 const band=(E-H)*.14;
 const slab=O+1.8;
 drum(F-1.6,F-.48,slab*1.9,0xaf8664);
 drum(F-.48,F-.23,slab*1.89,0xeac896);
 drum(F-.23,F,slab*1.86,0xedd9bb);
 // A profile solid follows the curve inferred from horizontal contours.
 const lathe=p.curve.slice().reverse().map(([y,r])=>new T.Vector2(r,y));
 piece(new T.LatheGeometry(lathe,112),base,0xf3d9b3,0,0,0);
 for(let i=1;i<p.curve.length;i++){
  const [y,r]=p.curve[i],prev=p.curve[i-1];if(Math.abs(prev[1]-r)>.35)continue;
  drum(y,y+.15,r+.075,trim);
 }
 const wallTop=E-band,wallBot=p.ledge;
 drum(H-0.15,wallTop,R,wall,8*N);
 drum(wallTop,E,C,stone);
 const s=R*Math.cos(turn*.5),span=R*Math.sin(turn*.5);
 for(const [y,delta,width,col] of [[H-.08,.55,.43,trim],[H+.32,.95,.22,cream],[H+.52,.48,.58,shade],[H+1.05,.78,.23,cream],[wallBot-.45,.38,.31,stone],[wallTop-1,.21,.23,shade],[wallTop-.78,.4,.24,cream],[wallTop-.55,.68,.58,stone],[wallTop,.84,.21,cream],[wallTop+.19,.10,.21,trim]]){
  drum(y,y+width,R+delta,col,N*6);
 }
 for(let i=0;i<N;i++){
  const a=phase+i*turn;
  const g=new T.Group();g.rotation.y=Math.PI/2-a;base.add(g);
  const end=O-D*2.08,front=O-D,depth=end-I,mean=(end+I)*.5;
  box(g,0,mean,F,H,2*B*.92,depth,wall);
  const deck=O+D*.63;
  for(const [from,to,half,lo,hi,finish] of courses)
   box(g,0,(from+to)/2,F+lo,F+hi,2*half,to-from,finishes[finish]);
  box(g,0,(deck+I)/2,L-1.3,L-1.1,2*B+.7,deck-I+.26,shade);
  box(g,0,(deck+I)/2,L-1.1,L-.72,2*B+.97,deck-I+.55,stone);
  box(g,0,(deck+I)/2,L-.72,L-.55,2*B+1.16,deck-I+.8,cream);
  for(const y of [L-.7,U-.24,H-.53])box(g,0,mean,y,y+.35,B*2.18,depth+.46,stone);
  // A pair is used only if the outboard surface has two distinct peaks.
  for(const x of p.twin?[-p.spacing,p.spacing]:[0]){
   const b=1.32*D;
   box(g,x,front,L-.88,L-.34,2*b,2*b,shade);
   box(g,x,front,L-.34,L+.02,2.15*b,2.15*b,cream);
   drum(L,U,D,red,28,x,front,g,D*.85);
   for(let k=0;k<16;k++){
    const v=k*2*Math.PI/16,ds=D*.91;
    const shaft=drum(L+.6,U-.48,D*.057,0xf2b580,6,x+ds*Math.sin(v),front+ds*Math.cos(v),g);
    const lean=D*.07/(U-L);
    shaft.rotation.z=lean*Math.sin(v);shaft.rotation.x=-lean*Math.cos(v);
   }
   for(const [y,extra,thickness,color] of [[L,1.23,.26,stone],[L+.26,1.10,.22,cream],[U-.64,.99,.19,cream],[U-.42,1.10,.42,stone],[U,1.35,.6,cream]]){
     drum(y,y+thickness,D*extra,color,24,x,front,g);
   }
   box(g,x,front,U+.6,U+.94,2*b,2*b,stone);
  }
  box(g,0,(I+O)*.5,U+.94,H+.42,B*2.13,O-I,wall);
  box(g,0,(I+O)*.5,H-.06,H+.52,B*2.44,O-I+.5,cream);
  box(g,0,(R+O)*.5,H+.52,wallTop,2*B*.84,O-R+.25,shade);
  for(const y of [H+.61,wallBot-.54,wallTop-.87,wallTop-.33])box(g,0,(R+O)*.5,y,y+.32,B*2.07,O-R+.9,stone);
  // Derive the clear width of the arch from the gap between adjacent piers.
  const q=new T.Group();q.rotation.y=Math.PI/2-a-turn/2;base.add(q);
  const radius=span-B*Math.cos(turn*.5)+.21,spring=Math.min(U-.45,H-radius*.88),rise=H-.35-spring;
  const side=new T.Shape();side.moveTo(-span,H+.1);side.lineTo(-span,spring);
  for(let j=0;j<=36;j++){
   const theta=Math.PI*(1-j/36);side.lineTo(radius*Math.cos(theta),spring+rise*Math.sin(theta));
  }
  side.lineTo(span,spring);side.lineTo(span,H+.1);side.closePath();
  const depthArch=Math.max(.5,R-I);
  const ex=new T.ExtrudeGeometry(side,{depth:depthArch,bevelEnabled:false});
  piece(ex,q,wall,0,0,s-depthArch+.25);
  const rim=new T.Shape();
  for(let j=0;j<=36;j++){
   const a=j*Math.PI/36;rim[j?'lineTo':'moveTo'](radius*Math.cos(a),spring+rise*Math.sin(a));
  }
  for(let j=36;j>=0;j--){
   const a=j*Math.PI/36;rim.lineTo((radius+.47)*Math.cos(a),spring+(rise+.47)*Math.sin(a));
  }
  rim.closePath();piece(new T.ExtrudeGeometry(rim,{depth:.26,bevelEnabled:false}),q,stone,0,0,s+.24);
  const archC=(wallBot+wallTop-1)/2;
  // Generic façade mouldings and recessed stone panels
  box(q,0,R-.76,H+.12,wallBot-.19,span*1.55,1.44,wall);
  box(q,0,R-.28,wallBot-.83,wallBot-.47,span*1.58,1.39,trim);
  box(q,0,R-.28,wallBot-.47,wallBot-.17,span*1.65,1.69,cream);
  box(g,0,O,wallBot+.1,wallTop-1,B*1.48,.47,stone);
  box(g,0,O+.24,wallBot+.31,wallTop-1.27,B*1.30,.14,wall);
  box(g,0,O+.31,wallBot+.5,wallTop-1.48,B*1.16,.06,shade);
  for(const sign of [-1,1]){
    const x=sign*(B*.81);
    box(g,x,O+.26,wallBot+.23,wallTop-1,.32,.38,cream);
    box(g,x,O+.25,wallTop-1.04,wallTop-.53,.7,.63,stone);
    box(g,x,O+.26,wallBot+.15,wallBot+.47,.65,.56,stone);
  }
  for(const sign of [-1,1]){
    const x=sign*span*.68;
    box(q,x,R+.2,wallBot+.43,wallTop-.7,.21,.34,cream);
  }
  box(q,0,R-.45,wallBot+.02,wallTop-.82,span*1.43,1,shade);
  box(q,0,R+.08,wallBot+.27,wallTop-1.13,span*1.35,.18,stone);
  box(q,0,R+.20,wallBot+.52,wallTop-1.38,span*1.27,.10,wall);
  for(let k=-5;k<=5;k++)box(q,k*span*.124,R+.23,wallTop-1.55,wallTop-1.28,.26,.22,cream);
 }
 // Batch the repeated pieces by finish. No stand-alone mesh or imagery is exported.
 base.updateMatrixWorld(true);
 const groups=new Map(),root=new T.Group();
 base.traverse(m=>{
  if(!m.isMesh)return;
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
  geo.applyMatrix4(m.matrixWorld);
  if(!groups.has(m.material))groups.set(m.material,[]);
  groups.get(m.material).push(geo);
 });
 groups.forEach((arr,mat)=>{
  const geom=mergeGeometries(arr);
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 siteP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsiteP=position;');
    shader.fragmentShader='varying vec3 siteP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 tile = siteP.xz*vec2(.64,.90);
    tile.x+=.5*mod(floor(tile.y),2.);
    vec2 lineDist=min(fract(tile),1.-fract(tile));
    vec2 rib=1.-smoothstep(vec2(.002),fwidth(tile)+.009,lineDist);
    float onFloor=1.-smoothstep(.03,.08,abs(siteP.y-${F.toFixed(4)}));
    float noise=fract(52.982*fract(dot(floor(tile),vec2(.06711,.00584))))-.5;
    float stagger=onFloor*(.061*noise-.15*max(rib.x,rib.y));
    float occ=1.-.22*exp(-max(0.,siteP.y-${F.toFixed(4)})*1.25)*(1.-onFloor);
    diffuseColor.rgb*=occ*(1.+stagger+.015*sin(dot(siteP,vec3(1.,3.,.3))));
    `);
  };
  const mesh=new T.Mesh(geom,mat);mesh.castShadow=mesh.receiveShadow=true;
  mesh.geometry.computeBoundingBox();mesh.userData.filled=mat;
  root.add(mesh);
  arr.forEach(g=>g.dispose());
 });
 return root;
}

export function contacts(p,solids,origin,cx,cz,floor){
  const turn=Math.PI*2/p.n,courses=pierCourses(p);
    const x=cx+origin.x,z=cz+origin.z,y=floor+origin.y-p.floor;
    const F=y+p.floor,L=y+p.shaft1,U=y+p.shaft2,H=y+p.crown;
    solids.clear();
    const slab=p.outer+1.8;
    for(const [scale,top] of [[1.9,F-.48],[1.89,F-.23],[1.86,F]])
      solids.add(round(x,z,slab*scale,F-1.6,top,'thing'));
    for(let i=0;i<p.n;i++){
      const a=p.phase+i*turn,u=Math.cos(a),v=Math.sin(a),yaw=Math.PI/2-a;
      const pier=(from,to,width,lo,hi)=>{
        const r=(from+to)/2;
        solids.add(box(x+u*r,z+v*r,width,(to-from)/2,yaw,lo,hi));
      };
      const deck=p.outer+p.col*.63,front=p.outer-p.col;
      for(const [from,to,half,lo,hi] of courses) pier(from,to,half,F+lo,F+hi);
      pier(p.inner-.4,deck+.4,p.half+.58,L-.72,L-.55);
      pier(p.inner,p.outer-p.col*2.08,p.half*.92,F,H);
      pier(p.inner,p.outer,p.half*1.065,U+.94,H+.52);
      pier(p.drum,p.outer,p.half*.84,H+.52,y+p.eave);
      for(const dx of p.twin?[-p.spacing,p.spacing]:[0]){
        const px=x+u*front+v*dx,pz=z+v*front-u*dx;
        solids.add(round(px,pz,p.col*.94,L-.55,U+.05));
        solids.add(box(px,pz,p.col*1.32,p.col*1.32,yaw,U-.42,U+.94));
      }
    }
    // Leave the central passage open up to the spring of the drum.
    solids.add(round(x,z,p.drum,H-.15,y+p.eave,'wall'));
    const curve=p.curve;
    solids.add(round(x,z,p.cap,y+p.eave-.1,y+p.top,'roof',{sampleTop:(a,b)=>{
      const r=Math.hypot(a-x,b-z);
      for(let j=1;j<curve.length;j++){
        const [b0,r0]=curve[j-1],[b1,r1]=curve[j];
        if(r<=r1&&r1>r0)return y+b0+(b1-b0)*(r-r0)/(r1-r0);
      }
      return y+p.eave;
    }}));
  }
