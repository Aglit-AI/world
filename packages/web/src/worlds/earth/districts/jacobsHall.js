// map-ref: cal-jacobs. See private jacobs-hall.md for sources and limits.
// Fall 2021 institute sheets, looking south. Studio and door sizes estimated.
import * as T from 'three';
import {G} from '../../../core.js';
import {addBench} from '../benches.js';
import {box as solid,doorLeaf} from '../../../mechanics/climb/solids.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {miniature} from './miniatures.js';
import {installLifts} from './libraryLifts.js';
import {yaw,world,local,span,step,base,coversJacobs} from './jacobsPlan.js';

const name='Jacobs Hall',id='cal-jacobs',levels=['B','1','2','3'];
const pearl=0xe1e4e1,alloy=0xabb7bd,frame=0x394852,maple=0xd4ad79,orange=0xe37227;
export function jacobsHall(city,offset,store,entries,outlines,points,terrain){
  const root=new T.Group(),origin=world(0,0),datum=offset.y+base;
  root.name=name;root.position.set(origin[0],base,origin[1]);root.rotation.y=yaw;city.add(root);
  const kit=miniature(),{box,rod}=kit,panes=[],bulbs=[],doors=[],arrivals=[],zones=[];
  const plans=levels.map((level,i)=>({id:level,building:id,revision:1,y:(i-1)*step,
    floorLabel:level==='B'?'Basement':'Floor '+level,estimated:true,trainingEligible:false,
    source:'https://jacobsinstitute.berkeley.edu/wp-content/uploads/2021/06/Floor-'+level+'-Fall-2021.png',
    rooms:[],features:[],doors:[],furniture:[]}));
  const glass=new T.MeshStandardMaterial({transparent:true,opacity:.19,depthWrite:false,
    side:T.DoubleSide,color:0x92bdc8,roughness:.23});
  function contact(x,y,z,w,h,d,kind='wall'){
    const [a,b]=world(x,z);
    return store.add(solid(offset.x+a,offset.z+b,w/2,d/2,yaw,datum+y,datum+y+h,kind));
  }
  function wall(x,y,z,w,h,d,tone=pearl){
    box(tone,x,y+h/2,z,w,h,d);contact(x,y,z,w,h,d);
  }
  // Real horizontal plates with open wells. Walking heights use the same runs.
  function slab(x,y,z,w,d){
    box(0xa8a8a2,x,y-.10,z,w,.2,d);
    contact(x,y-.2,z,w,.2,d,'roof');
  }
  // Curtain-wall returns share the same opaque posts and clear aperture.
  function bay(f,side,at,a,b,sill=.22,count=3){
    const p=(a+b)/2,len=b-a,y=f.y,high=step-.39;
    const draw=(mat,u,v,w,h,d)=>{
      const args=side?[at,v,u,d,h,w]:[u,v,at,w,h,d];
      if(mat===glass)panes.push(args);else box(mat,...args);
    };
    if(side)contact(at,y,p,.14,step-.2,len,'smooth');
    else contact(p,y,at,len,step-.2,.14,'smooth');
    draw(alloy,p,y+sill/2,len,sill,.16);
    draw(pearl,p,y+step-.295,len,.19,.21);
    draw(glass,p,y+(high+sill)/2,len,high-sill,.018);
    for(let i=0;i<=count;i++)draw(frame,a+i*len/count,y+(high+sill)/2,.061,high-sill,.14);
    draw(alloy,p,y+2.76,len,.068,.135);
  }
  function opening(f,x,dir){
    const z=-7,y=f.y,west=dir<0,side=west?'Etcheverry Plaza':'LeRoy Avenue';
    const [a,b]=world(x,z),normal=yaw+dir*Math.PI/2;
    const entry={id:id+(west?'-west':'-east'),x:a,z:b,normal,side,primary:west,length:2.4,approach:4,pitch:-.08};
    entries.push([name,a,b,entry]);arrivals.push(entry);
    f.features.push({id:entry.id,name:side,kind:'exit',x,z,outdoors:true,to:[]});
    f.doors.push([x,z,0,2.4]);
    panes.push([x,y+3.15,z,.018,.72,2.4]);
    wall(x,y+3.51,z,.2,step-3.71,2.4,pearl);
    wall(x,y+2.76,z,.15,.07,2.4,frame);
    for(const sign of [-1,1]){
      const node=new T.Group(),hinge=z-sign*1.2,k=miniature();
      node.position.set(x,y,hinge);root.add(node);
      for(const v of [.035,1.165])k.box(frame,0,1.38,sign*v,.088,2.76,.067);
      for(const h of [.09,2.71])k.box(alloy,0,h,sign*.6,.09,h<1?.18:.1,1.09);
      for(const i of [-1,1])k.box(frame,.072*i,1.1,sign*.6,.045,.055,1.1);
      k.mesh(node);
      const sheet=new T.Mesh(new T.PlaneGeometry(1.09,2.48),glass);
      sheet.rotation.y=Math.PI/2;sheet.position.set(0,1.42,sign*.6);sheet.userData.glass=true;node.add(sheet);
      const [u,v]=world(x,hinge),sync=doorLeaf(store,offset.x+u,datum+y,offset.z+v,yaw,.6*sign);
      sync(0,0);
      doors.push({x,y,z,node,sync,angle:dir*sign*1.56,t:0,open:false});
    }
    const [u,v]=world(x+4*dir,z),rise=terrain(u,v)-base-y+.025;
    const slope=Math.atan2(rise*dir,4);
    box(0xbab8ad,x+2*dir,y+rise/2-.076,z,Math.hypot(4,rise),.15,3.95,0,0,slope);
    entry.rise=rise;
  }
  function furniture(f,x,z,w,d,h,color,seat){
    const y=f.y;
    box(color,x,y+h-.048,z,w,.096,d);
    for(const a of [-1,1])box(frame,x+a*(w/2-.07),y+(h-.1)/2,z,.06,h-.1,d*.8);
    f.furniture.push([x,z,w,d]);contact(x,y,z,w,h,d,'thing');
    if(seat!=null){
      const [u,v]=world(x,z),matrix=new T.Matrix4().makeRotationY(yaw+seat);
      matrix.scale(new T.Vector3(w/2.78,h/.52,1)).setPosition(u,base+y,v);
      addBench(root,matrix,offset,zones.at(-1));
    }
  }
  function room(f,label,x,z,w,d,kind='room'){
    f.rooms.push({id:id+'-'+f.id+'-'+f.rooms.length,name:label,x,z,w,d,kind});
    // Bake fixture falloff into the concrete texture in floor coordinates.
    const nx=Math.ceil(w/4.8),nz=Math.ceil(d/4.6);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const a=x+w*(i+.5)/nx,b=z+d*(j+.5)/nz;
      box(frame,a,f.y+3.49,b,1.58,.11,.22);
      bulbs.push([a,f.y+3.423,b,1.53,.025,.19]);
    }
  }
  function partition(f,x,a,b,door){
    for(const [u,v] of [[a,door-.86],[door+.86,b]])if(v>u)
      wall(x,f.y,(u+v)/2,.14,step-.2,v-u,pearl);
    wall(x,f.y+2.5,door,.15,step-2.7,1.72,frame);
    f.doors.push([x,door,0,1.72]);
  }
  function toilets(f,east){
    const x=east?34:0,front=east?34:3.5;
    for(let i=0;i<2;i++){
      const z=-9.4+i*3,y=f.y;
      room(f,i?"Men’s restroom":"Women’s restroom",x,z,3.5,3,'restroom');
      f.features.push({id:'wc'+i,kind:'restroom',x:x+1.75,z:z+1.5,name:f.rooms.at(-1).name});
      wall(x+1.75,y,z,3.5,step-.2,.12);
      partition(f,front,z,z+3,z+1.22);
      const a=x+(east?2.89:.61);
      furniture(f,a,z+.82,.76,.69,.45,0xf2f2ef);
      box(pearl,a,y+.73,z+.55,.57,.55,.23);
      furniture(f,x+1.66,z+2.61,1.04,.59,.82,pearl);
      box(frame,x+1.66,y+.95,z+2.73,.07,.26,.07);
      box(0xb6cdd3,x+1.66,y+1.61,z+2.916,1.01,.89,.04);
    }
    wall(x+1.75,f.y,-3.4,3.5,step-.2,.12);
  }
  for(const [i,f] of plans.entries()){
    const y=f.y,H=step-.2;
    zones.push({inside:false});
    // Leave the lift and both stair returns open through all four plates.
    slab(18.75,y,-4.75,37.5,9.5);
    slab(17,y,-10.85,34,2.7);
    slab(37.25,y,-10.85,.5,2.7);
    slab(19,y,-15.5,24,6.6);
    if(!i){
      wall(18.75,y,0,span,H,.18,alloy);
      for(const x of [0,span])wall(x,y,-8,.18,H,16,alloy);
    }else{
      bay(f,false,0,0,7,.56,4);bay(f,false,0,7,31,.13,14);bay(f,false,0,31,span,.56,4);
      for(const x of [0,span]){
        const east=x>0;
        bay(f,true,x,-16,-12.2,.13,2);
        wall(x,y,-10.8,.19,H,2.8,alloy);
        if((east&&i===2)||(!east&&i===1)){
          bay(f,true,x,-9.4,-8.2,.09,1);bay(f,true,x,-5.8,0,.09,3);
          opening(f,x,east?1:-1);
        }else if((i===1&&east)||(i>=2&&!east))wall(x,y,-4.7,.18,H,9.4,alloy);
        else bay(f,true,x,-9.4,0,.31,5);
      }
    }
    for(const [a,b] of [[0,7],[31,span]])wall((a+b)/2,y,-16,b-a,H,.18,alloy);
    for(const x of [7,31])wall(x,y,-17.4,.18,H,2.8,alloy);
    if(!i)wall(19,y,-18.8,24,H,.18,alloy);
    else bay(f,false,-18.8,7,31,i===3?.93:.4,12);
    const west=i===1?'West lobby':i===3?'Vending lounge':'West landing';
    // Split landing strips at the shaft, support rooms and restroom returns.
    room(f,west,i>=2?3.5:0,-12.2,i>=2?5.5:9,i===1?8.85:12.2,'lobby');
    if(i>=2){
      room(f,'West landing',0,-12.2,3.5,2.8,'lobby');
      room(f,'West lounge',0,-3.4,3.5,3.4,'lobby');
    }
    room(f,'Lift landing',31,-12.2,3,2.7,'lobby');
    room(f,i===2?'East lobby':'East landing',31,-9.5,i===1?3:6.5,i===1?9.5:i===2?6.15:4.5,'lobby');
    if(i===1)room(f,'East return',34,-3.4,3.5,3.4,'lobby');
    if(i===3){
      furniture(f,1,-1.15,1.18,.86,1.94,frame);
      box(0x22333c,1,y+1.03,-1.15,1.13,1.68,.78);
      for(let j=0;j<5;j++)for(let k=0;k<5;k++)
        box([0xd5a743,0xac4b2e,0x55918f][(j+k)%3],.62+k*.18,y+.61+j*.23,-1.55,.12,.18,.07);
    }
    if(i===1)toilets(f,true);
    if(i>=2)toilets(f,false);
    if(i===1||i===2){
      const x=i===1?0:31,w=i===1?9:6.5;
      room(f,i===1?'103 · Advising':'234 · Project support',x,-3.35,w,3.35);
      bay(f,false,-3.35,x,x+w-2,.21,3);
      f.doors.push([x+w-1,-3.35,2,0]);
      furniture(f,x+w*.4,-1.88,2.4,.79,.76,maple);
    }
    if(i===3||i===0){
      room(f,i?'Advanced prototyping':'Metal shop',31,-5,6.5,5);
      bay(f,false,-5,32.9,37.5,.18,3);
      f.doors.push([31.95,-5,1.9,0]);
      for(const a of [33.1,35.9]){
        furniture(f,a,-2.2,1.98,1.15,.91,frame);
        box(alloy,a,y+1.47,-2.2,1.44,1.1,.92);
        box(0x365267,a,y+1.54,-2.68,1.1,.68,.05);
      }
    }
    for(const x of [9,31])partition(f,x,-11,0,-7);
    const split=i===3?31:i===0?25:20;
    if(split!==31)partition(f,split,-11,0,-7);
    const labels=[['Studio 10','Studio 10C'],['110 · Makerspace','120 · Makerspace'],['210 · MDes','220 · Teaching studio'],['310 · Teaching studio']][i];
    labels.forEach((label,k)=>{
      const l=k?split:9,r=k?31:split;
      room(f,label,l,-11,r-l,11);
      box(frame,(l+r)/2,y+1.72,-10.89,Math.min(4,r-l-1),1.71,.12);
      box(0xe6ebe6,(l+r)/2,y+1.72,-10.82,Math.min(3.9,r-l-1.1),1.61,.04);
      const n=Math.max(1,Math.floor((r-l)/4));
      for(let j=0;j<n;j++){
        const a=l+(r-l)*(j+.5)/n;
        furniture(f,a,-3.35,2.43,1.1,.83,maple);
        for(const s of [-1,1])for(const t of [-1,1])
          furniture(f,a+.71*t,-3.35+1.04*s,.45,.44,.49,frame,s>0?Math.PI:0);
        box(pearl,a,y+.85,-3.35,.55,.04,.42);
        for(let k=0;k<3;k++)box(orange,a-.16+.14*k,y+.92+k*.06,-3.35,.11,.12+k*.12,.2);
        rod(frame,[a,y+3.68,-3.35],[a,y+2.79,-3.35],.018);
        box(0xe9b834,a,y+2.76,-3.35,.22,.23,.18);
      }
    });
    room(f,'Ridge corridor',9,-14,20,3,'lobby');
    room(f,'East turn',29,-12.2,2,1.2,'lobby');
    for(const x of [12,26]){
      bay(f,false,-11,x-2.9,x+2.9,.16,3);
    }
    bay(f,false,-11,16.7,23.1,.16,3);
    f.doors.push([15.8,-11,1.8,0],[29.95,-11,2.1,0]);
    const labs=[['','Video & Robotics Lab',''],['110A','110B','110C','120C','120B','120A'],['210A','210B','210C','220B','220A'],['310A','310B','310C','310D']][i];
    const dx=20/labs.length;
    labs.forEach((label,j)=>{
      const x=9+j*dx,a=x+dx/2;
      room(f,label,x,-18.8,dx,4.8);
      wall(x,y,-16.4,.13,H,4.8);
      bay(f,false,-14,x,x+dx-1.62,.25,2);
      f.doors.push([x+dx-.81,-14,1.62,0]);
      furniture(f,a,-16.86,Math.min(2.7,dx-1.4),.94,.79,maple);
      furniture(f,a,-15.88,.48,.46,.47,frame,Math.PI);
      if(i<3){
        box(frame,a,y+1.19,-16.93,.87,.8,.67);
        box(0x839fa9,a,y+1.23,-16.58,.7,.58,.04);
        box(orange,a+.24,y+1.01,-16.55,.1,.08,.04);
      }
    });
    wall(29,y,-16.4,.13,H,4.8);
    for(const x of [8,30]){
      room(f,'Stair landing',x-1,-18.8,2,6.6,'lobby');
    }
    if(i===1||i===2)furniture(f,i===1?5.3:32.37,-4.1,2.21,.47,.47,maple,Math.PI);
    for(const [k,edge] of [7,31].entries()){
      const sign=k?1:-1,len=k?6.5:7,run=len-1.7,turn=edge+sign*run;
      const stairs={id:k?'east':'west',kind:'stairs',x:edge,z:-14.1,name:(k?'East':'West')+' stair',
        to:[levels[i-1],levels[i+1]].filter(Boolean),flights:[]};
      f.features.push(stairs);
      const mid=edge+sign*len/2;
      f.rooms.push({name:stairs.name,x:mid-len/2,z:-16,w:len,d:3.8,kind:'stairs'});
      wall(mid,y,-12.2,len,H,.12);
      wall(edge+sign*run/2,y,-14.1,run,H,.09,frame);
      if(!i||i===3)wall(edge,y,i?-15.05:-13.15,.1,1.11,1.9,frame);
      if(i===3)continue;
      stairs.flights.push({to:levels[i+1],runs:[[edge,-15.05,turn,-15.05,1.9,step/2,12],
        [turn,-13.15,edge,-13.15,1.9,step/2,12]]});
      slab(turn+sign*.85,y+step/2,-14.1,1.7,3.8);
      for(const s of [-1,1]){
        const a=y+1.01+(s<0?0:step/2),b=y+1.01+(s<0?step/2:step);
        rod(maple,[edge,a,-14.1+s*1.82],[turn,b,-14.1+s*1.82],.045);
      }
    }
  }

  // The plate already spans the corridor rectangles. Only generate flights.
  const circulation=buildCirculation(plans,{slab,wall,covered:(f,r)=>r.kind!=='stairs'});
  const liftBanks=[{id:'east-lift',xs:[35.5],z:-9.5,levels,dir:1}];
  for(const f of plans)f.features.push({id:'east-lift',kind:'lift',name:'Elevator',x:35.5,z:-9.5,
    liftDir:1,shaftClear:true,to:levels.filter(n=>n!==f.id)});
  const lift=installLifts({T,root,wall,box:kit.boxAt,zone:()=>{},base:datum,plans,liftBanks});
  lift.bind((x,z)=>contact(x,0,z,1.56,.1,.15,'smooth'));
  // Roof plate, steel shade fins and the oversailing photovoltaic rack.
  slab(18.75,step*3,-8,span,16);slab(19,step*3,-17.4,24,2.8);
  for(let i=0;i<22;i++)box(alloy,37.75,step*2.47,-9.26+i*.433,.54,3.48,.049);
  for(let j=0;j<15;j++){
    const x=-.5+j*2.75;
    box(pearl,x,12.98,-8.6,.12,.24,22);
    for(const z of [-15,-2])box(frame,x,12.33,z,.15,.95,.15);
    for(let k=0;k<10;k++)box(0x243955,x,13.15,-18.23+2.14*k,2.65,.1,2.04);
  }
  for(let j=0;j<=10;j++)box(alloy,18.75,13.09,-19.3+2.14*j,41.4,.09,.065);
  for(const x of [7,31]){
    box(pearl,x,6,-17.47,.3,12,2.98);
    for(let i=0;i<3;i++)box(alloy,x,step*(i+1)-.2,-17.53,.33,.075,3);
  }
  for(let j=0;j<13;j++)box(pearl,7+j*2,5.94,-18.93,.115,11.98,.26);
  for(const x of [0,span])for(const z of [-15.86,-12.34])box(orange,x,5.85,z,.22,11.8,.16);
  // West stair timber perforations, seen from the approach to each flight.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#e4c597';ctx.fillRect(0,0,256,256);
  for(let i=0;i<24;i++)for(let j=0;j<24;j++){
    ctx.fillStyle='#72452d';ctx.beginPath();ctx.arc((i+.5)*256/24,(j+.5)*256/24,2+1.5*Math.sin(i*.52+j*.26),0,7);ctx.fill();
  }
  const wood=new T.CanvasTexture(canvas);wood.colorSpace=T.SRGBColorSpace;
  wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(2,5);
  const screen=new T.Mesh(new T.PlaneGeometry(6.9,15.6),new T.MeshStandardMaterial({map:wood,side:T.DoubleSide}));
  screen.position.set(3.5,3.94,-12.135);root.add(screen);
  const shell=kit.mesh(root);shell.castShadow=true;
  function batch(parts,material){
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,parts.length);
    parts.forEach(([x,y,z,w,h,d],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)));
    root.add(mesh);return mesh;
  }
  batch(panes,glass).userData.glass=true;
  const lights=batch(bulbs,new T.MeshBasicMaterial({color:0xfff6df}));
  lights.userData={lightSource:true,bakedLighting:true};
  // Project only fixtures in the same room. Atlas includes slab aggregate.
  for(const f of plans){
    for(const r of f.rooms)if(r.kind==='lobby')r.kind='hall';
    const pixels=new Uint8Array(300*152*4);
    const lamps=bulbs.filter(p=>Math.abs(p[1]-3.423-f.y)<.01);
    for(const r of f.rooms)r.sources=lamps.filter(([x,,z])=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
    for(let i=0;i<300*152;i++){
      const x=(i%300+.5)/8,z=-(Math.floor(i/300)+.5)/8;
      const r=f.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d);
      let light=0;
      if(r)for(const [a,,b] of r.sources)light+=1/(1+((a-x)**2+(b-z)**2)*.29)**2;
      const c=109+Math.min(78,light*71)+((i*3799^(i*31>>4))&15);
      pixels.set([c,c-2,c-6,255],i*4);
    }
    for(const r of f.rooms)delete r.sources;
    const map=new T.DataTexture(pixels,300,152);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
    map.magFilter=T.LinearFilter;
    const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x96928b,roughness:.53});
    for(const [x,z,w,d] of [[18.75,-4.75,37.5,9.5],[17,-10.85,34,2.7],[19,-15.5,24,6.6]]){
      const geo=new T.PlaneGeometry(w,d),uv=geo.attributes.uv;
      for(let j=0;j<4;j++)uv.setXY(j,(x+(uv.getX(j)-.5)*w)/span,(-z+(uv.getY(j)-.5)*d)/19);
      const plate=new T.Mesh(geo,mat);plate.rotation.x=-Math.PI/2;plate.position.set(x,f.y+.006,z);root.add(plate);
    }
  }
  const rim=[[0,0],[span,0],[span,-16],[31,-16],[31,-18.8],[7,-18.8],[7,-16],[0,-16]].map(p=>world(...p));
  const [a,b]=world(19,-8);
  outlines.push({name,x:a,z:b,rim:[rim],entry:arrivals[0],publicEntrances:arrivals});
  points.push([name,...world(-4,-7)]);
  function nearest(y){return plans[Math.max(0,Math.min(3,Math.round(y/step)+1))]}
  let last=0,active=false;
  function tick(a,b,feet,now){
    if(!active&&(Math.abs(a+86)>32||Math.abs(b+442)>22))return;
    const [x,z]=local(a,b),dt=Math.min(.08,(now-last)*.001),y=feet-base;last=now;
    const inside=coversJacobs(a,b)&&y>=-step-.2&&y<3*step-.15;
    active=inside;
    for(const [i,zone] of zones.entries())zone.inside=inside&&nearest(y)===plans[i];
    lift.tick(x,z,y,inside);
    for(const leaf of doors){
      leaf.open=Math.abs(y-leaf.y)<1.86&&Math.abs(z-leaf.z)<(leaf.open?1.94:1.63)&&Math.abs(x-leaf.x)<(leaf.open?3.76:3.2);
      const t=Math.max(0,Math.min(1,leaf.t+dt*(leaf.open?3.1:-1.7)));
      active||=t>0;
      if(t===leaf.t)continue;
      leaf.t=t;leaf.node.rotation.y=leaf.angle*t*t*(3-2*t);
      leaf.sync(0,0,leaf.node.rotation.y);
    }
  }
  function surface(a,b){
    if(Math.abs(a+86)>30||Math.abs(b+442)>19)return;
    const [x,z]=local(a,b);
    for(const e of arrivals){
      const d=e.primary?-x:x-span;
      if(d>=0&&d<=4&&Math.abs(z+7)<1.975)return base+(e.primary?0:step)+e.rise*d/4;
    }
    if(!coversJacobs(a,b))return;
    const y=(G.player?.pos?.y??datum)-datum;
    const car=lift.surface(x,z,undefined,y);
    if(car!=null)return base+car;
    const stair=circulation.surface(x,z,y);
    if(stair!=null)return base+stair;
    if(z< -12.2&&z>=-16&&(x<7||x>31)){
      const t=x<7?7-x:x-31,run=x<7?5.3:4.8;
      if(t>=run&&y<1.97*step)return base+step*(Math.max(-1,Math.min(1,Math.floor(y/step)))+.5);
    }
    // Upper plates are physical contacts. Never snap a falling player
    // upward to the next floor or turn the roof into a spawn surface.
    const floor=nearest(y).y;
    if(y>=floor-.24&&y<floor+1.8&&!(z< -12.2&&(x<7||x>31))&&!(x>34&&x<37&&z< -9.5&&z> -12.2))
      return base+floor;
    return base-step;
  }
  function mapAt(a,b,h){
    const y=h-base;
    if(!coversJacobs(a,b)||y< -step-.4||y>=3*step-.15)return;
    const [x,z]=local(a,b),f=lift.ridingFrom(x,z)??nearest(y);
    const r=f.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d);
    return {plans,id:f.id,name,room:r?.name||name,x,z,planAngle:yaw,outline:true,circulation,liftStops:lift.stops()};
  }
  return {tick,surface,mapAt};
}
