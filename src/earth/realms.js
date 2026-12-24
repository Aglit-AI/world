// Scenery streams separately from the pure terrain so remote simulation and
// map sampling never allocate a renderer, meshes or materials.
import * as T from 'three';
import { G } from '../core.js';

const palettes = {
  skyisland: ['#f5e1d1','#265fce','#fff2bb','#bc7952'],
  volcano: ['#ff9245','#501638','#ffc655','#492638'],
  underwater: ['#53e8d4','#052863','#9cfff7','#fa6785'],
  space: ['#4a387f','#070c28','#bbebff','#8a86ad'],
  galaxy: ['#7d326f','#0a1239','#49ffe3','#384160'],
};
const tau=Math.PI*2;
function skyOf(id,edge,zenith) {
  const uniforms={ edge:{ value:new T.Color(edge) }, zenith:{ value:new T.Color(zenith) }, time:{ value:0 }, blend:{ value:0 } };
  const material=new T.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:T.BackSide,
    defines:{ SKYLAND:id==='skyisland'?1:0, REEF:id==='underwater'?1:0, SPACE:id==='space'||id==='galaxy'?1:0 },
    vertexShader:`varying vec3 dir;
      void main(){ dir=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position.z=gl_Position.w*.999998; }`,
    fragmentShader:`varying vec3 dir; uniform vec3 edge,zenith; uniform float time,blend;
      void main(){
        vec3 d=normalize(dir);
        vec3 col=mix(edge,zenith,smoothstep(-.25,.65,d.y));
        #if SKYLAND
          vec2 p=d.xz/(.18+abs(d.y))*3.2;
          float veil=sin(p.x+.06*time)+.8*cos(p.y*1.3)+.38*sin(p.y*4.+p.x*.65+.2*time);
          col=mix(col,vec3(1.,.96,.92),smoothstep(.66,1.84,veil)*(.6-.38*d.y));
        #elif REEF
          vec2 p=d.xz*18.;
          float ripple=sin(p.x+time+cos(p.y*.6))+cos(p.y-time*.65+sin(p.x*.7));
          col=mix(zenith,edge,smoothstep(-.45,1.,d.y));
          col+=vec3(.18,.34,.31)*smoothstep(.88,1.,abs(ripple*.5))*max(0.,d.y);
          col+=vec3(.02,.13,.16)*pow(abs(sin(d.x*16.+d.z*7.+time*.19)),12.);
        #elif SPACE
          vec2 p=d.xz/(1.25+d.y)*135.;
          float star=fract(sin(dot(floor(p),vec2(12.83,56.87)))*4953.457);
          col+=vec3(.94,.93,1.)*step(.961,star)*(1.-smoothstep(.03,.19,length(fract(p)-.5)));
          col+=vec3(.12,.05,.22)*exp(-abs(d.y-d.x*.44-.5)*12.);
          vec2 q=(d.xy-vec2(.37,.42));
          q.y-=q.x*.27;
          if(d.z<0.){
            float r=length(q), ring=length(q*vec2(1.,4.));
            if(r<.16) col=mix(vec3(.15,.09,.31),vec3(.97,.59,.31),.45+q.y*2.7+.1*sin(200.*q.y));
            if((q.y<0.||r>.16)&&ring>.2&&ring<.31) col+=vec3(.48,.34,.31)*(.72+.25*cos(ring*310.));
          }
        #else
          col+=vec3(.6,.23,.04)*exp(-abs(d.y)*5.);
        #endif
        gl_FragColor=vec4(col,blend);
        #include <colorspace_fragment>
      }`,
  });
  const sky=new T.Mesh(new T.SphereGeometry(10,24,16),material);
  sky.renderOrder=-900; sky.frustumCulled=false;
  return sky;
}

