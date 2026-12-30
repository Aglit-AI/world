import * as T from 'three';
import {TIMES} from '../../../characters/look/palette.js';
import {referenceStar} from '../astronomy/stellarCatalog.js';

// A soft painted band around the IAU galactic plane. Only catalog points
// represent individual stars. The background has no observer translation.
export function firmament(){
  const sky=new T.Mesh(new T.SphereGeometry(1900,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{localBand:{value:1},night:{value:new T.Color(TIMES.night.zenith)},mist:{value:new T.Color(TIMES.night.haze)}},
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir; uniform vec3 night, mist; uniform float localBand;
      float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
      void main(){
        vec3 v=normalize(dir);
        float lat=dot(v,vec3(-.867666,.455984,.198076));
        vec2 uv=vec2(v.x+v.z,v.y-v.x*.3)*4.;
        float f=noise(uv)*.54+noise(uv*2.6)*.24+noise(uv*6.)*.14+noise(uv*15.)*.08;
        float d=abs(lat+.19*(f-.5));
        float band=exp(-d*5.)*(.25+f*f);
        vec3 hue=mix(mist,vec3(.28,.132,.31),smoothstep(.35,.8,f));
        vec3 color=night*(.32+.4*f)+localBand*band*hue*.56+vec3(.009,.025,.046)*max(0.,-v.y);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.renderOrder=-100;
  return sky;
}

export function starPaint(coverage){
  return new T.ShaderMaterial({
    uniforms:{amount:{value:0},coverage:{value:coverage}},
    transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,
    vertexShader:`varying vec3 tint;varying float spread;uniform float amount;
      ${coverage?'attribute float sector;uniform float coverage[48];':''}
      void main(){
        float weight=amount${coverage?'*(1.-coverage[int(sector)])':''};
        tint=color*weight*weight;float b=max(max(color.r,color.g),color.b);
        // Only bright stars need extra pixels. Preserve the original
        // core width across the streamed catalog's brightness fade.
        spread=1.+3.3*smoothstep(.32,1.,b*weight);
        gl_PointSize=(1.+4.5*sqrt(b))*spread;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 tint;varying float spread;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);
        float core=r*spread*spread;
        float glow=exp(-core*3.)+.8*exp(-core*18.);
        glow+=.11*(spread-1.)*exp(-r*4.)*(1.-smoothstep(.6,1.,r));
        gl_FragColor=vec4(sqrt(tint),glow);
      }`
  });
}

// Prefer individual reference radii to a photometric size estimate.
export function radiusOf(body){
  if(body.radius)return body.radius;
  const ref=referenceStar(body.id);
  return ref?695700*ref[0]:null;
}

// Approximate B-V colour temperature (Ballesteros 2012, arXiv:1201.1809).
// Infer emitting area from visual luminosity relative to the Sun, using
// Planck radiance at 550 nm. Extinction and unresolved binaries bias this.
export function stellarSize(star,pc,bv){
  if(star.type)return;
  const ref=referenceStar(star.id);
  if(ref?.[1]){
    star.radius=ref[0]*695700;
    star.temperature=ref[1]-273.15;
    star.temperatureSource=ref[3];
    return;
  }
  const known=radiusOf(star);
  if(known)star.radius=known;
  if(!Number.isFinite(bv)||!Number.isFinite(star.mag)||!(pc>0))return;
  const x=.92*T.MathUtils.clamp(bv,-.38,2.1);
  const kelvin=4600*(1/(x+1.7)+1/(x+.62));
  star.temperature=kelvin-273.15;
  if(known)return;
  const absolute=star.mag-5*Math.log10(pc/10);
  const flux=10**(.4*(4.83-absolute));
  const area=flux*Math.expm1(26160/kelvin)/Math.expm1(26160/5772);
  star.radius=695700*T.MathUtils.clamp(Math.sqrt(area),.005,3000);
  star.estimatedRadius=true;
}

// Local east, up, south in equatorial J2000 coordinates at the landing site.
export function horizon(model,lat,lon){
  const a=lat*Math.PI/180,b=lon*Math.PI/180;
  const up=new T.Vector3(Math.cos(a)*Math.cos(b),Math.sin(a),-Math.cos(a)*Math.sin(b));
  const east=new T.Vector3(-Math.sin(b),0,-Math.cos(b));
  const frame=new T.Matrix4().makeBasis(east,up,east.clone().cross(up));
  return new T.Quaternion().setFromRotationMatrix(frame).premultiply(model.quaternion).invert();
}

// Drape a contact shadow over actual terrain, including sloping lunar sites.
export function footprint(site,unit,dx,dz,width,length,opacity,tint=new T.Vector3(.12,.085,.24)){
  const g=new T.PlaneGeometry(width*unit,length*unit,12,24).rotateX(-Math.PI/2);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)+dx*unit,z=p.getZ(i)+dz*unit;
    p.setXYZ(i,x,site.userData.heightAt(x,z)+.028*unit,z);
  }
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:opacity},tint:{value:tint}},
    vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;uniform float opacity;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,opacity*(1.-smoothstep(.34,1.,dot(q,q))));}'});
  const patch=new T.Mesh(g,material);
  site.add(patch);
  return patch;
}
