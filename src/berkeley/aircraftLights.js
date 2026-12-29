import * as T from 'three';

// ADS-B doesn't report switch positions. Estimate position, anti-collision
// and landing lamps from the rendered pose and motion. One unlit batch,
// no shadow maps, light probes, textures or extra requests.
export function aircraftLights(root){
  const geometry=new T.BufferGeometry();
  const attribute=n=>new T.BufferAttribute(new Float32Array(96*6*n),n).setUsage(T.DynamicDrawUsage);
  const positions=attribute(3),colors=attribute(3),sizes=attribute(1);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('tint',colors);
  geometry.setAttribute('diameter',sizes);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      attribute vec3 tint;
      attribute float diameter;
      varying vec3 lamp;
      void main(){
        lamp=tint;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=diameter;
      }`,
    fragmentShader:`
      varying vec3 lamp;
      void main(){
        vec2 uv=gl_PointCoord*2.-1.;
        float r=dot(uv,uv);
        float glow=max(0.,1.-r);
        gl_FragColor=vec4(lamp,glow*glow*.36+max(0.,1.-r*6.));
        #include <colorspace_fragment>
      }`
  });
  const batch=new T.Points(geometry,material);
  batch.name='Aircraft position and estimated flight lights';
  batch.frustumCulled=false;batch.visible=false;
  root.add(batch);
  const v=new T.Vector3();
  let count=0,transform;
  function point(x,y,z,r,g,b,size){
    v.set(x,y,z).applyMatrix4(transform);
    positions.setXYZ(count,v.x,v.y,v.z);
    colors.setXYZ(count,r,g,b);
    sizes.setX(count++,size);
  }
  function add(p,matrix,distance,time,surface,eye){
    if(surface&&p.speed<2)return;
    transform=matrix;
    const e=matrix.elements;
    const facing=(e[12]-eye.x)*e[8]+(e[14]-eye.z)*e[10];
    const toward=facing>.72*Math.hypot(e[12]-eye.x,e[14]-eye.z)*Math.hypot(e[8],e[10]);
    const phase=(time+p.lightDelay)%1120;
    const flash=(!surface||p.speed>30)&&phase<90;
    const size=distance<300?12:distance<1500?8:5;
    const approach=toward&&(surface?p.speed>30:p.height<3050&&p.speed>35);
    if(distance>2200){
      // Merge position lights at distance. The beacon brightens the
      // same point instead of leaving airborne traffic dark between flashes.
      // Shift along the viewing ray by one rendered body length. This
      // clears the jet's own depth buffer, preserving terrain occlusion.
      point(0,0,0,1,1,.93,flash?12:approach?10:distance<12000?8:7);
      v.lerp(eye,Math.min(.1,Math.hypot(e[8],e[9],e[10])/v.distanceTo(eye)));
      positions.setXYZ(count-1,v.x,v.y,v.z);
      return;
    }
    const light=p.size===1;
    const x=light?.627:.483,y=light?.105:.03,z=light?-.077:.137;
    point(-x,y,z,1,flash?1:.012,flash?1:.008,flash?size*1.35:size);
    point(x,y,z,flash?1:.009,1,flash?1:.055,flash?size*1.35:size);
    if(facing<0)point(0,.031,.505,1,1,.94,size*.8);
    if(phase>470&&phase<605)point(0,.07,0,1,.012,.007,size*1.25);
    if(approach){
      point(-.085,-.015,-.17,1,.97,.82,size*1.5);
      point(.085,-.015,-.17,1,.97,.82,size*1.5);
    }
  }
  function clear(){count=0;batch.visible=false}
  function commit(){
    if(!count)return;
    geometry.setDrawRange(0,count);
    positions.needsUpdate=colors.needsUpdate=sizes.needsUpdate=true;
    batch.visible=true;
  }
  return {clear,add,commit,get count(){return count}};
}