function build(ctx,q) {
  const root=new T.Group(), group=new T.Group(), blockers=[];
  const [edge,zenith,glow,base]=palettes[q.id], sky=skyOf(q.id,edge,zenith);
  root.add(sky,group); group.position.set(q.x,0,q.z);
  // Batch repeated details into a few draw calls per land.
  const batches=new Map(), obj=new T.Object3D();
  function part(kind,c,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const key=kind+(c===glow?'lit':'');
    if(!batches.has(key)) batches.set(key,{kind,lit:c===glow,rows:[]});
    obj.position.set(x,y,z); obj.rotation.set(rx,ry,rz,'YXZ'); obj.scale.set(w,h,d); obj.updateMatrix();
    batches.get(key).rows.push([obj.matrix.clone(),new T.Color(c)]);
  }
  function block(x,z,r) { blockers.push(G.sys.world.addObstacle({x:q.x+x,z:q.z+z,r})); }
  for(let i=1;i<24;i++) {
    const a=i*tau/24, r=88+15*(i%4), x=Math.sin(a)*r,z=Math.cos(a)*r,y=q.height(x,z);
    // Keep reefs, vents and parked mechs out of the homes and their doorways.
    if (Math.hypot(x-q.gate.u,z-q.gate.v)<36) continue;
    const h=10+(i*11%19);
    if(q.id==='skyisland') {
      if (i%4===0) {
        const hoop=9+i*0.18;
        part('ring',base,x,y+18,z,hoop,hoop,hoop,0,a);
        part('ring',glow,x,y+18,z,hoop-1,hoop-1,hoop-1,0,a);
        for (let j=-2;j<=2;j++) {
          const dx=j*2.7, span=Math.sqrt(hoop*hoop-dx*dx);
          part('box',glow,x+dx*Math.cos(a),y+18,z-dx*Math.sin(a),0.09,span*2,0.09);
        }
        part('spire',base,x,y+3,z,1.6,12,1.6);
        block(x,z,1.6);
      }
      const ox=214*Math.sin(a), oz=214*Math.cos(a), level=106+10*(i%6);
      part('spire','#9587be',ox,level,oz,12,29,12,Math.PI,0);
      part('orb','#89d8a6',ox,level+14,oz,13,3,13);
      for(let j=-1;j<=1;j++) part('orb','#fff5ef',ox+9*j,level-12+j*3,oz,16,7,11);
    } else if(q.id==='volcano') {
      part('spire',base,x,y+h/2-4,z,8,h+8,8,0,a,0.07);
      part('spire',glow,x,y+h-1,z,4,4,4);
      for(let j=0;j<4;j++) part('orb',glow,x+Math.sin(j+i)*3,y+h+7*j+3,z,1,1,1);
      block(x,z,6);
    } else if(q.id==='underwater') {
      part('spire',base,x,y+h*.36-2,z,2,h*.76+5,2);
      for(let j=-2;j<=2;j++) {
        const dx=j*4, top=y+h*.6+6-Math.abs(j)*2;
        part('spire',i%2?base:'#9254b3',x+dx/2,top-5,z,1.5,14,1.5,0,0,-j*.35);
        part('orb',glow,x+dx,top+1,z,1.7,1.6,1.7);
      }
      block(x,z,2);
      for(let j=0;j<4;j++) {
        const u=x+j*3, v=y+42+5*Math.sin(i+j);
        part('orb',i%2?'#f6a74f':'#4f94d8',u,v,z+j*6,5,1.8,1.3);
        part('spire',glow,u+5,v,z+j*6,2.4,3,0.75,0,0,Math.PI/2);
      }
    } else if(q.id==='space') {
      part('rock',base,x,y+39,z,h*.6,h*.48,h*.54,a,a);
      part('ring',glow,x,y+39,z,h,h,h,1.05,a);
      for(let j=0;j<4;j++) part('rock','#988ece',x+Math.cos(j)*20,y+27+4*j,z+Math.sin(j)*20,3,3,4,j,a);
    } else {
      // Legged hangars with a visor, lit armour seams and shoulder cannons.
      const rig=(u,v,w,c,sx,sy,sz)=>part('box',c,x+u*Math.cos(a)+w*Math.sin(a),y+v,z-u*Math.sin(a)+w*Math.cos(a),sx,sy,sz,0,a);
      for(const side of [-1,1]) {
        rig(side*3,5,0,base,4,16,5); rig(side*3,2,-2,base,5,5,9);
        rig(side*8,17,0,'#71388d',4,9,7); rig(side*8,18,-6,base,3,3,8);
        rig(side*8,18,-10,glow,2,2,.3);
      }
      rig(0,15,0,base,12,11,9); rig(0,23,0,'#9699b8',7,6,6);
      rig(0,23,-3.2,glow,6,1.1,.6); rig(0,15,-4.6,glow,2.8,2.8,.4);
      block(x,z,8);
    }
  }
  for(const {kind,lit,rows} of batches.values()){
    const geo=kind==='orb'?new T.SphereGeometry(1,10,7):kind==='spire'?new T.CylinderGeometry(.55,1,1,7):
      kind==='rock'?new T.DodecahedronGeometry(1):kind==='ring'?new T.TorusGeometry(1,.014,4,32):new T.BoxGeometry();
    const mat=lit ? new T.MeshBasicMaterial({fog:false}) : new T.MeshLambertMaterial({emissive:new T.Color(zenith).multiplyScalar(.42)});
    const mesh=new T.InstancedMesh(geo,mat,rows.length);
    rows.forEach(([m,c],i)=>{ mesh.setMatrixAt(i,m); mesh.setColorAt(i,c); });
    group.add(mesh);
  }
  ctx.scene.add(root);
  return { sky, free() {
    blockers.forEach(h=>G.sys.world.removeObstacle(h));
    root.removeFromParent();
    root.traverse(o=>{ if(o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); o.material?.dispose(); });
  } };
}

export function createRealm() {
  let ctx, plot, scene;
  return {
    init(c,q) { ctx=c; plot=q; },
    update(dt,p,night,ground) {
      const d=Math.hypot(plot.x-p.x,plot.z-p.z);
      if (!ground || d>460) { scene?.free(); scene=null; return; }
      if (!scene && d<390) scene=build(ctx,plot);
      if (!scene) return;
      const u=scene.sky.material.uniforms;
      u.time.value+=dt; u.blend.value=Math.max(0,Math.min(1,(260-d)/65));
      scene.sky.visible=u.blend.value>0;
    },
  };
}
