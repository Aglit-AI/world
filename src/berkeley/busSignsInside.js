import * as T from 'three';
import {vehicles} from '../worlds/earth/streets/roadVehicles.js';
import {locale} from '../i18n.js';

// A single sheet for the cabin, including the actual sign faces and fabric.
// Updates only when door / request state changes, never per rendered frame.
export function busSignsInside(parent,bus){
  const [l,w,,roof]=vehicles[bus.type],style=bus.carrier,es=locale.startsWith('es');
  const low=bus.type==='minibus'?.48:bus.type==='doubleDecker'?.51:.65;
  const top=bus.type==='doubleDecker'?2.47:roof-.15,door=l-1.34;
  const city=style.slice(0,-1),drive=style.endsWith('L')?-1:1;
  const service=({Muni:'MUNI',EastBay:'EAST BAY',London:'LONDON',Harbour:'HONG KONG',Kyoto:'KYOTO',Tokyo:'TOKYO',Coach:'COACH',Metro:'METRO'})[city]||'CITY BUS';
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  function fill(x,y,width,height,color){ctx.fillStyle=color;ctx.fillRect(x,y,width,height)}
  function label(text,x,y,size,color,width){
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+size+'px Arial, sans-serif';ctx.fillText(text,x,y,width);
  }
  fill(0,0,1024,1024,'#182536');
  fill(0,160,512,120,'#006357');
  label(es?'↓  SALIDA  ↓':'↓  EXIT  ↓',256,221,88,'white',470);
  fill(512,160,512,120,'#184878');
  label(es?'ASIENTO PRIORITARIO':'PRIORITY SEATING',768,206,42,'white',474);
  label(es?'Ceda el asiento a quien lo necesite':'Please offer your seat to those in need',768,251,24,'#cff5fc',470);
  fill(0,288,256,256,'#142b43');fill(8,296,240,89,'#117262');
  label(es?'ACERQUE':'TAP HERE',128,344,40,'white',218);
  for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(84,462,21+i*21,-.72,.72);ctx.strokeStyle='#b6ffe7';ctx.lineWidth=10;ctx.stroke()}
  // Small repeating woven chevrons and broken lines on the seat inserts.
  for(let i=0;i<2;i++){
    const x=260+380*i;
    fill(x,288,376,256,i?'#186a78':city==='London'?'#323f7e':'#214a68');
    for(let r=0;r<10;r++)for(let j=0;j<12;j++){
      const u=x+11+j*31,v=301+25*r;
      ctx.strokeStyle=['#69a4b4','#43869f','#f1b453','#5984a0','#327087'][(j+2*r)%5];
      ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(u,v+5);ctx.lineTo(u+7,v-4);ctx.lineTo(u+14,v+1);ctx.stroke();
    }
  }
  fill(0,552,1024,112,'#f4eee4');
  fill(0,552,22,112,'#dc4440');
  label(es?'MANTENGA LAS PUERTAS LIBRES':'KEEP DOORWAYS CLEAR',512,609,61,'#263445',945);
  fill(0,672,1024,128,'#ffe086');
  label(bus.caltrainInfo?(es?'CALTRAIN  /  HORARIO':'CALTRAIN  /  TIMETABLE'):es?'SUJÉTESE MIENTRAS VIAJA':'HOLD ON WHILE RIDING',512,736,68,'#232d3b',940);
  fill(0,812,1024,196,'#fffce4');
  for(let i=0;i<60;i++)fill(i*17,812,2,196,'#e1e1da');
  const pos=[],uv=[],swing=[],suv=[];
  function panel(c,right,up,rect,moving=false){
    const [x,y,b,h]=rect;
    for(const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
      for(let j=0;j<3;j++)(moving?swing:pos).push(c[j]+right[j]*(u-.5)+up[j]*(.5-v));
      (moving?suv:uv).push((x+2+u*(b-4))/1024,1-(y+2+v*(h-4))/1024);
    }
  }
  for(const sign of [-1,1]){
    panel([0,top-.18,sign*(l-.205)],[-sign*1.035,0,0],[0,.193,0],[0,0,1024,154]);
    const z=sign*door;
    for(const s of [-1,1]){
      panel([s*(w-.159),top-.091,z],[0,0,s*.61],[0,.125,0],[0,160,512,120]);
      panel([s*(w-.266),top-.092,z-sign*1.15],[0,0,s*.94],[0,.138,0],sign>0!==!!bus.caltrainInfo?[512,160,512,120]:[0,672,1024,128]);
      panel([s*(w-.266),top-.092,z-sign*2.37],[0,0,s*.88],[0,.111,0],[0,552,1024,112]);
    }
    panel([sign*.54,top-.047,0],[.138,0,0],[0,0,l*2-.26],[0,812,1024,196]);
    const last=Math.floor((door-.97)/.85);
    for(let i=-last;i<=last;i++){
      const x=sign*(w-.43),z=i*.85;
      const fabric=[260+380*Number(i===last),288,376,256];
      panel([x,low+.736,z-.112],[.451,0,0],[0,.445,-.051],fabric);
      panel([x,low+.745,z-.262],[-.444,0,0],[0,.425,-.049],fabric);
      panel([x,low+.492,z+.045],[.445,0,0],[0,0,.318],fabric);
      // Turn the grip toward the aisle so the loop is visible end on.
      const x0=sign*.49;
      for(const s of [-1,1]){
        panel([x0+.027*s,-.098,z+.027*s],[.016,0,.016],[-s*.054,.193,-s*.054],[0,0,5,5],true);
        panel([x0+.027*s,-.098,z+.027*s],[-.012,0,.012],[-s*.054,.193,-s*.054],[0,0,5,5],true);
      }
      panel([x0,-.194,z],[.128,0,.128],[0,.032,0],[2,678,12,96],true);
      panel([x0,-.178,z],[.128,0,.128],[.021,0,-.021],[2,678,12,96],true);
    }
  }
  panel([-.39*drive,low+1.027,l-.676],[-.189,0,0],[0,.242,0],[0,288,256,256]);
  const material=new T.MeshBasicMaterial({map,side:T.DoubleSide});
  function part(points,tex){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;parent.add(mesh);return mesh;
  }
  const fixed=part(pos,uv),handles=part(swing,suv);
  handles.position.y=top-.19;
  let state='',last=0,pace=bus.pace,ux=bus.ux,uz=bus.uz,forward=0,side=0;
  function update(car,open){
    const status=open?(es?'PUERTAS ABIERTAS':'DOORS OPEN'):car.alighting?(es?'PARADA SOLICITADA':'STOP REQUESTED'):
      car.pace<.15?(es?'DETENIDO':'STOPPED'):(es?'EN SERVICIO':'IN SERVICE');
    if(state!==status){
      state=status;fill(0,0,1024,154,'#101b22');
      label(service,175,79,82,'#ffcf70',311);
      fill(354,25,4,104,'#747775');
      label(status,692,79,78,open?'#8ef3c6':'#ffbf52',615);
      map.needsUpdate=true;
    }
    const now=performance.now()/1000,dt=Math.min(.085,Math.max(.001,now-last));last=now;
    const clamp=v=>T.MathUtils.clamp(v,-.24,.24);
    forward+=clamp((car.pace-pace)*.23);
    side+=clamp((ux*car.uz-uz*car.ux)*car.pace*.22);
    const decay=Math.exp(-4*dt);
    forward=(forward-46*handles.rotation.x*dt)*decay;
    side=(side-46*handles.rotation.z*dt)*decay;
    handles.rotation.x=clamp(handles.rotation.x+forward*dt);
    handles.rotation.z=clamp(handles.rotation.z+side*dt);
    pace=car.pace;ux=car.ux;uz=car.uz;
  }
  return {style,update,dispose(){
    for(const part of [fixed,handles]){part.removeFromParent();part.geometry.dispose()}
    material.dispose();map.dispose();
  }};
}
