import * as T from 'three';
import {box,round} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {goldenBear} from './goldenBear.js';

const pi=Math.PI,tau=2*pi;
const patina='#5f9c88',green='#397765',edge='#96c5a7',recess='#24504a';
const stone='#c9b9a8',light='#e0d5bf',granite='#a9988b',shadow='#85796d';
const arch=x=>5.23-.048*x*x;

// Follow the curve on both sides of the casting. Using actual typeset
// serifs keeps the name readable through the railings across the plaza.
function inscription(group){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.font='bold 95px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
  [...'SATHER GATE'].forEach((ch,i)=>{
    const x=512+(i-5)*90;
    ctx.fillStyle=recess;ctx.fillText(ch,x+3,72,86);
    ctx.fillStyle='#cee3b9';ctx.fillText(ch,x,68,86);
  });
  const map=new T.CanvasTexture(canvas),pos=[],uv=[],index=[];
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  for(const side of [-1,1])for(let i=0;i<=24;i++){
    const u=i/24,x=side*(u-.5)*4.79,k=pos.length/3;
    for(const v of [0,1]){
      pos.push(x,arch(x)+.027+.536*v,side*.185);
      uv.push(u,v);
    }
    if(i)index.push(k-2,k,k-1,k-1,k,k+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
  const material=new T.MeshBasicMaterial({map,alphaTest:.29});
  group.add(new T.Mesh(geo,material));
  geo.addEventListener('dispose',()=>{material.dispose();map.dispose()});
}

function satherGate(root,ground,origin,store){
  // Align across the mapped walk toward the next point at (-145.5,214.3).
  const X=-147.6,Z=202,Y=ground(X,Z),yaw=Math.atan2(2.1,12.3);
  const c=Math.cos(yaw),s=Math.sin(yaw),group=new T.Group(),kit=miniature(true);
  group.position.set(X,Y,Z);group.rotation.y=yaw;group.name='Sather Gate';root.add(group);
  function solid(x,hw,hd,lo,hi,kind='wall'){
    store.add(box(origin.x+X+x*c,origin.z+Z-x*s,hw,hd,yaw,origin.y+Y+lo,origin.y+Y+hi,kind));
  }
  // Main pylons and two smaller lantern piers, with level capstones even
  // where the bank falls away. Clear passages on either side of the arch.
  for(const sign of [-1,1])for(const main of [true,false]){
    const x=sign*(main?5.25:8.97),top=main?4.51:3.12,w=main?1.32:1.04;
    const b=ground(X+c*x,Z-s*x)-Y-.19;
    kit.box(shadow,x,(b+top)/2,0,w-.06,top-b,w-.06);
    for(let i=0;i<6;i++){
      const h=(top-b-.7)/6;
      kit.box(i%2?stone:'#d0c2b1',x,b+.4+(i+.5)*h,0,w,h-.015,w);
    }
    for(const [y,h,p,col] of [[b+.22,.44,.32,granite],[b+.48,.095,.22,light],
      [top-.365,.13,.15,granite],[top-.266,.07,.24,shadow],[top-.133,.222,.39,light],
      [top+.035,.102,.245,stone]])kit.box(col,x,y,0,w+p,h,w+p);
    solid(x,w/2+.083,w/2+.083,b,top+.086);
    for(const front of [-1,1]){
      const z=front*(w/2+.026),half=w*.302,h=top-.98;
      kit.box(shadow,x,h,z,half*2+.068,.969,.061);
      kit.box(granite,x,h,z+front*.03,half*2,.888,.055);
      // Raised palmettes in a framed stone panel.
      for(let j=-2;j<=2;j++){
        kit.rod(light,[x,h-.328,z+front*.059],[x+j*half*.43,h+.28-.081*Math.abs(j),z+front*.059],.05,true);
      }
      kit.bead(stone,x,h-.306,z+front*.068,.159,.104,.084);
    }
    const lamp=top+.79;
    kit.rod(recess,[x,top+.08,0],[x,top+.313,0],.326,true);
    kit.rod(patina,[x,top+.49,0],[x,top+.283,0],.275,true);
    kit.bead('#fff1bf',x,lamp,0,.36,.406,.36);
    kit.hoop(green,x,lamp,0,.329,pi/2);
    kit.rod(green,[x,lamp+.33,0],[x,lamp+.44,0],.171,true);
    kit.bead(edge,x,lamp+.486,0,.088);
  }
  // The metalwork is built from short tangent sections on a shared curve.
  // Both the centre of the bridge and the two side walks stay unobstructed.
  function rail(a,b,h,t,d,col){
    const y=arch(a),dy=arch(b)-y;
    kit.box(col,(a+b)/2,y+dy/2+h,0,Math.hypot(b-a,dy)+.014,t,d,0,0,Math.atan2(dy,b-a));
  }
  for(let i=-16;i<16;i++){
    const a=i*.3,b=a+.3;
    rail(a,b,0,.112,.45,green);rail(a,b,.597,.089,.415,patina);
    rail(a,b,.936,.087,.296,edge);
    if(i>=-8&&i<8)rail(a,b,.296,.53,.334,green);
    else{
      kit.hoop(patina,a+.15,arch(a+.15)+.302,0,.146);
      kit.box(edge,a+.15,arch(a+.15)+.298,0,.22,.22,.057,0,0,pi/4);
    }
    const x=a+.15;
    kit.hoop(green,x,arch(x)+.769,0,.135);
    if(i%2===0)solid(a+.3,.3,.21,Math.min(arch(a),arch(a+.6))-.06,arch(a+.3)+.96,'roof');
  }
  // Curled braces support the spring of the arch. Broad edges lead back
  // to the piers and narrower tendrils spiral inward under each shoulder.
  for(const sign of [-1,1]){
    for(const [x,y,r] of [[4.02,3.67,.654],[3.182,4.382,.343],[2.57,4.649,.229]]){
      let p;
      for(let j=0;j<=22;j++){
        const t=j/22,a=t*2.61*pi,rad=r*(1-.84*t);
        const q=[sign*(x+rad*Math.cos(a)),y+rad*Math.sin(a),0];
        if(p)kit.rod(j%4===0?patina:green,p,q,.019+r*.058*(1-t*.53));
        p=q;
      }
      kit.bead(edge,...p,.084);
    }
    for(let j=0;j<5;j++){
      const x=2.06+j*.502;
      kit.rod(green,[sign*x,arch(x)-.071,0],[sign*(x+.53),arch(x+.53)-.26,0],.052);
    }
    // Sprays of cast leaves frame the sunburst seal.
    for(let j=0;j<11;j++){
      const t=j/10,a=t*1.53,x=sign*(.236+2.31*t),y=6.17+.777*Math.cos(a)-.31*t;
      kit.rod(green,[x,y,0],[x+sign*.243,y-.058-.119*t,0],.042);
      for(const k of [-1,1]){
        kit.rod(k===1?edge:patina,[x,y,0],[x+sign*(.083+.134*k),y+k*.217-.098*t,0],.069,true);
      }
    }
  }
  const sun=6.933;
  kit.hoop(green,0,sun,0,.683);kit.hoop(edge,0,sun,0,.548);
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    kit.rod(i%2?patina:edge,[0,sun,0],[.542*Math.cos(a),sun+.542*Math.sin(a),0],i%2?.032:.047,true);
  }
  kit.bead('#b3bf85',0,sun,0,.19,.19,.13);
  solid(0,.61,.122,sun-.78,sun+.78,'roof');
  kit.mesh(group);inscription(group);
}

function ludwigsFountain(root,ground,origin,store){
  const X=-145.5,Z=276.7,Y=ground(X,Z),group=new T.Group(),kit=miniature();
  group.name="Ludwig's Fountain";group.position.set(X,Y,Z);root.add(group);
  // The broad stone coping is a real low seat. The water stays lower than
  // the rim. Use a small number of colliders, independent of render detail.
  const sectors=72;
  for(let i=0;i<sectors;i++){
    const a=i*tau/sectors,x=Math.sin(a),z=Math.cos(a);
    function slab(r,w,y,h,col,gap=0){
      kit.box(col,x*r,y,z*r,(r+w*.5)*2*Math.tan(pi/sectors)-gap,h,w,0,a);
    }
    slab(3.83,.369,.069,.65,granite);
    slab(3.83,.436,.317,.105,shadow);
    slab(3.83,.556,.416,.145,i%4===0?light:'#d6c8b7',.009);
    slab(4.23,.302,.08,.067,i%2?'#957a66':'#aa8a6d');
    if(i%3===0){
      const b=a+tau/sectors;
      store.add(box(origin.x+X+Math.sin(b)*3.83,origin.z+Z+Math.cos(b)*3.83,
        .536,.279,b,origin.y+Y-.23,origin.y+Y+.489,'thing'));
    }
  }
  store.add(round(origin.x+X,origin.z+Z,3.6,origin.y+Y-.15,origin.y+Y+.252,'thing'));
  const surface=new T.CircleGeometry(3.695,72);
  surface.rotateX(-pi/2);
  const pool=new T.MeshLambertMaterial({color:'#48a99f'}),clock={value:0};
  pool.onBeforeCompile=shader=>{
    shader.uniforms.mistTime=clock;
    shader.vertexShader='varying vec2 poolXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npoolXZ=position.xz;');
    shader.fragmentShader='varying vec2 poolXZ; uniform float mistTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float r=length(poolXZ);
      float wave=sin(17.0*r-6.0*mistTime+.52*sin(9.0*poolXZ.x+mistTime));
      float glint=sin(11.0*poolXZ.y-2.0*mistTime)*sin(6.0*poolXZ.x+3.0*mistTime);
      diffuseColor.rgb*=.87+.1*wave+.22*glint;
      diffuseColor.rgb+=vec3(.46,.65,.69)*smoothstep(1.21,1.98,wave+glint);
    `);
  };
  const water=new T.Mesh(surface,pool);water.position.y=.252;
  water.onBeforeRender=()=>{clock.value=(performance.now()*.001)%1024};
  group.add(water);
  // Each nozzle emits a small core and a fan of droplets on ballistic
  // arcs, advanced in the vertex shader only when the fountain is visible.
  const drop=new T.IcosahedronGeometry(.043,0),flight=[];
  const jets=new T.InstancedMesh(drop,new T.MeshLambertMaterial({color:'#e0fbff'}),9*15);
  const frame=new T.Matrix4();
  for(let i=0;i<9;i++){
    const a=i*pi/4,x=i?1.13*Math.sin(a):0,z=i?1.13*Math.cos(a):0,h=i?.8:1.54;
    kit.rod('#a2d9e3',[x,.253,z],[x,.26+h*.76,z],i?.068:.119,true);
    kit.hoop('#e0fbff',x,.269,z,i?.196:.354,pi/2);
    for(let j=0;j<15;j++){
      const t=j*2.4+a,r=.18+(j%6)*.047;
      jets.setMatrixAt(i*15+j,frame.makeTranslation(x,.263,z));
      flight.push(r*Math.cos(t),h*(.706+j%5*.062),r*Math.sin(t),(j*.38197+i*.137)%1);
    }
  }
  kit.mesh(group);
  drop.setAttribute('flight',new T.InstancedBufferAttribute(new Float32Array(flight),4));
  jets.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2.1);
  group.add(jets);
  jets.material.onBeforeCompile=shader=>{
    shader.uniforms.mistTime=clock;
    shader.vertexShader='attribute vec4 flight; uniform float mistTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float t=fract(mistTime*sqrt(1.22625/flight.y)+flight.w);
      transformed.xz+=flight.xz*t;
      transformed.y+=flight.y*4.0*t*(1.0-t);
    `);
  };
}

export function sproulLandmarks(root,ground,origin,store){
  satherGate(root,ground,origin,store);
  goldenBear(root,ground,origin,store);
  ludwigsFountain(root,ground,origin,store);
}
