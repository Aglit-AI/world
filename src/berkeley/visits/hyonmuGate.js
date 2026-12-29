// Hyonmu Gate, north wall of Pyongyang. OpenFreeMap 14/13915/6259,
// POI 408251760 and measured 12.3 x 8.3 m roof. AKS E0063333: one arch,
// three by one bays, eight round columns and projecting masonry. Roof pitch,
// arch radius, stepped returns, paving and colours are estimates.
export const anchor=[673.043,-1146.661];
const yaw=-.657,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const local=(x,z)=>[c*(x-anchor[0])-s*(z-anchor[1]),s*(x-anchor[0])+c*(z-anchor[1])];
export function covers(e,n){
  const [x,z]=local(e,n);return Math.abs(x)<6.42&&Math.abs(z)<4.32;
}
// The service drives go around the gate. Pick up their inside edges with
// a narrow pedestrian approach that stays on the changing hillside.
const line=[[3.7,-18.9],[1.2,-13.4],[0,-8.5],[0,9],[1.2,15],[4,20.2],[8.3,24.5]];
export const probes=[anchor,...line.map(([x,z])=>at(x,z))];
export function hardscape(e,n){
  const [x,z]=local(e,n);
  if(Math.abs(x)<6.7&&Math.abs(z)<4.4)return true;
  if(z< -19||z>24.6||Math.abs(x)>11)return false;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[u,v]=line[i];
    if(z>=b&&z<=v)return Math.abs(x-a-(u-a)*(z-b)/(v-b))<2.05;
  }
  return false;
}
function surface(T){
  const points=[],colors=[],color=new T.Color();
  function panel(a,b,c,d,col,gain=1){
    color.setHex(col).multiplyScalar(gain);
    for(const p of [a,b,c,a,c,d]){points.push(...p);colors.push(color.r,color.g,color.b)}
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    m.receiveShadow=true;return m;
  }
  return {panel,finish};
}
const tone=(i,j)=>.91+.12*Math.cos(i*137.8+j*49.8)+.05*Math.sin(i*7.21-j*19);
export function garden(T,ground){
  const {panel,finish}=surface(T);
  const p=(x,z,h)=>{const [e,n]=at(x,z);return [e,ground(e,n)+h,n]};
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[u,v]=line[i],rows=Math.ceil((v-b)/.375);
    const q=(x,t,h=.081)=>p(a+(u-a)*t+x,b+(v-b)*t,h);
    for(let j=0;j<rows;j++){
      const t=j/rows,r=(j+1)/rows;
      panel(q(-1.64,t,.069),q(1.64,t,.069),q(1.64,r,.069),q(-1.64,r,.069),0x746e62);
      for(let k=-3;k<3;k++){
        const edge=l=>l*.542+(j%2&&Math.abs(l)<3?.17:0);
        const left=edge(k)+.01,right=edge(k+1)-.01;
        panel(q(left,t+.012/rows),q(right,t+.012/rows),q(right,r-.012/rows),q(left,r-.012/rows),0xbcb6a6,tone(j,k));
      }
    }
  }
  const mesh=finish();mesh.name='Hyonmu · stone approach';return mesh;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[],boxes=[],beams=[],{panel,finish}=surface(T);
  root.name='Hyonmu Gate';root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const stone=0xa49e91,bed=0x68655e,cap=0xc1b9a7,tile=0x343c43,red=0xa33f2d,
    jade=0x226157,teal=0x40837a,ivory=0xf2d9ab,blue=0x314b5c,wood=0x713d2c;
  const sides=[-1,1],pi=Math.PI,r=1.65,spring=2.08,h=5.12,d=3.85,w=5.68;
  const box=(...v)=>boxes.push(v),beam=(...v)=>beams.push(v);
  function contact(x,z,a,b,lo,hi){blocks.push([...at(x,z),a,b,yaw,lo,hi])}
  function mass(x,z,a,b,hi){
    contact(x,z,a,b,-5,hi);
    rings.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(x+i*a/2,z+j*b/2)));
  }
  for(const k of sides){
    // Jamb courses, interrupted by a true barrel vault. Overhead contacts
    // follow the lower of each pair of intrados samples.
    mass(k*(w+r)/2,0,w-r,2*d,h);
    box(k*(w+r)/2,(h-3)/2,0,w-r,h+3,2*d-.05,bed);
    for(let j=-5;j<14;j++){
      const y=j*h/14,top=y+h/14-.016;
      const cut=t=>t<spring?r+.42:Math.sqrt(Math.max(0,(r+.42)**2-(t-spring)**2));
      for(const f of sides)for(let i=0;i<5;i++){
        const a=n=>n===0?0:n===5?1:(n+.21*(j%2))/5;
        const p=(t,q,l)=>[k*(cut(t)*(1-q)+w*q+l),t,f*(d+.004)];
        panel(p(y,a(i),.009),p(y,a(i+1),-.009),p(top,a(i+1),-.009),p(top,a(i),.009),stone,tone(i*k,j));
      }
      if(y<spring)box(k*(r+.208),y+.176,0,.414,.349,2*d+.21,cap,tone(k,j));
      if(j>=0&&j<=6)for(let i=0;i<8;i++)box(k*(r+.02),y+.175,(i-3.5)*.965,.061,.35,.948,stone,.76*tone(j,i));
    }
    for(let i=0;i<14;i++){
      const a=i*pi/28,b=(i+1)*pi/28;
      const x=k*r*Math.sin(a),u=k*r*Math.sin(b),y=spring+r*Math.cos(a),v=spring+r*Math.cos(b);
      contact((x+u)/2,0,Math.abs(x-u),2*d,v,h);
      for(const f of sides)panel([x,y,f*d],[u,v,f*d],[u,h,f*d],[x,h,f*d],bed);
    }
    // The short offset returns run perpendicular to the gate. Terminate
    // inside the two mapped drives, before the uncertain wall alignment.
    for(let j=0;j<4;j++){
      const x=k*(w+.78),z=-k*(.5+2.62*j),top=h-j*.38;
      mass(x,z,2.54,2.62,top+.14);
      box(x,(top-3)/2,z,2.52,top+3,2.62,bed);
      for(let n=-5;n<12;n++){
        const y=(n+.5)*top/12;
        box(x,y,z,2.55,top/12-.019,2.60,stone,tone(n,j));
        for(const f of sides)box(x+f*1.286,y,z+(n%2?.33:-.36),.036,top/12-.015,.021,bed);
      }
      box(x,top+.07,z,2.69,.14,2.64,cap);
    }
  }
  for(let j=0;j<21;j++){
    const a=pi*j/21+.002,b=pi*(j+1)/21-.002,R=r+(j===10?.51:.427);
    const p=(t,f,z)=>[f*Math.cos(t),spring+f*Math.sin(t),z];
    for(const k of sides){
      const z=k*(d+.102);
      panel(p(a,r,z),p(b,r,z),p(b,R,z),p(a,R,z),cap,tone(j,3));
      panel(p(a,R,z),p(b,R,z),p(b,R,k*d),p(a,R,k*d),stone);
    }
    panel(p(a,r,-d-.102),p(a,r,d+.102),p(b,r,d+.102),p(b,r,-d-.102),stone,.72*tone(j,5));
  }
  box(0,h-.092,0,2*w+.17,.184,2*d+.19,cap);
  const posts=[-4.18,-1.6,1.6,4.18];
  for(const k of sides){
    for(let i=0;i<11;i++)box((i-5)*1.008,h+.27,k*3.52,.99,.54,.40,stone,tone(i,k));
    box(0,h+.61,k*3.52,11.21,.14,.48,cap);
    contact(0,k*3.52,11.2,.48,h,h+.68);
    for(const x of posts){
      const z=k*2.07;
      box(x,h+.11,z,.49,.22,.49,cap);
      beam([x,h+.2,z],[x,7.66,z],.17,red);
      contact(x,z,.36,.36,h,7.93);
      for(let i=0;i<3;i++){
        const y=7.32+i*.165;
        box(x,y,z,.47+i*.28,.155,.221,i===1?blue:jade);
        box(x,y+.064,z,.222,.145,.52+i*.37,i===1?red:teal);
        box(x,y+.068,z+k*(.27+i*.185),.18,.113,.045,ivory);
        box(x,y+.073,z+k*(.296+i*.185),.086,.058,.011,red);
      }
      beam([x,7.8,z],[x,9.71,0],.103,wood);
    }
    for(const [y,depth,col] of [[7.22,.14,red],[7.36,.14,teal],[7.49,.12,ivory],[7.61,.13,blue],[7.78,.22,jade]]){
      box(0,y,k*2.06,8.63,depth,.26,col);
      box(k*4.18,y,0,.26,depth,4.24,col);
    }
    for(let i=-12;i<=12;i++)box(.326*i,7.63,k*2.201,.135,.075,.043,teal);
    box(k*5.29,h+.24,0,.41,.48,6.64,stone);
    box(k*5.29,h+.545,0,.5,.13,6.68,cap);
    contact(k*5.29,0,.5,6.68,h,h+.61);
  }
  // Dark, red-edged board with the historic right-to-left Hanja
  // on the southwest entry beam. Embassy photograph, February 2026.
  box(0,7.24,2.27,1.85,.61,.11,red);
  box(0,7.24,2.34,1.76,.52,.05,0x241f24);
  const signBoard=document.createElement('canvas');signBoard.width=512;signBoard.height=144;
  const ink=signBoard.getContext('2d');
  ink.fillStyle='#edcf87';ink.font='bold 126px "Noto Serif CJK KR","AppleMyungjo",serif';
  ink.textBaseline='middle';ink.textAlign='center';
  [...'門武玄'].forEach((g,i)=>ink.fillText(g,100+156*i,78));
  const lettering=new T.CanvasTexture(signBoard);lettering.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(1.7,.48),new T.MeshBasicMaterial({map:lettering,alphaTest:.4}));
  sign.position.set(0,7.24,2.371);root.add(sign);
  // Hip-and-gable roof, flared outer corners, raised tile seams and bargeboards.
  const width=t=>4.22+1.90*Math.max(0,(t-.4)/.6);
  const edge=(f,t,k,y=0)=>[width(t)*f,7.99+2.19*(1-t)**1.64+(.13+.56*t)*f**4+y,k*4.1*t];
  for(const k of sides){
    for(let i=-25;i<25;i++){
      const a=i/25,b=(i+1)/25;
      for(let j=0;j<10;j++){
        const t=j/10,u=(j+1)/10;
        panel(edge(a,t,k),edge(b,t,k),edge(b,u,k),edge(a,u,k),tile,tone(i,4));
        beam(edge(a,t,k,.023),edge(a,u,k,.023),.041,0x525b60);
      }
      panel(edge(a,1,k),edge(b,1,k),edge(b,1,k,-.18),edge(a,1,k,-.18),jade);
      beam(edge(a,1,k,-.17),edge(b,1,k,-.17),.04,ivory);
      beam(edge(a,.57,k,-.21),edge(a,1,k,-.19),.055,teal);
    }
    for(const f of sides){
      const apex=edge(k,.4,f),base=[k*4.22,apex[1],0],tip=edge(k,0,f);
      panel(base,apex,tip,tip,wood);
      for(let i=0;i<4;i++)beam(edge(k,i/10,f),edge(k,(i+1)/10,f),.092,ivory);
      for(let i=4;i<10;i++){
        const a=edge(k,i/10,f),b=edge(k,(i+1)/10,f);
        const middle=p=>[p[0],p[1]-.36*(i-4)/6,0];
        const A=middle(a),B=[b[0],b[1]-.36*(i-3)/6,0];
        panel(A,a,b,B,tile);
        beam(a,b,.107,0x62696a);
        for(let j=0;j<12;j++){
          const p=(a,b)=>[a[0],a[1]+(b[1]-a[1])*j/12,b[2]*j/12];
          beam(p(A,a),p(B,b),.036,0x525b60);
        }
      }
    }
    beam(edge(k,0,1,.12),[k*4.47,10.72,0],.12,tile);
  }
  for(let i=-8;i<8;i++)beam(edge(i/8,0,1,.11),edge((i+1)/8,0,1,.11),.154,0x474e53);
  const mesh=finish();mesh.castShadow=true;root.add(mesh);
  const obj=new T.Object3D(),up=new T.Vector3(0,1,0),mat=new T.MeshLambertMaterial();
  function batch(g,list,pose){
    const m=new T.InstancedMesh(g,mat,list.length);
    list.forEach((e,i)=>{const col=pose(...e);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,new T.Color(col))});
    m.castShadow=m.receiveShadow=true;root.add(m);
  }
  batch(new T.BoxGeometry(),boxes,(x,y,z,w,h,d,col,gain=1)=>{
    obj.position.set(x,y,z);obj.scale.set(w,h,d);return new T.Color(col).multiplyScalar(gain);
  });
  batch(new T.CylinderGeometry(1,1,1,coarse?6:10),beams,(a,b,r,col)=>{
    const x=new T.Vector3(...a),y=new T.Vector3(...b),dir=y.clone().sub(x);
    obj.position.lerpVectors(x,y,.5);obj.scale.set(r,dir.length()+.015,r);
    obj.quaternion.setFromUnitVectors(up,dir.normalize());return col;
  });
  return {root,blocks,rings};
}
