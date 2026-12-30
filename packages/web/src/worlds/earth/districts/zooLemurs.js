// Lipman Family Lemur Forest, OpenFreeMap 3827980292. Estimated island footprint.
// https://www.sfzoo.org/animals-exhibits/a-to-z/ring-tailed-lemur/
// https://www.sfzoo.org/wp-content/uploads/learn/teacher%20resource%20docs/SFZoo%20Educator%20Guide%20Exhibit%20Exploration.pdf
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
const site=[37.73299,-122.504203];
export function lemurSite(frame,key,k,sites){
  const [x,z]=frame.position(...site);
  if(key(x,z)===k)sites.push({x,z,kind:'monument',type:'lemurForest',draw:forest});
}
const decks=[[-1.7,0,1.04],[1.25,1.54,1.73]];
function forest({x,z},ground,{box,quad,tri,parent},store,offset){
  const y=ground(x,z),wood='#71452b';
  const at=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  function wall(u,v,w,d,angle,lo,hi){
    if(store)store.add(solid(x+u+offset.x,z+v+offset.z,w/2,d/2,angle,lo+offset.y,hi+offset.y,'smooth',{noTraversal:true}));
  }
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16,t=(a+b)/2;
    const u=4.75*Math.cos(t),v=4.75*Math.sin(t),h=ground(x+u,z+v);
    const r=3.46+.17*Math.cos(a*5),q=3.46+.17*Math.cos(b*5);
    tri(at(a,r,.63),at(0,0,.71),at(b,q,.63),'#809052');
    quad(at(a,r,.63),at(b,q,.63),at(b,q+.36,.35),at(a,r+.36,.35),i%2?'#836e52':'#766147');
    quad(at(a,r+.36,.35),at(b,q+.36,.35),at(b,4.76,.35),at(a,4.76,.35),'#528b86');
    box(x+u,y+.03,z+v,.21,.91,.96,-t,'#8b7760');
    box(x+u,y+.99,z+v,.095,.09,.96,-t,'#4c392b');
    box(x+u,y+.69,z+v,.052,.05,.96,-t,'#514436');
    if(i%2===0)box(x+u,y+.73,z+v,.11,.72,.11,-t,wood);
    wall(u,v,.2,.96,-t,Math.min(h,y)-.2,y+1.05);
    if(i%3===0)for(let j=0;j<8;j++){
      const [l,g,n]=at(t,3.19,.6),p=j*2.4;
      tri([l-.07,g,n],[l+.42*Math.sin(p),g+.23+.26*Math.cos(p*2),n+.42*Math.cos(p)],[l+.07,g,n+.05],'#546936');
    }
  }
  for(const [u,v,h] of decks){
    box(x+u,y+h-.09,z+v,2.15,.18,1.47,0,'#939999');
    wall(u,v,2.15,1.47,0,y+h-.18,y+h);
    for(const s of [-1,1])box(x+u+s*.78,y+h/2,z+v,.22,h,.27,0,wood);
  }
  const poles=[[-1.3,-2,3.6],[1.75,-1.5,4.45],[.08,2.45,3.25]];
  for(const [u,v,h] of poles){
    box(x+u,y+h/2,z+v,.32,h,.34,.23,wood);
    wall(u,v,.32,.34,.23,y,y+h);
    for(let i=0;i<9;i++){
      const a=i*2.4;
      box(x+u+.61*Math.cos(a),y+h+.21*Math.sin(i*3),z+v+.61*Math.sin(a),1.6,.39,.91,-a,['#496737','#6a863b','#3b623f'][i%3]);
    }
  }
  if(!parent)return;
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#234436';ctx.fillRect(0,0,768,144);ctx.fillStyle='#ffeabd';
  ctx.textAlign='center';ctx.font='bold 62px sans-serif';ctx.fillText('Lemur Forest',384,69);
  ctx.font='38px sans-serif';ctx.fillText('Ring-tailed lemur',384,122);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const panel=new T.PlaneGeometry(1.72,.33),paint=new T.MeshBasicMaterial({map});
  panel.addEventListener('dispose',()=>{paint.dispose();map.dispose()});
  const sign=new T.Mesh(panel,paint);
  sign.position.set(x-4.5,y+.86,z+1.86);sign.rotation.y=-3*Math.PI/8;parent.add(sign);
  const lines=[];
  for(let i=0;i<3;i++){
    const [u,v,h]=poles[i],[l,n,k]=poles[(i+1)%3];
    for(let j=0;j<=15;j++){
      const t=j/15,a=x+u+(l-u)*t,b=z+v+(n-v)*t,g=y+h-.45+(k-h)*t-.55*Math.sin(t*Math.PI);
      lines.push(a,g,b,a,g-.57,b);
      if(j<15)for(const d of [0,.19,.38,.57])lines.push(a,g-d,b,a+(l-u)/15,g-d+(k-h)/15-.55*(Math.sin((t+1/15)*Math.PI)-Math.sin(t*Math.PI)),b+(n-v)/15);
    }
  }
  const geo=new T.BufferGeometry(),mat=new T.LineBasicMaterial({color:'#463c32'});
  geo.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  geo.addEventListener('dispose',()=>mat.dispose());parent.add(new T.LineSegments(geo,mat));
}

