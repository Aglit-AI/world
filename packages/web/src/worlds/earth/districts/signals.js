import * as T from 'three';
import {compactGraphics} from '../../../rendering/quality/index.js';

// OSM supplies locations only. Simulated 60 s cycle, with 3 s amber
// and 2 s all-red per half. Clients share wall time without server ticks.
const colors=[new T.Color('#ff3434'),new T.Color('#ffbd24'),new T.Color('#39ffa1')];
const dim=[new T.Color('#472327'),new T.Color('#493b21'),new T.Color('#174236')];
function phase(second,offset){
  const t=(second+offset)%60;
  return t<25?2:t<28?1:0;
}

// Shibuya Station 331-06, 25 August 2020 at about 18:00.
// https://www.shingou-saikuru.com/2019/01/shibuya-sta.html
// Simulate one observed cycle. All ten pedestrian heads change together.
// The traffic solver uses the same amber and all-red periods as the lenses.
function shibuyaPhase(second,eastWest){
  const t=second%140-(eastWest?51:101);
  const green=eastWest?44:33;
  return t<0?0:t<green?2:t<green+3?1:0;
}

// Two triplets of stop, walk, dim stop plus an unlit lens.
function pedestrianMaterial(){
  const canvas=document.createElement('canvas');
  canvas.width=448;canvas.height=64;
  const c=canvas.getContext('2d');
  c.lineCap=c.lineJoin='round';
  function stroke(width,x,y,...points){
    c.lineWidth=width;c.beginPath();c.moveTo(x,y);
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  for(let i=0;i<7;i++){
    const hand=i>=3,walk=i%3===1;
    c.fillStyle='#344350';c.fillRect(0,0,64,64);
    c.fillStyle='#080f17';c.fillRect(3,3,58,58);
    if(i===6)break;
    c.globalAlpha=i%3===2?.28:1;
    c.fillStyle=c.strokeStyle=walk?(hand?'#fffef0':'#42ff94'):(hand?'#ff7422':'#ff4136');
    if(hand&&!walk){
      for(let j=0;j<4;j++)stroke(6,23+j*8,31,23+j*8,[16,10,12,18][j]);
      stroke(8,26,44,13,29);
      c.beginPath();c.arc(35,36,15,0,Math.PI*2);c.fill();
      c.fillRect(20,27,30,10);c.fillRect(26,43,18,12);
    }else{
      c.beginPath();c.arc(walk?36:32,13,5.5,0,Math.PI*2);c.fill();
      if(walk){
        stroke(9,34,24,30,36);
        stroke(5,17,34,23,26,34,23,41,31,48,33);
        stroke(6,16,53,25,46,30,35,39,42,45,54);
      }else{
        stroke(11,32,25,32,37);
        stroke(5,21,38,22,24,32,23,42,24,43,38);
        stroke(6,28,53,28,37,36,37,36,53);
      }
    }
    c.globalAlpha=1;c.translate(64,0);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map,toneMapped:false});
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float faceIndex;\n'+shader.vertexShader.replace(
      '#include <uv_vertex>','#include <uv_vertex>\nvMapUv.x=(vMapUv.x+faceIndex)/7.0;');
  };
  return material;
}

