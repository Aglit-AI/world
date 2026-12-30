import {stellarClock} from './starSurface.js';
import {isNeutronStar,starDetail} from '../astronomy/stellarCatalog.js';
import {weather} from '../objects/planet.js';
import {gaiaHoles} from './gaiaHoles.js';
import {t,number} from '../../../i18n.js';
import * as T from 'three';
// ICRS degrees, distance estimate (pc), type, mass in solar units for
// black holes. Their reference radius is 2GM/c², not a measured shadow.
export const objects=[
 ['Sagittarius A*',266.41683,-29.00781,8277,'hole',4.30e6],
 ['M87*',187.70593,12.39112,16.8e6,'hole',6.5e9,'M87'],
 ['Cygnus X-1',299.59032,35.2016,2220,'hole',21.2],
 ['Crab Pulsar',83.63322,22.01446,2000,'pulsar'],
 ['Vela Pulsar',128.8359,-45.1764,287,'pulsar'],
 // Fermi 3PC J0437-4715 and NICER (2024), doi:10.3847/2041-8213/ad5a6f
 ['PSR J0437-4715',69.31623851,-47.2525325,156.98,'pulsar'],
 // McGill Magnetar Catalog, position, period and estimated distance (Tables 1, 2, 7).
 ['SGR 0418+5729',64.6411125,57.5396972,2000,'magnetar'],
 // HST parallax 123 (+11/-15) pc. doi:10.1088/0004-637X/724/1/669
 ['RX J1856.5-3754',284.146292,-37.908472,123,'neutron'],
 ...gaiaHoles
];
const facts={
  'Crab Pulsar':()=>[t('star.crab',"People saw its star explode in 1054. The core still turns about 30 times a second. In one blink, those beams can sweep past Earth several times."),
    'NASA · Hubble','https://science.nasa.gov/missions/hubble/the-crab-nebula/'],
  'Vela Pulsar':()=>[t('star.vela',"Vela spins about 11 times a second. When its beam sweeps past Earth, the Fermi telescope catches a pulse of gamma rays. Your eyes would miss the whole show."),
    'NASA · Fermi','https://science.nasa.gov/svs/vela-pulsar-in-gamma-rays/'],
  'PSR J0437-4715':()=>[t('star.fast',"One turn takes just 5.76 milliseconds. By the time you count to one, this star has spun about 174 times. A white dwarf keeps it company."),
    'NASA · NICER','https://arxiv.org/abs/2407.06789'],
  'SGR 0418+5729':()=>[t('star.sgr',"A burst of X-rays gave this star away. Its large-scale surface magnetic field is surprisingly weak for a magnetar. Stronger fields may hide inside."),
    'NASA · Chandra','https://chandra.harvard.edu/photo/2013/sgr0418/'],
  'RX J1856.5-3754':()=>[t('star.rx',"Its soft X-rays fade and brighten by only about 1%. Astronomers counted enough photons to pick out a pulse every 7.055 seconds."),
    'XMM-Newton · Tiengo & Mereghetti','https://arxiv.org/abs/astro-ph/0612501'],
  'Sirius B':()=>[t('star.siriusB',"About the size of Earth, Sirius B packs in roughly the mass of the Sun. It and Sirius A take about 50 years to orbit their shared center of mass."),
    'NASA · Hubble','https://science.nasa.gov/missions/hubble/astronomers-use-hubble-to-weigh-dog-stars-companion/'],
  'WD 1856+534':()=>[t('star.wd1856',"A planet about as wide as Jupiter circles this tiny stellar remnant every 34 hours. The planet is much bigger across than its star."),
    'NASA · Webb','https://science.nasa.gov/universe/exoplanets/nasas-webb-studies-how-planet-survived-death-of-its-star/']
};
export function remnantGuide(b,factor){
  if(isNeutronStar(b)||b.type==='whiteDwarf'){
    const [note,credit,url]=facts[b.id]?.()||[];
    const description=note||(b.type==='whiteDwarf'?t('star.fallbackDwarf',"This compact stellar core slowly cools over billions of years. A typical white dwarf is about the size of Earth."):
      t('star.fallbackPulsar',"A spinning neutron star can sweep a beam of radiation across Earth. We see a pulse each time the beam reaches us."));
    const range=b.type==='pulsar'?t('star.slow',"The beam sweep is slowed down. The colors, viewing angle and field lines are illustrative."):
      b.type==='magnetar'?t('star.spin',"One rotation takes about 9.08 seconds. The glowing loops trace an imagined magnetic field."):
      b.type==='neutron'?t('star.thermal',"The pulse period comes from X-ray observations. The colors and warm patches are simulated."):
      t('star.model',"The surface pattern and colors are illustrative. A white dwarf is the exposed core left after a star sheds its outer layers.");
    return {description,scientific:starDetail(b),range,credit,url};
  }
  const kind=b.candidate?t('hole.candidate','Black hole candidate'):t('space.hole','Black hole');
  const orbit=b.binaryPeriod?' · '+t('hole.binary','Binary orbit ≈ {days} days',{days:number(b.binaryPeriod)}):'';
  return {description:kind+' · ≈ '+number(b.mass)+' M☉'+orbit+'\n'+
    t('hole.explain','For every second you hover here, about {rate} seconds pass far away.',{rate:number(factor,{maximumFractionDigits:4})}),
    range:t('hole.ideal','This clock assumes a nonrotating black hole and a stationary observer. The glow is illustrative.')};
}
// Slow, illustrative sweep. Rotate the magnetic axis, caps and field
// ribbons together. The unit sphere remains the only solid component.
const spin=`
  uniform float clock;
  uniform float phase,spinRate;
  vec3 sweep(vec3 p){
    float a=spinRate*clock+phase;
    p.xy=mat2(.921061,.389418,-.389418,.921061)*p.xy;
    p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
    return p;
  }
`;
const glow={transparent:true,depthWrite:false,blending:T.AdditiveBlending};