export function lemurTroop(frame,ground,root){
  const pose=new T.Object3D(),color=new T.Color();
  let mesh,last=-1;
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(x,z,t,sunny){
    const [a,b]=frame.position(...site);
    if(Math.hypot(x-a,z-b)>78){reset();return}
    const floor=ground(a,b);
    if(!Number.isFinite(floor))return;
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial(),240);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.07)return;
    last=t;
    let count=0;
    for(let i=0;i<5;i++){
      const [u,v,h]=decks[i<3?0:1],phase=i*2.3+t*.88;
      const dx=[-.38,.04,.46,-.42,.06][i],dz=[-.55,0,.54,-.25,.25][i];
      const yaw=[-2,-1.6,-.83,.36,1.8][i],s=Math.sin(yaw),c=Math.cos(yaw);
      const ash='#888588',cream='#fff5df',black='#211f26';
      function part(l,g,n,w,r,d,tint,roll=0){
        pose.position.set(a+u+dx+l*c+n*s,floor+h+g,b+v+dz+n*c-l*s);
        pose.rotation.set(0,yaw,roll,'YXZ');pose.scale.set(w,r,d);
        pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,color.set(tint));
      }
      const open=sunny&&i%2===0?.93+.05*Math.sin(phase):.08;
      const head=.455+.013*Math.sin(phase)+.055*open,look=.041*Math.sin(phase*.63);
      part(0,.209,0,.14,.223,.145,ash);
      part(0,.238,.068,.107,.19,.101,cream);
      part(look,head,.036,.121,.116,.114,cream);
      part(look,head-.034+.044*open,.151,.052,.045,.074,black);
      for(const side of [-1,1]){
        part(side*.111,.106,.03,.074,.107,.124,ash);
        part(side*.111,.031,.123,.046,.03,.085,black);
        part(side*(.123+.098*open),.238+.092*open,.096,.037,.135,.04,ash,side*open*1.63);
        part(side*(.126+.203*open),.117+.212*open,.1,.033,.046,.04,black);
        part(look+side*.098,head+.066,.026,.041,.058,.032,cream);
        part(look+side*.054,head+.012,.126,.042,.049,.024,black);
        part(look+side*.054,head+.013,.149,.019,.019,.009,'#f2ac39');
        part(look+side*.054,head+.013,.156,.01,.012,.005,black);
      }
      for(let j=0;j<26;j++){
        const f=j/25;
        part(.18*Math.sin(3*f+phase*.37)*f,.12+.67*f,-.1-.27*Math.sin(2.6*f),.045,.031,.045,j%2?black:cream);
      }
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
