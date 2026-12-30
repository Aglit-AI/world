// OpenFreeMap 4048628942. December 2026 interpretation of one outdoor grotto.
// https://www.sfzoo.org/sf-zoos-last-african-lions-to-move-to-colorado-sanctuary/
// https://www.sfzoodocents.org/notebook/Biofacts/FelineTalkingPoints.pdf#page=26
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
const center=frame=>frame.position(37.731921,-122.501704);
const ledges=[[-1.56,1.12,.91],[1.14,1.32,.73]];
const rim=[[-8,-5],[8,-5],[8,2],[5,5],[-5,5],[-8,2]];
export function lionSite(frame,key,k,sites){
  const [x,z]=center(frame);
  if(key(x,z)===k)sites.push({x,z,kind:'monument',type:'lionGrotto',draw:grotto});
}
function grotto({x,z},ground,{box,parent},store,offset){
  const panes=[],iron='#3e504e',stone='#9b8066';
  function block(a,h,b,w,r,d,yaw,color,barrier=false){
    box(a,h,b,w,r,d,yaw,color);
    if(store)store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,h+offset.y-r/2,h+offset.y+r/2,barrier?'smooth':'rock',{noTraversal:barrier}));
  }
  for(let i=0;i<rim.length;i++){
    const [u,v]=rim[i],[l,n]=rim[(i+1)%rim.length];
    const len=Math.hypot(l-u,n-v),count=Math.ceil(len/2.7),dx=(l-u)/count,dz=(n-v)/count,yaw=Math.atan2(-dz,dx);
    for(let j=0;j<count;j++){
      const a=x+u+j*dx,b=z+v+j*dz,m=a+dx/2,p=b+dz/2,h=ground(m,p),w=len/count;
      if(i===0||i===1||i===5){
        const top=h+3.5+.32*Math.sin(j*4+i);
        block(m,(h-.6+top)/2,p,w+.09,top-h+.6,1,yaw,j%2?'#987d65':'#ab9177',true);
        for(let r=0;r<4;r++)box(m,h+r*.83,p,w+.12,.85,1.13+.31*Math.cos(j+r),yaw+.07*Math.sin(r+j),r%2?'#a98e72':'#937862');
        continue;
      }
      const y=ground(a,b),q=ground(a+dx,b+dz);
      box(m,h-.04,p,w+.04,.58,.25,yaw,stone);
      box(a,y+1.34,b,.108,2.94,.108,yaw,iron);
      box(m,h+2.72,p,w+.1,.12,.14,yaw,iron);
      if(store)store.add(solid(m+offset.x,p+offset.z,w/2+.04,.1,yaw,h+offset.y-.33,h+offset.y+2.78,'smooth',{noTraversal:true}));
      const A=[a,y+.13,b],B=[a+dx,q+.13,b+dz],C=[a+dx,h+2.72,b+dz],D=[a,h+2.72,b];
      panes.push(...A,...B,...C,...A,...C,...D);
    }
  }
  // Two dark access hatches against the rear wall.
  for(const side of [-1,1]){
    const a=x+side*3.3,b=z-4.09,h=ground(a,b);
    box(a,h+.69,b,1.48,1.77,.16,0,'#43362c');
    for(let i=-3;i<=3;i++)box(a+i*.19,h+.69,b+.1,.055,1.77,.04,0,iron);
    box(a,h+1.65,b,1.84,.2,.4,0,'#c1a489');
    for(let j=0;j<5;j++){
      const l=x+side*(5.5+.29*Math.cos(j)),n=z-2.8+j*1.24,r=1.35-.19*j;
      block(l,ground(l,n)+r*.23,n,2*r,1.32*r,1.65*r,j*.54,stone);
    }
  }
  for(const [u,v,r] of ledges){
    const a=x+u,b=z+v,y=ground(a,b);
    block(a,y+r/2-.2,b,3.14,r+.4,2.16,.06,'#967454');
    block(a,y+r-.083,b,3.07,.166,2.2,.02,'#c39e79');
  }
  if(!parent)return;
  const glass=new T.BufferGeometry(),material=new T.MeshBasicMaterial({color:'#b6d9e1',transparent:true,opacity:.085,depthWrite:false,side:T.DoubleSide});
  glass.setAttribute('position',new T.Float32BufferAttribute(panes,3));
  glass.addEventListener('dispose',()=>material.dispose());parent.add(new T.Mesh(glass,material));
  const canvas=document.createElement('canvas');canvas.width=880;canvas.height=200;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#254737';ctx.fillRect(0,0,880,200);
  ctx.fillStyle='#ffe9b5';ctx.textAlign='center';ctx.font='bold 87px sans-serif';ctx.fillText('African lion',440,97);
  ctx.font='italic 56px serif';ctx.fillText('Panthera leo',440,168);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(2.18,.5),mat=new T.MeshBasicMaterial({map});
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  const sign=new T.Mesh(geo,mat);sign.position.set(x+3.7,ground(x+3.7,z+5)+.68,z+5.08);parent.add(sign);
}