// One batch for the two tapered beams and both lobes of a dipole.
// Strips run in three dimensions so the opaque star masks the far side.
function magneticField(uniforms,beams){
  const positions=[],params=[],indices=[];
  function strip(n,seed,jet,point){
    for(let i=0;i<=n;i++){
      const k=positions.length/3,t=i/n;
      for(const side of [-1,1]){
        positions.push(...point(t,side));
        params.push(t,side,seed,jet);
      }
      if(i)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  for(let j=0;j<24;j++){
    const seed=j*2.39996,max=1.35+.83*(j%5)/4;
    const base=Math.asin(Math.sqrt(.97/max));
    strip(36,seed,0,(t,side)=>{
      const theta=base+(Math.PI-2*base)*t,s=Math.sin(theta);
      const a=seed+.32*t,r=max*s*s+side*.035;
      return [r*s*Math.cos(a),r*Math.cos(theta),r*s*Math.sin(a)];
    });
  }
  if(beams)for(const sign of [-1,1])for(let j=0;j<12;j++){
    const a=j*Math.PI/12;
    strip(12,a,1,(t,side)=>{
      const r=side*(.14+.30*t);
      return [Math.cos(a)*r,sign*(.94+3.71*t),Math.sin(a)*r];
    });
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('strand',new T.Float32BufferAttribute(params,4));
  const mat=new T.ShaderMaterial({...glow,uniforms,side:T.DoubleSide,
    vertexShader:spin+`
      attribute vec4 strand;
      varying vec4 v;
      void main(){
        v=strand;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(sweep(position),1.);
      }`,
    fragmentShader:`
      uniform float clock;
      varying vec4 v;
      void main(){
        float flow=.72+.28*sin(19.*v.x+v.z-1.8*clock);
        float line=max(0.,1.-abs(v.y));
        float f=line*line;
        vec3 tint=mix(vec3(.41,.24,1.),vec3(.28,.94,1.),flow);
        float a=.48*f*f*flow;
        if(v.w>.5){
          a=.22*f*flow*(1.-smoothstep(.2,1.,v.x));
          tint=mix(vec3(.09,.46,1.),vec3(.86,1.,1.),f);
        }
        gl_FragColor=vec4(tint,a);
      }`});
  mat.forceSinglePass=true;
  return new T.Mesh(geo,mat);
}

function compactStar(body){
  const pulsar=body.type==='pulsar',magnetar=body.type==='magnetar',thermal=body.type==='neutron';
  const group=new T.Group();
  group.rotation.z=.37;
  // Slow fast beams for readability. Use the measured periods for
  // the slower rotators. No strobing at actual radio frequencies.
  const rate=magnetar?2*Math.PI/9.07838822:thermal?2*Math.PI/7.055:
    body.id==='PSR J0437-4715'?.95:body.id==='Crab Pulsar'?.56:.31;
  const uniforms={clock:stellarClock,spinRate:{value:rate},phase:{value:body.id==='Vela Pulsar'?2.1:0}};
  // Cool white dwarfs such as WD 1856+534 should not inherit
  // the blue-white palette of the much hotter Sirius B.
  const coolDwarf=body.type==='whiteDwarf'&&body.temperature+273.15<6000;
  const defines=pulsar?{PULSAR:1}:magnetar?{MAGNETAR:1}:thermal?{THERMAL:1}:coolDwarf?{COOL:1}:{};
  const vertexShader=spin+`
    varying vec3 point,viewRay,axis;
    void main(){
      point=position;
      vec3 turned=point;
      #if defined(PULSAR) || defined(MAGNETAR) || defined(THERMAL)
      turned=sweep(point);
      #endif
      vec4 p=modelViewMatrix*vec4(turned,1.);
      viewRay=p.xyz;
      axis=normalMatrix*turned;
      gl_Position=projectionMatrix*p;
    }`;
  const core=new T.ShaderMaterial({uniforms,defines,vertexShader,
    fragmentShader:weather+`
      varying vec3 point,viewRay,axis;
      uniform float clock;
      void main(){
        vec3 p=normalize(point);
        float mu=max(0.,-dot(normalize(viewRay),normalize(axis)));
        // Smooth filaments in the spinning frame, with much subtler
        // structure on a white dwarf than at the poles of a pulsar.
        vec3 q=p*3.4+.21*sin(.14*clock+p.zxy*5.);
        float cell=field(q);
        float silk=field(q*3.+1.95*cell+.16*cos(p.yzx*10.-.27*clock));
        float thread=field(q*13.+1.26*silk);
        float rim=1.-smoothstep(.01,.095,abs(silk-.58+.15*(thread-.5)));
        float heat=smoothstep(.22,.86,.52*cell+.36*silk+.12*thread);
        vec3 limb=vec3(.22,.53,1.);
        #ifdef PULSAR
        limb=vec3(.28,.14,.89);
        float pole=smoothstep(.81,.99,abs(p.y));
        vec3 body=mix(vec3(.075,.1,.55),vec3(.23,.76,1.),heat);
        body+=vec3(.14,.45,.55)*rim*(.25+.66*cell)+vec3(.74,.9,1.)*pole;
        #elif defined(MAGNETAR)
        limb=vec3(.36,.04,.53);
        vec3 body=mix(vec3(.21,.025,.24),vec3(.94,.32,.1),heat);
        body+=vec3(1.,.64,.19)*rim*(.25+.72*cell)+vec3(.67,.4,.3)*smoothstep(.8,1.,abs(p.y));
        #elif defined(THERMAL)
        limb=vec3(.13,.24,.39);
        vec3 body=mix(vec3(.27,.51,.66),vec3(.66,.84,.93),heat*.67+.15);
        float hot=max(0.,dot(p,normalize(vec3(.55,.84,.2))));
        body+=vec3(.68,.36,.18)*pow(hot,7.);
        #elif defined(COOL)
        limb=vec3(.94,.53,.26);
        vec3 body=mix(vec3(.88,.56,.32),vec3(1.,.95,.76),.16+.84*heat);
        body+=vec3(.18,.14,.12)*rim;
        #else
        vec3 body=mix(vec3(.54,.74,1.),vec3(1.,.99,.94),.14+.86*heat);
        body+=vec3(.12,.16,.23)*rim;
        #endif
        vec3 col=mix(limb,body,smoothstep(0.,.74,mu));
        #ifdef COOL
        col=mix(vec3(1.,.87,.65),col,smoothstep(.0,.17,mu));
        #else
        col=mix(vec3(.72,1.,1.),col,smoothstep(.0,.17,mu));
        #endif
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`});
  group.add(new T.Mesh(new T.SphereGeometry(1,72,48),core));
  const halo=new T.ShaderMaterial({...glow,uniforms,defines,vertexShader,side:T.BackSide,
    fragmentShader:`
      varying vec3 point,viewRay,axis;
      uniform float clock;
      void main(){
        vec3 ray=normalize(viewRay),normal=normalize(axis);
        vec3 radial=normal-ray*dot(normal,ray);
        float gap=max(0.,1.8*length(radial)-1.);
        float a=atan(radial.y,radial.x+1.e-6);
        float rays=pow(.5+.5*cos(12.*a+.16*clock+sin(5.*a)),6.);
        float falloff=.63*exp(-10.*gap)+(.18+.11*rays)*exp(-3.6*gap);
        vec3 ice=mix(vec3(.32,.38,1.),vec3(.61,.94,1.),exp(-7.*gap));
        #ifdef COOL
        ice=vec3(1.,.72,.42);
        #endif
        gl_FragColor=vec4(ice,falloff*(1.-smoothstep(.42,.78,gap)));
      }`});
  group.add(new T.Mesh(new T.SphereGeometry(1.8,64,36),halo));
  if(pulsar||magnetar)group.add(magneticField(uniforms,pulsar));
  return group;
}

export function remnant(body){
  if(isNeutronStar(body)||body.type==='whiteDwarf')return compactStar(body);
  const group=new T.Group(),hole=body.type==='hole';
  const core=new T.Mesh(new T.SphereGeometry(1,72,48),new T.MeshBasicMaterial({color:hole?0x02010b:0xeeffff}));
  group.add(core);
  const study=group.userData.study={value:0};
  if(hole&&!body.binaryPeriod){
    // An illustrative accretion flow. No assumed spin or ray-traced metric.
    const disc=new T.Mesh(new T.RingGeometry(1.38,4.6,160,8),new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{study,time:{value:0}},
      vertexShader:`varying vec2 p;varying vec3 eye,center;
        void main(){
          p=position.xy;
          vec4 v=modelViewMatrix*vec4(position,1.);
          eye=v.xyz;
          center=modelViewMatrix[3].xyz/length(modelViewMatrix[0].xyz);
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`varying vec2 p;varying vec3 eye,center;uniform float time,study;
        void main(){
          float r=length(p), theta=atan(p.y,p.x);
          float a=theta-time/pow(r,1.5);
          float flow=sin(r*7.+2.*a+.68*sin(a*3.-r*2.));
          float bands=.76+.12*flow+.09*sin(r*31.+3.*a+flow)+.04*sin(90.*r-4.*a);
          vec3 c=mix(vec3(1.,.91,.61),vec3(.92,.24,.16),smoothstep(1.4,3.8,r));
          vec3 ray=normalize(eye);
          if(dot(ray,center)>0.)bands*=smoothstep(1.04,1.42,length(cross(ray,center)));
          float stream=pow(max(0.,cos(3.*a+5.*r+.45*flow)),12.);
          c+=vec3(.32,.28,.18)*stream;
          if(study==3.)c=mix(c,vec3(.4,.88,1.),.72*stream+.18);
          gl_FragColor=vec4(c,bands*(1.-smoothstep(1.5,4.6,r))*(.78+.22*cos(theta)));
        }`
    }));
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      disc.onBeforeRender=()=>{disc.material.uniforms.time.value=performance.now()*.0007;};
    disc.rotation.set(1.29,.26,-.32);group.add(disc);
  }
  // Draw the lensed far side on a shell. Ray distance in model radii
  // keeps the ring concentric even when the viewer flies inside the shell.
  if(hole){
    const halo=new T.Mesh(new T.SphereGeometry(2.25,80,48),new T.ShaderMaterial({
      side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{study,quiet:{value:!!body.binaryPeriod}},
      vertexShader:`varying vec3 eye,center;
        void main(){
          vec4 v=modelViewMatrix*vec4(position,1.);
          float scaleR=length(modelViewMatrix[0].xyz);
          eye=v.xyz;
          center=modelViewMatrix[3].xyz/scaleR;
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`varying vec3 eye,center;
        uniform float study;
        uniform bool quiet;
        void main(){
          vec3 ray=normalize(eye);
          if(dot(ray,center)<=0.)discard;
          float r=length(cross(ray,center));
          float w=max(.009,.7*fwidth(r));
          float edge=exp(-abs(r-1.018)/w);
          float ring=exp(-abs(r-1.135)/(w+.008));
          float arc=exp(-abs(r-1.26)/.16);
          float folds=.65+.35*cos(89.*r+3.*sin(18.*r));
          vec3 amber=vec3(1.,.49,.16), ice=vec3(.36,.77,1.);
          vec3 c=(quiet?ice*.32:amber)*(.36*arc*folds+.48*ring);
          c+=vec3(1.,.89,.68)*edge;
          if(study==1.)c+=ice*exp(-abs(r-1.018)/.07);
          if(study==2.)c+=ice*(ring+arc*.52);
          gl_FragColor=vec4(c,1.);
        }`
    }));
    group.add(halo);
    group.rotation.z=.37;
    return group;
  }
  const rim=new T.Mesh(new T.SphereGeometry(1.32,64,36),new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{tint:{value:new T.Color(0x80caff)}},
    vertexShader:'varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);d=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying float d;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,pow(d,4.)*5.);}'
  }));
  group.add(rim);
  group.rotation.z=.37;
  return group;
}
