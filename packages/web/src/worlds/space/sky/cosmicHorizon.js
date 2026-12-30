import * as T from 'three';
import {emit} from '../../../core.js';
import {t} from '../../../i18n.js';

// An illustrated light front, not an object in the orbital simulation.
// One transparent pass, behind the travel effects. No images or particle pool.
export function cosmicHorizon(scene){
  const time={value:0},alpha={value:0},aspect={value:1},axis={value:new T.Vector3()};
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inverse=new T.Quaternion();
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:true,
    uniforms:{time,alpha,aspect,axis},
    vertexShader:`
      varying vec2 point;
      void main(){
        point=position.xy;
        gl_Position=vec4(point,.99999,1.);
      }`,
    fragmentShader:`
      varying vec2 point;
      uniform float time,alpha,aspect;
      uniform vec3 axis;
      float hash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      void main(){
        vec2 p=point*vec2(aspect,1.);
        p-=.33*axis.xy;
        float t=time*.22;
        float x=p.x,y=p.y-.21+.17*x*x;
        float arc=y-.022*sin(5.*x+t);
        float a=abs(arc);
        float ripple=.5+.5*sin(x*16.+sin(x*26.-t)+4.*t);
        float fold=.5+.5*sin(x*24.+sin(x*7.+t)*3.+arc*2.-t);
        float lace=.5+.5*sin(x*137.+sin(x*41.-t)*3.+arc*6.+t);
        vec3 amber=vec3(1.,.64,.24);
        vec3 ion=mix(vec3(.055,.63,.79),vec3(.58,.26,.86),smoothstep(-.4,.55,x+.13*sin(t)));
        vec3 c=vec3(.055,.073,.19)*exp(-a*1.7);
        c+=ion*(.38+.19*ripple+.25*fold+.18*lace)*exp(-a*(4.+3.*fold));
        c+=amber*(.55*exp(-a*21.)+.8*exp(-a*150.));
        c+=vec3(1.,.97,.84)*(1.-smoothstep(.001,.005,a));
        for(int i=1;i<=4;i++){
          float k=float(i);
          float thread=abs(arc-.048*k*sin(3.8*x+.75*k+t*.5)-.014*sin(11.*x+2.*k+t));
          c+=mix(amber,ion,k*.18)*(.62-.09*k)*(1.-smoothstep(.0005,.004,thread));
        }
        vec2 grid=vec2(x*24.,arc*17.-time*.34);
        vec2 cell=floor(grid);
        float h=hash(cell);
        vec2 q=abs(fract(grid)-.23-.54*vec2(h,hash(cell+6.5)));
        float star=exp(-length(q)*29.)+.56*exp(-min(q.x,q.y)*97.-max(q.x,q.y)*7.);
        c+=vec3(1.,.89,.6)*star*step(.69,h)*(.7+.3*sin(time+41.*h))*exp(-a*2.5);
        float strength=alpha*(.54-.46*axis.z);
        gl_FragColor=vec4(c,strength);
        #include <colorspace_fragment>
      }`
  });
  const veil=new T.Mesh(new T.PlaneGeometry(2,2),material);
  veil.frustumCulled=false;veil.renderOrder=-95;
  scene.add(veil);
  let entered=false;
  return (observer,camera,fraction,dt,playing)=>{
    veil.visible=fraction>.94;
    if(fraction<.97)entered=false;
    if(!veil.visible)return;
    if(!quiet)time.value+=dt;
    aspect.value=camera.aspect;
    axis.value.copy(observer).normalize().applyQuaternion(inverse.copy(camera.quaternion).invert());
    alpha.value=T.MathUtils.smoothstep(fraction,.94,1)*.92;
    if(playing&&!entered&&fraction>=.997){
      entered=true;
      emit('area:entered',{id:'space:horizon',name:t('space.edge','End of the Universe'),
        subtitle:t('space.edgePoem','Beyond this horizon, the universe expands. Its light has yet to reach us.'),first:true});
    }
  };
}
