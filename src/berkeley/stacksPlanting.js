import * as T from 'three';
import {round} from '../climb/solids.js';

// Patio lawn, perimeter hedge and the broadleaf grove below the north parapet.
export function terracePlanting({block,ground,X,Z,deck,brass,city,angle,store,offset}){
  const leaves=[],m=new T.Matrix4(),paint=new T.Color();
  const crown=(u,v,y,w,h,d,color)=>leaves.push([u,v,y,w,h,d,color]);
  const grade=(u,v)=>ground(X(u,v),Z(u,v));
  block(21.95,16.65,deck+.046,13.3,.05,27.3,'#81955b');
  block(11.85,18.2,deck+.046,6.9,.05,10.8,'#879e61');
  for(let i=0;i<34;i++)crown(31.27,4.35+i*.84,deck+.39,.54,.52,.72,i%2?'#536c40':'#607744');
  for(let i=0;i<25;i++)crown(10+i*.86,35.9,deck+.44,.82,.59,.76,i%2?'#536a38':'#496137');
  for(let i=0;i<30;i++){
    const u=.42+i*.73,v=-1.62+.31*Math.cos(i*.34);
    for(let k=0;k<2;k++)crown(u,Math.min(-.94,v+k*.58),grade(u,v)+.45,.75,.52+.15*Math.sin(i*4+k),.72,
      ['#39583a','#496b3f','#577944','#315339'][(i+k)%4]);
  }
  const grove=city.userData.stacksGrove=[];
  for(const [u,v] of [[2,-.92],[6.6,-1.15],[10,-.93],[15.4,-1],[18,-1.1]]){
    const y=grade(u,v);
    grove.push([X(u,v),Z(u,v),u]);
    // doeTerracePlanting already branches these same five trees.
    if(store)store.add(round(offset.x+X(u,v),offset.z+Z(u,v),.2,-Infinity,
      offset.y+y+3.02,'wall',{tree:'Broadleaf tree',form:'tree',base:offset.y+y}));
    for(let i=0;i<9;i++){
      const a=i*2.4+u,r=i===0?0:1.48;
      // Keep the crown lobes outside the masonry and off the upper walk.
      crown(u+r*Math.cos(a),Math.min(-1.9,v+r*Math.sin(a)-.8),y+4.45+.82*Math.cos(i*1.5),1.67,1.65,1.44,
        ['#395934','#52733d','#426537','#617d43'][i%4]);
    }
  }
  for(const [u,v,y] of [[6.7,13.4,deck],[15.7,3.7,deck],[28.2,10,deck],[22,-2.36,grade(22,-2.36)],[.35,-2.4,grade(.35,-2.4)]]){
    const pole=(h,w,l,t='#2c3333')=>block(u,v,y+h,w,l,w,t);
    pole(.12,.54,.24,'#c2baac');pole(.51,.27,.64);
    block(u,v,y+2.12,.13,3.28,.13,'#293132',true);
    for(const h of [.88,3.38,3.64])pole(h,.25,.09);
    pole(3.78,.42,.14);pole(4.05,.43,.45,brass);pole(4.31,.59,.12);pole(4.44,.29,.15);pole(4.58,.1,.17);
  }
  const trunks=new T.InstancedMesh(new T.CylinderGeometry(.117,.205,3.02,9),
    new T.MeshLambertMaterial({color:'#55493b'}),grove.length);
  grove.forEach(([x,z,u],i)=>trunks.setMatrixAt(i,m.makeRotationY(u).setPosition(x,ground(x,z)+1.51,z)));
  trunks.name='Main Stacks grove trunks';
  city.add(trunks);
  const mesh=new T.InstancedMesh(broadleaf(),
    new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),leaves.length);
  leaves.forEach(([u,v,y,w,h,d,t],i)=>{
    mesh.setMatrixAt(i,m.makeRotationY(angle+i*2.39996).scale({x:w,y:h,z:d}).setPosition(X(u,v),y,Z(u,v)));
    mesh.setColorAt(i,paint.set(t));
  });
  mesh.name='Main Stacks terrace planting';
  mesh.receiveShadow=true;
  city.add(mesh);
}

// One reusable crown with a shaded core and folded leaf sprays at its rim.
// Opaque triangles keep overlapping mounds free of alpha ordering artifacts.
function broadleaf(){
  const pos=[],color=[],ix=[],up=new T.Vector3(0,1,0);
  const n=new T.Vector3(),t=new T.Vector3(),s=new T.Vector3();
  function vertex(p,light){
    pos.push(p.x,p.y,p.z);color.push(light*.96,light,light*.91);
    return pos.length/3-1;
  }
  function radius(a,h){return .858+.054*Math.sin(5*a+3*h)+.042*Math.cos(8*a-6*h);}
  for(let j=0;j<=7;j++){
    const h=Math.cos(j*Math.PI/7),r=Math.sqrt(1-h*h);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6+.15*(j%2);
      n.set(r*Math.cos(a),h,r*Math.sin(a));
      const k=vertex(n.multiplyScalar(radius(a,h)),.77+.31*h+.1*Math.cos(7*a+j));
      if(!j)continue;
      const m=i===11?k-11:k+1;
      if(j>1)ix.push(k-12,m-12,k);
      if(j<7)ix.push(k,m-12,m);
    }
  }
  for(let i=0;i<62;i++){
    const h=(i+.5)/31-1,a=i*2.399963,r=Math.sqrt(1-h*h);
    n.set(r*Math.cos(a),h,r*Math.sin(a));
    t.crossVectors(up,n).normalize();s.crossVectors(n,t);
    const root=n.clone().multiplyScalar(radius(a,h)-.065);
    const l=.99+.28*h+.16*Math.sin(i*4.81);
    for(const sign of [-1,1]){
      const p=(x,y,z,b)=>vertex(root.clone().addScaledVector(t,x*sign).addScaledVector(s,y)
        .addScaledVector(n,z),l*b);
      const base=p(0,0,0,.68),left=p(.015,.13,.151,1.13),right=p(.155,.02,.106,.87);
      const tip=p(.18,.19+.066*Math.cos(a),.183,1.28);
      if(sign>0)ix.push(base,right,tip,base,tip,left);
      else ix.push(base,tip,right,base,left,tip);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geo.setIndex(ix);geo.computeVertexNormals();
  return geo;
}
