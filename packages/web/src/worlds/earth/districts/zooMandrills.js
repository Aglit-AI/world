// OpenFreeMap 3827967882. Estimated outdoor habitat and group size.
// https://www.sfzoo.org/animals-exhibits/a-to-z/mandrill/
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
const center=frame=>frame.position(37.73249,-122.503728);
const seats=[[-.8,1.85,.63,.18,1],[1.78,.51,1.32,-.58,.79],[-2.5,-.72,1.84,.72,.74]];
export function mandrillSite(frame,key,k,sites){
  const [x,z]=center(frame);
  if(key(x,z)===k)sites.push({x,z,kind:'monument',type:'mandrill',draw:habitat});
}
function habitat({x,z},ground,{box,parent,tri},store,offset){
  const y=ground(x,z),top=y+4.7,wood='#805234',iron='#384f47',lines=[];
  function block(a,h,b,w,r,d,yaw,color,wall=false){
    box(a,h,b,w,r,d,yaw,color);
    if(store)store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,h+offset.y-r/2,h+offset.y+r/2,wall?'smooth':'thing',{noTraversal:wall}));
  }
  for(const s of [-1,1])for(const along of [true,false]){
    const width=along?10:8;
    for(let i=0;i<width;i++){
      const a=x+(along?i-5:s*5),b=z+(along?s*4:i-4),h=ground(a,b);
      if(i%2===0)box(a,(top+h)/2,b,.105,top-h+.35,.105,0,iron);
      const u=a+(along?.5:0),v=b+(along?0:.5),g=ground(u,v);
      box(u,g+.04,v,along?1.03:.25,.51,along?.25:1.03,0,'#93775a');
      box(u,top,v,along?1.03:.12,.13,along?.12:1.03,0,iron);
      if(store)store.add(solid(u+offset.x,v+offset.z,along?.51:.1,along?.1:.51,0,g+offset.y-.27,top+offset.y,'smooth',{noTraversal:true}));
      for(let j=0;j<4;j++){
        const l=a+(along?j/4:0),n=b+(along?0:j/4);
        lines.push(l,ground(l,n),n,l,top,n);
        if(s===1)lines.push(l,top,n,l-(along?0:10),top,n-(along?8:0));
      }
    }
    for(let h=top-.25;h>y-.5;h-=.25){
      if(along)lines.push(x-5,h,z+s*4,x+5,h,z+s*4);
      else lines.push(x+s*5,h,z-4,x+s*5,h,z+4);
    }
  }
  for(const [u,v,h] of seats){
    const a=x+u,b=z+v,g=ground(a,b),r=g+h;
    for(const side of [-1,1])block(a+.59*side,g+h/2-.08,b,.24,h+.24,.29,.15,wood);
    block(a,r-.12,b,1.86,.24,1.19,0,'#9e7048');
    for(let j=0;j<5;j++)box(a,r+.006,b+(j-2)*.233,1.84,.017,.021,0,'#70462c');
  }
  for(const s of [-1,1]){
    const a=x+3*s,b=z-2.48,g=ground(a,b);
    block(a,g+1.72,b,.33,3.79,.31,.17,wood);
    block(a,g+3.44,b,2.3,.19,1.71,.16,'#aa825c');
    for(let j=0;j<15;j++){
      const l=a+Math.cos(j*2.4)*.9,n=b+Math.sin(j*2.4)*.92,k=ground(l,n);
      for(let i=0;i<9;i++)tri([l-.08,k,n],[l+.45*Math.sin(i*2.4),k+.41+.31*Math.cos(i),n+.46*Math.cos(i*2.4)],[l+.08,k,n+.04],i%2?'#638634':'#a1af52');
    }
  }
  const left=ground(x-3,z-2.48),right=ground(x+3,z-2.48);
  const deck=j=>left+(right-left)*j/18+3.49-.97*Math.sin(Math.PI*j/18);
  for(let j=0;j<=18;j++){
    const a=x-3+j/3,b=z-2.48,h=deck(j);
    block(a,h,b,.29,.105,.76,0,wood);
    for(const side of [-1,1]){
      const n=b+.33*side;
      box(a,h+.27,n,.043,.53,.043,0,'#ab986f');
      if(j<18)for(const height of [0,.53]){
        lines.push(a,h+height,n,a+1/3,deck(j+1)+height,n);
      }
    }
  }
  if(store)store.add(solid(x+offset.x,z+offset.z,5,4,0,top+offset.y-.06,top+offset.y+.06,'smooth',{noTraversal:true}));
  if(!parent)return;
  const net=new T.BufferGeometry(),wire=new T.LineBasicMaterial({color:'#25322e',transparent:true,opacity:.19,depthWrite:false});
  net.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  net.addEventListener('dispose',()=>wire.dispose());parent.add(new T.LineSegments(net,wire));
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=166;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#254737';ctx.fillRect(0,0,720,166);ctx.fillStyle='#ffe9bd';
  ctx.textAlign='center';ctx.font='bold 80px sans-serif';ctx.fillText('Mandrill',360,79);
  ctx.font='italic 50px serif';ctx.fillText('Mandrillus sphinx',360,141);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(1.91,.44),mat=new T.MeshBasicMaterial({map});
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  const panel=new T.Mesh(geo,mat);panel.position.set(x+2,ground(x+2,z+4)+.95,z+4.09);parent.add(panel);
}

