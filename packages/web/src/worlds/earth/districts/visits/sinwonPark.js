// Sinwon Riverside Park and Kumran Islet. Metres east / south of Mansu Hill.
// OpenFreeMap 14/13914/6259, ways 346882712, 24777439 and river 2636911.
// CNES/SPOT 2006-09-29 and later overhead imagery. Roof shapes and
// garden layout from above, architectural details and colours estimated.
// The mapped footbridge and water cutout remain owned by streets.
export const anchor=[-691,-58];
const tau=Math.PI*2;
const island=[[-733.9,0],[-735.7,26.5],[-730.6,38.1],[-726.5,43.2],[-720,46.9],
 [-715.3,45.5],[-697.2,30.2],[-688,17.7],[-679.6,4.2],[-667.5,-17.6],
 [-656.4,-56.6],[-656.4,-63.5],[-657.3,-69.5],[-662.9,-80.2],[-666.6,-84.4],
 [-673.1,-87.2],[-681,-87.2],[-690.7,-83],[-699.6,-77.9],[-708.8,-66.3],
 [-720.9,-45.9],[-724.6,-36.2],[-733.9,0]];
const promenade=[[-773.78,55.7],[-764.03,42.24],[-758.47,31.58],[-756.15,18.12],
 [-753.83,-28.73],[-749.19,-45.43],[-741.77,-63.98],[-733.42,-81.15],
 [-728.78,-88.10],[-703.73,-108.98],[-690.74,-121.5],[-677.75,-135.88],
 [-673.58,-142.38],[-669.4,-152.12],[-665.23,-171.6],[-659.2,-223.09],[-658.27,-262.98]];
const paths=[[-700,-44],[-680.1,-41.3],[-676.4,-38.9],[-709.3,30.2],
 [-721.4,25.1],[-711.2,-20.4],[-700,-44]];
