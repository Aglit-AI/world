import {handmade} from './handmade.js';
import {glazing} from './glazing.js';
import {campusGalleryPlans} from '../worlds/earth/regions/us/berkeley/campusGalleryPlans.js';
import {towerFit} from '../worlds/earth/regions/us/berkeley/campusVisitFit.js';
// Visitor lobby, car and both landings use the fitted north door frame.
// The platform carries the same X/Z throughout its trip. No room transitions.
import * as T from 'three';
import {G,emit} from '../core.js';
import {t} from '../i18n.js';
import {box,createStore} from '../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {compileRoom} from '../characters/look/streamLighting.js';

export function satherLobby(origin,floor,site,yaw,name,door){
  const group=new T.Group(),store=createStore(),shell=miniature();
  const [x,z]=site(0),Y=origin.y+floor;
  group.name=name;Object.assign(group.userData,handmade,{entrance:door.id});
  group.position.set(origin.x+x,Y,origin.z+z);
  group.rotation.y=yaw-Math.PI/2;
  const {stairs}=door;
  // The pilot swaps the outdoor store for this one at the sill. Both
  // query the same moving north leaves from the first connected frame.
  for(const contact of door.northContacts??[])store.add(contact);
  // Transform the actual upper landing back into door coordinates.
  const c=Math.cos(group.rotation.y),s=Math.sin(group.rotation.y);
  const cx=(stairs.x-x)*c-(stairs.z-z)*s,cz=(stairs.x-x)*s+(stairs.z-z)*c;
  const inset=towerFit.cabZ-towerFit.end;
  const height=stairs.y-floor,half=3.72,back=cz+1.03,front=cz-inset;
  const stone=0xe5decc,trim=0xf4ecd9,green=0x335354,bronze=0xb89758,oak=0x755139;
  const {box:slab,rod}=shell;
  function finish(kit,parent){
    const mesh=kit.mesh(parent);
    // Keep the shared kit’s lit vertex colours and World’s day/night exposure.
    return mesh;
  }
  function block(a,b,w,d,top=4.35,lo=-.3){
    const [u,v]=site(-b,a);
    return store.add(box(origin.x+u,origin.z+v,w/2,d/2,group.rotation.y,Y+lo,Y+top,'smooth',{noGrip:true}));
  }
  // cal-sather-north G: model datum y=0, north sill z=0, plan z=-5.13.
  // https://www.openstreetmap.org/way/24024507 (2026, medium: outer ring only).
  // https://www.berkeley.edu/map/campanile-sather-tower/ (undated, read 2026):
  // high confidence 61 bells above, not a lobby display. Keep campanile.js's castings.
  // https://visit.berkeley.edu/campus-attractions/campanile (undated, read 2026):
  // high confidence lobby bag check, elevator then 38 steps. No measured interior
  // plan: finishes, fittings and 2.4 m model opening are low-confidence estimates.
  // One opaque surface. Bake the joints and border into the same mip chain.
  const n=512,pixels=new Uint8Array(n*n*4);
  let seed=73;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*2*half,v=(1-(j+.5)/n)*back;
    const joint=Math.min(Math.abs(u-Math.round(u/.68)*.68),Math.abs(v-Math.round(v/.68)*.68));
    const band=Math.abs(Math.abs(u)-1.68)<.052&&v<front;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const grain=(seed>>>28)-7-(joint<.009?28:0),p=(j*n+i)*4;
    pixels[p]=(band?51:216)+grain;
    pixels[p+1]=(band?83:195)+grain;
    pixels[p+2]=(band?84:161)+grain;
    pixels[p+3]=255;
  }
  const terrazzo=new T.DataTexture(pixels,n,n);
  terrazzo.colorSpace=T.SRGBColorSpace;
  terrazzo.generateMipmaps=true;
  terrazzo.minFilter=T.LinearMipmapLinearFilter;
  terrazzo.magFilter=T.LinearFilter;
  terrazzo.needsUpdate=true;
  const pavement=new T.Mesh(new T.BoxGeometry(2*half,.15,back),
    new T.MeshStandardMaterial({map:terrazzo,roughness:.91}));
  pavement.position.set(0,-.075,back/2);
  pavement.material.addEventListener('dispose',()=>terrazzo.dispose());
  group.add(pavement);
  // Stop the plaster ceiling and its collision at the shaft. A continuous
  // ride used to pass through the full ceiling, then the landing slab.
  const shaft=1.035,head=cz-shaft;
  function soffit(left,right,a,b){
    const mid=(left+right)/2,z=(a+b)/2;
    slab(trim,mid,4.25,z,right-left,.18,b-a);
    block(mid,z,right-left,b-a,4.35,4.15);
  }
  soffit(-half,half,0,head);
  soffit(-half,cx-shaft,head,back);
  soffit(cx+shaft,half,head,back);
  // A dark return around the car, fitted within the tower. The cab and
  // its doors are the original moving assembly, with the same floor stops.
  const length=height-2.8;
  for(const s of [-1,1]){
    slab(0x595c57,cx+s*(shaft+.05),2.8+length/2,cz,.10,length,2*shaft);
    slab(0x595c57,cx,2.8+length/2,cz+s*(shaft+.05),2*shaft+.2,length,.10);
  }
  // Keep both the fixed reveals and their collision outside the mapped opening.
  for(const k of [-1,1]){
    const h=(half-1.2)/2;
    slab(stone,k*(half+.07),2.08,back/2,.14,4.2,back);
    slab(green,k*(half-.025),.62,back/2,.055,1.24,back);
    slab(bronze,k*(half-.045),1.25,back/2,.08,.057,back);
    slab(stone,k*(1.2+h),2.08,.19,h*2,4.2,.16);
    block(k*(half+.05),back/2,.1,back);
    block(k*(1.2+h),.08,2*h,.16);

    for(let i=1;i<5;i++){
      const b=i*1.48;
      slab(trim,k*(half-.02),2.61,b,.09,2.62,.34);
      slab(bronze,k*(half-.047),1.42,b,.11,.085,.42);
    }
    const edge=k>0?half: -half,l=cx+k*1.01;
    slab(stone,(edge+l)/2,2.08,front,Math.abs(edge-l),4.16,.2);
    block((edge+l)/2,front,Math.abs(edge-l),.26);
    slab(green,l,1.44,front-.1,.16,2.88,.27);
    slab(bronze,l-k*.062,1.41,front-.246,.037,2.82,.02);
    block(l,cz,.13,2.18);
  }
  slab(stone,0,3.47,.19,2.41,1.42,.16);
  slab(stone,cx,3.47,front-.14,2.05,1.42,.2);
  slab(green,cx,2.82,front-.095,2.29,.25,.28);
  slab(bronze,cx,2.85,front-.245,2.24,.055,.025);
  block(0,back,half*2,.18);
  for(const b of [2,5]){
    rod(bronze,[0,4.17,b],[0,3.68,b],.034);
    const globe=new T.Mesh(new T.SphereGeometry(1,16,10),
      new T.MeshStandardMaterial({color:0xffeaba,emissive:0xffcf88,emissiveIntensity:.55}));
    globe.scale.set(.295,.25,.295);
    globe.position.set(0,3.48,b);
    group.add(globe);
    slab(bronze,0,3.68,b,.36,.08,.36);
  }
  // Recessed bag bays inside the original counter footprint. Continuous
  // plinth, shelf and cheeks carry the top without narrowing the aisle.
  slab(0x473124,-2.89,.06,4,1.38,.12,2.79);
  slab(oak,-3.25,.61,4,.71,.98,2.85);
  for(const y of [.15,.61])slab(oak,-2.535,y,4,.72,.06,2.85);
  for(let i=0;i<=3;i++)slab(oak,-2.535,.64,2.61+i*(2.78/3),.72,.92,.07);
  for(const z of [3.07,4,4.93]){
    slab(bronze,-2.165,.61,z,.02,.047,.84);
    slab(0x503324,-2.885,.405,z,.02,.45,.85);
  }
  slab(green,-2.89,1.15,4,1.57,.1,2.99);
  block(-2.89,4,1.56,2.96,1.2);

  slab(bronze,2.65,.22,3.7,.88,.44,2.83);
  slab(oak,2.65,.47,3.7,.93,.09,2.92);
  block(2.65,3.7,.94,2.93,.52);
  // Cast arch and illuminated up indicator over the lift.
  for(const k of [-1,1]){
    const post=cx+k*1.36;
    slab(green,post,.16,front-.17,.22,.32,.16);
    slab(bronze,post,.34,front-.17,.24,.04,.18);
    rod(bronze,[post,.36,front-.15],[post,2.91,front-.15],.055);
    slab(bronze,post,2.94,front-.17,.19,.06,.16);
    rod(green,[cx+k*.23,3.1,front-.16],[cx,3.36,front-.16],.044);
  }
  const skin=finish(shell,group);
  let windows;
  if(door.glazing){
    // The two narrow side lights have deep, splayed stone reveals.
    const {distance:z,sill:lo,radius:r}=door.glazing;
    const hi=Math.min(4.06,lo+1.86);
    if(hi>lo+.25&&z<front-.18){
      windows=glazing(group,`
        if(abs(p.x)<1.045&&p.y>2.98&&p.y<3.54&&p.z>-.58&&p.z<.31)discard;
        if(abs(p.x)>3.57&&abs(p.x)<dims.z+.105&&p.y>dims.y&&p.y<dims.w&&
          abs(p.z-dims.x)<.152+.39*clamp((dims.z-abs(p.x))/(dims.z-3.72),0.,1.))discard;`,
        new T.Vector4(z,lo,r,hi));
      windows.limit([-r-.15,lo,z-.62],[r+.15,hi,z+.62]);
      windows.limit([-1.08,2.96,-.6],[1.08,3.56,.32]);
      const {box:edge}=windows.frame;
      // Clear the fanlight through the original patinated leaves, the
      // front stone and the inner plaster together. Retain the lintel.
      windows.pane('entrance/fanlight',0,2.98,3.54,-.21,2.09);
      for(const y of [2.98,3.54])edge(green,0,y,-.13,2.14,.055,.87);
      for(const s of [-1,1]){
        edge(green,s*1.04,3.26,-.13,.065,.58,.87);
        edge(bronze,s*.35,3.26,-.215,.029,.56,.046);
      }
      for(const sign of [-1,1]){
        windows.pane("side/"+sign,sign*(r-.03),lo,hi,z,.321,true);
        const run=r-3.72;
        for(const side of [-1,1]){
          edge(trim,sign*(r-run/2),(lo+hi)/2,z+side*.36,Math.hypot(run,.39),hi-lo,.068,
            0,sign*side*Math.atan2(.39,run));
          edge(trim,sign*(r-run/2),side>0?hi:lo,z,run+.16,.073,1.16);
        }
        edge(bronze,sign*(r-.06),(hi+lo)/2,z,.063,.041,.32);
      }
      windows.install(skin);
    }
  }
  const cab=miniature(),panel=cab.box;
  panel(0x80533a,0,-.057,0,2.02,.126,2.02);
  panel(trim,0,2.63,0,2.02,.1,2.04);
  panel(0xffebb4,0,2.57,0,1.66,.035,1.6);
  panel(green,0,1.3,.966,2.04,2.6,.08);
  for(let i=-3;i<=3;i++)panel(oak,i*.263,1.22,.904,.25,2.39,.05);
  for(const k of [-1,1]){
    panel(green,k*.985,1.3,0,.09,2.6,2);
    panel(bronze,k*.927,.92,0,.045,.057,1.84);
  }
  panel(bronze,0,.92,.841,1.87,.057,.066);
  panel(green,0,1.69,.86,1.37,.39,.048);
  for(const k of [-1,1]){
    panel(0x9c7c48,k*.956,1.83,0,.02,1.15,1.82);
    for(let i=-3;i<=3;i++)panel(0x825333,k*.932,1.83,i*.25,.025,1.06,.222);
    panel(0xe9cb8b,k*.929,2.39,0,.025,.047,1.82);
    panel(0xe9cb8b,k*.929,1.27,0,.025,.047,1.82);
  }
  const car=finish(cab,group);
  car.position.set(cx,0,cz);
  const lights=[],panels=[];
  for(let i=0;i<7;i++){
    const k=miniature();
    k.bead(0xffd874,0,0,0,.047);
    const lamp=finish(k,car);
    lamp.position.set((i-3)*.17,1.7,.82);lights.push(lamp);
  }
  for(const sign of [-1,1]){
    const k=miniature();
    k.box(0x536967,0,1.29,0,.998,2.58,.052);
    k.box(bronze,sign*.46,1.28,.035,.035,2.56,.023);
    k.box(0x395353,0,1.64,.035,.847,1.12,.025);
    for(let j=-3;j<=3;j++)k.box(0x758b85,j*.115,1.64,.06,.034,1,.018);
    for(const y of [1.06,2.22])k.box(bronze,0,y,.042,.88,.034,.022);
    const panel=finish(k,car);
    panel.position.z=.018-inset;
    // Keep each leaf inside its jamb, including beside the upper return flight.
    const pos=panel.geometry.attributes.position;
    const original=pos.array.slice();
    panel.geometry.computeBoundingSphere();
    panel.visible=false;
    panels.push({panel,sign,pos,original});
  }
  const lift={id:'sather-elevator',kind:'door',enabled:false,radius:1,auto:false,
    prompt:t('tower.ride','Take elevator'),use};
  let ride=null,upper=false,cam;
  const inCar=()=>{
    const p=G.player.pos,dx=p.x-origin.x-stairs.x,dz=p.z-origin.z-stairs.z;
    return Math.abs(dx*c-dz*s)<.82&&Math.abs(dx*s+dz*c)<.752&&
      Math.abs(p.y-Y-(upper?height:0))<.27;
  };
  function use(){
    const p=G.player;
    if(!lift.enabled||ride||!inCar()||!p.grounded||p.deck||p.ride||p.seat||p.state!=='ground'||
       G.mode!=='play'||G.uiHold||G.dialogue.active)return false;
    lift.enabled=false;
    if(G.focus===lift)G.focus=null;
    const {x,y,z}=p.pos;
    // A close ride uses the cab's own clear space, independent of wall
    // grip and the normal trailing camera's minimum orbit radius.
    const deck=p.deck={x,y,z,yaw:p.yaw,local:true,elevator:true,
      eyeX:origin.x+stairs.x,eyeZ:origin.z+stairs.z};
    ride={deck,tick:performance.now(),elapsed:0,yaw:G.cam.yaw,turn:stairs.yaw-G.cam.yaw};
    if(!upper)cam={dist:G.cam.dist,pitch:G.cam.pitch};
    return true;
  }
  // While both leaves are shut, submit the destination view without
  // moving the real camera or exposing the shaft during the turn.
  function warmLanding(deck){
    const {renderer,scene,camera}=G.three;
    if(!renderer.extensions.has('KHR_parallel_shader_compile'))return;
    const eye=camera.clone(),y=Y+(upper?0:height)+1.56;
    eye.position.set(deck.eyeX,y,deck.eyeZ);
    eye.lookAt(deck.eyeX+Math.sin(stairs.yaw),y+.065,deck.eyeZ+Math.cos(stairs.yaw));
    eye.updateMatrixWorld();
    const view=new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
    const batch=new T.Group();
    batch.traverse=visit=>scene.traverseVisible(o=>{
      if(o.isMesh&&o.layers.test(eye.layers)&&(!o.frustumCulled||view.intersectsObject(o)))visit(o);
    });
    const materials=compileRoom(renderer,batch,eye,scene),programs=new Set();
    for(const material of materials){
      const program=renderer.properties.get(material).currentProgram;
      if(program?.isReady)programs.add(program);
    }
    return programs;
  }
  function move(){
    const now=performance.now(),p=G.player;
    const {deck}=ride;
    if(p.deck!==deck){ride=null;return}
    if(G.mode==='play')ride.elapsed+=Math.min(85,Math.max(0,now-ride.tick));
    ride.tick=now;
    const seconds=ride.elapsed/1000;
    const smooth=q=>(q=Math.min(1,Math.max(0,q)),q*q*(3-2*q));
    const f=smooth((seconds-.47)/5.2),travel=upper?1-f:f;
    const opening=1-smooth(seconds/.45)+smooth((seconds-5.69)/.45);
    deck.enclosed=opening===0;
    if(deck.enclosed&&!ride.warmed){
      ride.warmed=true;
      try{ride.programs=warmLanding(deck)}catch(error){console.warn('[World] Landing preview unavailable',error)}
    }else if(deck.enclosed&&ride.programs?.size){
      // First use also resolves shader attributes and uniforms. Spread this
      // across closed-door frames, only for completed, still-owned programs.
      for(const program of ride.programs){
        if(!program.program){ride.programs.delete(program);continue}
        if(!program.isReady())continue;
        ride.programs.delete(program);
        program.getUniforms();
        break;
      }
    }
    for(const {panel,sign,pos,original} of panels){
      const offset=.5+1.01*opening;
      panel.visible=offset-.499<1.01;
      if(!panel.visible||panel.position.x===sign*offset)continue;
      panel.position.x=sign*offset;
      for(let i=0;i<pos.count;i++)
        pos.setX(i,sign*Math.min(sign*original[3*i],1.01-offset));
      pos.needsUpdate=true;
    }
    car.position.y=height*travel;
    deck.y=Y+car.position.y;
    for(let i=0;i<7;i++)lights[i].visible=i<=Math.round(6*travel);
    const spin=smooth((seconds-1.62)/2.82);
    G.cam.yaw=ride.yaw+Math.atan2(Math.sin(ride.turn),Math.cos(ride.turn))*spin;
    deck.yaw=G.cam.yaw;
    G.cam.dist=1.5;
    G.cam.pitch=-.12;
    if(seconds<6.24)return;
    upper=!upper;
    if(p.deck===deck)p.deck=null;
    ride=null;
    G.cam.dist=1.45;G.cam.pitch=-.2;
    if(upper)emit('toast',{text:t('tower.turn','Climb the stairs, turn right on the landing and follow the second flight to the bells.'),kind:'info'});
  }
  function update(){
    if(ride)move();
    const p=G.player;
    lift.enabled=!ride&&p.grounded&&p.state==='ground'&&inCar();
    if(lift.enabled)Object.assign(lift,{x:p.pos.x,y:p.pos.y,z:p.pos.z,
      label:upper?t('tower.lobby','Campanile lobby'):t('tower.up','Campanile · 38 stairs to the bells')});
    else if(G.focus===lift)G.focus=null;
    if(!ride)for(let i=0;i<7;i++)lights[i].visible=upper||i===0;
  }
  G.interactables.unshift(lift);
  function park(){
    lift.enabled=false;
    if(cam){Object.assign(G.cam,cam);cam=null}
    if(G.focus===lift)G.focus=null;
  }
  const label=p=>p.key?{...p,name:t(p.key,p.name)}:p;
  const localizePlan=f=>({...f,rooms:f.rooms.map(label),features:f.features.map(label),
    floorLabel:f.floorKey?t(f.floorKey,f.floorLabel):f.floorLabel});
  const groundY=floor-stairs.base;
  const plans=campusGalleryPlans.filter(f=>f.building===door.id)
    .map(f=>localizePlan(f.id==='G'?{...f,y:groundY}:f));
  function liftStops(){
    const dx=stairs.x-stairs.cx,dz=stairs.z-stairs.cz;
    const x=dx*c-dz*s,z=dx*s+dz*c-inset;
    const mounted=!!group.parent&&car.parent===group&&panels.every(({panel})=>panel.parent===car);
    const levels=['G','landing'];
    // The moving deck carries the rider. Neither landing has a separate collision gate.
    return levels.map(floor=>({id:'sather-lift',floor,x,z,dir:-1,levels,
      y:floor==='G'?groundY:stairs.y-stairs.base,mounted,gate:false}));
  }
  function towerMap(p){
    if(!plans.length)return;
    const dx=p.x-origin.x-stairs.cx,dz=p.z-origin.z-stairs.cz;
    const x=dx*c-dz*s,z=dx*s+dz*c,h=p.y-origin.y-stairs.base;
    const inCab=Math.abs(x-towerFit.cabX)<1.08&&Math.abs(z-towerFit.cabZ)<1.05;
    const atDeck=upper&&h>=towerFit.deck-.2&&h<towerFit.deck+3.6&&
      Math.abs(x)<=door.glazing.radius&&Math.abs(z)<=door.glazing.distance;
    const atStairs=upper&&h>=towerFit.landing-.25&&h<towerFit.deck+.2&&
      Math.abs(x)<=towerFit.half+.08&&Math.abs(z)<4.58;
    // The cab is continuous. Keep its departure map until the doors
    // reopen. Only the player controls the lift. Map buttons just browse.
    const id=ride&&inCab?(upper?'landing':'G'):atDeck?'deck':atStairs?'landing':
      !upper&&p.y>=Y-1&&p.y<Y+4.35&&z>=-door.glazing.distance&&z<=4.54&&Math.abs(x)<half?'G':null;
    if(!id)return;
    const room=id==='G'?t('tower.lobby','Campanile lobby'):plans.find(f=>f.id===id).floorLabel;
    return {name,room,id,plans,x,z,planAngle:-group.rotation.y,localizePlan,liftStops,
      orientation:t('art.galleryEstimate','Estimated excerpt · Entrance at top')};
  }
  return {group,store,floor,update,windows,park,towerMap,retain:()=>!!ride||upper,dispose(){
    if(ride&&G.player.deck===ride.deck)G.player.deck=null;
    park();
    const i=G.interactables.indexOf(lift);
    if(i>=0)G.interactables.splice(i,1);
    group.removeFromParent();
    group.traverse(p=>{if(p.isMesh){p.geometry.dispose();p.material.dispose()}});
  }};
}