// Resting adults. Both head and mane turn about the base of the skull.
export function lions(frame,ground,root){
  let mesh,last=-1;
  const pose=new T.Object3D(),tint=new T.Color();
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(px,pz,t){
    const [x,z]=center(frame);
    if(Math.hypot(px-x,pz-z)>88){reset();return}
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial({roughness:.93}),144);
      mesh.name='Lion House · African lions';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.frustumCulled=false;root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.055)return;
    last=t;
    let count=0;
    for(const [i,[u,v,h]] of ledges.entries()){
      const y=ground(x+u,z+v)+h;
      if(!Number.isFinite(y))continue;
      const yaw=i?-.98:.94,k=i?.87:1,c=Math.cos(yaw),s=Math.sin(yaw);
      const fur=i?'#d59d56':'#c78b45',cream='#f5dbac',dark='#37241a';
      const phase=t*.76+i*3,turn=-yaw*.68+.38*Math.sin(phase*.56);
      const head=.77+.045*Math.sin(phase),blink=Math.sin(phase*1.8)>.984;
      function part(l,g,n,w,r,d,color,face=false){
        if(face){
          const a=l*Math.cos(turn)+n*Math.sin(turn);
          n=.61+n*Math.cos(turn)-l*Math.sin(turn);l=a;g+=head;
        }
        pose.position.set(x+u+k*(l*c+n*s),y+k*g,z+v+k*(n*c-l*s));
        pose.rotation.set(0,yaw+(face?turn:0),0);pose.scale.set(k*w,k*r,k*d);
        pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint.set(color));
      }
      part(0,.304,-.13,.361,.315+.012*Math.cos(phase*3),.818,fur);
      part(0,.47,.46,.317,.396,.39,fur);
      for(const side of [-1,1]){
        part(.249*side,.23,-.54,.188,.24,.378,fur);
        part(.237*side,.115,.688,.115,.111,.437,fur);
        part(.237*side,.093,1.073,.118,.092,.147,cream);
      }
      for(let j=0;j<15;j++){
        const a=j/14,r=j===14?.068:.036;
        part((i?-1:1)*(.12+.56*a),.067,-.81-.19*Math.sin(a*4)+a*.062*Math.sin(phase*3),r,r,r+.019,j===14?dark:fur);
      }
      if(!i){
        part(0,-.11,-.121,.44,.475,.369,'#73401d',true);
        for(let j=0;j<15;j++){
          const a=j*2*Math.PI/15;
          part(.302*Math.cos(a),-.065+.345*Math.sin(a),-.035,.138,.167,.202,j%3?'#83451e':'#663418',true);
        }
      }
      part(0,0,0,.259,.252,.25,fur,true);
      for(const side of [-1,1]){
        part(.186*side,.177,-.058,.088,.088,.055,dark,true);
        part(.186*side,.177,-.027,.068,.066,.043,fur,true);
        part(.101*side,.018,.221,.041,blink?.005:.027,.024,dark,true);
        if(!blink)part(.1*side,.024,.244,.009,.011,.006,'#fff3cc',true);
        part(.065*side,-.102,.237,.087,.076,.093,cream,true);
      }
      part(0,-.037,.302,.063,.037,.043,dark,true);
      part(0,-.165,.213,.114,.055,.079,cream,true);
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
