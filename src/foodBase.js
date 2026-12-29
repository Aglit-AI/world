import * as T from 'three';
import {baseFoods} from './foodCatalog.js';
// All dishes use the same tabletop scale and camera. No textures or network requests.
export function makeDish(kind,entry,plateRecipe) {
  if(!entry&&!baseFoods.includes(kind))
    throw new RangeError('Unknown food asset: '+kind);
  const root=new T.Group();
  root.name=kind;
  const cream=0xffefce, teal=0x227879, gold=0xe6a33a;
  const materials=new Map();
  function add(geometry,color,x,y,z){
    const vertexColors=!!geometry.attributes.color;
    const key=vertexColors?'tinted'+color:color;
    if(!materials.has(key))materials.set(key,new T.MeshPhongMaterial({
      color,vertexColors,specular:0x25201c,shininess:26
    }));
    const m=new T.Mesh(geometry,materials.get(key));
    m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true;
    root.add(m);
    return m;
  }
  let small,large;
  function oval(color,x,y,z,a,b,c){
    const geometry=a<.2?(small??=new T.SphereGeometry(1,8,6)):(large??=new T.SphereGeometry(1,20,12));
    const m=add(geometry,color,x,y,z);
    m.scale.set(a,b,c);
    return m;
  }
  const disk=(color,x,y,z,r,h,b=r)=>add(new T.CylinderGeometry(r,b,h,32),color,x,y,z);
  const hoop=(color,x,y,z,r,w)=>{
    const m=add(new T.TorusGeometry(r,w,6,r<.25?12:40),color,x,y,z);
    m.rotation.x=Math.PI/2;
    return m;
  };
  function loaf(color,x,y,z,w,h,d){
    // Keep thin grill marks flat. Round cut edges on cubes, toast and fries.
    const edge=Math.min(w,h,d);
    if(edge<.045)return add(new T.BoxGeometry(w,h,d),color,x,y,z);
    const geo=new T.BoxGeometry(w,h,d,3,3,3);
    const {position,normal}=geo.attributes;
    const radius=Math.min(.065,edge*.23);
    const half=new T.Vector3(w,h,d).multiplyScalar(.5);
    const inner=half.clone().addScalar(-radius),p=new T.Vector3(),n=new T.Vector3();
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);
      for(const axis of ['x','y','z']){
        const s=Math.sign(p[axis]);
        const outer=Math.abs(p[axis])>half[axis]*.8;
        n[axis]=outer?s:0;
        p[axis]=inner[axis]*s;
      }
      n.normalize();
      p.addScaledVector(n,radius);
      position.setXYZ(i,p.x,p.y,p.z);
      normal.setXYZ(i,n.x,n.y,n.z);
    }
    return add(geo,color,x,y,z);
  }
  // Turned porcelain with a painted rim and raised foot.
  disk(0xb99a72,0,.025,0,1.16,.05);
  const surface=add(new T.LatheGeometry([[0,.05],[1.1,.05],[1.42,.17],[1.43,.21],[1.39,.23],[1.08,.12],[0,.12]].map(([x,y])=>new T.Vector2(x,y)),48),cream,0,0,0);
  // Soft contact tone in the well, even in the Journal's shadowless viewer.
  const plate=surface.geometry,points=plate.attributes.position,tones=[];
  for(let i=0;i<points.count;i++){
    const r=Math.hypot(points.getX(i),points.getZ(i));
    const light=r<.1?.54:r<1.2?.84:1;
    tones.push(light,light,light);
  }
  plate.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  surface.material=surface.material.clone();
  surface.material.vertexColors=true;
  surface.material.side=T.DoubleSide;
  hoop(teal,0,.227,0,1.399,.018);
  hoop(gold,0,.203,0,1.427,.009);

  if(entry)return plateRecipe(entry,{root,oval,disk,hoop,loaf,add,teal,gold,cream});
  if(kind==='latte'){
    const cup=add(new T.LatheGeometry([[0,.12],[.38,.12],[.48,.16],[.59,.29],[.68,.55],[.7,.92],[.65,.92],[.61,.69],[0,.69]].map(([x,y])=>new T.Vector2(x,y)),64),teal,0,0,0);
    cup.material.side=T.DoubleSide;
    hoop(cream,0,.92,0,.676,.028);
    hoop(gold,0,.18,0,.48,.014);
    const handle=hoop(teal,.72,.57,0,.26,.072);
    handle.rotation.x=0;
    disk(0xd89246,0,.872,0,.656,.036);
    disk(0xb97139,0,.892,0,.595,.006);
    for(let i=0;i<5;i++)for(const sign of [-1,1]){
      const r=.22-i*.028;
      oval(cream,sign*r*.78,.898,-.28+.133*i,r,.009,.064).rotation.y=sign*.45;
    }
    oval(cream,0,.904,.03,.025,.009,.46);
  }else if(kind==='lemon'){
    disk(0xe9fbeb,0,.18,0,.39,.12);
    disk(0xffcf4d,0,.69,0,.47,.94,.39);
    disk(0x83a938,0,1.34,0,.51,.38,.47);
    hoop(0xf4ffe5,0,1.55,0,.508,.027);
    for(let i=0;i<5;i++)loaf(0xd3e8a7,.29*Math.cos(i*1.26),1.54,.29*Math.sin(i*1.26),.2,.11,.18).rotation.y=i;
    disk(teal,.21,1.79,-.1,.037,.65).rotation.z=-.25;
    for(const [r,color,z] of [[.32,0xfdb321,.16],[.283,cream,.179],[.25,0xffdb50,.20]])
      disk(color,-.47,1.45,z,r,.04).rotation.x=Math.PI/2;
    for(let i=0;i<4;i++)loaf(cream,-.47,1.45,.224,.5,.018,.012).rotation.z=i*Math.PI/4;
  }else if(kind==='egg'){
    oval(0xc96e26,0,.29,0,.85,.19,.78);
    oval(0xe9a23e,0,.43,0,.82,.09,.76);
    loaf(0xffb41c,0,.49,0,1.28,.08,1.28).rotation.y=.38;
    for(let i=0;i<7;i++)oval(cream,.51*Math.cos(i*.9),.62,.5*Math.sin(i*.9),.39,.14,.32);
    oval(0xffbb14,.16,.66,.52,.28,.14,.27);
    oval(0xc97527,0,.79,0,.84,.13,.77);
    oval(0xe49b3c,0,.83,0,.83,.28,.76);
    for(let i=0;i<28;i++){
      const r=.68*Math.sqrt(i/28),a=i*2.4;
      oval(cream,r*Math.cos(a),1.11-.24*r*r,r*Math.sin(a),.05,.015,.023).rotation.y=a;
    }
  }else if(kind==='oats'){
    disk(teal,0,.48,0,.89,.71,.47);
    hoop(cream,0,.84,0,.88,.04);
    disk(0xe6bc84,0,.81,0,.84,.08);
    for(let i=0;i<82;i++){
      const r=.75*Math.sqrt(i/82),a=i*2.4;
      oval([0xffdfac,0xd2a066,0x8a3041,0xf8d898,0x653440][i%5],r*Math.cos(a),.86+.09*(1-r),r*Math.sin(a),.105,.058,.07).rotation.y=a;
    }
  }else if(kind==='wings'){
    for(let i=0;i<4;i++){
      const angle=i*1.57+.46,x=.58*Math.cos(angle),z=.58*Math.sin(angle);
      const wing=new T.Group();
      root.add(wing);
      const piece=(...args)=>{const m=oval(...args);wing.add(m);return m};
      piece(0xab3816,0,0,0,.56,.224,.24);
      piece(0xd5521b,-.26,.04,0,.33,.27,.31);
      piece(0xc44412,.39,.048,0,.2,.17,.19);
      for(let j=0;j<9;j++)piece(j%2?0xe7822e:0x842e15,-.45+j*.095,.18+.12*Math.cos(j*.45),.08*Math.sin(j*4),.067,.052,.064);
      wing.position.set(x,.39,z);wing.rotation.y=-angle+1.26;
    }
    disk(teal,0,.33,0,.285,.4,.21);
    disk(cream,0,.54,0,.27,.03);
    for(let i=0;i<6;i++)oval(0x448333,.16*Math.cos(i),.56,.14*Math.sin(i),.028,.01,.015);
  }else{
    function wedge(color,y,height){
      const s=new T.Shape();
      s.moveTo(0,-1.19);s.lineTo(-.91,.69);s.quadraticCurveTo(0,1.18,.91,.69);s.closePath();
      add(new T.ExtrudeGeometry(s,{depth:height,bevelSegments:3,bevelSize:.036,bevelThickness:.03}),color,0,y,0).rotation.x=-Math.PI/2;
    }
    wedge(0xd68939,.16,.12);wedge(0xb63612,.3,.04);wedge(0xffc54d,.36,.05);
    const curve=new T.QuadraticBezierCurve3(new T.Vector3(-.91,.43,-.69),new T.Vector3(0,.43,-1.18),new T.Vector3(.91,.43,-.69));
    add(new T.TubeGeometry(curve,32,.145,12,false),0xd5822e,0,0,0);
    for(let i=0;i<46;i++){
      const a=(i+.5)/46,x=1.82*a-.91,z=-.69-.98*a*(1-a);
      oval([0xbb6022,0xf19d37,0x9f461a,0xf3af49][i%4],x,.544+.013*Math.sin(5*i),z+.046*Math.cos(i*4),.029+.009*(i%4),.028,.042);
    }
    for(let i=0;i<18;i++){
      const z=-.58+i*.079;
      oval(i%3?0xffdb70:0xe59136,Math.sin(i*4.1)*(.98-z)*.35,.449,z,.07,.013,.05);
    }
    for(const [x,z] of [[-.43,-.41],[.05,-.48],[.46,-.4],[-.21,.01],[.21,.03],[0,.49]]){
      if(kind==='pepperoni'){
        disk(0x972815,x,.46,z,.182,.035);
        disk(0xe34e26,x,.48,z,.158,.017);
        for(let j=0;j<4;j++)oval(0xffac61,x+.09*Math.cos(j*2),.491,z+.09*Math.sin(j*2),.021,.007,.018);
      }else if(kind==='veggie'){
        hoop(0x4c8733,x,.49,z,.131,.028);
        hoop(0x36243a,x+.085,.51,z+.09,.063,.024);
        oval(0xd63820,x-.08,.5,z-.07,.09,.04,.06);
      }
    }
  }
  return root;
}

