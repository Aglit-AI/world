// OpenFreeMap 3828050542. Compact interpretation near the exhibit marker.
// https://www.sfzoo.org/animals-exhibits/a-to-z/grizzly-bear/
// https://www.sfgate.com/bayarea/article/san-francisco-zoo-s-grizzly-bear-habitat-to-open-2562111.php
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
const center=frame=>frame.position(37.732872197,-122.49861538);
const edge=[[-11,-6],[-8,-10],[8,-10],[11,-6],[11,6],[8,9],[-8,9],[-11,6]];
export function gulchSite(frame,key,k,sites){
  const [x,z]=center(frame);
  if(key(x,z)===k)sites.push({kind:'monument',type:'grizzlyGulch',x,z,draw:yard});
}
function yard({x,z},ground,{box,quad,tri,parent},store,offset){
  for(let i=0;i<edge.length;i++){
    const [a,b]=edge[i],[u,v]=edge[(i+1)%edge.length],length=Math.hypot(u-a,v-b);
    const n=Math.ceil(length/3.4),dx=(u-a)/n,dz=(v-b)/n,yaw=Math.atan2(-dz,dx);
    for(let j=0;j<n;j++){
      const l=x+a+j*dx,p=z+b+j*dz,m=l+dx/2,r=p+dz/2,h=ground(m,r),w=length/n;
      const window=i===5||i===7;
      box(l,ground(l,p)+1.16,p,.21,2.94,.21,yaw,'#354642');
      box(m,h+.07,r,w+.03,.46,.45,yaw,'#857263');
      box(m,h+2.56,r,w+.03,.16,.22,yaw,'#3e4840');
      if(window&&parent){
        const geo=new T.PlaneGeometry(w,2.28);
        const mat=new T.MeshBasicMaterial({color:'#91d6dc',transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
        geo.addEventListener('dispose',()=>mat.dispose());
        const panel=new T.Mesh(geo,mat);
        panel.rotation.y=yaw;panel.position.set(m,h+1.39,r);parent.add(panel);
      }else if(!window){
        for(let k=0;k<6;k++)box(m,h+.41+k*.38,r,w,.36,.22,yaw,k%2?'#785a41':'#82654c');
      }
      if(store)store.add(solid(m+offset.x,r+offset.z,w/2+.04,.22,yaw,h+offset.y-.28,h+offset.y+2.64,'smooth',{noTraversal:true}));
    }
  }
  const point=(a,r)=>[x+3+Math.cos(a)*r*4.6,pool,z-2+Math.sin(a)*r*3.8];
  const pool=ground(x+3,z-2)+.42;
  for(let j=0;j<36;j++){
    const a=j*Math.PI/18,b=(j+1)*Math.PI/18;
    tri(point(a,1),point(0,0),point(b,1),'#428d92');
    const [m,,p]=point(a,1);
    box(m,pool-.29,p,1.06,.99,.63,-a+Math.PI/2,j%2?'#908476':'#a29680');
  }
  for(let j=-3;j<=3;j++){
    const h=4.4-.28*Math.abs(j);
    for(let k=0;k<5;k++)box(x+3+j*1.42,pool-.12+h*(k+.5)/5,z-6.6-k*.31,
      1.98,h*.25,2.25,j*.17+k*.08,k%2?'#72675c':'#8c7d6e');
  }
  for(let j=-4;j<=4;j++){
    const m=x+3+j*.24;
    quad([m,pool,z-4.6],[m+.26,pool,z-4.6],[m+.26,pool+4.14,z-6.9],[m,pool+4.14,z-6.9],
      ['#c1e6e2','#8bcacb','#6daeb4'][(j+4)%3]);
  }
  for(const a of [-7,-3])box(x+a,ground(x+a,z-4)+.83,z-4,.48,2.18,.48,0,'#6f5036');
  for(let j=-2;j<=2;j++)box(x-5,ground(x-5,z-4)+1.92,z-4+j*.34,5.35,.25,.33,0,'#956940');
}

export function grizzlies(frame,ground,root){
  let mesh,last=-1;
  const pose=new T.Object3D(),tint=new T.Color();
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(px,pz,t){
    const [x,b]=center(frame),z=b+1;
    if(Math.hypot(px-x,pz-z)>88){reset();return}
    const y=ground(x,z);
    if(!Number.isFinite(y))return;
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial({roughness:.93}),144);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
      mesh.name='Grizzly sisters and waterfall';root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.055)return;
    last=t;
    let count=0;
    function oval(u,h,v,w,r,d,color,roll=0){
      pose.position.set(x+u,y+h,z+v);pose.rotation.set(0,0,roll);pose.scale.set(w,r,d);
      pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint.set(color));
    }
    function bear(a,b,dir,coat,fur){
      const base=ground(x+a,z+b)-y,phase=t*1.23+a;
      const dark='#38271f',ink='#211c1b';
      function part(u,h,v,w,r,d,color,roll=0){
        oval(a+dir*u,base+h,b+v,w,r,d,color,dir*roll);
      }
      part(0,.85,0,.89,.52,.46+.012*Math.sin(phase),coat);
      part(.42,1.12,0,.46,.38,.43,fur);
      part(-.57,.86,0,.46,.47,.42,coat);
      for(const side of [-1,1]){
        for(const leg of [-.61,.52]){
          const v=.265*side;
          part(leg,.58,v,.24,.49,.203,coat);
          part(leg,.31,v,.164,.32,.142,dark);
          part(leg+.06,.119,v,.23,.127,.15,dark);
          for(let j=-1;j<2;j++)part(leg+.275,.067,v+j*.058,.058,.03,.021,'#cab595');
        }
      }
      const h=.97+.18*Math.sin(phase*.6),v=.09*Math.sin(phase);
      part(.82,h+.04,v,.395,.334,.338,fur);
      part(1.13,h-.095,v,.249,.174,.202,'#b28a65');
      part(1.32,h-.079,v,.1,.084,.125,ink);
      for(const side of [-1,1]){
        part(.712,h+.302,v+side*.207,.112,.13,.089,coat);
        part(.769,h+.315,v+side*.234,.067,.08,.065,dark);
        part(1.063,h+.069,v+side*.248,.044,.043,.042,ink);
      }
    }
    bear(-5.8,3.9,1,'#66442d','#855c3e');
    bear(1.3,5.2,-1,'#795336','#9d704a');
    const water=ground(x+3,z-3)-y+.42;
    for(let j=0;j<23;j++){
      const f=(t*.85+j*.37)%1;
      oval(3+.92*Math.sin(j*5),water+4*(1-f),-7.75+2.29*f,.046,.19,.105,'#ddf5ed');
      oval(3+1.22*Math.cos(j*3),water+.065,-5.28+.27*Math.sin(j+t),.21,.075,.25,'#bee2dd');
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
