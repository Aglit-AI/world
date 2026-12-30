import * as T from 'three';
import {buildHumanoid} from '../../../characters/player.js';
import {disposeTree} from '../../../rendering/toon.js';

const steel=0x445365,ink=0x202c3b,white=0xe5eff1,red=0xb53532;
const up=new T.Vector3(0,1,0),temp=new T.Object3D(),color=new T.Color();
const box=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,10);
const paint=new T.MeshLambertMaterial();
function parts(parent,shape,capacity){
  const mesh=new T.InstancedMesh(shape,paint,capacity);
  mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.castShadow=true;
  parent.add(mesh);
  let count=0;
  function piece(x,y,z,w,h,d,tint,yaw=0,pitch=0){
    if(count>=capacity)return;
    temp.position.set(x,y,z);temp.scale.set(w,h,d);
    if(typeof yaw==='number')temp.rotation.set(pitch,yaw,0,'YXZ');
    else temp.quaternion.copy(yaw);
    temp.updateMatrix();
    mesh.setMatrixAt(count,temp.matrix);
    mesh.setColorAt(count++,color.setHex(tint));
  }
  piece.publish=()=>{
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    count=0;
  };
  return piece;
}
function release(group){
  group.removeFromParent();
  for(const mesh of group.children)if(mesh.isInstancedMesh)mesh.dispose();
}

// Metres along the two strands and semicircular returns. A chair and
// its passenger share the same point, even during a terrain refresh.
export function chairLine(root,route,ground,width){
  const group=new T.Group();root.add(group);
  const radius=2.1,arc=Math.PI*radius,L=route.length,loop=2*(L+arc);
  const count=Math.max(3,Math.min(96,Math.round(loop/36)));
  const seats=parts(group,box,count*8);
  let fixed,rods,blocks,nodes;
  function cable(s){
    let i=1;
    while(i<nodes.length-1&&nodes[i].s<s)i++;
    const a=nodes[i-1],b=nodes[i],t=(s-a.s)/(b.s-a.s);
    return a.h+(b.h-a.h)*t-4*t*(1-t)*Math.min(.8,(b.s-a.s)*.014);
  }
  function point(distance){
    const d=(distance%loop+loop)%loop,back=d>=L+arc,q=back?d-L-arc:d;
    const s=back?L-Math.min(L,q):Math.min(L,q),angle=Math.max(0,q-L)/radius;
    const p=route.at(s),yaw=p.yaw+(back?Math.PI:0),a=yaw-angle;
    p.x+=radius*Math.cos(a);p.z-=radius*Math.sin(a);
    p.yaw=a;p.y=cable(s)-3.1;
    return p;
  }
  function rebuild(){
    if(fixed)release(fixed);
    fixed=new T.Group();group.add(fixed);
    const m=Math.ceil(L/50);
    rods=parts(fixed,tube,m*18+120);blocks=parts(fixed,box,m*6+30);
    nodes=[];
    const stops=new Set([0,7,19,L-19,L-7,L]);
    for(let i=1;i<m;i++)if(i*L/m>29&&(m-i)*L/m>29)stops.add(i*L/m);
    for(const s of [...stops].sort((a,b)=>a-b)){
      const {x,z,yaw}=route.at(s);
      const h=ground(x,z)+3.68+Math.min(6,s*.34,(L-s)*.34);
      nodes.push({s,h,x,z,yaw});
    }
    // Raise adjacent supports where the ground bulges between them.
    for(let i=1;i<nodes.length;i++){
      const a=nodes[i-1],b=nodes[i];
      for(let j=1;j<10;j++){
        const f=j/10,s=a.s+(b.s-a.s)*f;
        for(const side of [-radius,radius]){
          const p=route.at(s,side);
          const lift=ground(p.x,p.z)+3.55+Math.min(2,s*.15,(L-s)*.15)-cable(s);
          if(lift>0){a.h+=lift;b.h+=lift}
        }
      }
    }
    for(const {x,z,s,h,yaw} of nodes){
      const y=ground(x,z);
      rods(x,(h+y)*.5,z,.43,h-y,.43,steel);
      blocks(x,y+.32,z,.92,1,.92,0x9aa5ac,yaw);
      blocks(x,h-.35,z,5,.24,.33,steel,yaw);
      if(s===0||s===L){
        rods(x,h,z,4.23,.23,4.23,red);
        blocks(x,h+.68,z,5.5,.95,5.3,red,yaw);
        blocks(x,h+1.19,z,5.7,.19,5.5,white,yaw);
        blocks(x,h+.66,z,5.55,.21,5.35,white,yaw);
        rods(x,y+1,z,.72,1.9,.72,red);
      }else for(const side of [-radius,radius]){
        blocks(x+side*Math.cos(yaw),h-.13,z-side*Math.sin(yaw),.24,.22,1.5,ink,yaw);
      }
    }
    function line(a,b){
      const v=new T.Vector3(b.x-a.x,b.y-a.y,b.z-a.z),length=v.length();
      rods((a.x+b.x)/2,(a.y+b.y)/2+3.1,(a.z+b.z)/2,.06,length,.06,ink,
        new T.Quaternion().setFromUnitVectors(up,v.normalize()));
    }
    for(const back of [false,true])for(let i=1;i<nodes.length;i++){
      const a=nodes[i-1].s,b=nodes[i].s;
      const at=s=>point(back?2*L+arc-s:s);
      for(let k=0;k<5;k++)line(at(a+(b-a)*k/5),at(a+(b-a)*(k+1)/5));
    }
    rods.publish();blocks.publish();
  }
  function move(distance,offset=0){
    for(let i=0;i<count;i++){
      const {x,y,z,yaw}=point(distance+i*loop/count+(i?offset:0));
      function part(u,v,w,a,b,c,tint){
        seats(x+u*Math.cos(yaw)+w*Math.sin(yaw),y+v,z-u*Math.sin(yaw)+w*Math.cos(yaw),a,b,c,tint,yaw);
      }
      part(0,0,-.035,width,.13,.61,ink);
      part(0,.31,-.33,width,.52,.09,red);
      part(0,.44,-.33,width+.01,.08,.11,white);
      for(const side of [-1,1])part(side*width*.49,1.04,0,.055,2.1,.07,steel);
      part(0,2.07,0,width,.09,.1,steel);
      part(0,2.58,0,.08,1.06,.08,steel);
      part(0,3.1,0,.16,.16,.41,ink);
    }
    seats.publish();
  }
  rebuild();
  return {move,point,rebuild,loop,spacing:loop/count,free(){release(fixed);release(group)}};
}

