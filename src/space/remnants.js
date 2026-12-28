import {gaiaHoles} from './gaiaHoles.js';
import {t,number} from '../i18n.js';
import * as T from 'three';
// ICRS degrees, distance estimate (pc), type, mass in solar units for
// black holes. Their reference radius is 2GM/c², not a measured shadow.
export const objects=[
 ['Sagittarius A*',266.41683,-29.00781,8277,'hole',4.30e6],
 ['M87*',187.70593,12.39112,16.8e6,'hole',6.5e9,'M87'],
 ['Cygnus X-1',299.59032,35.2016,2220,'hole',21.2],
 ['Crab Pulsar',83.63322,22.01446,2000,'pulsar'],
 ['Vela Pulsar',128.8359,-45.1764,287,'pulsar'],
 ['Sirius B',101.2872,-16.7161,2.637,'whiteDwarf'],
 ...gaiaHoles
];
export function remnantGuide(b,factor){
  if(b.type==='pulsar')return {description:t('hole.pulsar','A spinning neutron star sweeps beams of radiation across space. From Earth, each pass looks like a pulse. The beams and size here are illustrative.')};
  if(b.type==='whiteDwarf')return {description:t('hole.dwarf','This is the exposed core of a star. A white dwarf packs a star’s worth of matter into a sphere about the size of Earth.')};
  const kind=b.candidate?t('hole.candidate','Black hole candidate'):t('space.hole','Black hole');
  const orbit=b.binaryPeriod?' · '+t('hole.binary','Binary orbit ≈ {days} days',{days:number(b.binaryPeriod)}):'';
  return {description:kind+' · ≈ '+number(b.mass)+' M☉'+orbit+'\n'+
    t('hole.explain','For every second you hover here, about {rate} seconds pass far away.',{rate:number(factor,{maximumFractionDigits:4})}),
    range:t('hole.ideal','This clock assumes a nonrotating black hole and a stationary observer. The glow is illustrative.')};
}
export function remnant(body){
  const group=new T.Group(),hole=body.type==='hole';
  const core=new T.Mesh(new T.SphereGeometry(1,72,48),new T.MeshBasicMaterial({color:hole?0x02010b:0xeeffff}));
  group.add(core);
  if(hole&&!body.binaryPeriod){
    // An illustrative accretion flow. No assumed spin or ray-traced metric.
    const disc=new T.Mesh(new T.RingGeometry(1.38,4.6,160,8),new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:{value:0}},
      vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 p;uniform float time;
        void main(){
          float r=length(p), theta=atan(p.y,p.x);
          float a=theta-time/pow(r,1.5);
          float flow=sin(r*7.+2.*a+.68*sin(a*3.-r*2.));
          float bands=.76+.12*flow+.09*sin(r*31.+3.*a+flow)+.04*sin(90.*r-4.*a);
          vec3 c=mix(vec3(1.,.91,.61),vec3(.92,.24,.16),smoothstep(1.4,3.8,r));
          gl_FragColor=vec4(c,bands*(1.-smoothstep(1.5,4.6,r))*(.78+.22*cos(theta)));
        }`
    }));
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      disc.onBeforeRender=()=>{disc.material.uniforms.time.value=performance.now()*.0007;};
    disc.rotation.set(1.29,.26,-.32);group.add(disc);
  }
  const rim=new T.Mesh(new T.SphereGeometry(1.32,64,36),new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{tint:{value:new T.Color(body.binaryPeriod?0x625794:hole?0xffbc65:0x80caff)}},
    vertexShader:'varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);d=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying float d;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,pow(d,4.)*5.);}'
  }));
  group.add(rim);
  if(body.type==='pulsar')for(const sign of [-1,1]){
    const beam=new T.Mesh(new T.ConeGeometry(.44,4,24),new T.MeshBasicMaterial({color:0x80ddff,transparent:true,opacity:.42,depthWrite:false}));
    beam.position.y=sign*2.65;beam.rotation.z=sign>0?Math.PI:0;group.add(beam);
  }
  group.rotation.z=.37;
  return group;
}
