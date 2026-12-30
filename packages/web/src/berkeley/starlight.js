import * as T from 'three';
import {skyAt,sceneTime} from './astronomy.js';

// One batched draw behind cloud sprites. The local catalogue contains
// J2000 right ascension, declination, visual magnitude and B−V colour.
function starField(rows){
  const points=[],appearance=[];
  for(const [ra,dec,m,bv] of rows){
    const a=ra*Math.PI/180,d=dec*Math.PI/180;
    points.push(Math.cos(d)*Math.cos(a),Math.cos(d)*Math.sin(a),Math.sin(d));
    appearance.push(Math.min(1,Math.pow(10,-.159*(m+.5))),Math.max(0,Math.min(1,(bv+.22)/1.85)));
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('appearance',new T.Float32BufferAttribute(appearance,2));
  const uniforms={basis:{value:new T.Matrix3()},amount:{value:0},moon:{value:new T.Vector3()},moonRadius:{value:0},scale:{value:1}};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
    vertexShader:`
      uniform mat3 basis;
      uniform float amount,scale,moonRadius;
      uniform vec3 moon;
      attribute vec2 appearance;
      varying vec3 tint;
      void main(){
        vec3 dir=basis*position;
        float strength=smoothstep(.008,.25,dir.y)*smoothstep(.9*moonRadius,1.1*moonRadius,length(dir-moon));
        tint=amount*strength*mix(vec3(.66,.81,1.),vec3(1.,.67,.42),appearance.y)*appearance.x*1.75;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*dir*10.,1.);
        gl_Position.z=gl_Position.w*.999998;
        gl_PointSize=(2.1+3.8*appearance.x)*scale;
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        vec2 r=gl_PointCoord-.5;
        float q=dot(r,r);
        gl_FragColor=vec4(tint*(exp(-q*28.)+.19*exp(-q*12.)),1.);
      }`
  });
  const field=new T.Points(geo,material);
  field.renderOrder=-1010;field.frustumCulled=false;field.userData.noOutline=true;field.raycast=()=>{};
  return field;
}

export function starlight(root,frame,asset,renderer){
  let field,loading,retry=0,sky,stamp=null,lat0=Infinity,lon0=Infinity;
  return (x,z)=>{
    const now=sceneTime(),second=Math.floor(now/1000);
    const [lat,lon]=frame.coords(x,z);
    if(stamp!==second||Math.abs(lat-lat0)+Math.abs(lon-lon0)>.001){
      stamp=second;lat0=lat;lon0=lon;sky=skyAt(lat,lon,now);
      if(field){
        field.material.uniforms.basis.value.fromArray(sky.rotation);
        field.material.uniforms.moon.value.fromArray(sky.moon);
        field.material.uniforms.moonRadius.value=sky.moonRadius;
        field.material.uniforms.scale.value=Math.min(1.7,Math.max(.85,renderer.domElement.height/860));
      }
    }
    if(sky.night>.01&&!loading&&!field&&Date.now()>=retry){
      loading=true;
      asset('bright-stars.json').then(rows=>{
        field=starField(rows);field.visible=false;root.add(field);stamp=null;
      }).catch(()=>{retry=Date.now()+60000}).finally(()=>{loading=false});
    }
    if(field){
      field.visible=sky.night>.01;
      field.material.uniforms.amount.value=sky.night*(1-.34*sky.phase*Math.max(0,sky.moon[1]))*(sky.clear??1);
    }
    return sky;
  };
}
