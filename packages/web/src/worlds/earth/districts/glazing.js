// Live glazing uses the ordinary colour and depth passes. One lit, double-sided
// sheet per pane, batched per room. No additional camera, texture or render loop.
import * as T from 'three';
import {miniature} from './miniatures.js';

// Each range addresses indices of one component in the shared draw.
const revision='public-windows-1';
export function sheet(kit,parent,components){
  const pane=kit.mesh(parent),m=pane.material;
  pane.name='Glass';
  pane.userData.glazing={revision,components,glass:true,kind:'tinted',
    visibility:.885,transmission:null,estimated:true,
    evidence:'assets/museums/museum-galleries.md',training:false};
  m.transparent=true;
  m.opacity=.115;
  m.depthWrite=false;
  m.side=T.DoubleSide;
  m.forceSinglePass=true;
  pane.receiveShadow=false;
  return pane;
}

// A wall is often baked into a block shared by many addresses. Restrict
// openings to the occupied site's local coordinates, including the reveal
// through the lining and the exterior. The source geometry is never changed.
export function glazing(group,shape,dimensions=new T.Vector4(),bays=null,planes=null,depths=null){
  const panes=miniature(),frame=miniature();
  group.updateWorldMatrix(true,false);
  const fromWorld=group.matrixWorld.clone().invert();
  const volumes=[],local=new T.Sphere(),components=[];
  let first=0;
  function limit(lo,hi){volumes.push(new T.Box3(new T.Vector3(...lo),new T.Vector3(...hi)))}
  function intersects(bounds){
    local.copy(bounds).applyMatrix4(fromWorld);
    return volumes.some(volume=>volume.intersectsSphere(local));
  }
  function surface(id,columns,rows,point,wrap=true){
    const count=6*columns*rows;
    components.push({id:(group.userData.gallery??group.userData.entrance)+'/'+id,
      first,count,collision:'solid'});
    first+=count;
    panes.surface(columns,rows,point,wrap);
  }
  function apply(material){
    const mask=shape;
    const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'|glazing|'+mask+(bays?'|street-bays':'');
    material.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer);
      shader.uniforms.glazingFromWorld={value:fromWorld};
      shader.uniforms.glazingDims={value:dimensions};
      if(bays)shader.uniforms.glazingBays={value:bays};
      if(planes)shader.uniforms.glazingPlanes={value:planes};
      if(depths)shader.uniforms.glazingDepths={value:depths};
      // The landscape shader replaces project_vertex before this hook.
      // mvPosition includes instance and batch transforms. Undo only the
      // rigid camera transform so even a merged block shares the room frame.
      shader.vertexShader='uniform mat4 glazingFromWorld; varying vec3 glazingPoint;\n'+
        shader.vertexShader.replace('#include <clipping_planes_vertex>',`#include <clipping_planes_vertex>
        vec3 glazingWorld=(mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix);
        glazingPoint=(glazingFromWorld*vec4(glazingWorld,1.0)).xyz;`);
      shader.fragmentShader=(depths?'uniform float glazingDepths[12];\n':'')+(bays?'uniform vec4 glazingBays[12]; uniform float glazingPlanes[12];\n':'')+'uniform vec4 glazingDims; varying vec3 glazingPoint;\n'+
        shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        {
          vec3 p=glazingPoint;
          vec4 dims=glazingDims;
          ${mask}
        }`);
    };
  }
  function install(skin){
    if(skin)apply(skin.material);
    const glass=sheet(panes,group,components);
    const trim=frame.mesh(group);
    trim.name='Window joinery';
    trim.userData.glazing={revision,glass:false,id:(group.userData.gallery??group.userData.entrance)+'/frames'};
    return {glass,trim};
  }
  function pane(id,x,lo,hi,z,width,side=false){
    surface(id,1,1,(u,v)=>[x+(side?0:u-.5)*width,lo+(hi-lo)*v,z+(side?u-.5:0)*width,0xa6d4e3],false);
  }
  return {surface,frame,pane,apply,install,limit,intersects};
}
