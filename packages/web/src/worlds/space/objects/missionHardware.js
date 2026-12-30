// Original game models in metres. Hardware locations use the same pins as Maps.
// Small fittings, orientation of the Apollo stages and weathering are illustrative.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {landmarks} from '../maps/planetMap.js';
import {dispose} from './models.js';
import {footprint} from '../sky/sky.js';

const rad=Math.PI/180;
const white=0xeae5d5,black=0x1b2029,gold=0xce8527,steel=0x8d9196,glass=0x224b68;
function build(apollo,percy){
  const parts=[],up=new T.Vector3(0,1,0);
  function add(g,c,x,y,z,q){
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);
    const color=new T.Color(c),n=g.attributes.position.count;
    const a=new T.BufferAttribute(new Float32Array(n*3),3);
    for(let i=0;i<n;i++)a.setXYZ(i,color.r,color.g,color.b);
    g.setAttribute('color',a);parts.push(g);
  }
  const box=(c,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),c,x,y,z);
  function rod(c,a,b,r,end=r,n=12){
    const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p);
    p.addScaledVector(v,.5);
    add(new T.CylinderGeometry(end,r,v.length(),n),c,p.x,p.y,p.z,
      new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function dish(x,y,z,r){
    rod(black,[x,y-.32,z],[x,y,z],.035);
    rod(white,[x,y,z],[x,y+r*.33,z],r*.22,r,32);
    rod(steel,[x,y,z],[x,y+r*.8,z],.014);
    box(gold,x,y+r*.8,z,.07,.06,.07);
  }
  if(apollo){
    // Only the octagonal descent stage and its landing gear remained.
    // Creased thermal blankets between the eight vertical seams.
    rod(black,[0,.73,0],[0,2.42,0],2.02,2.02,8);
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4;
      const panel=new T.PlaneGeometry(1.58,1.64,20,20),v=panel.attributes.position;
      for(let j=0;j<v.count;j++){
        v.setZ(j,1.93+.027*Math.sin(31*v.getX(j)+9*v.getY(j))+.019*Math.sin(437*j+i));
      }
      panel.computeVertexNormals();panel.rotateY(a);
      add(panel,0xe59b39,0,1.58,0);
      const colors=panel.attributes.color;
      for(let j=0;j<v.count;j++){
        const k=.76+.32*Math.sin(j*317+i);
        colors.setXYZ(j,k,k*.39,k*.065);
      }
      const x=2.09*Math.sin(a-Math.PI/8),z=2.09*Math.cos(a-Math.PI/8);
      rod(steel,[x,.75,z],[x,2.42,z],.029);
    }
    rod(black,[0,2.42,0],[0,2.53,0],2.1,2.1,8);
    rod(steel,[0,.23,0],[0,1,0],.66,.32,24);
    for(let i=0;i<4;i++){
      const x=Math.sin(i*Math.PI/2),z=Math.cos(i*Math.PI/2);
      const foot=[4.15*x,.12,4.15*z];
      rod(gold,[foot[0],.02,foot[2]],foot,.48,.39,24);
      rod(steel,foot,[2*x,2.32,2*z],.097);
      rod(gold,[3.57*x,.7,3.57*z],[2*x,2.32,2*z],.159);
      for(const s of [-1,1]){
        rod(black,[3.72*x,.56,3.72*z],[1.57*x+s*z,.85,1.57*z+s*x],.066);
        rod(gold,[2*x,2.32,2*z],[1.54*x+s*z,2.13,1.54*z+s*x],.105);
      }
      box(black,x*1.92,1.76,z*1.92,.36+Math.abs(z),.86,.36+Math.abs(x));
    }
    for(const x of [-.24,.24])rod(steel,[x,.55,3.98],[x,2.6,2.02],.03);
    for(let j=0;j<10;j++)box(white,0,.55+j*.22,3.98-j*.21,.53,.035,.05);
  }else{
    const r=percy?.263:.254;
    box(black,0,.72,0,1.28,.52,1.94);
    box(white,0,.81,.01,1.42,.44,2.04);
    box(steel,0,1.05,0,1.52,.08,2.12);
    box(white,0,1.11,0,1.49,.06,2.1);
    for(const s of [-1,1]){
      for(let j=0;j<6;j++)box(j%3?white:gold,s*.722,.84,-.82+j*.326,.038,.32,.295);
      for(const z of [-1.09,0,1.09]){
        const x=s*1.15,w=percy?.34:.41;
        rod(black,[x-w/2,r,z],[x+w/2,r,z],r,r,32);
        rod(steel,[x,r,z],[x+s*(w/2+.01),r,z],.167,.167,24);
        rod(black,[x,r,z],[x+s*(w/2+.02),r,z],.124);
        rod(gold,[x,r,z],[x+s*(w/2+.04),r,z],.066);
        const count=percy?48:24;
        for(let j=0;j<count;j++){
          const a=j*2*Math.PI/count;
          add(new T.BoxGeometry(w,.017,.014),0x53525a,x,r+r*Math.cos(a),z+r*Math.sin(a),
            new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a));
        }
        rod(steel,[x,r,z],[s*.91,r,z],.087);
        rod(white,[s*.91,r,z],[s*.91,.63,z*.64],.058);
        rod(white,[s*.91,.63,z*.64],[s*.83,.8,0],.062);
        rod(black,[s*.71,.8,0],[s*.92,.8,0],.102);
      }
      box(black,s*.47,1.17,1.05,.25,.12,.12);
      for(const dx of [-.065,.065])rod(glass,[s*.47+dx,1.17,1.1],[s*.47+dx,1.17,1.14],.042);
    }
    // Power unit and radiator fins, sampling arm, mast, optical bench.
    for(let i=0;i<11;i++)box(i%2?steel:black,0,.97,-1.04-i*.048,.71,.57,.032);
    rod(white,[-.51,.77,1],[.22,.54,1.26],.098);
    rod(steel,[.22,.54,1.26],[.6,.8,1.19],.09);
    rod(black,[.61,.68,1.22],[.61,.99,1.22],.166);
    rod(white,[-.45,1.1,.74],[-.45,1.98,.74],.08);
    for(const y of [1.24,1.69,1.93])rod(black,[-.45,y,.74],[-.45,y+.06,.74],.097);
    box(white,-.45,2,.74,.58,.28,.31);
    box(black,-.45,2,.903,.54,.18,.038);
    for(const x of [-.64,-.46,-.26]){
      rod(steel,[x,2,.91],[x,2,.98],.072);
      rod(glass,[x,2,.98],[x,2,.99],.052);
    }
    box(percy?white:gold,-.45,2.19,.71,.3,.12,.32);
    for(const x of [-.54,-.35]){
      rod(steel,[x,1.15,.77],[x,1.91,.77],.013);
      rod(black,[x,1.15,.77],[x*.7,1.15,.28],.018);
    }
    dish(.39,1.39,-.56,.31);
    rod(black,[.56,1.13,.6],[.56,1.7,.6],.018);
    for(let j=0;j<4;j++)box(j%2?white:steel,-.5+j*.24,1.19,-.28,.21,.11,.64);
  }
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,emissive:0x12100e,roughness:.66,metalness:.18}));
  for(const part of parts)part.dispose();
  return mesh;
}

export function missionSites(body){
  if(!['Moon','Mars'].includes(body.id))return [];
  return landmarks(body.id).filter(p=>p.sol||p.name.startsWith('Apollo ')).map(p=>({
    ...p,clearance:p.sol?1.93:4.7
  }));
}
export function distanceToSite(p,y,x,radius){
  return Math.hypot(y-p.lat,(x-p.lon)*Math.cos(p.lat*rad))*rad*radius;
}
export function placeHardware(land,p,x,z){
  if(!p.mesh){
    p.mesh=build(!p.sol,p.id==='M20');land.add(p.mesh);
  }
  const h=land.userData.heightAt;
  const normal=new T.Vector3(h(x-1,z)-h(x+1,z),2,h(x,z-1)-h(x,z+1)).normalize();
  p.mesh.position.set(x,h(x,z),z);
  p.mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal);
  p.mesh.rotateY(p.sol?Math.PI-(p.yaw||0)*rad:.23);
  if(p.shadow)dispose(p.shadow);
  p.shadow=footprint(land,1,x,z,p.sol?3.5:7,p.sol?4.3:7,.83,new T.Vector3(.035,.028,.023));
}
