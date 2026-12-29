// Taedong east bank. OSM 976023711 and the adjoining training hall.
// CVU lists 79 m and 22 levels. Opposing white wings and low blue arcade
// follow river and street photographs. Curves and glazing subdivisions estimated.
export const anchor=[696.7,2486.6];
const yaw=-.277,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[anchor[0]+x*c+z*s,anchor[1]-x*s+z*c];
const plan=[[-17,-11],[-15,-15],[13,-15],[17,-13],[18,-10],[18,116],[13,120],[-17,120]];
const rings=[plan.map(([x,z])=>at(x,z))];
function local(e,n){
  const a=e-anchor[0],b=n-anchor[1];
  return [a*c-b*s,a*s+b*c];
}
export function covers(e,n){
  const [x,z]=local(e,n);
  return x>=-17.6&&x<=18.5&&z>=-15.5&&z<=120.5;
}
export function hardscape(e,n){
  const [x,z]=local(e,n);
  return x>=-25&&x<=24&&z>=-21&&z<=123;
}
export function build(T,coarse){
  const root=new T.Group(),parts=[],blocks=[],vertices=[],colors=[],tint=new T.Color();
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;root.name='Taedong riverside sports complex';
  const box=(...args)=>parts.push(args);
  const white=0xf1f2ef,silver=0xbac7d1,edge=0xd6dee4,deep=0x233e65,blue=0x325ca1,
    steel=0x63829b,glass=[0x43729c,0x486f97,0x3f6991,0x557da4,0x48749d],dark=0x273e55;
  function quad(a,b,c,d,col){
    tint.setHex(col);
    for(const p of [a,b,c,a,c,d]){vertices.push(...p);colors.push(tint.r,tint.g,tint.b)}
  }
  function solid(x,z,w,d,lo,hi,col){
    box(x,(lo+hi)/2,z,w,hi-lo,d,col);
    blocks.push([...at(x,z),w,d,yaw,lo,hi]);
  }
  // A common three-tier podium. The northeast corner bends around to
  // the tree-lined street. The side next to the river faces local -X.
  solid(.5,54.5,35,123,-4,11.9,dark);
  solid(-2,-11,26,8,-4,11.89,dark);
  solid(-2,118,30,4,-4,11.91,dark);
  solid(-15.95,-9,.19,4,-4,11.85,dark);
  const podium=[[.26,0xadb8bf],[.76,edge],[1.18,blue],[3.84,0x26415a],[4.27,blue],[4.5,silver],
    [7.58,0x32577b],[7.97,blue],[8.23,edge],[10.97,0x335b88],[11.22,blue],[11.94,white]];
  function ribbon(x,z,dx,dz,count){
    let bottom=-.4;
    for(const [top,col] of podium){
      quad([x,bottom,z],[x+dx,bottom,z+dz],[x+dx,top,z+dz],[x,top,z],col);
      bottom=top;
    }
    for(let i=0;i<=count;i++)box(x+dx*i/count,6.06,z+dz*i/count,.062,9.83,.062,steel);
  }
  ribbon(-17.06,-10,0,126,62);ribbon(18.06,-8,0,124,61);
  ribbon(-12,-15.06,23,0,12);ribbon(-13,120.06,27,0,14);
  function corner(x,z,r,start){
    for(let i=0;i<12;i++){
      const a=start+i*Math.PI/24,b=a+Math.PI/24;
      const p=x+r*Math.cos(a),q=z+r*Math.sin(a),u=x+r*Math.cos(b),v=z+r*Math.sin(b);
      ribbon(p,q,u-p,v-q,1);
      quad([x,11.94,z],[p,11.94,q],[u,11.94,v],[x,11.94,z],edge);
    }
  }
  corner(-12,-10,5.06,Math.PI);corner(11,-8,7.06,-Math.PI/2);
  corner(14,116,4.06,0);corner(-13,116,4.06,Math.PI/2);
  box(0,11.95,49,34,.06,112,0xafbdc6);
  // River elevation has an off-centre dark blue vertical window strip.
  // The two unequal blades rise from the same deck and curl inward.
  const base=11.98;
  for(const side of [-1,1]){
    const top=side>0?79:69.1,wide=side>0?12.65:10.6;
    const shape=(u,v,x)=>[x,base+u*(top-base),side*(.14+v*wide*(1-.982*Math.pow(Math.max(0,(u-.47)/.53),2.3)))];
    const strips=side>0?[0,.29,.44,.76,.81,.95,1]:[0,.55,.62,.83,.91,1];
    const finish=side>0?[white,edge,white,0x7190ac,edge,white]:[blue,white,edge,steel,white];
    const n=side>0?38:32;
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n;
      for(const x of [-11.5,11.5]){
        for(let j=1;j<strips.length;j++){
          const a=strips[j-1],b=strips[j],y=i/n;
          const panel=side===-1&&j===1&&y<.73?glass[i%5]:side===1&&j===1&&y<.62?glass[(i+2)%5]:finish[j-1];
          quad(shape(u,a,x),shape(u,b,x),shape(v,b,x),shape(v,a,x),panel);
        }
      }
      quad(shape(u,1,-11.5),shape(u,1,11.5),shape(v,1,11.5),shape(v,1,-11.5),glass[i%5]);
      quad(shape(u,0,-11.5),shape(u,0,11.5),shape(v,0,11.5),shape(v,0,-11.5),deep);
      for(const x of [-10.9,10.9]){
        quad(shape(u,1,x-.5),shape(u,1,x+.5),shape(v,1,x+.5),shape(v,1,x-.5),white);
      }
      if(i%2===0){
        const z=shape(u,1,0)[2];
        box(0,base+u*(top-base),z,.0+22.9,.078,.135,silver);
        for(const x of [-11.55,11.55])box(x,base+u*(top-base),z/2,.115,.07,Math.abs(z),silver);
      }
    }
    quad(shape(1,0,-11.5),shape(1,0,11.5),shape(1,1,11.5),shape(1,1,-11.5),silver);
  }
  solid(0,0,22.86,.3,11.98,69.09,deep);
  for(const x of [-11.59,11.59]){
    for(let j=-3;j<=2;j++)box(x,32.45,j*1.55,.09,40.9,.065,steel);
    box(x,56.2,-.61,.12,2.55,1.3,blue);
  }
  // Low wave on the training hall. Raised north return, narrow red
  // roof band and a long glazed bow seen across the rowing course.
  const arch=z=>16.6+6.6*Math.sin(Math.PI*(z-25)/95);
  const roof=(x,z)=>[x,arch(z)+.85*(1-Math.abs(x+1.8)/15.2),z];
  for(let j=0;j<48;j++){
    const a=25+j*95/48,b=25+(j+1)*95/48;
    for(const x of [-16.95,13.35]){
      quad(roof(x,a),roof(-1.8,a),roof(-1.8,b),roof(x,b),j>=11&&j<19?0x96524d:j%2?0xbebbb9:0xc2c0bd);
      quad([x,11.97,a],[x,11.97,b],[x,arch(b),b],[x,arch(a),a],glass[(j%3)+1]);
      quad([x-.035,arch(a)-1.72,a],[x-.035,arch(b)-1.72,b],[x-.035,arch(b)+.07,b],[x-.035,arch(a)+.07,a],white);
      box(x,(12+arch(a))/2,a,.13,arch(a)-12,.079,silver);
    }
  }
  for(const z of [25,120]){
    box(-1.8,14.28,z,30.32,4.64,.19,blue);
    quad(roof(-16.95,z),roof(-1.8,z),roof(13.35,z),roof(-16.95,z),edge);
  }
  for(const x of [-17.16,18.16]){
    const k=Math.sign(x);
    for(const z of [15,73]){
      box(x,5.1,z,.45,9.5,14.6,deep);
      for(let i=-4;i<=4;i++){
        box(x+k*.27,3.12,z+i*1.44,.18,5.84,1.33,dark);
        box(x+k*.41,2.5,z+i*1.44,.09,4.95,.082,silver);
      }
      for(const sign of [-1,1])box(x+k*.47,4.24,z+sign*7.1,.66,8.48,.52,white);
      box(x+k*.6,8.4,z,1.04,.56,14.8,white);
      box(x+k*1.45,5.49,z,3.42,.28,14.6,silver);
    }
  }
  // Inner paths terminate before the independent riverside promenade.
  for(const x of [-21,21])box(x,-.075,51,6,.19,144,0xc7bfaf);
  for(const z of [-18,121.6])box(0,-.072,z,36,.19,3.2,0xc7bfaf);
  for(const x of [-17.5,17.5])box(x,-.09,51,1,.22,144,0xc7bfaf);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const shell=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
  const pose=new T.Object3D();
  parts.forEach(([x,y,z,w,h,d,col],i)=>{
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,tint.setHex(col));
  });
  for(const m of [mesh,shell]){m.castShadow=m.receiveShadow=true;root.add(m)}
  return {root,blocks,rings};
}
