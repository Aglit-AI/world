import * as T from 'three';
import {box,createStore} from '../climb/solids.js';
import {wallDetail} from './wallDetail.js';
import {miniature} from './miniatures.js';

// The surveyed west walk links the lower crosswalk to the tower loop.
// Fit three flights to that grade. Keep the survey underneath the steps
// unchanged so its coarse triangles and path paint cannot cut across them.
export function campanileSteps(city,ground,offset,garden){
  const x=-22.4,z=6.3,dx=11,dz=-3.4,len=Math.hypot(dx,dz);
  const c=dx/len,s=-dz/len,yaw=Math.atan2(s,c),half=2.64;
  const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v;
  // Broaden just the landscape's footpath mask under the steps. The
  // original survey line still guides the map and pedestrians.
  garden.paths=[...garden.paths,[4.9,[[x,z],[x+dx,z+dz]]]];
  const store=offset&&(city.userData.climb??=createStore());
  const stone=miniature(),verts=[],uv=[],colors=[],index=[],steps=[];
  // One ribbon of running-bond brick. Use the same mipmapped brick grain
  // as the surrounding buildings, wrapped around each rounded tread lip.
  function face(u,y,end,top,tint){
    const i=verts.length/3,colour=new T.Color(tint);
    for(const [a,h,v] of [[u,y,-half],[u,y,half],[end,top,half],[end,top,-half]]){
      verts.push(X(a,v),h,Z(a,v));uv.push(v/1.92,(a+h)/1.92);
      colors.push(colour.r,colour.g,colour.b);
    }
    index.push(i,i+1,i+2,i,i+2,i+3);
  }
  const run=(len-.65)/3;
  const high=u=>Math.max(ground(X(u,-half),Z(u,-half)),ground(X(u,half),Z(u,half)),ground(X(u,0),Z(u,0)))+.065;
  let prev=high(.65);
  for(let i=0;i<3;i++){
    const start=.65+i*run,end=start+run,landing=high(end),rise=(landing-prev)/4;
    for(let j=0;j<4;j++){
      const u=start+j*.62,b=j===3?end:u+.62,h=prev+rise;
      steps.push({u,lo:prev,h});
      face(u,steps.length===1?prev-.26:prev,u,h-.027,'#a5503b');
      face(u,h-.027,u+.022,h,'#f2a476');
      face(u+.022,h,u+.105,h,'#d47850');
      face(u+.105,h,b,h,(i+j)%2?'#c26849':'#bc6145');
      // The low granite cheeks follow the same landings and leave the
      // center clear. Capstones close the exposed sides above the lawn.
      for(const side of [-1,1]){
        const v=side*(half+.135),a=(u+b)/2,w=b-u;
        const px=X(a,v),pz=Z(a,v);
        stone.box('#a09286',px,h-.32,pz,w,.94,.28,0,yaw);
        stone.box('#ded4bf',px,h+.188,pz,w-.008,.093,.34,0,yaw);
        if(store)store.add(box(offset.x+px,offset.z+pz,w/2,.17,yaw,-Infinity,offset.y+h+.235));
      }
      prev=h;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({map:wallDetail(),vertexColors:true});
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= 1. + (texture2D(map,vMapUv).g - .5) * 2.23;');
  };
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Campanile west steps';mesh.receiveShadow=true;
  city.add(mesh);stone.mesh(city);
  // Player, camera and walkers share this contact surface. Ease the rise
  // over a shoe length so even tiny uphill steps stay below the slide limit.
  return (px,pz)=>{
    const y=ground(px,pz);
    if(px<x-1||px>x+len+1||pz<z+dz-3||pz>z+3)return y;
    const u=(px-x)*c-(pz-z)*s,v=(px-x)*s+(pz-z)*c;
    if(Math.abs(v)>half+.27||u<0||u>len+.4)return y;
    let top=prev;
    for(const step of steps){
      if(u>step.u+.15)continue;
      top=T.MathUtils.lerp(step.lo,step.h,T.MathUtils.smoothstep(u,step.u-.15,step.u+.15));
      break;
    }
    const weight=T.MathUtils.smoothstep(u,0,.55)*(1-T.MathUtils.smoothstep(u,len,len+.4));
    return y+Math.max(0,top-y)*weight;
  };
}
