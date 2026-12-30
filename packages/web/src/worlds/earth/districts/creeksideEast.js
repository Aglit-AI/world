// Creekside Center · runtime 51, source 56. UC Berkeley News, 8 April 2025.
// The recess straddles two surveyed edges. Keep one threshold at their join.
import * as T from 'three';
import {miniature} from './miniatures.js';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {wallDetail} from '../../../buildings/architecture/wallDetail.js';
import {handmade} from './handmade.js';

const X=-291.41,Z=189.3,revision='creekside-east-4';
export function creekHost(b){
  return b.name==='Creekside Center'&&Math.hypot(b.x+302.4,b.z-191.3)<.1&&
    !b.campusArt&&!b.profile&&!b.outlets?.length&&b.rim[0].length===16;
}
export function creekEdge(b,ring,i,ground,draw,quad){
  if(!creekHost(b)||ring!==b.rim[0]||!(i===5||i===6))return false;
  const y=ground(X,Z);
  if(!Number.isFinite(y)||b.eave-y<3.5)return false;
  if(i===6)return true;
  // Estimated apron to the near edge of path 1468. Follow the terrain
  // collider, including crossfall. Keep the shared path and its grade intact.
  if(quad){
    const point=(u,v)=>{
      const z=Z+v,x=X+u*(-289.5+(z-191.5)/13.7-1.02-X);
      return [x,ground(x,z)+.018,z];
    };
    const cuts=[0,.18,.53,1];
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      const a=cuts[i],b=cuts[i+1],v=(j-2)*.59,w=v+.59;
      quad(point(a,v),point(a,w),point(b,w),point(b,v),
        i===1?'#d1ac53':(i+j)%2?'#c4bbaa':'#c8bfaf');
    }
  }
  b.doors.push({id:'campus-slot-51/east',x:X,z:Z,normal:Math.PI/2,length:2.4,
    y,primary:true,estimated:true,doorType:'sliding'});
  const panel=(v,h,w,t,color,offset=.05)=>draw(X+offset,y+h,Z+v,.078,t,w,0,color);
  for(const s of [-1,1]){
    panel(s*2.29,1.39,2.12,2.78,'#cfc6b7');
    panel(s*1.24,1.38,.09,2.76,'#413c37',.12);
    panel(s*.59,1.34,1.17,2.68,'#394643');
    panel(s*.09,1.13,.038,.58,'#d4cbbf',.12);
    panel(s*2.25,3.12,2.16,.7,'#ddd5c5');
  }
  panel(0,3.12,2.42,.7,'#ded7ca');
  panel(0,2.8,2.54,.08,'#544c46',.13);
  return true;
}