export function mandrills(frame,ground,root){
  const pose=new T.Object3D(),color=new T.Color(),axis=new T.Vector3(0,1,0),dir=new T.Vector3();
  let last=-1,mesh;
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(px,pz,t){
    const [x,z]=center(frame);
    if(Math.hypot(px-x,pz-z)>72){reset();return}
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial(),150);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
      mesh.name='Outdoor mandrill group';root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.06)return;
    last=t;
    let count=0;
    for(const [i,[u,v,h,yaw,k]] of seats.entries()){
      const y=ground(x+u,z+v)+h+.012;
      if(!Number.isFinite(y))continue;
      const a=t*.93+i*2.3,s=Math.sin(yaw),c=Math.cos(yaw),reach=T.MathUtils.smoothstep(Math.sin(a),-.51,.62);
      const fur=i?'#796546':'#5b5436',dark='#302920',gold='#d89b42';
      function part(l,g,n,w,r,d,tint,vector){
        pose.position.set(x+u+k*(l*c+n*s),y+k*g,z+v+k*(n*c-l*s));
        if(vector)pose.quaternion.setFromUnitVectors(axis,vector);
        else pose.rotation.set(0,yaw,0);
        pose.scale.set(k*w,k*r,k*d);pose.updateMatrix();
        mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,color.set(tint));
      }
      function arm(l,g,n,m,b,p,r,tint){
        dir.set((m-l)*c+(p-n)*s,b-g,(p-n)*c-(m-l)*s);
        const length=dir.length();
        part((l+m)/2,(g+b)/2,(n+p)/2,r,length/2+r*.61,r,tint,dir.normalize());
      }
      const head=.69+.031*Math.cos(a)+.038*reach;
      part(0,.326,0,.222,.343,.192,fur);
      part(0,.396,.092,.171,.251,.143,'#aa956a');
      part(0,head,.051,.181,.194,.173,fur);
      part(0,head-.127,.209,.101,.11,.077,gold);
      for(const side of [-1,1]){
        part(side*.154,.145,.08,.113,.149,.169,fur);
        part(side*.151,.05,.232,.061,.045,.126,dark);
        part(side*.165,head+.005,.055,.043,.062,.037,dark);
        part(side*.052,head+.028,.205,.048,.038,.027,dark);
        part(side*.052,head+.028,.23,.015,.016,.009,'#e7ac51');
        part(side*.052,head+.026,.237,.009,.011,.007,'#120e0d');
        for(let j=0;j<4;j++)part(side*(.043+.019*j),head-.043,.246-.014*j,.019,.068,.045,i?'#758596':j%2?'#488aca':'#72b9e7');
        const f=side===1?reach:0;
        const handX=side*(.235-.214*f),handY=.068+(head-.2)*f,handZ=.383-.056*f;
        const elbowX=side*(.286+.051*f),elbowY=.305+.093*f;
        arm(side*.183,.504,.033,elbowX,elbowY,.21,.084,fur);
        arm(elbowX,elbowY,.21,handX,handY,handZ,.057,dark);
        part(handX,handY,handZ,.051,.047,.072,dark);
        if(side===1)part(handX,handY+.057,handZ,.044,.041,.04,'#ed9333');
      }
      part(0,head-.023,.244,.039,.095,.046,i?'#a46154':'#e1332a');
      part(0,head-.081,.297,.063,.042,.041,i?'#b67362':'#bc261b');
      part(0,head-.125,.293,.058,.019,.025,dark);
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
