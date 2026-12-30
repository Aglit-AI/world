// OpenFreeMap Asian Rhino 56959973. Estimated yard within the rendered sand.
// https://www.sfzoo.org/animals-exhibits/a-to-z/greater-one-horned-rhinoceros/
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
const center=frame=>frame.position(37.732704,-122.502097);
// OpenFreeMap 3828184302. North viewing side faces the Lion House yards.
// https://www.sfzoo.org/animals-exhibits/a-to-z/eastern-black-rhinoceros/
const blackCenter=frame=>frame.position(37.731396,-122.501678);
const browseEdge=[[-9,-3],[-6,-6],[6,-6],[9,-3],[9,4],[5,7],[-5,7],[-9,4]];
const grazingEdge=[[-8,-3],[-6,-5],[6,-5],[8,-3],[8,3],[6,5],[-6,5],[-8,3]];
export function rhinoSite(frame,key,k,sites){
  const [a,b]=blackCenter(frame);
  if(key(a,b)===k)sites.push({x:a,z:b,kind:'monument',type:'blackRhinoYard',draw:yard});
  const [x,z]=center(frame);
  if(key(x,z)===k)sites.push({kind:'monument',type:'rhinoYard',x,z,draw:yard});
}
function yard({x,z,type},ground,{box,quad,tri,parent},store,offset){
  const black=type==='blackRhinoYard',edge=black?browseEdge:grazingEdge;
  for(let i=0;i<edge.length;i++){
    const [a,b]=edge[i],[u,v]=edge[(i+1)%edge.length],length=Math.hypot(u-a,v-b);
    const n=Math.ceil(length/1.65),dx=(u-a)/n,dz=(v-b)/n,yaw=Math.atan2(-dz,dx);
    for(let j=0;j<n;j++){
      const l=x+a+j*dx,r=z+b+j*dz,y=ground(l,r),m=l+dx/2,p=r+dz/2,h=ground(m,p);
      box(l,y+.52,r,.15,1.35,.15,yaw,'#384641');
      box(l,y+1.2,r,.2,.08,.2,yaw,'#846343');
      box(m,h+.08,p,length/n+.04,.35,.31,yaw,'#998675');
      for(const t of [.37,.63,.89,1.12])box(m,h+t,p,length/n+.04,.072,.09,yaw,t>1?'#875e39':'#46564f');
      if(store)store.add(solid(m+offset.x,p+offset.z,length/n/2+.03,.15,yaw,h+offset.y-.22,h+offset.y+1.19,'smooth',{noTraversal:true}));
    }
  }
  const point=(a,r,h)=>{
    const l=x+4.3+Math.cos(a)*r*2.5,p=z-.4+Math.sin(a)*r*1.8;
    return [l,ground(l,p)+h,p];
  };
  for(let j=0;j<32;j++){
    const a=j*Math.PI/16,b=(j+1)*Math.PI/16;
    tri(point(a,.83,.057),point(0,0,.065),point(b,.83,.057),'#746651');
    quad(point(a,.83,.057),point(b,.83,.057),point(b,1+.08*Math.cos(b*5),.03),point(a,1+.08*Math.cos(a*5),.03),'#936c49');
  }
  for(const [u,v,r] of [[-5,-1,.98],[-4.4,-2,.72],[-5.85,-.28,.46],[2,-3.55,.74],[3.2,-3.47,.6],[4,-3.15,.44]]){
    const l=x+u,p=z+v,h=ground(l,p);
    for(let j=0;j<3;j++)box(l+.06*j,h+r*(.14+j*.32),p,r*(1.66-.24*j),r*.48,r*(1.45-.21*j),u+.15*j,['#766150','#8e7862','#a18c74'][j]);
    if(store)store.add(solid(l+offset.x,p+offset.z,r*.74,r*.65,u,h+offset.y-.1,h+offset.y+r,'rock'));
  }
  if(black){
    // A timber shade and cut browse on a low rack.
    for(const u of [-5.2,-1.2])for(const v of [2.4,5.5]){
      const h=ground(x+u,z+v);
      box(x+u,h+1.65,z+v,.23,3.6,.23,0,'#754d34');
      if(store)store.add(solid(x+u+offset.x,z+v+offset.z,.12,.12,0,h+offset.y-.15,h+offset.y+3.45,'thing'));
    }
    const roof=ground(x-3.2,z+4)+3.39;
    for(let i=-8;i<=8;i++)box(x-3.2,roof,z+4+i*.25,5.2,.15,.218,0,i%2?'#805736':'#9a7046');
    for(const v of [2.4,5.5])box(x-3.2,roof-.16,z+v,5.04,.22,.18,0,'#513927');
    if(store)store.add(solid(x-3.2+offset.x,z+4+offset.z,2.6,2.13,0,roof+offset.y-.12,roof+offset.y+.08,'thing'));
    const h=ground(x-2.4,z-1.8);
    for(const v of [-2.34,-1.26])box(x-2.4,h+.53,z+v,.12,1.22,.12,0,'#614832');
    for(const u of [-2.68,-2.12])for(const height of [.62,.89])box(x+u,h+height,z-1.8,.095,.11,1.31,0,'#926338');
    for(let i=0;i<38;i++){
      const a=i*2.4,l=x-2.4+.26*Math.sin(a),n=z-1.8+.52*Math.cos(a),top=h+1.05+.035*(i%11);
      box(l,top-.28,n,.028,.67,.038,a,'#74512e');
      for(const d of [-1,1])box(l+d*.076,top,n,.29,.061,.116,a,i%2?'#608633':'#98ae47');
    }
    if(store)store.add(solid(x-2.4+offset.x,z-1.8+offset.z,.33,.65,0,h+offset.y-.1,h+offset.y+1.1,'thing'));
  }
  // Loose hay near the muzzle.
  if(!black)for(let i=0;i<52;i++){
    const a=i*2.4,l=x-2.14+.071*Math.sqrt(i)*Math.cos(a),p=z+1+.059*Math.sqrt(i)*Math.sin(a);
    box(l,ground(l,p)+.05+.12*(1-i/52),p,.34,.044,.049,a,i%3?'#c39946':'#ecce75');
  }
  if(!parent)return;
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=180;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#234436';ctx.fillRect(0,0,960,180);ctx.textAlign='center';ctx.fillStyle='#ffebbf';
  ctx.font='bold 67px sans-serif';ctx.fillText(black?'Eastern black rhino':'Greater one-horned rhino',480,83,910);
  ctx.font='italic 45px serif';ctx.fillText(black?'Diceros bicornis michaeli':'Rhinoceros unicornis',480,146);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(2.4,.45),mat=new T.MeshBasicMaterial({map});
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  const panel=new T.Mesh(geo,mat);const dz=black?-6:5;
  panel.position.set(x+2.2,ground(x+2.2,z+dz)+.86,z+dz+Math.sign(dz)*.13);
  if(black)panel.rotation.y=Math.PI;
  parent.add(panel);
}

