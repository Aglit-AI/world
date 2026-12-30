// OpenFreeMap 3828184352. Interpretive yard and group size.
// https://www.sfzoo.org/animals-exhibits/a-to-z/eastern-mountain-bongo/
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
const center=frame=>frame.position(37.73148062,-122.50242412);
const edge=[[-8,-3],[-6,-5],[6,-5],[8,-3],[8,3],[6,5],[-6,5],[-8,3]];
export function bongoSite(frame,key,k,sites){
  const [a,b]=chaco(frame);
  if(key(a,b)===k)sites.push({kind:'monument',type:'peccaryYard',x:a,z:b,draw:yard});
  const [x,z]=center(frame);
  if(key(x,z)===k)sites.push({kind:'monument',type:'bongoYard',x,z,draw:yard});
}
function yard({x,z,type},ground,{box,quad,tri,parent},store,offset){
  for(let i=0;i<edge.length;i++){
    const [a,b]=edge[i],[u,v]=edge[(i+1)%edge.length],length=Math.hypot(u-a,v-b);
    const n=Math.ceil(length/1.65),dx=(u-a)/n,dz=(v-b)/n,yaw=Math.atan2(-dz,dx);
    for(let j=0;j<n;j++){
      const l=x+a+j*dx,r=z+b+j*dz,y=ground(l,r),m=l+dx/2,p=r+dz/2,h=ground(m,p);
      // A low sill at the feeding window keeps snouts visible from the path.
      const glass=type==='peccaryYard'&&i===5&&Math.abs(m-x)<4.5;
      if(!glass||j===1){
        box(l,y+.52,r,.15,1.35,.15,yaw,'#384641');
        box(l,y+1.2,r,.2,.08,.2,yaw,'#846343');
      }
      box(m,h+(glass?-.058:.08),p,length/n+.04,.35,.31,yaw,'#998675');
      if(!glass)for(const t of [.37,.63,.89,1.12])
        box(m,h+t,p,length/n+.04,.072,.09,yaw,t>1?'#875e39':'#46564f');
      if(glass&&parent){
        const geo=new T.PlaneGeometry(length/n,1.42);
        // PlaneGeometry runs west to east. The south edge is traced east to west.
        const pos=geo.attributes.position;
        const west=ground(l+dx,r+dz)-h,east=y-h;
        for(let index=0;index<4;index++){
          const delta=index%2?east:west;
          pos.setY(index,pos.getY(index)+delta);
        }
        const mat=new T.MeshBasicMaterial({color:'#a7dade',opacity:.145,transparent:true,depthWrite:false,side:T.DoubleSide});
        geo.addEventListener('dispose',()=>mat.dispose());
        const pane=new T.Mesh(geo,mat);
        pane.position.set(m,h+.69,p);parent.add(pane);
      }
      if(store)store.add(solid(m+offset.x,p+offset.z,length/n/2+.03,.15,yaw,h+offset.y-.22,h+offset.y+(glass?1.4:1.19),'smooth',{noTraversal:true}));
    }
  }

  if(type==='peccaryYard'){
    for(const a of [-5,4]){
      const h=ground(x+a,z-2.6);
      for(let j=0;j<8;j++)box(x+a,h+j*.178,z-2.6,3.1,.17,1.45,0,j%2?'#70513b':'#805d40');
      for(const d of [-1.4,1.4])box(x+a+d,h+.59,z-1.19,.15,1.52,.16,0,'#684e39');
      box(x+a,h+1.38,z-2.1,3.55,.16,2.6,0,'#b29166');
    }
    for(const a of [-6,5])for(let j=0;j<4;j++){
      const l=x+a+j*.29,p=z+1+Math.sin(j),h=ground(l,p);
      box(l,h+.42,p,.24,.88,.18,j,'#608456');
      box(l+.14,h+.73,p,.34,.32,.14,j,'#819c59');
      box(l,h+.92,p,.095,.12,.095,0,'#ca5341');
    }
    return;
  }
  const y=ground(x,z-3);
  for(const a of [-3,3])for(const b of [-4,-2]){
    const h=ground(x+a,z+b);
    box(x+a,(h+y+2.6)/2,z+b,.23,y+2.6-h,.23,0,'#70543b');
  }
  for(let j=-7;j<=7;j++)box(x+j*.45,y+2.65,z-3,.43,.14,3.1,0,'#536446');
  for(const a of [-5,5]){
    const h=ground(x+a,z);
    box(x+a,h+.46,z,1.4,.58,1,0,'#805331');
    for(let j=-3;j<=3;j++)box(x+a+j*.19,h+.85,z+.18*Math.sin(j),.3,.48+.18*Math.cos(j),.64,j,'#719241');
  }
}