// Batch repeated toppings once when selected. Rotation only moves the parent.
export function batchToppings(group){
  const batches=new Map();
  for(const part of group.children){
    if(part.geometry?.type!=='SphereGeometry')continue;
    if(!batches.has(part.geometry))batches.set(part.geometry,[]);
    batches.get(part.geometry).push(part);
  }
  for(const [geometry,parts] of batches){
    if(parts.length<8)continue;
    const batch=new T.InstancedMesh(geometry,new T.MeshPhongMaterial({specular:0x25201c,shininess:26}),parts.length);
    batch.castShadow=batch.receiveShadow=true;
    parts.forEach((part,i)=>{
      part.updateMatrix();
      batch.setMatrixAt(i,part.matrix);
      batch.setColorAt(i,part.material.color);
      group.remove(part);
    });
    group.add(batch);
  }
}

export function disposeDish(model){
  const resources=new Set();
  model.traverse(m=>{
    if(!m.isMesh)return;
    if(m.isInstancedMesh)m.dispose();
    resources.add(m.geometry);
    resources.add(m.material);
  });
  resources.forEach(resource=>resource.dispose());
}

// Keep one small GPU surface across visits. Only draw on resize, selection or rotation.
let renderer;
export function foodViewer(host,items,label,build=makeDish){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,40);
  if(!renderer){
    renderer=new T.WebGLRenderer({alpha:true,antialias:true});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
  }
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label',label);
  host.append(canvas);
  const sun=new T.DirectionalLight(0xffebcf,2.5);
  sun.position.set(3,6,4);sun.castShadow=true;
  sun.shadow.mapSize.set(512,512);
  Object.assign(sun.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:14});
  sun.shadow.normalBias=.015;
  scene.add(sun,new T.HemisphereLight(0xfff8ec,0xc5aba6,1.9));
  let model,yaw=.35,pitch=.59,drag;
  let frame=0;
  function draw(){
    if(frame)return;
    frame=requestAnimationFrame(render);
  }
  function render(){
    frame=0;
    const w=host.clientWidth,h=host.clientHeight;
    if(!model||!w||!h)return;
    const ratio=Math.min(devicePixelRatio,1.5,768/Math.max(w,h));
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
      renderer.setSize(Math.floor(w*ratio),Math.floor(h*ratio),false);
    // Account for the plate's low front edge relative to a tall dish.
    const r=Math.max(1.22,1.59*h/w,1.49*Math.sin(pitch)+Math.max(0,model.userData.center-.17)*Math.cos(pitch));
    camera.top=r;camera.bottom=-r;camera.right=r*w/h;camera.left=-camera.right;
    camera.updateProjectionMatrix();
    const y=model.userData.center;
    camera.position.set(0,y+6*Math.sin(pitch),6*Math.cos(pitch));
    camera.lookAt(0,y,0);model.rotation.y=yaw;
    renderer.render(scene,camera);
  }
  function clear(){
    if(!model)return;
    scene.remove(model);
    disposeDish(model);
    model=null;
  }
  function select(index){
    const [name,kind]=items[index];
    const next=build(kind);
    batchToppings(next);
    clear();
    model=next;
    canvas.setAttribute('aria-label',name+' · '+label);
    model.userData.center??=kind==='lemon' ? .75 : kind==='latte' ? .32 : .19;
    pitch=model.userData.pitch??(kind==='lemon' ? .37 : kind==='latte' ? .64 : .74);
    yaw=.35;
    drag=null;
    scene.add(model);
    draw();
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch};
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    yaw=drag.yaw+(e.clientX-drag.x)*.018;
    pitch=T.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)*.012,.17,1.42);
    draw();
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();yaw+=e.key==='ArrowLeft'?-.3:.3;draw();
  };
  const resize=new ResizeObserver(draw);
  resize.observe(host);
  return {select,reset(){yaw=.35;pitch=model?.userData.pitch??.68;draw()},dispose(){
    resize.disconnect();cancelAnimationFrame(frame);clear();sun.shadow.dispose();
    canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=canvas.onkeydown=null;
    canvas.remove();
  }};
}