// One atlas and one draw for the nearest mapped street names. Keep
// retained names in their slots as blocks stream in and out of view.
function streetBlades(scene){
  const limit=96,slots=32,labels=new Map();
  let mesh;
  function create(){
    const canvas=document.createElement('canvas');
    // Paint in logical 1024px coordinates at a fixed resolution. The atlas
    // suffix keeps quality/release from swapping in a reduced snapshot.
    canvas.width=canvas.height=compactGraphics?512:1024;
    const scale=canvas.width/1024;
    canvas.getContext('2d').scale(scale,scale);
    const map=new T.CanvasTexture(canvas);
    map.name='Street names atlas';
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=compactGraphics?2:4;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(limit*12*3),3));
    geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(limit*12*2),2));
    mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,toneMapped:false}));
    mesh.name='Mapped street names';mesh.frustumCulled=false;scene.add(mesh);
  }
  function paint(key,{name,bg,fg,border},slot){
    const c=mesh.material.map.image.getContext('2d');
    c.font='bold 38px system-ui, sans-serif';
    const width=Math.max(150,Math.min(504,Math.ceil(c.measureText(name).width)+36));
    const x=slot%2*512+4,y=Math.floor(slot/2)*64+4;
    c.fillStyle=bg;c.fillRect(x-4,y-4,512,64);
    c.strokeStyle=c.fillStyle=fg;c.lineWidth=2;
    if(border)c.strokeRect(x+3,y+3,width-6,50);
    c.textAlign='center';c.textBaseline='middle';
    c.fillText(name,x+width/2,y+28,width-24);
    labels.set(key,{slot,width,u:x/1024,v:1-y/1024});
  }
  function rebuild(lamps,x,z){
    const distance=({p})=>(p.x-x)**2+(p.z-z)**2;
    const nearby=lamps.filter(l=>l.p.streetNames?.length).sort((a,b)=>distance(a)-distance(b));
    const blades=[],needed=new Map();
    for(const {p,y} of nearby){
      // Stack flush on the housing, above both the lenses and WALK.
      let bottom=y+(p.type==='light'?4.515:2.82),first;
      const {signBg:bg='#006346',signFg:fg='#ffffff',signBorder:border=true}=p.streetStyle??{};
      for(const street of p.streetNames){
        const {ux,uz}=street,name=street.name?.trim();
        if(!name||name===first||!Number.isFinite(ux+uz))continue;
        // Share identical artwork across regions, even when pole styles differ.
        const key=JSON.stringify([bg,fg,border,name]);
        if(!needed.has(key)){
          if(needed.size===slots)continue;
          needed.set(key,{name,bg,fg,border});
        }
        blades.push({x:p.x,z:p.z,bottom,ux,uz,key});
        if(first||blades.length===limit)break;
        first=name;bottom+=.32;
      }
      if(blades.length===limit)break;
    }
    if(mesh)mesh.visible=!!blades.length;
    if(!blades.length)return;
    if(!mesh)create();
    // Keep offscreen labels until their slot is needed again. Upload the
    // canvas once per rebuild with new names, never on a cache hit.
    let changed=false;
    for(const [key,art] of needed)if(!labels.has(key)){
      let slot=labels.size;
      if(slot===slots){
        for(const [old,label] of labels)if(!needed.has(old)){
          slot=label.slot;labels.delete(old);break;
        }
      }
      paint(key,art,slot);changed=true;
    }
    if(changed)mesh.material.map.needsUpdate=true;
    const {position,uv}=mesh.geometry.attributes;
    let i=0;
    for(const {x,z,bottom,ux,uz,key} of blades){
      const {width,u,v}=labels.get(key),half=.16*width/56;
      // Reverse the horizontal axis on the back so both faces read normally.
      for(const side of [1,-1]){
        const vertex=(right,top)=>{
          const d=side*(right?half:-half);
          position.setXYZ(i,x+ux*d-uz*side*.012,bottom+top*.32,z+uz*d+ux*side*.012);
          uv.setXY(i++,u+right*width/1024,v-(1-top)*56/1024);
        };
        vertex(0,0);vertex(1,0);vertex(1,1);
        vertex(0,0);vertex(1,1);vertex(0,1);
      }
    }
    mesh.geometry.setDrawRange(0,i);
    position.needsUpdate=uv.needsUpdate=true;
  }
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose();
    mesh=null;labels.clear();
  }
  return {rebuild,reset};
}

