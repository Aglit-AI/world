// Bancroft F2 east portal. The survey puts a vertex within the opening,
// so split both the rendered samples and contact runs in the same frame.
import * as T from 'three';

const live=new WeakMap();
function cut(i,x,z,u,v,ring,ground){
  if(i!==24&&i!==25)return;
  const [a,b]=ring[24],[h,k]=ring[0],L=Math.hypot(h-a,k-b);
  const mx=(a+h)/2,mz=(b+k)/2;
  const axis=(x,z)=>((x-mx)*(h-a)+(z-mz)*(k-b))/L;
  const left=axis(x,z),span=axis(u,v)-left;
  if(span<.0001)return;
  const lo=Math.max(0,(-1.2-left)/span),hi=Math.min(1,(1.2-left)/span);
  if(hi<=lo)return;
  const y=ground(mx,mz)+.66;
  return {lo,hi,y,head:y+3.79};
}

export function koretShell(i,a,b,bottom,color,quad,ring,ground){
  const gap=cut(i,a[0],a[2],b[0],b[2],ring,ground);
  if(!gap)return false;
  const p=t=>a.map((n,k)=>n+t*(b[k]-n));
  const down=(v,h)=>[v[0],h,v[2]];
  const {lo,hi,y,head}=gap,l=p(lo),r=p(hi);
  if(lo>0)quad(a,l,down(l,bottom),down(a,bottom),color);
  if(hi<1)quad(r,b,down(b,bottom),down(r,bottom),color);
  quad(l,r,down(r,head),down(l,head),color);
  quad(down(l,y-.03),down(r,y-.03),down(r,bottom),down(l,bottom),color);
  return true;
}

export function koretContact(i,x,z,u,v,ring,ground,wall,store,offset,solid,top){
  const gap=cut(i,x,z,u,v,ring,ground);
  if(!gap)return false;
  const {lo,hi,y,head}=gap,dx=u-x,dz=v-z,m=(lo+hi)/2;
  wall(x,z,x+dx*lo,z+dz*lo);
  wall(x+dx*hi,z+dz*hi,u,v);
  const band=(low,high)=>store.add(solid(offset.x+x+dx*m,offset.z+z+dz*m,
    Math.hypot(dx,dz)*(hi-lo)/2,.18,-Math.atan2(dz,dx),low,high,'wall'));
  band(-Infinity,offset.y+y-.05);
  band(offset.y+head,top);
  return true;
}

export function koretDoor(b,parent,contact,x,z,normal,y){
  const entry={id:'campus-slot-22',x,z,y,normal,length:2.4,primary:true,
    floorId:'2',glazedEntry:true,openShell:true,doorType:'hinged'};
  b.doors.push(entry);
  const root=new T.Group(),cube=new T.BoxGeometry(),pose=new T.Object3D();
  root.name='Bancroft · Koret east entrance';
  root.position.set(x,y,z);root.rotation.y=normal;
  parent.add(root);
  const bronze=0x483a30,brass=0xbc9861;
  const paint=new T.MeshStandardMaterial({roughness:.44,metalness:.25});
  const glass=new T.MeshStandardMaterial({color:0xb3ccce,roughness:.17,
    transparent:true,opacity:.23,depthWrite:false});
  function draw(group,rows,material=paint){
    const mesh=new T.InstancedMesh(cube,material,rows.length);
    rows.forEach(([u,h,v,w,height,d,tint],i)=>{
      pose.position.set(u,h,v);pose.scale.set(w,height,d);pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
      if(tint!=null)mesh.setColorAt(i,new T.Color(tint));
    });
    mesh.userData={glass:material===glass,lightSource:false};
    group.add(mesh);
  }
  const contacts=[],moves=[],matrix=new T.Matrix4();
  const c=Math.cos(normal),s=Math.sin(normal);
  function hit(u,v,w,d,lo,hi,radius){
    if(!contact)return;
    const q=contact(x+c*u+s*v,z-s*u+c*v,w,d,normal,y+lo,y+hi,radius);
    contacts.push(q);
    return q;
  }
  const frame=[[0,2.865,.065,2.26,.21,.28,bronze],[0,3.925,.065,2.65,.27,.29,bronze],
    [0,-.026,0,2.4,.052,.4,0xb8ad99]];
  draw(root,[[0,3.38,.065,2.26,.82,.019]],glass);
  hit(0,.065,2.4,.25,2.76,4.05);
  for(const side of [-1,1]){
    frame.push([side*1.23,1.895,.065,.2,3.79,.32,bronze]);
    hit(side*1.44,.5,.62,1.24,-.1,4.05);
    const hinge=new T.Group(),pivot=side*1.13,mid=-side*.563;
    hinge.position.set(pivot,0,.18);
    root.add(hinge);
    const bars=[[mid,.525,0,1.126,1.02,.092,bronze],[mid,2.69,0,1.126,.126,.092,bronze]];
    for(const face of [-1,1]){
      bars.push([mid+face*.51,1.831,0,.106,1.592,.092,bronze],
        [mid,.515,face*.053,.875,.74,.022,0x59473a],
        [mid,.125,face*.056,1.01,.115,.02,brass],
        [-side*1.017,1.12,face*.1,.031,.41,.033,brass]);
      for(const h of [.94,1.30])bars.push([-side*1.017,h,face*.071,.04,.04,.057,brass]);
    }
    draw(hinge,bars);
    draw(hinge,[[mid,1.831,0,.914,1.592,.018]],glass);
    const q=hit(pivot,.18,1.126,.19,.015,2.753,2.5);
    if(q){
      const ox=q.x,oz=q.z;
      moves.push(t=>{
        hinge.rotation.y=side*t*Math.PI/2;
        hinge.updateMatrix();
        const m=matrix.makeRotationY(normal).multiply(hinge.matrix).elements;
        q.c=m[0];q.s=m[8];q.x=ox+mid*m[0];q.z=oz+mid*m[2];
      });
    }
  }
  draw(root,frame);
  const move=t=>{for(const turn of moves)turn(t)};
  move(0);
  live.set(entry,{contacts,move});
}

// The pilot changes its collision index when crossing the sill. Share the
// same objects and bind its eased motion without installing a clipping plane.
const indexed=new WeakSet();
export function bindKoretDoor(place){
  const door=live.get(place.venue.threshold);
  if(!door)return ()=>{};
  if(!indexed.has(place)){
    for(const q of door.contacts)place.store.add(q);
    indexed.add(place);
  }
  const release=()=>door.move(0);
  release.moveDoor=door.move;
  return release;
}
