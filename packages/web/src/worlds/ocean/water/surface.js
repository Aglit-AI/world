import {waveGLSL} from './swell.js';
// A shared horizon for swimming and flight. The water patch follows the
// camera, but waves and reflections stay in world coordinates.
export function surfaceView(T,scene){
  const uniforms={clock:{value:0},center:{value:new T.Vector2()},speed:{value:0},tint:{value:new T.Color(0x086f91)}};
  const sea=new T.Mesh(new T.PlaneGeometry(2,2,64,64).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec3 point;
      uniform float clock;
      ${waveGLSL}
      void main(){vec2 p=position.xz;
        vec2 local=80.*p+1520.*pow(abs(p),vec2(6.))*sign(p);
        point=modelMatrix[3].xyz+vec3(local.x,0.,local.y);
        point.y+=swellY(point.xz,clock);gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
    fragmentShader:`varying vec3 point;
      uniform float clock,speed;
      uniform vec2 center;
      uniform vec3 tint;
      void main(){
        vec2 p=point.xz;
        float d=length(p-center);
        float w=sin(p.x*2.1+p.y*3.+clock*1.6)+sin(p.y*5.-clock+p.x*.9)+cos(p.x*5.+p.y*4.+clock);
        float ripples=sin(17.*d-clock*5.)*exp(-1.35*d)*(.15+speed*.6);
        vec3 e=normalize(cameraPosition-point);
        float gleam=pow(max(0.,dot(reflect(-e,normalize(normalize(cross(dFdx(point),dFdy(point)))+vec3(.065*w,0.,.085*cos(w+p.y*6.)))),normalize(vec3(.28,.35,-.92)))),45.);
        vec3 color=mix(tint,vec3(.52,.81,.93),pow(1.-abs(e.y),3.));
        color+=vec3(.035,.09,.085)*(w*.28+ripples)*exp(-d*.038)+vec3(1.,.94,.79)*gleam*.6;
        color+=vec3(.48,.78,.8)*smoothstep(.24,.61,ripples);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }));
  sea.frustumCulled=false;scene.add(sea);
  const sky=new T.Color(0x93d7f4);
  return {sea,sky,update(x,z,time,speed){
    sea.position.set(Math.round(x/5)*5,0,Math.round(z/5)*5);
    uniforms.center.value.set(x,z);uniforms.clock.value=time;uniforms.speed.value=speed;
  }};
}

// Borrow the selected hero's rig. Never clone its skeleton or free its materials.
export function swimmer(scene,h){
  if(!h?.root||!h.setAnim||!h.update)throw Error('Player model unavailable');
  const root=h.root,parent=root.parent,position=root.position.clone(),rotation=root.quaternion.clone();
  const visible=root.visible,anim=h.anim,tilt=h.rig.rotation.clone(),motion={...h.motion};
  scene.add(root);
  h.rig.rotation.set(0,0,0);
  return {
    update(mode,x,y,z,yaw,time,dt,pace){
      root.visible=mode!=='dive';
      if(!root.visible)return;
      const flying=mode==='fly';
      root.position.set(x,y+.046*Math.sin(time*2.5),z);
      root.rotation.set(0,yaw+Math.PI,0);
      h.setAnim(flying?'glide':'swim');
      h.motion.fwd=pace*2;h.motion.up=h.motion.turn=0;
      h.update(dt,pace);
    },
    release(){
      root.removeFromParent();parent?.add(root);
      root.position.copy(position);root.quaternion.copy(rotation);root.visible=visible;
      h.rig.rotation.copy(tilt);Object.assign(h.motion,motion);h.setAnim(anim||'idle');
    }
  };
}
