import * as T from 'three';
import {weather} from '../objects/planet.js';
import {stellarProfile,stellarPaint} from './starSurface.js';

// The optical surface on a star and the reference cloud level on a giant
// are navigable in a vehicle. Neither has a rocky floor to walk on.
const skies={
  Jupiter:[0x9d5843,0xffe1b8], Saturn:[0xba8044,0xffe7a3],
  Uranus:[0x50adba,0xaef3ec], Neptune:[0x244da5,0x81b6ff]
};
export const photosphere=b=>!!(b&&(b.id==='Sun'||b.star&&!b.type&&b.radius>0));
export const envelope=b=>photosphere(b)||!!(b?.band||skies[b?.id]);

// At stellar scale, even one triangle of a globe can bridge hundreds of
// kilometres. Cast against the same sphere in a local tangent frame. The
// stable quadratic root keeps the limb continuous down to the last metre.
export function cloudDeck(body){
  const r=body.radius,band=body.band||skies[body.id],star=!band;
  const profile=star?stellarProfile(body).uniforms:null;
  const uniforms={
    high:star?profile.emberPeak:{value:new T.Color(band[1])},
    low:star?profile.emberBase:{value:new T.Color(band[0])},
    star:{value:star?1:0},view:{value:new T.Matrix3()},
    lens:{value:new T.Vector2()},offset:{value:new T.Vector2()},close:{value:new T.Vector2()},
    above:{value:0},radius:{value:r},opacity:{value:0},time:{value:0}
  };
  const phases=star?Array.from({length:14},()=>new T.Vector2()):null;
  const chase=new T.Vector3();
  if(star)Object.assign(uniforms,profile,{time:profile.stellarTime,phases:{value:phases},eye:{value:new T.Vector2()},
    heightKm:{value:0},power:{value:0},basis:{value:new T.Matrix3()}});
  const mat=new T.ShaderMaterial({uniforms,defines:star?{PHOTOSPHERE:1}:{},transparent:true,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 p;
      uniform vec3 high,low;
      uniform mat3 view;
      uniform vec2 lens,offset,close;
      uniform float above,radius,opacity,time,star;
      float hash(vec2 v){
        #ifdef PHOTOSPHERE
        v=mod(v,256.);
        #endif
        vec3 a=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float noise(vec2 q){
        vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
      }
      #ifdef PHOTOSPHERE
      ${star?weather+stellarPaint:''}
      uniform mat3 basis;
      uniform vec2 phases[14],eye;
      uniform float heightKm,power;

      // Curled lanes of hot gas. Integer transforms keep the noise tile
      // seamless as the floating origin crosses its edge.
      float convection(vec2 uv,float t){
        vec2 drift=vec2(.24*t,-.13*t);
        float broad=noise(uv+drift);
        vec2 q=mat2(2.,1.,-1.,2.)*uv;
        float roll=noise(q-vec2(.15*t,broad));
        q+=1.25*vec2(broad,roll);
        float ridge=noise(q+drift);
        float filament=noise(mat2(3.,-2.,2.,3.)*q-drift);
        float heat=.20*broad+.23*roll+.38*ridge+.19*filament;
        float lane=smoothstep(.0,.12,abs(heat-.43));
        return .52*heat+.32*lane+.16*filament;
      }

      vec3 plasma(vec2 ground,float depth,vec3 point){
        // From orbit to the granulation scale, keep the features in the
        // same rotating frame. As they grow past the screen, introduce
        // smaller structures with a separate, metre-accurate origin.
        float reveal=1.-smoothstep(.022,.18,depth/radius);
        float heat=.5;
        if(reveal>0.){
          // Fixed cells about 1,000 km across on the Sun. Limb rays
          // resolve less fine detail than rays beneath the pilot.
          float size=min(radius*.001,2400.);
          float granule=field(point*size+.065*sin(.35*time+point.y*size*.12));
          float seam=1.-smoothstep(.012,.105,abs(granule-.45));
          heat=.29+.56*granule-.26*seam;
          // A supergiant exceeds the limit of the globe noise by
          // orders of magnitude. Bridge the gap with the same local
          // convection bands, whose origin stays in double precision.
          float local=1.-smoothstep(650.,9200.,depth/max(1.,radius/2400000.));
          if(local>0.){
            float distant=smoothstep(0.,15.,log2(1.+depth));
            float level=clamp((log2(max(.001,depth)*62.5)-1.65*distant)/3.,0.,12.999);
            int band=int(floor(level));
            vec2 uv=ground*(500.*exp2(-3.*float(band)));
            float fine=convection(phases[band]+uv,time*.34);
            float wide=convection(phases[band+1]+uv*.125,time*.34);
            heat=mix(heat,mix(fine,wide,smoothstep(0.,1.,fract(level))),.91*local);
          }
        }
        float glow=smoothstep(.22,.84,heat);
        vec3 gas=mix(low,high,glow)+high*.31*smoothstep(.62,.76,heat);
        vec3 color=radiance(point,low,high,gas,.82*reveal);
        // Luminous upwelling around the hull provides a contact cue. This
        // fades by height and remains attached to the craft as it skims.
        float nearHull=1.-smoothstep(.0,.065,heightKm);
        float reach=length(ground)*1000.;
        float eddy=reach*(1.+.44*(heat-.5));
        float lift=1.-smoothstep(3.,22.+10.*power,eddy);
        float ripple=sin(eddy*.55-3.6*time+heat*7.);
        color+=nearHull*lift*(.32+.36*power)*(.7+.3*ripple)*(high+vec3(.35));
        // A thin veil of rising strands has its own parallax above the
        // bright layer. Only resolve it on the last few hundred metres.
        if(heightKm<.45){
          float altitude=above*radius;
          float layer=clamp(.008/max(.001,altitude),0.,1.);
          vec2 uvGas=phases[1]+mix(ground,eye,layer)*62.5;
          float swirl=noise(uvGas+vec2(time*.12,0.));
          float wisp=noise(uvGas*2.+vec2(swirl-time*.19,swirl));
          float strand=1.-smoothstep(.012,.12,abs(wisp-.54));
          float veil=(1.-smoothstep(.07,.45,depth))*smoothstep(.008,.016,altitude);
          color+=veil*strand*swirl*(.18+.18*nearHull)*(high+.35);
        }
        return color;
      }
      #endif
      void main(){
        vec3 ray=normalize(view*vec3(p*lens,-1.));
        float b=-(1.+above)*ray.y,k=above*(2.+above);
        float edge=b-sqrt(k);
        float aa=max(.0002,fwidth(edge));
        float mask=smoothstep(-aa,aa,edge);
        float air=exp(-max(-edge,0.)*mix(10.,15.,star));
        #ifndef PHOTOSPHERE
        if(edge<-.65)discard;
        #endif
        float distance=k/max(.00000000001,b+sqrt(max(b*b-k,0.)));
        #ifdef PHOTOSPHERE
        float path=min(distance,1.)*radius;
        vec2 ground=eye+ray.xz*path;
        vec3 point=basis*vec3(ground.x/radius,1.+above+ray.y*min(distance,1.),ground.y/radius);
        vec3 color=edge < -aa?high:plasma(ground,path,point);
        #else
        vec2 site=offset+ray.xz*min(distance,1.)*radius;
        // Nested scales of convection. Filter out features smaller than
        // a pixel instead of vibrating between unrelated noise samples.
        vec2 xy=site*vec2(.00042,.0019);
        float t=time*.055;
        float rolls=noise(xy*.27+vec2(t,0.));
        xy+=.65*vec2(rolls,noise(.46*xy-t));
        float heat=0.,sum=0.,a=1.;
        for(int i=0;i<5;i++){
          float w=a*(1.-smoothstep(.18,1.8,length(fwidth(xy))));
          heat+=w*noise(xy+vec2(t,-.31*t));sum+=w;
          xy=mat2(2.2,1.4,-1.4,2.2)*xy;
          a*=.72;
        }
        heat=(heat+.025)/(sum+.05);
        float level=.36*rolls+.64*heat;
        // Finer wisps and granules become visible below 200 km. Keep
        // their local coordinates small enough for phone fragment precision.
        float km=above*radius;
        if(km<200.){
          vec2 q=close+ray.xz*min(distance,1.)*radius;
          q.x+=.24*noise(q*.25+vec2(0.,t));
          float cell=noise(q*.41+vec2(.26*t,0.));
          float fine=noise(fract(q*.00625)*640.+vec2(t,0.));
          float detail=mix(cell,fine,.42*(1.-smoothstep(1.,35.,km)));
          level=mix(level,.13+.68*detail,.86*(1.-smoothstep(10.,200.,km)));
        }
        vec3 color=mix(low,high,smoothstep(.17,.80,level));
        #endif
        float depth=exp(-max(0.,edge)*6.);
        vec3 haze=mix(high,vec3(1.,.94,.78),.35);
        color=mix(color,haze,.54*depth);
        #ifdef PHOTOSPHERE
        // The distant stars wash out as the luminous atmosphere surrounds us.
        float veil=1.-smoothstep(0.,9.,log(1.+heightKm));
        air=mix(air,exp(-max(-edge,0.)*2.8),veil);
        color=mix(color,haze,veil*.40*exp(-edge*4.));
        #endif
        vec3 sky=mix(low*.26,haze,air*air);
        #ifdef PHOTOSPHERE
        // A fringe of fine jets marks the horizon even between large
        // active regions. Use the local azimuth, independent of screen UV.
        if(edge<0.&&edge>-.48){
          vec3 azimuth=basis*normalize(vec3(ray.x,0.,ray.z));
          float h=-edge,t=stellarTime*activity.z*.46+activity.y;
          float lane=dot(azimuth,vec3(42.,-16.,29.))*activity.x;
          // Hot pockets climb with the stream. Bend neighbouring
          // strands together so they open out above each bright patch.
          float drift=sin(lane*.32+.7*t-13.*h)+.46*sin(lane*.9+t-24.*h);
          lane+=4.2*h*drift;
          float bend=noise(vec2(lane*.45,h*4.-t*.38));
          float jet=noise(vec2(3.7*lane+3.*bend,h*8.-t));
          float thread=noise(vec2(lane*10.+5.*bend,h*15.-t*2.));
          float hot=smoothstep(.25,.88,jet*.53+bend*.24+thread*.23);
          float rim=exp(-h/(.021+.127*hot*hot))*(1.-smoothstep(.22,.47,h));
          float knot=smoothstep(.71,.93,thread)*smoothstep(.54,.84,jet);
          sky=mix(sky,embers,.5*rim)+filament*rim*(.48+hot+1.8*knot);
          air=max(air,rim*(.55+.45*hot));
        }
        #endif
        vec3 c=mix(sky,color,mask);
        gl_FragColor=vec4(c,opacity*max(mask,air));
        #include <colorspace_fragment>
      }`});
  const scene=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);
  quad.frustumCulled=false;scene.add(quad);
  const rotation=new T.Matrix4(),q=new T.Quaternion();
  let prevLat,prevLon;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    draw(renderer,camera,local,h,lat,lon,dt,pose,riding){
      if(h>r*.22)return;
      const u=uniforms;
      const f=Math.tan(camera.fov*Math.PI/360);
      u.lens.value.set(f*camera.aspect,f);
      u.view.value.setFromMatrix4(rotation.makeRotationFromQuaternion(q.copy(local).multiply(camera.quaternion)));
      const origin=u.offset.value,rad=Math.PI/180;
      let eyeHeight=.012;
      if(star){
        // Inverse of the body-local horizon frame. Columns are east, up
        // and south, with longitude zero at +X and east towards -Z.
        const sx=Math.sin(lon*rad),cx=Math.cos(lon*rad),sy=Math.sin(lat*rad),cy=Math.cos(lat*rad);
        u.basis.value.set(-sx,cy*cx,sy*cx,0,sy,-cy,-cx,-cy*sx,-sy*sx);
        // Integrate actual east/south displacement in the rotating frame.
        // Multiplying the entire longitude by cos(latitude) every frame
        // made a northbound flight slide sideways near the poles.
        if(prevLon===undefined)origin.set(r*lon*rad*Math.cos(lat*rad),-r*lat*rad);
        else{
          const east=((lon-prevLon+540)%360-180)*rad;
          origin.x+=r*east*Math.cos((lat+prevLat)*.5*rad);
          origin.y+=r*(prevLat-lat)*rad;
        }
        prevLat=lat;prevLon=lon;
        // Reduce double-precision offsets before uploading to phone GPUs.
        let scale=500;
        for(const phase of phases){
          phase.set((origin.x*scale)%256,(origin.y*scale)%256);
          scale*=.125;
        }
        // Match the actual chase rig instead of drawing the plasma from
        // a fixed height directly under the pilot's point of view.
        chase.copy(riding?pose.saddle:pose.position)
          .multiplyScalar(-.001*Math.tan(Math.PI/8)/f).applyQuaternion(q);
        u.eye.value.set(chase.x,chase.z);
        const cameraY=chase.y;
        // Height is measured from the hull, even when flying sideways.
        const tilt=chase.set(0,1,0).applyQuaternion(pose.rotation).applyQuaternion(q).y;
        const hull=riding?.0012:.00335+.008*Math.abs(tilt);
        eyeHeight=Math.max(.001-h,cameraY+hull);
        u.heightKm.value=Math.max(0,h);
        u.power.value=pose.power;
      }else{
        origin.set(r*lon*rad*Math.cos(lat*rad),-r*lat*rad);
        u.close.value.set(origin.x%160,origin.y%160);
      }
      u.above.value=(Math.max(0,h)+eyeHeight)/r;
      u.opacity.value=1-T.MathUtils.smoothstep(h/r,.055,.22);
      if(!reduced&&!star)u.time.value+=dt;
      const clear=renderer.autoClear;
      renderer.autoClear=false;
      try{renderer.render(scene,camera);}finally{renderer.autoClear=clear;}
    },
    dispose(){quad.geometry.dispose();mat.dispose();}
  };
}
