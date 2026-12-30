import * as T from 'three';
import {miniature} from './miniatures.js';
import {addBench} from '../worlds/earth/benches.js';
import {yaw,world,retail,back,sill,center,name,id,base,planSource} from './kashPlan.js';

// The Oct–Dec 2026 café photographs supersede the empty retail unit in
// the design review drawings. Furniture locations are fitted estimates.
export function furnish(root,offset,wall,sign,finish){
  const room=new T.Group();room.name=name+' · study and service';root.add(room);
  const kit=miniature(true),{box,rod,bead}=kit;
  const iron=0x302c28,oak=0xd1aa78,walnut=0x71422c,cream=0xede3d1,copper=0xb6713e;
  const furniture=[],seats=[],seatZone={inside:false},lamps=[];
  function object(x,z,w,d,top){
    wall(x,z,w,d,-.04,top,'thing');
    if(z>sill)furniture.push([x,z,w,d]);
  }
  function chair(x,z,facing,wood=oak,y=0){
    const a=Math.cos(facing),b=Math.sin(facing);
    function piece(u,h,v,w,t,d){
      box(wood,x+u*a+v*b,y+h,z-u*b+v*a,w,t,d,0,facing);
    }
    piece(0,.45,0,.45,.055,.45);
    for(const side of [-1,1]){
      piece(.186*side,.22,.18,.037,.44,.037);
      piece(.186*side,.45,-.19,.041,.9,.041);
    }
    piece(0,.85,-.19,.42,.115,.034);
    if(wood===walnut)for(let i=-3;i<=3;i++)piece(i*.044,.64,-.19,.018,.3,.028);
    else piece(0,.72,-.19,.4,.06,.034);
    seats.push({x,z,facing,y});
    wall(x,z,.42,.42,y-.05,y+.46,'thing');
    if(z>sill)furniture.push([x,z,.43,.43]);
  }
  function table(x,z,w,d,wood){
    box(wood,x,.76,z,w,.075,d);
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=x+a*(w/2-.1),v=z+b*(d/2-.1);
      rod(wood,[u,0,v],[u,.73,v],.04);
      if(wood===walnut)bead(wood,u,.58,v,.073,.09,.073);
    }
    object(x,z,w,d,.8);
  }
  function plant(x,y,z,h){
    rod(0xaf7350,[x,y,z],[x,y+h*.22,z],h*.135);
    for(let i=0;i<8;i++){
      const dx=Math.cos(i*2.4)*h*.19,dz=Math.sin(i*2.4)*h*.19,top=y+h*(.55+(i%4)*.12);
      rod(0x466446,[x,y+.1*h,z],[x+dx,top,z+dz],.009);
      bead(i%2?0x708150:0x455f42,x+dx,top,z+dz,h*.1,h*.14,h*.065,i);
    }
  }
  // West service line with stone returns, espresso machine, sink, brass
  // lettering and two rounded display niches.
  box(cream,-5.26,3.52,4.69,4.91,.25,8.28);
  for(const [x,z,w,d] of [[-7.19,4.66,.8,6.68],[-4.47,4.83,.84,5.48],[-5.81,7.18,1.87,.78]]){
    box(0xbca68c,x,.48,z,w,.96,d);
    box(0xfff6eb,x,.99,z,w+.065,.094,d+.06);
    object(x,z,w,d,1.04);
  }
  for(let i=0;i<25;i++)box(0x846347,-4.035,.5,2.23+i*.215,.026,.83,.024);
  for(const z of [3.03,6.38]){
    for(let j=0;j<16;j++){
      const a=Math.PI*j/16,b=Math.PI*(j+1)/16;
      rod(cream,[-7.53,2.04+.69*Math.sin(a),z+.69*Math.cos(a)],[-7.53,2.04+.69*Math.sin(b),z+.69*Math.cos(b)],.043);
    }
    for(const a of [-1,1])box(cream,-7.53,1.55,z+a*.69,.084,1,.075);
    for(const h of [1.64,2.05]){
      box(walnut,-7.46,h,z,.24,.045,1.34);
      for(let i=-3;i<=3;i++)rod(0xa95d3c,[-7.39,h+.03,z+i*.16],[-7.39,h+.147,z+i*.16],.059);
    }
  }
  sign(room,'KASH',-7.54,2.25,4.7,1.42,.39,Math.PI/2);
  box(iron,-7.09,1.35,4.69,.55,.61,1.29);
  for(let i=-1;i<=1;i++){
    box(0xb9bbb2,-6.8,1.47,4.69+i*.35,.13,.17,.28);
    rod(cream,[-6.78,1.06,4.69+i*.35],[-6.78,1.2,4.69+i*.35],.067);
  }
  box(iron,-4.45,1.22,2.63,.13,.35,.46,0,0,-.22);
  box(0x77807b,-4.46,1.043,5.25,.5,.01,.68);
  rod(iron,[-4.75,1,5.25],[-4.75,1.39,5.25],.021);
  rod(iron,[-4.75,1.39,5.25],[-4.49,1.39,5.25],.021);
  plant(-4.4,1.05,3.26,.53);plant(-7.05,1.05,5.78,.55);
  // Framed original geometric motifs in the three rows by the carved table.
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const z=3.12+i*.58,y=1.58+j*.58;
    box(iron,-.146,y,z,.052,.493,.408);
    box(cream,-.177,y,z,.013,.439,.359);
    for(let k=0;k<3;k++)box([0xaf4b31,0xd59e51,0x346065,0x833e39][(i+j+k)%4],-.19-.008*k,y,z,.009,.27-.07*k,.226-.062*k,k*.68+i*.1);
  }
  table(-1.27,4.46,.88,2.13,walnut);
  for(const side of [-1,1]){
    for(const z of [3.94,4.95])chair(-1.27+side*.76,z,-side*Math.PI/2,walnut);
    chair(-1.27,4.46+side*1.41,side>0?Math.PI:0,walnut);
  }
  // A pierced, folding screen separates the two seating groups.
  for(let i=0;i<3;i++){
    const x=-.51-i*.57,z=7.38+(i%2)*.07;
    for(let j=0;j<=6;j++)box(0x432d24,x-.28+j*.094,.93,z,.022,1.86,.046);
    for(let j=0;j<=13;j++)box(0x432d24,x,j*.14,z,.57,.024,.048);
  }
  object(-1.08,7.4,1.77,.13,1.86);
  for(const z of [9.4,12.1]){
    table(-1.12,z,1.08,.78,oak);
    chair(-1.12,z-.74,0);chair(-1.12,z+.74,Math.PI);
  }
  table(-4.55,12.75,1.13,6.58,oak);
  for(const side of [-1,1])for(let j=0;j<6;j++)chair(-4.55+side*.92,10.05+j*1.07,-side*Math.PI/2);
  for(const z of [11.4,14.1])plant(-4.55,.81,z,.32);
  for(const z of [9.2,13.1]){
    box(0x392e29,-.14,1.9,z,.082,2.8,1.62);
    for(let i=0;i<36;i++)box(0x775c49,-.192,.59+i*.075,z,.035,.063,1.47);
  }
  plant(-.74,0,15.74,1.55);plant(-7.06,0,17,1.66);
  // Keep the shared studio floor clear for workshops.
  for(const x of [-6.44,-1.54]){
    box(walnut,x,.22,20.9,1.92,.44,.62);
    box(0xc38465,x,.46,20.9,1.94,.09,.62);
    object(x,20.9,1.92,.62,.5);
    seats.push({x,z:20.9,facing:Math.PI,y:0});
  }
  // Exposed services, bronze pendants, linear fixtures and bar downlights.
  for(const x of [-1.1,-1.76,-2.19,-5.68]){
    const start=x< -3?9:.61;
    rod(0x656466,[x,4.09,start],[x,4.09,back-.1],x===-1.1?.19:.078);
  }
  for(const z of [3.4,5.36,9.95,12.68,15.4,18.75]){
    const x=z<7?-1.28:-4.57;
    rod(iron,[x,4.26,z],[x,2.79,z],.014);
    rod(copper,[x,2.69,z],[x,2.93,z],.263,true);
    lamps.push([x,2.67,z,.34,.04,.34]);
  }
  for(const z of [8.91,11.46,14.06,17.12,20]){
    box(iron,-2.51,3.69,z,2.02,.078,.09);
    lamps.push([-2.51,3.641,z,1.98,.026,.08]);
  }
  for(const z of [1.52,3.64,5.73,7.93])for(const x of [-6.5,-4.18])lamps.push([x,3.38,z,.18,.033,.18]);
  const bulbs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffe0a4}),lamps.length);
  lamps.forEach(([x,y,z,a,b,d],i)=>bulbs.setMatrixAt(i,new T.Matrix4().makeScale(a,b,d).setPosition(x,y,z)));
  bulbs.userData.lightSource=true;bulbs.userData.bakedLighting=true;room.add(bulbs);
  finish(room,lamps);
  const mesh=kit.mesh(room);mesh.material.emissive.setHex(0x2b2016);
  for(const {x,z,facing,y} of seats){
    const [a,b]=world(x,z);
    const mat=new T.Matrix4().makeRotationY(yaw+facing);
    mat.scale(new T.Vector3(.165,.89,1)).setPosition(a,base+y,b);
    addBench(root,mat,offset,seatZone);
  }
  // map-ref: berkeley-kash-2482
  // The indoor map places storefront glazing at -1. Translate the whole
  // plan and the live player together, preserving actual widths and yaw.
  const north=v=>v-sill-1;
  const rooms=[['Coffee bar',sill,8.6],['Communal study',8.6,16.7],['Creative studio',16.7,back]].map(([label,z,end])=>
    ({name:name+' · '+label,x:-retail,z:north(z),w:retail,d:end-z,kind:'room'}));
  const plans=[{building:id,revision:1,id:'1',y:0,source:planSource,floorLabel:'Bancroft Way · Ground floor',
    rooms,furniture:furniture.map(([u,v,w,d])=>[u,north(v),w,d]),
    doors:[[center,-1,1.2,0],[-3.86,north(8.6),7.46,0],[-3.86,north(16.7),7.46,0]],
    windows:[{x:-6.615,width:1.99},{x:-3.71,width:3.2},{x:-.395,width:.51}],
    features:[{id,kind:'exit',name:'Bancroft Way',x:center,z:-1,outdoors:true,to:[]}]}];
  return {seatZone,mapAt(x,z){
    return {plans,name,id:'1',room:rooms[z<8.6?0:z<16.7?1:2].name,x,z:north(z),planAngle:yaw,obstacles:[],
      orientation:'Bancroft Way exit at top'};
  }};
}
