import * as T from 'three';

export const axleInset=type=>type===18?.8:type===7||type===10?.82:type===8?.41:.59;

// All body trim is
// batched into the existing shell, including the arches and diffuser.
export function bodyTrim(type,[l,w,h,roof,rear,front],box,face){
  const dark='#151d28',alloy='#a0b5bf',gt=type===18;
  for(const side of [-1,1]){
    for(const z of [l-axleInset(type),axleInset(type)-l]){
      const arch=(i,r,d)=>[(w+d)*side,.32+Math.sin(i*.15708)*r,z+Math.cos(i*.15708)*r];
      for(let i=-2;i<22;i++){
        face(arch(i,.377,.008),arch(i+1,.377,.008),arch(i+1,.344,.036),arch(i,.344,.036),gt?null:dark);
        face(arch(i,.344,.036),arch(i+1,.344,.036),arch(i+1,.01,.012),arch(i,.01,.012),dark);
      }
    }
    box(side*(w+.012),.261,0,.052,.06,l*2-2.37,dark);
    box(side*(w+.012),h-.193,front-.41,.014,.39,.011,dark);
    box(side*(w+.013),h-.193,-.41,.012,.39,.013,dark);
    // Projector inserts, running lights and mirror glass.
    box(side*.51,h-.27,l+.043,.333,.018,.018,'#c0ebff');
    box(side*(w+.028),h+.056,front-.32,.159,.079,.009,'#91b4c7');
    box(side*.53,h-.225,-l-.023,.34,.021,.026,'#ff7c61');
    box(side*.69,.325,-l+.002,.135,.034,.053,'#d44234');
    if(gt){
      // A rising quarter panel blends the rear haunch into the C pillar.
      const p=(x,y,z)=>[side*x,y,z];
      face(p(.74,1.207,-.71),p(.74,1.207,-.45),p(.884,.83,-1.09),p(.87,.83,-1.68),null);
      face(p(.87,.83,-1.68),p(.884,.83,-1.09),p(.936,.7,-.93),p(.936,.7,-1.84),null);
      face(p(.936,.7,-.93),p(.936,.7,-.61),p(.937,.36,-.32),p(.937,.36,-.88),dark);
      for(let n=0;n<3;n++)box(.942*side,.43+n*.09,-.71,.014,.014,.24,'#556776');
      face(p(.941,.37,-.32),p(.941,.37,.83),p(.94,.32,.95),p(.94,.31,-.4),'#253443');
      face(p(.891,.814,1.02),p(.891,.807,1.82),p(.54,.832,1.89),p(.37,.832,1.052),null);
      box(side*.83,h+.18,-1.885,.028,.1,.26,dark);
      for(let j=0;j<4;j++)box(side*.49,h+.007,1.26+j*.061,.21,.018,.028,dark);
    }
    const pipe=(i,r,z)=>[side*.49+Math.cos(i*Math.PI/8)*r,.292+Math.sin(i*Math.PI/8)*r,-l+z];
    if(gt||side>0&&type!==5&&type!==6&&type<14)for(let i=0;i<16;i++){
      face(pipe(i,.069,-.073),pipe(i+1,.069,-.073),pipe(i+1,.069,.14),pipe(i,.069,.14),alloy);
      face(pipe(i,.069,-.073),pipe(i+1,.069,-.073),pipe(i+1,.053,-.075),pipe(i,.053,-.075),alloy);
      face(pipe(i,.053,-.075),pipe(i+1,.053,-.075),pipe(i+1,0,-.07),pipe(i,0,-.07),dark);
    }
  }
  if(gt){
    box(0,.706,-l-.009,1.53,.137,.045,dark);
    box(0,.742,-l-.034,1.423,.018,.014,'#f64e47');
    for(const side of [-1,1]){
      box(side*.54,.685,-l-.04,.352,.054,.015,'#bc2326');
      for(let i=0;i<7;i++)box(side*(.392+i*.049),.683,-l-.051,.027,.046,.012,'#ff5041');
    }
    for(let j=0;j<5;j++)box(0,.842,-1.69-j*.053,1.09,.019,.024,dark);
    box(0,.45,l+.04,1.02,.216,.034,dark);
    for(let j=0;j<4;j++)box(0,.369+j*.047,l+.062,.96,.013,.014,'#43505d');
  }
  box(0,.264,-l+.044,.78,.1,.135,dark);
  for(let i=-2;i<=2;i++)box(i*.155,.232,-l+.018,.024,.123,.162,'#364151');
  // Recessed plate with a small five-letter stamped wordmark.
  box(0,.532,-l-.026,.43,.133,.028,dark);
  box(0,.532,-l-.043,.389,.104,.01,'#edf1ef');
  const stamp=['010101111101101','011100101101011','100100100100111','111010010010111','111010010010010'];
  stamp.forEach((bits,k)=>{
    for(let i=0;i<15;i++)if(bits[i]==='1')
      box((2-k)*.064+(1-i%3)*.015,.562-Math.floor(i/3)*.015,-l-.05,.015,.016,.004,dark);
  });
}