// OpenFreeMap 3828136832. Illustrative group and yard.
// https://www.sfzoo.org/animals-exhibits/a-to-z/chacoan-peccary/
const chaco=frame=>frame.position(37.73259643,-122.49971509);
export function peccaries(frame,ground,root){
  return herd(frame,ground,root,chaco,'Chacoan peccaries',peccary,
    [[-2.45,.93,1,1,0],[1.7,1.05,.95,-1,2],[3,-.5,1,-1,4],[-3,-1,.87,1,1]]);
}
function peccary(oval,time,phase){
  const coat=phase===2?'#66594e':'#766757',dark='#382f2b';
  oval(0,.53,0,.52,.32,.238,coat);
  oval(.22,.63,0,.3,.28,.21,'#8c7d6a');
  for(let j=-5;j<=5;j++)oval(j*.072,.84-.006*j*j+.011*j,0,.028,.091,.106,j%2?coat:'#a69581',.38);
  const dip=(1+Math.sin(time*1.6))*.5,reach=.075*dip;
  const h=.57-.29*dip;
  oval(.415,h+.04,0,.256,.213,.202,coat,-.28-.47*dip);
  oval(.585+reach,h-.094,0,.215,.127,.136,'#958471',-.37);
  oval(.754+reach,h-.15,0,.052,.095,.114,dark,-.35);
  for(const side of [-1,1]){
    oval(.793+reach,h-.145,side*.045,.015,.024,.02,'#191919');
    oval(.48,h+.057,side*.182,.026,.027,.024,'#191919');
    oval(.32,h+.214,side*.125,.061,.143,.054,dark,.52+.12*Math.sin(time*4));
    for(const leg of [-.32,.27]){
      oval(leg,.35,side*.133,.111,.245,.091,coat);
      oval(leg,.17,side*.133,.047,.16,.044,dark);
      oval(leg+.016,.045,side*.133,.058,.055,.05,'#24211e');
    }
  }
  if(phase===0||phase===4){
    const roll=Math.max(0,2*dip-1);
    oval(.97+.112*roll,.086+.067*roll,0,.169,.077,.132,'#92ab3f',-1.06*roll);
    oval(1.18,.057,.15,.123,.048,.087,'#99aa51');
  }
}

export function mountainBongos(frame,ground,root){
  return herd(frame,ground,root,center,'Eastern mountain bongos',bongo,
    [[-1.6,1.9,1,1,0],[1.2,2.3,.68,-1,2],[1.6,-2,1,-1,4]]);
}
function bongo(oval,time,phase,s){
  const coat=s<1?'#ce7037':'#a44826',white='#fff3d4',dark='#352620';
  oval(0,1,0,.92,.43,.36,coat);
  oval(0,1.42,0,.61,.055,.05,dark);
  for(const side of [-1,1]){
    for(const leg of [-.56,.56]){
      const v=side*.19;
      oval(leg,.88,v,.19,.42,.15,coat);
      oval(leg,.42,v,.069,.31,.065,white);
      oval(leg,.54,v,.076,.13,.072,dark);
      oval(leg+.02,.09,v,.09,.1,.08,dark);
    }
    for(let j=-4;j<=4;j++){
      const u=j*.157,k=Math.sqrt(1-(u/.92)**2);
      oval(u,1.045,side*.018,.022,.422*k,.36*k,white);
    }
  }
  const nod=.08*Math.sin(time*1.7),h=1.57+nod;
  oval(.72,1.26,0,.25,.45,.22,coat,-.52);
  oval(.98,h,0,.3,.22,.185,coat,-.42);
  oval(1.21,h-.15,0,.21,.14,.14,dark,-.53);
  oval(1.11,h-.025,0,.049,.153,.183,white,.5);
  for(const side of [-1,1]){
    oval(1,h+.02,side*.18,.045,.05,.025,dark);
    oval(.97,h-.08,side*.168,.045,.035,.02,white);
    oval(.83,h+.15,side*.2,.095,.205,.077,coat,.83+.22*Math.sin(time*4));
    if(s===1)for(let j=0;j<12;j++){
      const f=j/11,r=.05-.034*f;
      oval(.94-.45*f,h+.16+.54*f,side*(.084+.07*f+.028*Math.sin(6*f)),r,.058,r,dark,.68);
    }
  }
  oval(-.9,.91,.075*Math.sin(3*time),.035,.29,.04,dark,-.18);
}
function herd(frame,ground,root,center,name,draw,group){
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
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial({roughness:.93}),320);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
      mesh.name=name;root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.055)return;
    last=t;
    let count=0;

    function animal(a,b,s,dir,phase){
      const base=ground(x+a,z+b),time=t+phase;
      if(!Number.isFinite(base))return;
      function oval(u,h,v,w,r,d,color,roll=0){
        pose.position.set(x+a+s*u*dir,base+s*h,z+b+s*v);
        pose.rotation.set(0,0,roll*dir);pose.scale.set(w*s,r*s,d*s);
        pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint.set(color));
      }
      draw(oval,time,phase,s);
    }
    for(const args of group)animal(...args);
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
