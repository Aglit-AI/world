// Dev-only isolated component review. Never imports the game entry point.
const host=document.getElementById('ui-root');
const status=document.getElementById('status');
const view=new URLSearchParams(location.search).get('view')||'front';
async function review(){
  if(!['https://world.dev.aglit.ai','http://localhost:8801'].includes(location.origin))return;
  if(['lobby-plan','balcony-plan'].includes(view)&&new URLSearchParams(location.search).get('hall')==='cantor'){
    const {lobbyStudy}=await import('./worlds/earth/districts/cantorLobby.js');
    const {indoorMap}=await import('./maps/indoorMap.js');
    const study=lobbyStudy((a,d)=>[a,-d],1,0);
    const upper=view==='balcony-plan';
    status.textContent=upper?'Cantor · Balcony 208 · F2 study':'Cantor · Lobby 111 · F1 study';
    const here=study.mapAt(0,5.25,1.55);
    return indoorMap(host,upper?study.mapAt(0,19.95,here.plans[1].y):here);
  }
  if(view==='plan'){
    const style=document.createElement('link');
    style.rel='stylesheet';style.href=new URL('./ui/worldMenu.css',import.meta.url);document.head.append(style);
    const building=new URLSearchParams(location.search).get('building');
    const {showPlans}=['stanford','hoover','cantor1','cantor2'].includes(building)?await import('./maps/submaps/stanford.js'):await import('./maps/submaps/view.js');
    return showPlans(host,{building},new AbortController().signal);
  }
  const T=await import(new URL('/assets/vendor/three/build/three.module.js',location.origin).href);
  const key=new URLSearchParams(location.search).get('hall');
  let portalPose;
  const hall=['south','sproul','stanford','hoover','cantor'].includes(key)?key:'wheeler';
  const name=hall==='cantor'?'Stanford · Cantor Arts Center':hall==='hoover'?'Stanford · Hoover Tower':hall==='stanford'?'Stanford · Memorial Church':hall[0].toUpperCase()+hall.slice(1)+' Hall';
  document.getElementById('angle').href='?hall='+hall+'&view='+(view==='angle'?'front':'angle');
  const scene=new T.Scene(),positions=[],colors=[],color=new T.Color();
  function tri(a,b,c,tint){
    positions.push(...a,...b,...c);color.set(tint);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  function quad(a,b,c,d,tint){tri(a,b,c,tint);tri(a,c,d,tint)}
  function box(x,y,z,w,h,d,yaw,tint){
    const u=Math.cos(yaw),v=Math.sin(yaw),p=[];
    for(const Y of [-h/2,h/2])for(const X of [-w/2,w/2])for(const Z of [-d/2,d/2])
      p.push([x+u*X+v*Z,y+Y,z-v*X+u*Z]);
    for(const [a,b,c,e] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])
      quad(p[a],p[b],p[c],p[e],tint);
  }
  const night={value:hall==='stanford'&&new URLSearchParams(location.search).get('time')==='night'?1:0};
  let target,span,nx,nz,height;
  if(hall==='cantor'){
    const {cantorFront,lobbyNotch}=await import('./worlds/earth/districts/cantorLobby.js');
    const b={doors:[],campusArt:{edge:2}};
    const coat='#d6bd96';
    const ring=[[-12.95,0],...lobbyNotch((a,d)=>[a,-d]),[12.95,0]];
    for(let i=0;i<ring.length-1;i++){
      const [x,z]=ring[i],[u,v]=ring[i+1],l=Math.hypot(u-x,v-z);
      quad([x,0,z],[u,0,v],[u,14.4,v],[x,14.4,z],coat);
      cantorFront(b,{i,x,z,u,v,l,base:0,wall:14.4,tri,quad,box,fixtureKit:{T,parent:scene}});
    }
    box(0,-.1,0,46,.2,45,0,'#c4b39b');
    target=[0,6.6,0];span=26;nx=0;nz=-1;height=14.4;
    if(view==='lift'){target=[10.45,1.2,-2.2];nx=.99;nz=-.14;span=6;height=4}
    for(const [label,mode] of [['Steps','front'],['Lift','lift'],['Lobby','lobby'],['North stairs','north'],['South stairs','south'],['Balcony 208','balcony'],['Return flight','down'],['Passage','passage'],['F1 elevator','landing'],['F2 elevator','lift208'],['Gallery 211','gallery211'],['211 exit','back208'],['Gallery 121','gallery121'],['Gallery 122','gallery122'],['Return','return'],['Exit','exit'],['Skylight','sky'],['F1 detail','lobby-plan'],['F2 detail','balcony-plan']]){
      const link=document.createElement('a');link.href='?hall=cantor&view='+mode;
      link.textContent=label;document.getElementById('angle').before(link);
    }
    const plan=document.getElementById('angle').nextElementSibling;
    if(plan?.tagName==='A')plan.href='?view=plan&building=cantor1';
  }else if(hall==='hoover'){
    const {hoover}=await import('./worlds/earth/regions/us/stanford/stanford.js');
    const cell={houses:[],sites:[]},cells=new Map([['0,0',cell]]);
    hoover({cells},{position:()=>[0,0]});
    // Flat reference plane only. The live renderer samples local terrain.
    box(0,-.14,4,112,.24,116,0,'#839278');
    const outlines=new Set();
    for(const part of cells.values())for(const site of part.sites){
      if(!site.plaza||outlines.has(site.plaza))continue;
      outlines.add(site.plaza);
      const path=site.plaza.paths[0],pts=path.map(([x,z])=>new T.Vector2(x,z));
      const at=i=>[path[i][0],.015,path[i][1]];
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(pts,[]))tri(at(a),at(b),at(c),'#e5d1ac');
    }
    for(const b of cell.houses){
      b.doors=[];
      const ring=b.rim[0],top=b.height,base=b.lift;
      ring.forEach(([x,z],i)=>{
        const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
        const kit={i,x,z,u,v,l,top,wall:top,base,tri,quad,box};
        if(b.campusArt.drawElevation?.(b,kit))return;
        quad([x,base,z],[u,base,v],[u,top,v],[x,top,z],b.colour);
        b.campusArt.wall(b,kit);
      });
      const lid=ring.map(([x,z])=>[x,top,z]);
      for(let j=1;j+1<lid.length;j++)tri(lid[0],lid[j],lid[j+1],b.tile);
      b.campusArt.roof?.(b,top,{tri,quad,box});
    }
    nx=Math.sin(.259);nz=-Math.cos(.259);
    const crown=view==='crown';
    if(view==='west'){nx=-Math.cos(.259);nz=-Math.sin(.259)}
    span=crown?27:20;height=crown?24:17;
    target=crown?[0,74,0]:[nx*23.11,8,nz*23.11];
    if(view==='west'){
      target=[nx*19.409+9.55*Math.sin(.259),3,nz*19.409-9.55*Math.cos(.259)];
      span=12;height=9;
    }
    const controls=document.getElementById('angle');
    const plan=controls.nextElementSibling;
    if(plan?.tagName==='A')plan.href='?view=plan&building=hoover';
    for(const [label,mode] of [['Portal','front'],['West','west'],['Rear path','approach'],['North path','approach-north'],['Carillon','crown']]){
      const link=document.createElement('a');link.textContent=label;
      link.href='?hall=hoover&view='+mode;controls.before(link);
    }
  }else if(hall==='stanford'){
    // Orthogonal study using the north edge measured on OpenFreeMap
    // (z14/2631/6352). Exclude adjacent buildings and streamed terrain.
    const {churchElevation,nave,portalOffsets,churchDeck,northPassage}=await import('./worlds/earth/regions/us/stanford/stanford.js');
    span=Math.hypot(24.19,6.64);
    const w=span/2,door={x:0,z:0,dx:1,dz:0,length:span};
    // Keep the front open. The old full-width preview box covered every
    // window and the center portal, even when the live scene had gaps.
    const church={doors:[],lift:8.1,campusArt:{edge:0,door,mapAt:()=>null}};
    for(const side of [-1,1])box(side*w,8.3,16,.25,16.6,32,0,'#e4b881');
    box(0,8.3,32,w*2,16.6,.22,0,'#e4b881');
    box(0,-.1,21,2*w,.2,50,0,'#bca18b');
    churchDeck(door,0,{box,tri,quad});
    churchElevation(church,{x:-w,z:0,u:w,v:0,l:span,i:0,base:8.1,top:16.6,box,tri,quad,T,parent:scene,night});
    if(view==='quad-in'||view==='quad-out'){
      // Isolate the surveyed north edges. The cut and arch builder are
      // shared with the live Quad. No surrogate wall across either end.
      const court=[[-89.68,-73.24],[-89.02,.82],[87.65,-.46],[87.58,-74.2]];
      const shell={rim:[[[-20.95,-80.81],[18.27,-81.24],[18,-60],[-21,-60]],court],campusArt:{}};
      const spans=[];
      northPassage({cells:new Map()},shell,court,spans,{},door);
      const gate=spans[0],ring=gate.rim[0];
      box(0,-.11,-50,48,.22,100,0,'#c7ae8a');
      for(const side of [-1,1]){
        const [x,z]=ring[side<0?0:1],[u,v]=ring[side<0?3:2];
        box(x+side*7,4.05,(z+v)/2,14,8.1,v-z,0,'#e4b881');
      }
      ring.forEach(([x,z],i)=>{
        const [u,v]=ring[(i+1)%4],l=Math.hypot(u-x,v-z);
        quad([x,5.93,z],[u,5.93,v],[u,8.1,v],[x,8.1,z],'#e4b881');
        gate.campusArt.wall(gate,{x,z,u,v,l,i,base:5.93,box,tri,quad});
      });
      portalPose=view==='quad-in'?[[-1.33,1.68,-89],[-1.15,2.4,-73]]:[[-1,1.68,-65],[-1.35,2.4,-80]];
    }
    const portalView=/^(west|center|east)-(in|out)$/.exec(view);
    if(portalView){
      const index=['west','center','east'].indexOf(portalView[1]);
      const x=portalOffsets(span)[index],enter=portalView[2]==='in';
      portalPose=[[x,enter?1.68:1.98,enter?-4.6:4.6],[x,1.76,enter?3:-3]];
    }
    const controls=document.getElementById('angle');
    const variant=(label,mode,dusk)=>{
      const a=document.createElement('a');
      a.href='?hall=stanford&view='+encodeURIComponent(mode)+'&time='+(dusk?'night':'day');
      a.textContent=label;controls.before(a);
    };
    variant(night.value?'Day':'Night',view,!night.value);
    variant('Quad in','quad-in',night.value);variant('Quad out','quad-out',night.value);
    variant('Front','front',night.value);variant('Behind glass','rear',night.value);
    for(const bay of ['West','Center','East']){
      const mode=bay.toLowerCase();
      variant(bay+' in',mode+'-in',night.value);
      variant(bay+' out',mode+'-out',night.value);
    }
    variant('Nave','nave',night.value);variant('Exit','exit',night.value);
    controls.href='?hall=stanford&view=angle&time='+(night.value?'night':'day');
    const plan=controls.nextElementSibling;
    if(plan?.tagName==='A')plan.href='?view=plan&building=stanford';
    nave(church,16.6,{box,tri,quad});
    target=[0,10,0];nx=0;nz=-1;height=22;
  }else{
    const [{campusFront,campusStyle},campus]=await Promise.all([
      import('./worlds/earth/regions/us/berkeley/campusFronts.js'),
      fetch(new URL('./worlds/earth/districts/model.json',import.meta.url),{credentials:'omit'}).then(r=>r.json())
    ]);
    const b=campus.buildings.find(b=>b.name===name);
    b.styleInfo=campusStyle(b,{});b.doors=[];b.landing=b.base;
    const [,i,end,coat,tile]=b.styleInfo.spec,ring=b.rim[0];
    const [ax,az]=ring[i],[bx,bz]=ring[end%ring.length];span=Math.hypot(bx-ax,bz-az);
    const sign=Math.sign(ring.reduce((a,[x,z],j)=>{
      const [X,Z]=ring[(j+1)%ring.length];return a+x*Z-X*z;
    },0));
    nx=sign*(bz-az)/span;nz=-sign*(bx-ax)/span;
    // Survey shell and real campus frontage. Isolate from terrain, actors and interior streaming.
    for(const r of b.rim)r.forEach(([x,z,h],j)=>{
      const [X,Z,H]=r[(j+1)%r.length];
      quad([x,b.base,z],[X,b.base,Z],[X,H,Z],[x,h,z],coat);
    });
    const point=j=>b.points.slice(3*j,3*j+3);
    for(let j=0;j<b.faces.length;j+=3)tri(point(b.faces[j]),point(b.faces[j+1]),point(b.faces[j+2]),tile);
    campusFront(b,{i,ring,sign,ground:()=>b.base,signs:[],box,tri,quad});
    target=[(ax+bx)/2,(b.base+b.eave)/2,(az+bz)/2];height=b.height;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  scene.add(new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  const light=new T.DirectionalLight(0xfff5da,1.7);
  light.position.set(4,7,-4);scene.add(light,new T.HemisphereLight(0xffffff,0xb9adb0,1.8));
  scene.background=new T.Color(0xb9d9e7);
  if(night.value){
    light.intensity=.13;
    scene.children.find(child=>child.isHemisphereLight).intensity=.36;
    scene.background.set(0x14233e);
  }
  const camera=new T.PerspectiveCamera(55,1,.06,180);
  const offset=view==='angle'?span*.48:0;
  const range=Math.max(span*.86,height*1.28);
  const eye=[target[0]+nx*range+nz*offset,target[1]+(offset?7:1),target[2]+nz*range-nx*offset];
  if(hall==='stanford'){
    const pose=portalPose||{rear:[[0,12.2,17],[0,12.2,0]],nave:[[0,1.98,3],[0,5,27]],exit:[[0,1.98,10],[0,2.6,0]]}[view];
    if(Array.isArray(pose)){eye.splice(0,3,...pose[0]);target=pose[1]}
  }
  if(hall==='cantor'){
    const pose={lift208:[[1.22,8.84,23.5],[-2,8.45,24.2]],
      gallery211:[[0,8.84,24.8],[0,8.84,34]],back208:[[0,8.84,31],[0,8.84,19]],
      gallery121:[[0,3.23,24.3],[-1.1,3.23,34]],gallery122:[[-1,3.23,33],[8,3.23,33]],north:[[-7.72,3.23,6.2],[-7.72,6.6,16.7]],south:[[7.72,3.23,6.2],[7.72,6.6,16.7]],
      balcony:[[0,8.84,20.8],[0,5.7,6.2]],down:[[1.3,8.84,16.7],[7.72,5.9,16.7]],passage:[[0,3.23,10],[0,3.05,23]],landing:[[1.22,3.23,23.5],[-2,2.86,24.2]],return:[[0,3.23,24.3],[0,3.23,4]],lobby:[[0,3.23,2.3],[0,5.2,12]],exit:[[0,3.23,11],[0,3.2,1]],sky:[[0,3.23,8],[0,14.4,8.75]]}[view];
    if(Array.isArray(pose)){eye.splice(0,3,...pose[0]);target=pose[1]}
  }
  if(hall==='hoover'&&view==='approach'){
    eye.splice(0,3,-46,64,65);target=[-5,0,12];
    camera.far=220;camera.updateProjectionMatrix();
  }
  if(hall==='hoover'&&view==='approach-north'){
    eye.splice(0,3,-37,49,-59);target=[-13,0,-25];
    camera.far=220;camera.updateProjectionMatrix();
  }
  camera.position.set(...eye);camera.lookAt(...target);
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  host.append(renderer.domElement);
  function draw(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    renderer.setSize(w,h);renderer.render(scene,camera);
  }
  new ResizeObserver(draw).observe(host);draw();
  status.textContent=hall==='stanford'&&view.startsWith('quad-')?'Inner Quad · north passage study · flat ground':name+(hall==='cantor'?' · lobby and galleries · ':hall==='hoover'&&view.startsWith('approach')?' · paving only, grade unverified · ':' · shell + frontage · ')+eye.map(n=>n.toFixed(1)).join(', ');
  const save=document.createElement('a');save.textContent='PNG';save.href='#';
  save.download=hall+'-'+view+(night.value?'-night':'')+'.png';save.onclick=()=>{save.href=renderer.domElement.toDataURL()};
  status.after(save);
}
review().catch(e=>{status.textContent=e.message;console.error(e)});