export function creekReception(origin,floor,site,yaw,depth,width,h){
  const group=new T.Group(),kit=miniature(),store=createStore(),seats=[],components=[];
  const [x,z]=site(0),y=origin.y+floor,B=width/2,D=-depth;
  group.name='Creekside Center · Estimated reception';
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=yaw;
  const room='campus-slot-51/waiting';
  function part(key,color,u,a,v,w,t,d,kind){
    kit.box(color,u,a,v,w,t,d);
    components.push({id:room+'/'+key,revision,estimated:true,confidence:1,trainingEligible:false,
      basis:'DSP waiting room and entrance photos, scaled to streamed footprint',
      next:'Public view from doorway toward '+key.split('/')[0],glass:false,
      floor:'F1',position:[u,a,v],size:[w,t,d],color,reflection:'diffuse',
      lightSource:key.startsWith('light/')||key==='cove'?null:false,
      kind:'opaque',visibility:0,transmission:0,collision:kind||'detail'});
    if(!kind)return;
    const [px,pz]=site(u,v);
    store.add(box(origin.x+px,origin.z+pz,w/2,d/2,yaw,kind==='thing'?y:y+a-t/2,y+a+t/2,kind,{noGrip:kind!=='thing'}));
  }
  const plaster='#ede4d5',wood='#946242',ink='#463f39';
  // The north jamb meets a skewed wall. Keep the lining behind the rim
  // and continue only the clear door width to the threshold plane.
  const inset=.11,mid=(D-inset)/2,span=depth-inset;
  part('floor','#aca091',mid,-.08,0,span,.16,width);
  part('sill','#aca091',-inset/2,-.08,0,inset,.16,2.4);
  part('ceiling',plaster,mid,h+.08,0,span,.16,width,'smooth');
  part('rear',plaster,D+.06,h/2,0,.12,h,width,'smooth');
  part('lintel',plaster,-.06,(h+2.76)/2,0,.12,h-2.76,2.4,'smooth');
  for(const s of [-1,1]){
    part('side/'+s,plaster,mid,h/2,s*(B+.06),span,h,.12,'smooth');
    part('return/'+s,plaster,-inset-.06,h/2,s*(B+1.2)/2,.12,h,B-1.2,'smooth');
    part('skirt/'+s,ink,mid,.07,s*(B-.02),span,.14,.04);
  }
  const end=Math.max(D+1.45,-7),run=-end-1.25,n=Math.floor(run/.76);
  const colors=['#98b1ac','#ded6a9','#b4c4bb','#d6cdb6','#8da7ad'];
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)
    part('panel/'+i+'/'+j,colors[(i*3+j*2)%5],-1.25-(i+.5)*run/n,.66+j*.76,
      B-.04,run/n-.014,.746,.07);
  part('cove','#fff2c6',end+run/2,2.67,B-.09,run,.07,.16);
  for(let i=0;i<Math.floor(run/.92);i++){
    const u=-1.78-i*.92,v=B-.53;
    part('seat/'+i,'#87a6ac',u,.39,v,.84,.18,.72,'thing');
    part('back/'+i,'#74959b',u,.74,B-.2,.84,.58,.14,'thing');
    for(const s of [-1,1])part('leg/'+i+'/'+s,wood,u+s*.34,.15,v,.06,.3,.63,'thing');
    seats.push({x:u,y:0,z:v,yaw:Math.PI,width:.84,height:.48});
  }
  // Continuous public limit. No passage into advising offices.
  const stop=end-.46;
  part('counter/base','#b9b2a9',stop,.47,0,.83,.94,width,'smooth');
  part('counter/oak',wood,stop,.975,0,.91,.07,width,'smooth');
  for(let i=1;i<4;i++)part('counter/joint/'+i,ink,stop+.423,.49,-B+i*width/4,.02,.8,.018);
  for(let i=0;i<depth-1;i+=2)for(const s of [-1,1])
    part('light/'+i+'/'+s,'#fff8d7',-1-i,h-.035,s*B*.46,.39,.065,.39);
  const mesh=kit.mesh(group),{position,normal}=mesh.geometry.attributes,uv=[];
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i);
    uv.push((Math.abs(normal.getX(i))>.5?z:x)/2,(Math.abs(normal.getY(i))>.5?z:position.getY(i))/2);
  }
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.material.map=wallDetail();
  mesh.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= 0.84+0.32*texture2D(map,vMapUv).r;');
  };
  mesh.material.emissive.setHex(0xffedce);
  mesh.material.emissiveIntensity=.1;
  Object.assign(group.userData,handmade,{room,revision,components,trainingEligible:false});
  const name='Creekside reception',id='F1';
  const plans=[{building:'campus-slot-51',revision:3,id,y:0,estimated:true,trainingEligible:false,
    rooms:[{name,x:-B,z:0,w:width,d:-stop,kind:'hall'}],doors:[[0,0,2.4,0]],links:[],
    furniture:[[0,-stop,width,.91],...seats.map(s=>[s.z,-s.x,.72,s.width])]}];
  return {group,store,floor,seats,mapAt:(u,v)=>({id,plans,x:v,z:-u,name,room:name}),
    solids:createSolids([store]),dispose(){
      group.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
    }};
}