export function rhino(frame,ground,root,black=false){
  let mesh,last=-1;
  const pose=new T.Object3D(),tint=new T.Color();
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(px,pz,t){
    const [x,b]=(black?blackCenter:center)(frame),z=b+(black?-1.8:1);
    if(Math.hypot(px-x,pz-z)>88){reset();return}
    const y=ground(x,z);
    if(!Number.isFinite(y))return;
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({roughness:.93}),112);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
      mesh.name=black?'Eastern black rhinoceros':'Greater one-horned rhinoceros';root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.055)return;
    last=t;
    let count=0;
    const hide=black?'#696663':'#796f67',plate=black?'#716d69':'#897f76',dark='#564d47',ink='#251f1c';
    function oval(u,h,v,w,r,d,color,roll=0){
      if(black){u*=.93;h*=.91;v*=.92;w*=.93;r*=.91;d*=.92}
      pose.position.set(x+u,y+h,z+v);pose.rotation.set(0,0,roll);pose.scale.set(w,r,d);
      pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint.set(color));
    }
    oval(0,1.11,0,1.47,.76,.66+.012*Math.sin(t*2.2),hide);
    oval(-.87,1.32,0,.62,.65,.705,plate,.23);
    oval(.91,1.2,0,.65,.65,.69,plate);
    for(const s of [-1,1]){
      for(const u of [-.86,.91]){
        const v=s*.4,l=u+.096*s,h=ground(x+l,z+v)-y;
        oval(u,1.01,v,.42,.57,.337,hide);
        oval(l,.57+h,v,.208,.44,.198,plate);
        oval(l,.215+h,v,.184,.214,.197,hide);
        oval(l-.038,.103+h,v,.232,.113,.221,dark);
        for(let j=-1;j<=1;j++)oval(l-.195,.066+h,v+j*.108,.077,.062,.059,'#ad9982');
        if(!black)for(let j=0;j<10;j++)oval(u+.19*Math.sin(j*2.4),1.14+.16*Math.cos(j*3.7),s*.716,.038,.039,.026,'#92877c');
      }
      if(black)continue;
      oval(-.49,1.16,.61*s,.075,.49,.058,dark,-.28);
      oval(.56,1.11,.616*s,.065,.44,.05,dark,.21);
    }
    const dip=black?-.33+.14*Math.sin(.87*t):.31+.31*Math.sin(.64*t),c=Math.cos(dip),s=Math.sin(dip);
    function face(u,h,v,w,r,d,color,tilt=0){
      oval(-1.09+u*c-h*s,1.29+u*s+h*c,v,w,r,d,color,dip+tilt);
    }
    face(-.33,-.12,0,.66,.47,.47,hide,.27);
    face(-.82,-.27,0,.59,.326,.372,plate,.29);
    face(-1.19,-.401,0,.282,.233,.338,hide);
    face(-1.22,-.54+.026*Math.sin(6*t),0,.22,.114,.295,dark);
    for(const side of [-1,1]){
      face(-.775,-.163,side*.366,.058,.05,.029,ink);
      face(-1.31,-.36,side*.296,.068,.041,.025,dark);
      const flick=.16*Math.sin(3*t+side);
      face(-.34,.311,side*.28,.099,.191,.114,hide,-.32+flick);
      face(-.4,.356,side*.308,.043,.119,.086,dark,-.32+flick);
    }
    if(black){
      face(-1.43,-.375+.037*Math.sin(t*4),0,.127,.086,.155,hide,-.34);
      for(let j=0;j<11;j++){
        const r=.125-.010*j;
        face(-.79-.008*j,.01+.028*j,0,r,.058,r,'#b9aa91');
      }
    }
    // The front horn is longer on the browser.
    for(let j=0;j<8;j++){
      const r=.139-.015*j;
      face(-1.087-(black?.022:.013)*j,-.09+(black?.076:.041)*j,0,r,black?.098:.068,r,'#c1ad90');
    }
    for(let j=0;j<9;j++)oval(1.45+.09*Math.sin(j*.4),1.28-.082*j,.033*j*Math.sin(t*2),.041,.074,.041,j>6?dark:hide);
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