// Real character rig with a low stance. The two ski edges follow the
// terrain tangent; alternating knee flex and weight shift drive the turns.
export function skier(parent,index){
  const group=new T.Group();parent.add(group);
  const jacket=['#dd442d','#168b98','#f0b12b','#494e9c','#9b3d74'][index%5];
  const h=buildHumanoid({height:1.63+.047*(index%4),build:'sturdy',
    skin:['#bd815e','#81513d','#e1a983'][index%3],
    hair:{style:'short',color:'#392e32'},extras:['hood','goggles'],
    outfit:{style:'jacket',top:jacket,bottom:'#263448',trim:'#f0f4e9',gloves:'#222938',boots:'#313a47'}},{npc:true});
  group.add(h.root);
  const gear=parts(group,box,12);
  for(const sign of [-1,1]){
    const x=.092*sign;
    gear(x,.039,0,.11,.042,1.56,ink);
    gear(x,.054,.47,.104,.03,.61,0xe45326);
    gear(x,.104,.86,.105,.035,.23,red,0,-.47);
    gear(x,.083,-.813,.11,.043,.14,white,0,.42);
    gear(sign*.39,.51,-.39,.024,.025,1.35,steel,0,-.73);
    gear(sign*.39,.116,-.83,.083,.025,.083,ink);
  }
  gear.publish();
  function pose(x,y,z,yaw,grade,turn){
    group.visible=true;group.position.set(x,y+.018,z);
    group.rotation.set(grade,yaw,0,'YXZ');
    const bend=.39+.13*Math.abs(turn);
    h.root.position.set(0,.07-h.hipY*(1-Math.cos(bend)),-.04);
    h.legL.rotation.x=h.legR.rotation.x=-bend;
    h.shinL.rotation.x=h.shinR.rotation.x=2*bend;
    h.torso.rotation.set(.42-grade*.62,turn*.17,-turn*.32);
    h.head.rotation.x=-.32-grade*.35;
    h.armL.rotation.set(.22,0,.34);h.armR.rotation.set(.22,0,-.34);
    h.foreL.rotation.x=h.foreR.rotation.x=-1.05;
  }
  return {pose,hide(){group.visible=false},free(){release(group);h.releaseAppearance();disposeTree(h.root)}};
}
