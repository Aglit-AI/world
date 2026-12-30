import * as T from 'three';
import {data,LY,xyz} from './models.js';

// Stellarium modern figures joined by Hipparcos number to HYG 4.1.
// Figures are a convention. IAU boundary labels remain separate.
export function linePaint(){
  return new T.LineBasicMaterial({color:0xb4d6ff,transparent:true,depthWrite:false,opacity:.16});
}
export async function figures(scene,signal,starRow,take){
  const [rows,missing,groups]=await data('figures',signal);
  if(signal.aborted)return;
  const stars=rows.map(starRow),points=stars.slice();
  for(const [hip,ra,dec] of missing){
    // Direction only. A poor parallax cannot provide a travel destination.
    const a=ra*Math.PI/180,b=dec*Math.PI/180;
    points.push({id:'HIP '+hip,direction:xyz(Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b))});
  }
  const indices=[],byName=new Map();
  for(const [name,alias,chains] of groups){
    for(const chain of chains)for(let j=0;j<chain.length;j++){
      const i=chain[j],star=points[i];
      star.figure=name;star.alias=alias;
      byName.set(star.id,star);
      if(j)indices.push(chain[j-1],i);
    }
  }
  // One indexed draw for all 88 figures. Turning is handled entirely by
  // the normal view matrix. Only translation requires a new projection.
  const geometry=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(points.length*3),3);
  geometry.setAttribute('position',pos);geometry.setIndex(indices);
  const material=take?.()||linePaint();
  const lines=new T.LineSegments(geometry,material);
  lines.frustumCulled=false;lines.visible=false;scene.add(lines);
  const last=new T.Vector3(Infinity,0,0),ray=new T.Vector3();
  function update(camera,observer,hidden,frame){
    const weight=1-T.MathUtils.smoothstep(observer.length()/LY,.1,3);
    lines.visible=weight>0&&!hidden;
    if(!lines.visible)return;
    material.opacity=.16*weight;
    lines.position.copy(camera.position);
    if(frame)lines.quaternion.copy(frame);else lines.quaternion.identity();
    if(last.distanceToSquared(observer)<(LY*.0001)**2)return;
    last.copy(observer);
    for(let i=0;i<points.length;i++){
      const star=points[i];
      if(star.direction)ray.copy(star.direction);
      else ray.subVectors(star.center,observer).normalize();
      pos.setXYZ(i,ray.x*1210,ray.y*1210,ray.z*1210);
    }
    pos.needsUpdate=true;
  }
  // Map hit testing and the actual 3-D sky share the exact same rays.
  function draw(ctx,project){
    if(!lines.visible)return;
    const screen=points.map((star,i)=>project(ray.fromBufferAttribute(pos,i).normalize()));
    ctx.strokeStyle='#95c9ff85';ctx.lineWidth=1;ctx.beginPath();
    for(let i=0;i<indices.length;i+=2){
      const a=screen[indices[i]],b=screen[indices[i+1]];
      if(a&&b){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}
    }
    ctx.stroke();
    return screen;
  }
  return {stars,points,byName,update,draw};
}
