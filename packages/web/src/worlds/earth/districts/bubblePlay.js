// Pocket bubble wand. The soap film is drawn on camera-facing discs using
// spherical normals, so each glint follows the camera without a texture.
import * as T from 'three';
import {G,emit} from '../../../core.js';
import {locale,number,t} from '../../../i18n.js';
import {miniature} from './miniatures.js';

const say=(key,en,es)=>t('bubbles.'+key,locale.startsWith('es')?es:en);
const label=say('wand','Bubble wand','Varita de burbujas');
const blow=say('blow','Blow','Soplar');
const gold=say('gold','★ Gold puff','★ Soplo de oro');
const tip=say('tip','Walk through bubbles to pop them. Blow on gold for a rainbow burst.','Camina entre las burbujas para explotarlas. Sopla en dorado para crear un arcoíris.');
const goal=say('goal','Five gold puffs!','¡Cinco soplos de oro!');
const tau=2*Math.PI,capacity=32;
function film(){
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 disc;
      varying float tint;
      void main(){
        disc=position.xy;
        vec4 centre=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        centre.xy+=disc*length(instanceMatrix[0].xyz);
        tint=instanceMatrix[1].y;
        gl_Position=projectionMatrix*centre;
      }`,
    fragmentShader:`
      varying vec2 disc;
      varying float tint;
      void main(){
        float rr=dot(disc,disc);
        if(rr>1.)discard;
        float z=sqrt(max(0.,1.-rr));
        float rim=1.-smoothstep(.05,.5,z);
        float bands=6.*z+3.*disc.y+1.7*disc.x+tint;
        vec3 hue=.55+.45*cos(vec3(bands)+vec3(0.,2.1,4.2));
        float glint=1.-smoothstep(.07,.21,length((disc-vec2(-.43,.59))*vec2(.83,1.4)));
        glint+=1.-smoothstep(.02,.075,length(disc-vec2(-.16,.77)));
        float crescent=smoothstep(.5,.91,-disc.y)*(1.-smoothstep(.03,.11,abs(z-.49)));
        vec3 c=mix(hue,vec3(1.),clamp(glint+.6*crescent+.32*rim,0.,1.));
        gl_FragColor=vec4(c,clamp(.105+rim*.76+glint+.5*crescent,0.,1.));
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2),material,capacity);
  mesh.frustumCulled=false;mesh.count=0;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return mesh;
}
function makeArt(){
  const group=new T.Group(),wand=new T.Group(),kit=miniature();
  group.name='Pocket bubbles';group.add(wand);
  kit.rod('#174d67',[0,-.10,0],[0,.29,0],.021);
  kit.rod('#20d8c2',[0,.10,0],[0,.26,0],.029);
  kit.bead('#ffd87a',0,-.11,0,.037);
  for(let i=0;i<3;i++)kit.hoop('#ffcc6d',0,.12+.055*i,0,.03,Math.PI/2);
  kit.mesh(wand);
  const ring=new T.Mesh(new T.TorusGeometry(.15,.018,7,30),new T.MeshBasicMaterial({color:0x6dffde}));
  ring.position.y=.42;wand.add(ring);
  const bubbles=film(),sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),96);
  sparks.count=0;sparks.frustumCulled=false;sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(bubbles,sparks);
  return {group,wand,ring,bubbles,sparks};
}