export function signals(scene,ground){
  const lamps=[],junctions=[],pose=new T.Object3D();
  const blades=streetBlades(scene);
  let panels,mesh,capacity=0,last=-1;
  function reset(){
    blades.reset();
    mesh?.removeFromParent();mesh?.dispose();mesh?.geometry.dispose();mesh?.material.dispose();
    panels?.removeFromParent();panels?.dispose();panels?.geometry.dispose();
    panels?.material.map.dispose();panels?.material.dispose();panels=null;
    mesh=null;capacity=0;last=-1;lamps.length=junctions.length=0;
  }
  function rebuild(blocks,x,z,radius){
    lamps.length=junctions.length=0;last=-1;
    const extraBlades=[];
    for(const block of blocks.values())for(const p of block.sites){
      // Share the name atlas without registering stop signs as signals.
      if((p.type==='stop'||p.type==='streetName')&&p.streetNames?.length&&(p.x-x)**2+(p.z-z)**2<=radius**2){
        const y=ground(p.x,p.z);
        if(Number.isFinite(y))extraBlades.push({p,y});
      }
      if((p.type!=='light'&&p.type!=='pedestrian')||!Number.isFinite(p.ux)||(p.x-x)**2+(p.z-z)**2>radius**2)continue;
      const y=ground(p.x,p.z);
      if(Number.isFinite(y))lamps.push({p,y,state:-1});
    }
    blades.rebuild(lamps.concat(extraBlades),x,z);
    // Stable ordering across streamed blocks. Opposing approaches share
    // a phase even on diagonals, with the transverse road half a cycle off.
    lamps.sort((a,b)=>a.p.x-b.p.x||a.p.z-b.p.z);
    let count=0,lenses=0;
    for(const lamp of lamps){
      const p=lamp.p,x=p.junctionX??p.stopX??p.x,z=p.junctionZ??p.stopZ??p.z;
      let j=junctions.find(q=>q.scramble===p.scramble&&(q.x-x)**2+(q.z-z)**2<100);
      if(!j){
        const offset=Math.abs(Math.imul(Math.round(x),73856093)^Math.imul(Math.round(z),19349663))%60;
        j={x,z,ux:p.scramble?1:p.ux,uz:p.scramble?0:p.uz,offset,posts:[],scramble:p.scramble};
        junctions.push(j);
      }
      if(p.type==='light'){
        j.posts.push(p);
        lamp.first=lenses;lenses+=3;
      }
      if(p.crossing){
        lamp.panel=count++;
        if(p.walkHead)lamp.lower=count++;
        const pedestrian=p.streetStyle?.pedestrian;
        const hand=pedestrian==='hand'||(pedestrian!=='figure'&&/^(US|CA|USA|Canada|United States)$/i.test(p.country));
        lamp.base=hand?3:0;
      }
      lamp.offset=j.offset+(Math.abs(p.ux*j.ux+p.uz*j.uz)<.7?30:0);
    }
    if(count>(panels?.instanceMatrix.count??0)){
      const size=Math.max(8,count*2),geometry=new T.PlaneGeometry(.78,.78);
      geometry.setAttribute('faceIndex',new T.InstancedBufferAttribute(new Uint8Array(size),1));
      panels?.removeFromParent();panels?.dispose();panels?.geometry.dispose();
      panels=new T.InstancedMesh(geometry,panels?.material??pedestrianMaterial(),size);
      panels.name='Pedestrian signals (simulated timing)';
      panels.frustumCulled=false;scene.add(panels);
    }
    if(panels){panels.count=count;panels.visible=!!count}
    if(lenses>capacity){
      if(mesh){mesh.removeFromParent();mesh.dispose()}
      capacity=Math.max(24,lenses*2);
      mesh=new T.InstancedMesh(mesh?.geometry??new T.CircleGeometry(.165,12),
        mesh?.material??new T.MeshBasicMaterial({toneMapped:false}),capacity);
      mesh.name='Traffic signals (simulated timing)';
      mesh.frustumCulled=false;scene.add(mesh);
    }
    if(mesh){mesh.count=lenses;mesh.visible=!!mesh.count}
  }
  function update(){
    const second=Math.floor(Date.now()/1000);
    if(second===last)return;
    const rebuilt=last<0;
    last=second;
    for(const j of junctions){
      j.main=j.scramble?shibuyaPhase(second,true):phase(second,j.offset);
      j.cross=j.scramble?shibuyaPhase(second,false):phase(second,j.offset+30);
    }
    let dirty=false,changed=false;
    const faces=panels?.geometry.attributes.faceIndex;
    for(let i=0;i<lamps.length;i++){
      const lamp=lamps[i],state=lamp.p.scramble?
        shibuyaPhase(second,Math.abs(lamp.p.ux)>=.7):phase(second,lamp.offset);
      const {x,z,ux,uz,stopX,stopZ}=lamp.p;
      if(lamp.p.walkHead){
        if(rebuilt){
          const [a,b,yaw]=lamp.p.walkHead;
          pose.rotation.y=yaw;pose.scale.set(.51,.51,1);
          for(const [index,h] of [[lamp.panel,3.048],[lamp.lower,2.612]]){
            pose.position.set(a+.119*Math.sin(yaw),lamp.y+h,b+.119*Math.cos(yaw));
            pose.updateMatrix();panels.setMatrixAt(index,pose.matrix);
          }
          pose.scale.set(1,1,1);
        }
        const t=second%140,stop=t>=47?0:6,walk=t<37||t<47&&t%2===0?1:6;
        if(faces.array[lamp.panel]!==stop||faces.array[lamp.lower]!==walk){
          faces.array[lamp.panel]=stop;faces.array[lamp.lower]=walk;changed=true;
        }
      }else if(lamp.panel!==undefined){
        if(rebuilt){
          // The stop line projects to the road centre on either driving side.
          const side=(stopX-x)*uz-(stopZ-z)*ux<0?-1:1;
          pose.position.set(x+.12*side*uz,lamp.y+2.42,z-.12*side*ux);
          pose.rotation.y=Math.atan2(side*uz,-side*ux);pose.updateMatrix();
          panels.setMatrixAt(lamp.panel,pose.matrix);
        }
        // Walk with transverse green. Pulse the stop symbol for the last
        // ten seconds, then hold it throughout amber and all-red.
        const t=(second+lamp.offset+30)%60;
        const face=lamp.base+(t<15?1:t<25&&t%2===0?2:0);
        if(faces.array[lamp.panel]!==face){
          faces.array[lamp.panel]=face;changed=true;
        }
      }
      if(lamp.first===undefined||state===lamp.state)continue;
      for(let lens=0;lens<3;lens++){
        const index=lamp.first+lens;
        if(lamp.state<0){
          // Match drawPost's driver-right axis. Both layouts stay below the blades.
          const horizontal=lamp.p.streetStyle?.signalLayout==='horizontal';
          const u=horizontal?(1-lens)*.44:0;
          const head=lamp.p.head;
          const px=head?head[0]:x,pz=head?head[1]:z;
          pose.position.set(px-.225*ux-u*uz,lamp.y+(head?4.58:4.22)-(horizontal?0:.44*lens),pz-.225*uz+u*ux);
          pose.rotation.y=Math.atan2(-ux,-uz);pose.updateMatrix();
          mesh.setMatrixAt(index,pose.matrix);
        }
        mesh.setColorAt(index,lens===state?colors[lens]:dim[lens]);
      }
      lamp.state=state;dirty=true;
    }
    if(rebuilt&&mesh?.count)mesh.instanceMatrix.needsUpdate=true;
    if(rebuilt&&panels?.count)panels.instanceMatrix.needsUpdate=true;
    if(changed)faces.needsUpdate=true;
    if(dirty)mesh.instanceColor.needsUpdate=true;
  }
  function clearance(car,nose){
    let nearest=Infinity;
    for(const j of junctions){
      if(!j.posts.length)continue; // Walk panels alone do not imply a vehicle stop.
      const dx=j.x-car.x,dz=j.z-car.z;
      if(dx*dx+dz*dz>50**2)continue;
      const state=Math.abs(car.ux*j.ux+car.uz*j.uz)<.7?j.cross:j.main;
      if(state===2)continue;
      // Use the mapped approach when available, otherwise set a line
      // just upstream of the junction for the unmarked approach.
      let x=j.x,z=j.z,back=6,best=.8;
      for(const p of j.posts){
        const dot=car.ux*p.ux+car.uz*p.uz;
        if(dot<=best)continue;
        // Project the curbside post onto its road through the junction.
        const along=(p.x-j.x)*p.ux+(p.z-j.z)*p.uz;
        x=p.stopX??(j.x+along*p.ux);z=p.stopZ??(j.z+along*p.uz);
        back=0;best=dot;
      }
      // No inferred stop in the middle of this five-way junction.
      if(j.scramble&&back!==0)continue;
      const gap=(x-car.x)*car.ux+(z-car.z)*car.uz-back-nose;
      if(gap<-.15||gap>=nearest||gap>32)continue;
      if(Math.abs((x-car.x)*car.uz-(z-car.z)*car.ux)>5.5)continue;
      if(state===1&&car.pace>0&&gap<car.pace**2/10)continue;
      nearest=Math.max(0,gap);
    }
    return nearest;
  }
  return {rebuild,update,clearance,reset};
}
