// Samjiyon Orchestra Theatre, former Moranbong circus. OFM 13914/6259:
// ring heights 10,13,15,19,20,32 m. For the People's Wellbeing 2018 p91.
// The street photograph looks SE past the front canopy to Chollima.
// Inferred bay count, inner glazing, annex openings and metalwork.
import {theatrePlanting} from './theatrePlanting.js';
export const anchor=[-618,-730];
const yaw=Math.atan2(.678,.735),c=Math.cos(yaw),s=Math.sin(yaw),tau=Math.PI*2;
const world=(x,z)=>[anchor[0]+x*c+z*s,anchor[1]-x*s+z*c];
function local(e,n){
  const x=e-anchor[0],z=n-anchor[1];
  return [x*c-z*s,x*s+z*c];
}
const wings=[[-32,-11.8,33.8,54],[-36,-15.4,54,98],[-36,-11.5,98,110.5],
  [-15.4,27,39.3,66.6],[27,61.6,29,66.6],[22,53,66.6,97.6],[18.6,57,97.6,110.6]];
export function covers(e,n){
  const [x,z]=local(e,n);
  return Math.hypot(x,z)<35.7||Math.abs(x)<10&&z> -47&&z< -30||
    x>32&&x<44&&Math.abs(z)<8||wings.some(([l,r,a,b])=>x>=l-.5&&x<=r+.5&&z>=a-.5&&z<=b+.5);
}
export function hardscape(e,n){
  const [x,z]=local(e,n);
  return x> -49&&x<50&&z> -70&&z<38||x> -40&&x<65&&z>=38&&z<114;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[],parts=[],pos=[],rgb=[],tint=new T.Color();
  root.name='Samjiyon Orchestra Theatre';root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const milk=0xf1eadf,porcelain=0xfff9ed,rose=0xd8ab90,shadow=0xb38673,silver=0xbfbfbc,
    garnet=0x982e33,scarlet=0xb5383b,bronze=0xa37b45,glass=0x354550;
  function box(x,y,z,w,h,d,col,a=0){parts.push([x,y,z,w,h,d,col,a])}
  function block(x,z,w,d,h,a=0){blocks.push([...world(x,z),w,d,yaw+a,-4,h])}
  function quad(a,b,c,d,col){
    tint.setHex(col);
    for(const v of [a,b,c,a,c,d]){pos.push(...v);rgb.push(tint.r,tint.g,tint.b)}
  }
  const point=(a,r,y)=>[Math.sin(a)*r,y,-Math.cos(a)*r];
  function band(r,y,R,Y,col,count=72){
    for(let i=0;i<count;i++){
      const a=i*tau/count,b=(i+1)*tau/count;
      quad(point(a,r,y),point(b,r,y),point(b,R,Y),point(a,R,Y),col);
    }
  }
  // Recessed dark glass behind the walkable outer gallery.
  for(const [lo,hi,r,col] of [[-4,.36,31,silver],[.36,10.3,30.9,glass],[10.3,12,33.4,rose],
    [12,12.5,34.1,milk],[12.5,13.5,33.9,rose],[13.5,13.9,34.2,milk],[13.9,14.6,34.5,silver],
    [14.6,15,34.9,porcelain],[15,19.1,25.8,rose],[19.1,19.5,26.3,milk],[19.5,19.9,27,porcelain],[19.9,20,27,garnet]]){
    band(r,lo,r,hi,col);band(r,hi,0,hi,col);
    if(lo>10.3&&lo!==15)band(r,lo-.012,r-1,lo-.012,col);
  }
  band(34.9,15.04,25.8,15.04,0x86776d);
  band(33.4,10.3,30.85,10.3,shadow);
  const outline=[];
  for(let i=0;i<36;i++){
    const a=tau*i/36;
    outline.push(world(30.9*Math.sin(a),-30.9*Math.cos(a)));
    block(30.45*Math.sin(a),-30.45*Math.cos(a),5.46,1.12,11,-a);
  }
  rings.push(outline);block(0,0,43,43,31);
  for(let i=0;i<72;i++){
    const A=i*tau/72,a=A-tau/144;
    function radial(angle,r,y,w,h,d,col){box(r*Math.sin(angle),y,-r*Math.cos(angle),w,h,d,col,-angle)}
    radial(a,33.08,5.03,.73,10.06,.79,milk);
    radial(a,33.08,.39,.95,.78,1,silver);
    radial(a,33.08,9.94,.95,.56,1,porcelain);
    block(33.08*Math.sin(a),-33.08*Math.cos(a),.74,.8,10,-a);
    radial(a,30.91,5.26,.21,9.93,.31,bronze);
    radial(a,33.46,12.97,.34,.93,.87,milk);
    radial(a,25.87,17.17,.22,3.88,.34,porcelain);
    radial(A,25.89,16.5,1.36,2.43,.14,shadow);
    radial(A,25.99,17.12,.62,.78,.13,rose);
    if(i>4&&i<68){
      radial(A,32.02,4.9,2.94,.24,2.55,milk);
      radial(A,32.96,5.55,2.9,1.08,.21,rose);
      radial(A,32.96,6.12,2.9,.11,.29,milk);
    }else{
      radial(A,31,1.98,2.58,3.32,.16,0x694735);
      for(const k of [-1,1])radial(A+k*.021,31.14,2.13,1.12,2.63,.12,glass);
    }
    for(const [r,y,w,h] of [[33.49,10,1.47,1.48],[26.02,17.5,.88,1.02]]){
      const arc=(j,t)=>point(A+Math.cos(Math.PI*j/8)*(w-t)/r,r,y+Math.sin(Math.PI*j/8)*(h-t));
      for(let j=0;j<8;j++){
        quad(arc(j,0),arc(j,.15),arc(j+1,.15),arc(j+1,0),milk);
        quad(arc(j,.15),point(A,r,y),point(A,r,y),arc(j+1,.15),r>30?shadow:0xb78976);
      }
    }
  }
  // Ribbed shallow cap, ventilated lantern and gilded spiral finial.
  const dome=(r)=>20+10.6*(1-(r/25)**2);
  for(let j=0;j<14;j++){
    const r=25-j*1.5,R=r-1.5;
    band(r,dome(r),R,dome(R),scarlet,144);
    for(let i=0;i<144;i++){
      const a=tau*i/144,w=.0018;
      quad(point(a-w,r,dome(r)+.05),point(a+w,r,dome(r)+.05),point(a+w,R,dome(R)+.05),point(a-w,R,dome(R)+.05),garnet);
    }
  }
  band(4,30.2,4,31.1,garnet);band(5,31.1,0,32,scarlet);band(2,31.9,1,32.75,bronze);
  band(.13,32,.035,38,bronze,12);
  for(let j=0;j<52;j++){
    const q=(k,h)=>point(k*.24,1.4-k*.018,32.65+k*.081+h);
    quad(q(j,0),q(j,.51),q(j+1,.51),q(j+1,0),0xd9ad56);
  }
  // Two drive-through canopies on the courtyard axes.
  for(const side of [0,1]){
    const pad=(x,y,z,w,h,d,col)=>side?box(-z,y,x,d,h,w,col):box(x,y,z,w,h,d,col);
    const width=side?15:18;
    pad(0,4.99,-39,width,.82,14,milk);
    pad(0,5.5,-39,width+.4,.25,14.3,porcelain);
    pad(0,5.71,-39,width-.3,.18,13.6,scarlet);
    pad(0,4.65,-39,width+.12,.14,14.14,silver);
    for(const sign of [-1,1]){
      const x=sign*(width/2-2.25);
      for(const z of [-44,-36]){
        pad(x,2.32,z,2.9,4.64,1.54,milk);
        pad(x,.24,z,3.46,.48,2,silver);
        pad(x,2.45,z-.8,1.64,3.06,.1,rose);
        pad(x,2.38,z-.9,.88,1.12,.17,bronze);
        if(side)block(-z,x,2,3.44,5.7);else block(x,z,3.44,2,5.7);
      }
    }
  }
  // Cut stone paving and two approach islands around a clear centre.
  box(0,-.074,-47.6,48,.23,33,0x777878);
  box(0,-.061,-39,18,.23,14,0xbdbab2);
  for(let i=0;i<3;i++){
    box(0,.05+i*.05,-34+i*.43,15,.1+i*.1,.43,milk);
    blocks.push([...world(0,-34+i*.43),15,.43,yaw,-1,.1+i*.1]);
  }
  for(const x of [-17,17]){
    box(x,.16,-43,6,.26,11,0x988b76);
    box(x,.35,-43,5.35,.19,10.32,0x576847);
    block(x,-43,6,11,.43);
  }
  for(const [l,r,a,b] of wings){
    const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a;
    rings.push([world(l,a),world(r,a),world(r,b),world(l,b)]);
    block(x,z,w,d,11);
    box(x,3.13,z,w,14.1,d,rose);
    box(x,10.42,z,w+.46,.73,d+.46,milk);
    box(x,10.91,z,w+.12,.27,d+.12,garnet);
    for(const sign of [-1,1])for(const side of [0,1]){
      const count=Math.floor((side?d:w)/3.9);
      for(let j=0;j<count;j++){
        const u=(j+.5)/count-.5;
        const X=side?x+sign*(w/2+.09):x+w*u,Z=side?z+d*u:z+sign*(d/2+.09);
        if(wings.some(([L,R,A,B])=>X>L&&X<R&&Z>A&&Z<B))continue;
        for(const y of [2.2,5.49,8.78]){
          box(X,y,Z,side?.18:1.96,2.25,side?1.96:.18,milk);
          box(X,y,Z,side?.24:1.65,1.94,side?1.65:.24,glass);
          if(!coarse)box(X,y,Z,side?.25:.08,2,side?.08:.25,silver);
        }
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geometry.computeVertexNormals();
  const shell=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
  const pose=new T.Object3D();
  parts.forEach(([x,y,z,w,h,d,col,a],i)=>{
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.y=a;pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,tint.setHex(col));
  });
  for(const m of [shell,mesh]){m.receiveShadow=true;m.castShadow=!coarse;root.add(m)}
  theatrePlanting(T,root,coarse,(tree,bush,rand)=>{
    for(const side of [-1,1]){
      for(const z of [-46,-43,-40])bush(side*17,.45,z,1.15);
      for(let j=0;j<2;j++){
        const x=side*(31+3*j),z=-42-14*j;
        box(x,.02,z,12,.2,12,0x69784b);
        tree(x,.12,z,6.5+1.4*rand(),j===0);
        block(x,z,.48,.48,3);
        for(let i=0;i<12;i++)bush(x+3.8*Math.cos(i*.524),.1,z+3.8*Math.sin(i*.524),.7+.55*rand());
      }
    }
  });
  return {root,blocks,rings};
}
