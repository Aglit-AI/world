import * as T from 'three';
// ICRS degrees, distance estimate (pc), type, mass in solar units for
// black holes. Their reference radius is 2GM/c², not a measured shadow.
export const objects=[
 ['Sagittarius A*',266.41683,-29.00781,8277,'hole',4.30e6],
 ['M87*',187.70593,12.39112,16.8e6,'hole',6.5e9,'M87'],
 ['Cygnus X-1',299.59032,35.2016,2220,'hole',21.2],
 ['Crab Pulsar',83.63322,22.01446,2000,'pulsar'],
 ['Vela Pulsar',128.8359,-45.1764,287,'pulsar'],
 ['Sirius B',101.2872,-16.7161,2.637,'whiteDwarf']
];
export function remnant(body){
  const group=new T.Group(),hole=body.type==='hole';
  const core=new T.Mesh(new T.SphereGeometry(1,72,48),new T.MeshBasicMaterial({color:hole?0x02010b:0xeeffff}));
  group.add(core);
  if(hole){
    // An illustrative accretion flow. No assumed spin or ray-traced metric.
    const disc=new T.Mesh(new T.RingGeometry(1.38,4.6,160,8),new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,
      vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 p;
        void main(){
          float r=length(p), a=atan(p.y,p.x);
          float bands=.72+.19*sin(r*48.+3.*a)+.09*sin(90.*r-4.*a);
          vec3 c=mix(vec3(1.,.91,.61),vec3(.92,.24,.16),smoothstep(1.4,3.8,r));
          gl_FragColor=vec4(c,bands*(1.-smoothstep(1.5,4.6,r))*(.78+.22*cos(a)));
        }`
    }));
    disc.rotation.set(1.29,.26,-.32);group.add(disc);
  }
  const rim=new T.Mesh(new T.SphereGeometry(1.32,64,36),new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{tint:{value:new T.Color(hole?0xffbc65:0x80caff)}},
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