function batch(T){
  const points=[],colors=[],indices=[],tint=new T.Color();
  function face(a,b,c,d,col){
    const i=points.length/3;
    tint.setHex(col);
    for(const p of [a,b,c,d]){
      points.push(...p);colors.push(tint.r,tint.g,tint.b);
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function finish(name){
    const g=new T.BufferGeometry(),root=new T.Group();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();
    const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    m.receiveShadow=true;m.castShadow=true;root.add(m);root.name=name;return root;
  }
  return {face,finish};
}
export function build(T,coarse,lookout=false){
  const {face,finish}=batch(T),blocks=[],rings=[];
  const cream=0xe2d7bf,stone=0xbab6aa,wood=0x80452f,green=0x38726b;
  function frame(x,z,a){
    const c=Math.cos(a),s=Math.sin(a);
    const place=(u,v,h)=>[x+u*c+v*s,h,z-u*s+v*c];
    function box(u,v,y,w,d,h,col,solid=false){
      const p=(i,j,k)=>place(u+i*w/2,v+j*d/2,y+k*h/2);
      const A=p(-1,1,-1),B=p(1,1,-1),C=p(1,1,1),D=p(-1,1,1);
      const E=p(-1,-1,-1),F=p(1,-1,-1),G=p(1,-1,1),H=p(-1,-1,1);
      face(A,B,C,D,col);face(F,E,H,G,col);face(E,A,D,H,col);face(B,F,G,C,col);
      face(D,C,G,H,col);face(E,F,B,A,col);
      const [e,,n]=place(u,v,0);
      if(solid)blocks.push([e,n,w,d,a,y-h/2,y+h/2]);
    }
    return {place,box};
  }
  function hall(ring,w,d,yaw){
    rings.push(ring);
    const [x,z]=ring.reduce(([e,n],[u,v])=>[e+u/4,n+v/4],[0,0]);
    const {place,box}=frame(x,z,yaw);
    box(0,0,.61,w-.58,d-.54,4.98,cream,true);
    box(0,0,.17,w-.35,d-.31,.35,stone);
    box(0,0,3.18,w,d,.21,0xb1c5b6,true);
    box(0,0,3.36,w+.2,d+.16,.16,0x27504d);
    const bays=Math.round(w/2.92);
    for(const k of [-1,1]){
      for(let j=0;j<bays;j++){
        const u=(j+.5-bays/2)*(w-.85)/bays;
        const f=k*(d*.5-.246),span=(w-.85)/bays-.52;
        box(u,f,1.7,span,.085,1.67,0x406268);
        box(u,f+k*.066,1.7,.058,.065,1.67,cream);
        box(u,f+k*.066,2.12,span,.065,.072,cream);
        box(u,f+k*.05,.835,span+.12,.17,.12,stone);
      }
    }
    // Hipped roofs with long tiled blades and a separate ridge cap.
    const a=w/2+.14,b=d/2+.16,end=a-b,N=coarse?12:Math.round(w/.34);
    for(const k of [-1,1]){
      for(let j=0;j<N;j++){
        const s=2*j/N-1,t=2*(j+1)/N-1;
        face(place(s*a,k*b,3.42),place(t*a,k*b,3.42),place(t*end,0,4.88),place(s*end,0,4.88),j%2?green:0x417c76);
      }
      face(place(k*a,-b,3.42),place(k*a,b,3.42),place(k*end,0,4.88),place(k*end,0,4.88),0x356c65);
      box(0,k*b,3.42,w+.28,.11,.14,0x578880);
    }
    box(0,0,4.92,end*2+.37,.24,.2,0x628f86,true);
    for(let j=-2;j<=2;j++)blocks.push([x+Math.sin(yaw)*j*d/5,z+Math.cos(yaw)*j*d/5,w,d/5,yaw,3.25,4.88-Math.abs(j)*.59]);
  }
  if(!lookout){
  hall([[-708.83,-51.46],[-702.34,-61.66],[-706.51,-64.45],[-713.01,-54.24]],12.1,5.02,1.004);
  hall([[-672.65,-48.67],[-669.4,-53.78],[-688.89,-65.84],[-692.13,-60.74]],22.92,6.05,-.555);
    return {root:finish('Kumran Islet · 금란도'),blocks,rings};
  }
  // Reference the southern tip directly after the river grade refresh.
  const rim=[[-715.79,41.78],[-716.26,36.68],[-720.89,34.82],[-725.07,37.61],[-724.14,42.71],[-719.5,44.56]];
  rings.push(rim);
  const x=-720.28,z=39.7,floor=.19;
  const roof=(j,r,h)=>{
    const [e,n]=rim[j%6];return [x+(e-x)*r,floor+h,z+(n-z)*r];
  };
  for(let i=0;i<6;i++){
    const [e,,n]=roof(i,.72,0),a=Math.atan2(e-x,n-z);
    const {box}=frame(e,n,a);
    box(0,0,floor+1.36,.31,.31,2.82,wood,true);
    box(0,0,floor+.18,.51,.51,.4,stone,true);
    box(0,0,floor+2.69,.68,.65,.37,0x663020);
    face(roof(i,.91,-1.34),roof(i+1,.91,-1.34),roof(i+1,.91,0),roof(i,.91,0),stone);
    face(roof(i,.91,0),roof(i+1,.91,0),roof(i+1,0,0),roof(i,0,0),cream);
    face(roof(i,1,2.75),roof(i+1,1,2.75),roof(i+1,0,2.75),roof(i,0,2.75),0x613b2c);
    face(roof(i,1,2.75),roof(i+1,1,2.75),roof(i+1,1,2.98),roof(i,1,2.98),wood);
    face(roof(i,1,2.98),roof(i+1,1,2.98),roof(i+1,.51,3.59),roof(i,.51,3.59),0x994831);
    face(roof(i,.51,3.59),roof(i+1,.51,3.59),roof(i+1,0,4.71),roof(i,0,4.71),0x86402b);
  }
  for(let j=0;j<3;j++){
    blocks.push([x,z,4.36,7.72,.136+j*Math.PI/3,floor-1.34,floor]);
    blocks.push([x,z,4.9,8.5,.136+j*Math.PI/3,floor+2.75,floor+3.22]);
  }
  blocks.push([x,z,4.4,4.4,0,floor+3.22,floor+4.27]);
  return {root:finish('Kumran Islet · 금란도'),blocks,rings};
}

export function hardscape(x,z){
  if(x< -742||x> -648||z< -92||z>50)return false;
  let yes=false;
  for(let i=1;i<island.length;i++){
    const [a,b]=island[i-1],[u,v]=island[i];
    if((z>b)!==(z>v)&&x<a+(z-b)*(u-a)/(v-b))yes=!yes;
  }
  return yes;
}
// Ground-conforming elements are rebuilt only when local tile grade changes.
export function garden(T,ground){
  const {face,finish}=batch(T);
  const cache=new Map();
  function grade(x,z){
    const k=Math.round(x*40)*32000+Math.round(z*40);
    if(!cache.has(k))cache.set(k,ground(x,z));
    return cache.get(k);
  }
  function strip(path,left,right,h,tint,edge=false){
    let prev;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z,d=Math.hypot(dx,dz),N=Math.ceil(d/1.21);
      const p=(k,l)=>{
        const e=x+dx*k/N+dz*l/d,n=z+dz*k/N-dx*l/d;
        return [e,grade(e,n)+h,n];
      };
      for(let k=0;k<=N;k++){
        const A=p(k,left),B=p(k,right);
        if(prev){
          const [C,D]=prev;
          face(A,B,D,C,k%3===1&&edge?0xbab39f:tint);
          if(edge)face(C,A,[A[0],A[1]-.68,A[2]],[C[0],C[1]-.68,C[2]],0x908879);
        }
        prev=[A,B];
      }
    }
  }
  strip(island,.18,.82,.136,0xd3cab8,true);
  for(const path of [promenade,paths,[[-715.8,-51.9],[-700,-44]],[[-707.9,-48.2],[-692.6,-68.6]]]){
    strip(path,-1.19,1.19,.085,0xd2cdc0);
    for(const k of [-1,1])strip(path,k*1.19,k*1.31,.113,0xb2a998);
  }
  strip([[-715,27.7],[-718.5,35.7]],-1.02,1.02,.078,0xc8c3b7);
  // A narrow pale return follows the garden axis inside the mapped loop.
  strip([[-704,-34],[-689,-31],[-697,-13],[-705,7],[-711,19],[-716,17]],-.61,.61,.078,0xd7d2c6);
  let seed=24777439;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function evergreen(x,z,h,r){
    const y=grade(x,z),rot=rand()*tau;
    const leaf=[0x38603e,0x34583f,0x45673b,0x466547][Math.floor(rand()*4)];
    // Low, irregular evergreen masses so the path and lookout stay visible.
    for(let j=0;j<3;j++){
      const start=y+h*(.025+j*.235),size=r*(1-j*.207),phase=rot+j*.375;
      const ring=(i,t)=>{
        const a=phase+i*tau/8,s=size*(1-t*.88)*(.98+.13*Math.sin(a*4+.31));
        return [x+s*Math.sin(a),start+h*(t*.48+.05*Math.cos(3*a)),z+s*Math.cos(a)];
      };
      for(let i=0;i<8;i++){
        face(ring(i,0),ring(i+1,0),ring(i+1,1),ring(i,1),leaf);
        face(ring(i,1),ring(i+1,1),[x,start+h*.53,z],[x,start+h*.53,z],leaf);
      }
    }
  }
  function row(x,z,u,v,count,size){
    for(let j=0;j<count;j++){
      const t=(j+.5)/count;
      evergreen(x+(u-x)*t+rand()*.57,z+(v-z)*t+rand()*.46,size*(1.23+rand()*.91),size*(.67+.36*rand()));
    }
  }
  row(-714.6,-20,-723,21,14,1.46);
  row(-674,-34,-702,22,19,1.5);
  row(-721,-15,-727,23,10,1.84);
  row(-700,-35,-692,-33,5,.82);
  row(-748,-184,-778,-122,23,1.84);
  row(-773,-120,-795,-82,16,1.75);
  // Mixed canopy along the two satellite-visible margins. Leave the
  // bridge landing, path axis and south pavilion free of trunks.
  const walk=finish('Sinwon riverside walk · 신원강안공원');
  const trunks=[],leaves=[];
  function grove(x,z,u,v,count,scale){
    for(let j=0;j<count;j++){
      const t=(j+rand()*.6)/count;
      const e=x+(u-x)*t+rand()*2-1,n=z+(v-z)*t+rand()*2-1;
      const y=grade(e,n),h=scale*(.69+.4*rand()),r=h*.25;
      trunks.push([e,y+h*.27-.1,n,.14,h*.56,.14,0x614d40]);
      for(let k=0;k<5;k++){
        const a=k*2.4,l=k===0?0:.63*r;
        leaves.push([e+l*Math.cos(a),y+h*(k===0?.79:.57+rand()*.13),n+l*Math.sin(a),
          r*(.72+rand()*.24),r*(.91+rand()*.34),r*.83,[0x466b40,0x5e8341,0x456a45,0x719350,0x3e653c][(k+j)%5]]);
      }
    }
  }
  grove(-681,-36,-711,25,10,8);
  grove(-726,20,-722,-29,8,7);
  grove(-695,-77,-668,-72,6,6);
  grove(-748,-103,-773,-34,16,10);
  grove(-715,-138,-748,-107,9,11);
  for(const [data,g] of [[trunks,new T.CylinderGeometry(.8,1.25,1,7)],[leaves,new T.IcosahedronGeometry(1,1)]]){
    const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),data.length);
    const m=new T.Object3D();
    data.forEach(([x,y,z,w,h,d,col],i)=>{
      m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=i*2.4;m.updateMatrix();
      mesh.setMatrixAt(i,m.matrix);mesh.setColorAt(i,new T.Color(col));
    });
    mesh.receiveShadow=true;walk.add(mesh);
  }
  return walk;
}
