// Non-playable art contact sheet. No game boot, storage, accounts or input.
const T=await import(new URL('/assets/vendor/three/build/three.module.js',location.origin));
import {ocean} from './ocean.js';
import {bottomGrid,schoolsHere,roamingSchools} from '../../worlds/ocean/seafloor/ranges.js';
import {soundings} from './bathymetry.js';
import {chart} from '../../worlds/ocean/navigation/chart.js';
const renderer=new T.WebGLRenderer({antialias:true});
const mobile=innerWidth<600;
const width=mobile?390:1000,height=mobile?844:560;
renderer.setSize(width,height);
import {diveSites} from '../../worlds/ocean/navigation/sites.js';
// Offshore mode samples uncurated ocean away from the named dive tiles.
const offshore=new URLSearchParams(location.search).has('offshore');
const sites=offshore?[[null,'North Pacific',25,-150],[null,'North Atlantic',32,-40]]:diveSites;
const signal=new AbortController().signal;
const grid=offshore?null:await bottomGrid(signal);
for(const [dive,name,lat,lon] of sites){
  const loc=[lat,lon];
  const data=offshore?{depth:await soundings(loc,signal),schools:await schoolsHere(lat,lon,signal)}:
    await (await fetch('./'+dive+'.json')).json();
  const world=ocean(T,data,{dive,loc,grid:offshore?await bottomGrid(signal,loc):grid,continuous:offshore,seed:0},mobile);
  world.camera.aspect=width/height;world.camera.updateProjectionMatrix();
  if(offshore){
    world.jump(0,0);
    world.addRoaming(await roamingSchools(lat,lon,signal));
  }else world.companions('auto');
  const floor=offshore?world.sounding(0,0):world.tick(.6,0,0,0);
  function still(label,subjectDepth){
    renderer.render(world.scene,world.camera);
    const card=document.createElement('section');
    card.innerHTML='<img alt=""><h3></h3><aside><canvas width="288" height="288"></canvas><small></small><span></span></aside>';
    card.querySelector('img').src=renderer.domElement.toDataURL();
    card.querySelector('h3').textContent=label+' · '+(subjectDepth??(world.mode==='dive'?world.depth:world.height)).toFixed(1)+' m / '+Math.round(floor)+' m · '+renderer.info.render.calls+' draws';
    chart(world,data.depth)(card.querySelector('canvas').getContext('2d'),288,Math.PI);
    document.body.append(card);
  }
  if(offshore){
    const follow={x:0,z:0,heading:Math.PI,yaw:Math.PI,pitch:-.04,dist:2.4,speed:0};
    for(const depth of [8,75,600]){
      world.setDepth(depth);
      // Let the normal regional requests and staggered mesh creation finish.
      world.tick(1.6,0,0,0,follow);
      await world.regionalReady();
      for(let i=0;i<6;i++)world.tick(.05,0,0,0,follow);
      still(name,depth);
    }
    world.dispose();
    continue;
  }
  still(dive);
  function portrait(name,offset,aim=0){
    const mesh=world.scene.getObjectByName(name);
    if(!mesh?.count)return;
    const matrix=new T.Matrix4();mesh.getMatrixAt(0,matrix);
    const point=new T.Vector3().setFromMatrixPosition(matrix);
    point.y+=aim;
    const eye=new T.Vector3(...offset).multiplyScalar(mobile?1.55:1);
    world.camera.position.copy(point).add(eye);
    world.camera.lookAt(point);still(name,aim-point.y);
  }
  if(dive==='ross'){
    world.toggleView();world.tick(.05,0,0,0);
    portrait('Mesonychoteuthis hamiltoni',[2.7,1.9,6.3]);
  }
  if(dive==='keys'){
    portrait('Panulirus argus',[.48,.34,.65],.12);
    portrait('Diploria labyrinthiformis',[1,.68,1.3],.28);
  }
  if(dive==='epr'){
    portrait('Riftia pachyptila',[1.8,.7,2.1],.72);
    portrait('Alvinocaris lusca',[.134,.085,.15],.024);
  }
  if(dive==='kelp'){
    portrait('Enhydra lutris',[1.38,.37,1.04]);
    world.descend();world.tick(.05,0,0,0);
    portrait('Sebastes chrysomelas',[.035,.13,.41],.1);
    portrait('Enteroctopus dofleini',[1.1,1.12,1.3],.25);
  }
  if(dive==='davidson'){
    portrait('Atolla',[.66,.34,.87],-.21);
    world.descend();world.tick(.05,0,0,0);still('Davidson · coral');
    portrait('Paragorgia',[1.6,.84,2.8],1.1);
  }
  if(dive==='reef'){
    const turtle=world.scene.getObjectByName('Chelonia mydas');
    world.camera.position.copy(turtle.position).add(new T.Vector3(1.25,1.05,-1.75).multiplyScalar(mobile?1.5:1));
    world.camera.lookAt(turtle.position);still('Chelonia mydas');
    world.companions('none');world.tick(.05,0,0,0);
    world.camera.position.copy(world.scene.children.find(o=>o.children.length===2).position);world.camera.position.add(new T.Vector3(4,1,-5));world.camera.lookAt(world.camera.position.x-4,-6,world.camera.position.z+5);still('Hull');
  }else if(dive==='kona'){
    world.descend();world.tick(.05,0,0,0);still('Deep');
  }else if(dive==='mariana'){
    world.descend();world.tick(.05,0,0,0);still('Trench floor');
  }else if(dive==='monterey'){
    world.toggleView();world.tick(.05,0,0,0);still('Pilot');
    const dolphin=world.scene.getObjectByName('Tursiops truncatus');
    world.camera.position.copy(dolphin.position).add(new T.Vector3(-2.5,.55,-1.85).multiplyScalar(mobile?2:1));
    world.camera.lookAt(dolphin.position);still('Tursiops truncatus');
  }
  if(dive==='reef'){
    // Look up through the propeller wash at the sunlit underside.
    for(let i=0;i<28;i++)world.tick(.08,1,0,0);
    const [x,z]=world.localPoint;
    world.camera.position.set(x+2,-world.depth-.2,z+5.4);
    world.camera.lookAt(x,-world.depth+1.15,z+1);
    still('Reef · wake');
    world.companions('both');
    world.switchMode('swim');world.tick(.05,0,0,0);still('Waterline');
    world.switchMode('fly');world.tick(.05,0,0,-1);still('Flight');
  }
  world.dispose();
  if(dive==='kelp'){
    // Same bathymetry with the curated roster disabled for comparison.
    const region=ocean(T,data,{loc:[lat,lon],grid,continuous:true},mobile);
    region.camera.aspect=width/height;region.camera.updateProjectionMatrix();
    region.descend();
    region.tick(.6,0,0,0,{x:0,z:0,yaw:Math.PI,pitch:-.4,dist:4});
    region.camera.position.set(0,-floor+1.6,1);
    region.camera.lookAt(0,-floor+.7,-4);
    renderer.render(region.scene,region.camera);
    const card=document.createElement('section');
    card.innerHTML='<img alt=""><h3>Monterey · OBIS only</h3>';
    card.querySelector('img').src=renderer.domElement.toDataURL();
    document.body.append(card);
    region.dispose();
  }
}
renderer.dispose();