// Small indexed-looking radial parts share a single triangle buffer.
function radial(build){
  const pos=[],colors=[],color=new T.Color();
  function quad(a,b,c,d,tint){
    color.setHex(tint);
    for(const point of [a,b,c,c,d,a]){
      pos.push(...point);colors.push(color.r,color.g,color.b);
    }
  }
  build(quad);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  return geo;
}
export function wheel(){
  return radial(quad=>{
    const p=(i,r,x)=>[x,r*Math.cos(i*Math.PI/20),r*Math.sin(i*Math.PI/20)];
    const rings=[[-.105,.01],[-.105,.295],[-.086,.322],[.08,.322],[.112,.297],[.115,.234],[.115,.217],[.096,.202],[.093,.033]];
    const tint=[0x161821,0x232630,0x161720,0x272932,0x171820,0xc1c9cf,0x414b59,0x303742];
    for(let i=0;i<40;i++){
      for(let j=1;j<rings.length;j++){
        const [a,r]=rings[j-1],[b,s]=rings[j];
        quad(p(i,r,a),p(i+1,r,a),p(i+1,s,b),p(i,s,b),j===3&&i%2?0x222329:tint[j-1]);
      }
      for(const sign of [-1,1])if(!(i%8)){
        quad(p(i-.7,.046,.123),p(i+.7,.046,.123),p(i+sign*1.32+.44,.219,.118),p(i+sign*1.32-.44,.219,.118),0xced5da);
      }
      quad(p(i,.052,.126),p(i+1,.052,.126),p(i+1,0,.126),p(i,0,.126),0x777f8b);
    }
  });
}
// Twin recessed instruments behind the wheel. Local +X is driver's left.
function binnacle(){
  const panel=new T.Group();
  const face=radial(quad=>{
    for(const sign of [-1,1]){
      const pt=(a,r,z)=>[sign*.101+Math.sin(a)*r,Math.cos(a)*r,z];
      for(let j=0;j<48;j++){
        const a=j*Math.PI/24,b=a+Math.PI/24;
        quad(pt(a,.101,0),pt(b,.101,0),pt(b,0,0),pt(a,0,0),0x101925);
        quad(pt(a,.097,-.002),pt(b,.097,-.002),pt(b,.093,-.002),pt(a,.093,-.002),0x677d90);
        quad(pt(a,.101,0),pt(b,.101,0),pt(b,.1,-.035),pt(a,.1,-.035),0x213345);
        if(j>40)continue;
        const angle=2.29-j*.1145,len=j%5?.076:.062;
        const tint=j>33&&sign===1?0xff6445:j%5?0x8cacc2:0xe0f6ff;
        quad(pt(angle-.018,.088,-.003),pt(angle+.018,.088,-.003),
          pt(angle+.022,len,-.003),pt(angle-.022,len,-.003),tint);
      }
      for(let i=-2;i<=2;i++){
        const x=sign*.101+i*.011;
        quad([x-.004,-.041,-.002],[x+.004,-.041,-.002],[x+.004,-.05,-.002],[x-.004,-.05,-.002],0x5ed8d1);
      }
    }
  });
  panel.add(new T.Mesh(face,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  const needles=[];
  for(const sign of [-1,1]){
    const g=new T.BoxGeometry(.006,.087,.003);
    g.translate(0,.031,0);
    const pointer=new T.Mesh(g,new T.MeshBasicMaterial({color:sign===1?0xff583e:0x75ffdf}));
    pointer.position.set(sign*.101,0,-.008);panel.add(pointer);needles.push(pointer);
  }
  panel.userData.read=(speed,rpm)=>{
    needles[0].rotation.z=Math.min(1,Math.abs(speed)/62)*4.58-2.29;
    needles[1].rotation.z=rpm*4.58-2.29;
  };
  return panel;
}

function steering(){
  return radial(quad=>{
    const p=(i,r)=>[r*Math.sin(i*Math.PI/24),r*Math.cos(i*Math.PI/24),0];
    for(let i=0;i<48;i++){
      quad(p(i,.169),p(i+1,.169),p(i+1,.145),p(i,.145),!i||i===47?0xffb24d:0x111a27);
      quad(p(i,.06),p(i+1,.06),p(i+1,0),p(i,0),0x242e39);
    }
    for(const i of [12,24,36])quad(p(i-1,.15),p(i+1,.15),p(i+2,.05),p(i-2,.05),0x697683);
  });
}
// A soft contact patch, with alpha baked into the vertices. Shares a
// single instanced draw for traffic and needs no shadow map or texture.
export function contactShade(count){
  const geo=new T.PlaneGeometry(2,2,12,12);
  geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)),z=Math.abs(p.getZ(i));
    const a=Math.max(0,1-Math.pow(x,4))*Math.max(0,1-Math.pow(z,6));
    colors.push(.01,.014,.022,.68*a);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
  if(!count)return new T.Mesh(geo,mat);
  geo.setAttribute('opacityScale',new T.InstancedBufferAttribute(new Float32Array(count),1));
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float opacityScale;\n'+shader.vertexShader.replace(
      '#include <color_vertex>','#include <color_vertex>\n vColor.a*=opacityScale;');
  };
  const m=new T.InstancedMesh(geo,mat,count);
  m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return m;
}
export function runningGear(mesh,[length,width,h],type,driver){
  const axle=length-axleInset(type);
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:28,specular:0x383c40});
  const wheels=new T.InstancedMesh(wheel(),material,4);
  wheels.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const lamps=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xd73231}),3);
  const pose=new T.Object3D();
  for(let i=0;i<3;i++){
    const side=i-1;
    pose.position.set(side*.54,h-(type===18?(side?.148:.09):(side?.29:.18)),-length-(type===18?.064:.052));
    pose.scale.set(side?.298:.41,side?.065:.023,.018);
    pose.updateMatrix();lamps.setMatrixAt(i,pose.matrix);
  }
  const shade=mesh.userData.shade=contactShade();
  shade.scale.set(width+.49,1,length+.55);
  shade.position.y=driver?.107:.023;
  mesh.add(wheels,lamps,shade);
  const panes=mesh.material[1];
  let rim,panel;
  if(driver){
    const e=mesh.userData.eye;
    rim=new T.Mesh(steering(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    rim.position.set(e.side,e.height-.263,e.seat+.45);rim.rotation.x=.32;
    panel=binnacle();
    panel.position.set(e.side,e.height-.286,e.seat+.68);
    panel.rotation.x=.36;
    mesh.add(rim,panel);
  }
  let phase=0;
  function update(dt,speed,steer,braking,pitch,roll,view,rpm=0){
    shade.rotation.set(-pitch,0,-roll,'ZXY');
    panes.opacity=view===1?.073:.68;
    panes.color.setHex(view===1?0xffffff:0x6e8ca8);
    phase=(phase+speed*dt/.322)%(2*Math.PI);
    lamps.material.color.setHex(braking?0xff4936:0xab1928);
    if(braking)lamps.material.color.multiplyScalar(2.5);
    if(rim){
      rim.rotation.z=steer*4.3;rim.visible=panel.visible=view===1;
      if(panel.visible)panel.userData.read(speed,rpm);
    }
    for(let i=0;i<4;i++){
      const side=i%2?1:-1,x=side*(width-.042),z=i<2?axle:-axle;
      pose.position.set(x,.321+pitch*z-roll*x,z);
      pose.rotation.set(phase*side,(side<0?Math.PI:0)+(z>0?steer:0),0,'YXZ');
      pose.scale.set(1,1,1);pose.updateMatrix();wheels.setMatrixAt(i,pose.matrix);
    }
    wheels.instanceMatrix.needsUpdate=true;
  }
  update(0,0,0,false,0,0,0);
  mesh.userData.axle=axle;mesh.userData.wheels=update;
}