export function bubblePlay(root,origin,ground,frame){
  const pool=Array.from({length:capacity-1},()=>({life:0}));
  const drops=Array.from({length:96},()=>({life:0}));
  const mat=new T.Matrix4(),point=new T.Vector3(),shade=new T.Color();
  let art=null,clock=0,phase=0,chain=0,popped=0,next=0,spark=0,ready=false,stamp=-1;
  const post={id:'pocket_bubbles',kind:'sport',label,auto:false,radius:0,enabled:false,prompt:blow,use};
  function clear(){
    post.enabled=false;
    if(G.focus===post)G.focus=null;
    const i=G.interactables.indexOf(post);if(i>=0)G.interactables.splice(i,1);
    if(!art)return;
    art.group.removeFromParent();
    art.group.traverse(m=>{
      if(!m.isMesh)return;
      if(m.isInstancedMesh)m.dispose();
      m.geometry.dispose();m.material.dispose();
    });
    art=null;
    for(const p of pool)p.life=0;
    for(const p of drops)p.life=0;
  }
  function pose(x,z){
    const p=G.player,yaw=p.yaw,y=p.pos.y-origin.y;
    const hand=p.hum?.handL;
    if(hand?.parent)root.worldToLocal(hand.getWorldPosition(point));
    if(!hand?.parent||Math.hypot(point.x-x,point.z-z)>1.55||point.y<y+.2||point.y>y+2.2)
      point.set(x+.36*Math.cos(yaw),y+.93,z-.36*Math.sin(yaw));
    art.wand.position.copy(point);
    art.wand.rotation.set(.28,yaw,-.48+.08*Math.sin(clock*3),'YXZ');
    point.set(0,.42,0).applyQuaternion(art.wand.quaternion).add(art.wand.position);
  }
  function puff(count,bonus){
    for(let i=0;i<count;i++){
      const p=pool[next++%pool.length],angle=G.player.yaw+((i+.5)/count-.5)*(bonus?2.7:1.25);
      const speed=1.15+Math.random()*1.45;
      p.x=point.x;p.y=point.y;p.z=point.z;
      p.vx=speed*Math.sin(angle);p.vz=speed*Math.cos(angle);
      p.vy=.12+Math.random()*.37;
      p.radius=(bonus ? .16 : .09)+Math.random()*.14;
      p.life=4+Math.random()*1.6;p.age=0;p.color=i*tau/count;
    }
  }
  function burst(p){
    for(let i=0;i<8;i++){
      const s=drops[spark++%drops.length],angle=i*tau/8;
      s.x=p.x;s.y=p.y;s.z=p.z;s.life=.42;s.hue=i/8;
      s.vx=1.34*Math.sin(angle);s.vz=1.34*Math.cos(angle);s.vy=.9+(i%3)*.62;
    }
  }
  function use(){
    if(!art||!post.enabled||G.mode!=='play'||G.uiHold||phase<.23)return false;
    if(ready){
      chain++;
      if(chain===5){emit('toast',{kind:'reward',text:goal});chain=0}
      burst(point);
    }else chain=0;
    puff(ready?12:5,ready);
    phase=0;ready=false;return true;
  }
  function start(){
    clear();
    const p=G.player;
    if(!p?.pos||p.seat||p.ride||p.deck||p.climb?.on||p.state!=='ground')return false;
    art=makeArt();root.add(art.group);
    clock=phase=chain=popped=next=spark=0;ready=false;stamp=-1;
    G.interactables.push(post);
    pose(p.pos.x-origin.x,p.pos.z-origin.z);puff(6,false);
    emit('toast',{kind:'info',text:tip});
    return true;
  }
  function update(x,z,inside){
    if(!art)return;
    const p=G.player;
    if(inside||p.seat||p.ride||p.deck||p.climb?.on||p.state==='swim'||p.state==='fly'||G.sys.real?.arrivalPending){clear();return}
    post.enabled=G.mode==='play'&&!G.uiHold&&p.state==='ground'&&!p.action;
    if(!post.enabled&&G.focus===post)G.focus=null;
    art.group.visible=!p.action;
    if(G.mode!=='play'||G.uiHold)return;
    const dt=Math.max(0,Math.min(.08,G.time.dt));
    clock+=dt;
    pose(x,z);
    if(!G.interactables.includes(post))G.interactables.push(post);
    post.x=p.pos.x;post.y=p.pos.y;post.z=p.pos.z;
    const period=2.2-.14*chain;
    phase=(phase+dt)%period;
    const beat=phase/period;
    ready=beat>=.64&&beat<.88;
    const key=popped*10+chain*2+Number(ready);
    if(stamp!==key){
      stamp=key;
      post.prompt=(ready?gold:blow)+' · '+number(popped)+'  ★ '+number(chain)+'/5';
    }
    art.ring.material.color.setHex(ready?0xffbf32:0x6dffde);
    art.ring.scale.setScalar(ready?1.17:1);
    const {bubbles,sparks}=art;
    bubbles.count=0;sparks.count=0;
    // Column 0 carries radius. Column 1 carries the phase of the film bands.
    const r=.029+.11*Math.sin(beat*Math.PI);
    mat.makeScale(r,ready?4:clock,r);mat.setPosition(point);
    bubbles.setMatrixAt(bubbles.count++,mat);
    for(const b of pool){
      if(b.life<=0)continue;
      b.age+=dt;b.life-=dt;
      b.x+=(b.vx+.21*Math.sin(clock+b.color))*dt;
      b.z+=(b.vz+.22*Math.cos(clock*.75+b.color))*dt;
      b.y+=(b.vy+.075*Math.sin(b.age*4+b.color))*dt;
      const drag=Math.exp(-1.04*dt);b.vx*=drag;b.vz*=drag;
      if(b.life<=0)continue;
      if(b.age>.44&&Math.hypot(b.x-x,b.z-z)<.48+b.radius&&
          Math.abs(b.y-p.pos.y+origin.y-1)<1+b.radius){
        popped++;b.life=0;burst(b);continue;
      }
      const radius=b.radius*Math.min(1,b.life*3,b.age*5);
      mat.makeScale(radius,b.color+clock*.69,radius);mat.setPosition(b.x,b.y,b.z);
      bubbles.setMatrixAt(bubbles.count++,mat);
    }
    for(const s of drops){
      if(s.life<=0)continue;
      s.life-=dt;if(s.life<=0)continue;
      s.vy-=6.5*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
      mat.makeScale(.06*s.life,.17*s.life,.06*s.life);mat.setPosition(s.x,s.y,s.z);
      sparks.setColorAt(sparks.count,shade.setHSL(s.hue,.92,.74));sparks.setMatrixAt(sparks.count++,mat);
    }
    bubbles.instanceMatrix.needsUpdate=true;
    if(sparks.count){sparks.instanceMatrix.needsUpdate=true;sparks.instanceColor.needsUpdate=true}
  }
  return {start,clear,update,get active(){return !!art}};
}
