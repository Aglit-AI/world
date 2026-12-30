// Manual Dev console import only. Read the most recent World draw list.
// CPU positions are evidence of geometry, not proof of visible flicker.
import {Box3,Matrix4,Sphere,Vector3} from 'three';
import {G} from '../../core.js';

const axes=['x','y','z'];
function clip(points,distance){
  const out=[];
  if(!points.length)return out;
  let a=points.at(-1),da=distance(a);
  for(const b of points){
    const db=distance(b);
    if((da<0)!==(db<0))out.push(a.clone().lerp(b,da/(da-db)));
    if(db>=0)out.push(b);
    a=b;da=db;
  }
  return out;
}

// Clip A to the prism of B. A segment or shared vertex has zero area.
function overlap(a,b,tolerance){
  const facing=a.normal.dot(b.normal);
  if(Math.abs(facing)<.999999)return;
  const v=new Vector3(),edge=new Vector3();
  let polygon=a.patch;
  for(let i=0;i<3;i++){
    const start=b.points[i];
    edge.subVectors(b.points[(i+1)%3],start).cross(b.normal);
    polygon=clip(polygon,p=>-edge.dot(v.subVectors(p,start)));
    if(polygon.length<3)return;
  }
  let area=0,gap=0;
  const center=new Vector3();
  for(let i=0;i<polygon.length;i++){
    const p=polygon[i];
    gap=Math.max(gap,Math.abs(b.normal.dot(v.subVectors(p,b.points[0]))));
    if(gap>tolerance)return;
    center.add(p);
    if(i>=2)area+=v.subVectors(polygon[i-1],polygon[0]).cross(edge.subVectors(p,polygon[0])).length()/2;
  }
  if(area<.00001)return;
  return {area,gap,center:center.divideScalar(polygon.length),opposed:facing<0};
}

function owner(o,instance,triangle){
  const parts=o.userData.components??o.userData.glazing?.components;
  const id=o.userData.ids?.[instance]??(Array.isArray(parts)&&parts.find(
    c=>c?.first<=triangle*3&&triangle*3<c.first+c.count)?.id);
  let node=o;
  while(!node.name&&node.parent)node=node.parent;
  return (id||node.name||o.type)+' #'+o.id+(instance==null?'':' i'+instance)+' t'+triangle;
}

export function surfaceOverlap({ahead=2,radius=1,mm=.5,center}={}){
  if(!document.getElementById('dev-version'))throw Error('Use the World Dev game page.');
  const {scene,camera,renderer}=G.three;
  const list=scene&&renderer?.renderLists?.get(scene,0);
  if(!camera||!list?.opaque?.length)throw Error('Wait for a rendered World frame in this page revision.');
  const focus=center?new Vector3(...center):new Vector3(0,0,-ahead).applyMatrix4(camera.matrixWorld);
  if(![...focus.toArray(),radius,mm].every(Number.isFinite)||radius<=0||radius>5||mm<0||mm>5)
    throw Error('Supply a finite world center, radius (0,5] m and tolerance [0,5] mm.');
  const start=performance.now(),tol=mm/1000;
  const region=new Box3(focus.clone().addScalar(-radius),focus.clone().addScalar(radius));
  const faces=[],hits=[],bounds=new Box3(),sphere=new Sphere();
  const local=new Matrix4(),world=new Matrix4();
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),v=new Vector3();
  const stats={center:focus.toArray(),radius,mm,instances:0,triangles:0,skippedDraws:0,comparisons:0,partial:[]};
  // Limit synchronous console work on dense scenes and slower devices.
  const expired=()=>performance.now()-start>150;
  draws:for(const pass of [list.opaque,list.transmissive,list.transparent]){
    for(const {object:o,geometry:g,material:m,group} of pass){
      if(!o.isMesh||!m.colorWrite||!m.depthTest||m.wireframe)continue;
      const pos=g.attributes.position,index=g.index;
      if(!pos||pos.isGLBufferAttribute||o.isSkinnedMesh||o.isBatchedMesh||g.morphAttributes.position||
         (g.isInstancedBufferGeometry&&!o.isInstancedMesh)){stats.skippedDraws++;continue}
      const range=g.drawRange;
      const first=Math.max(range.start,group?.start??0);
      const end=Math.min(index?.count??pos.count,range.start+range.count,group?group.start+group.count:Infinity);
      const read=(p,i)=>p.fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(world);
      for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
        if(++stats.instances>150000){stats.partial.push('instance cap');break draws}
        if(!(stats.instances%2048)&&expired()){stats.partial.push('time cap');break draws}
        if(o.isInstancedMesh){
          o.getMatrixAt(j,local);
          world.multiplyMatrices(o.matrixWorld,local);
        }else world.copy(o.matrixWorld);
        if(g.boundingSphere&&!region.intersectsSphere(sphere.copy(g.boundingSphere).applyMatrix4(world)))continue;
        for(let k=first;k+2<end;k+=3){
          if(++stats.triangles>1200000||faces.length>=3000){stats.partial.push('geometry cap');break draws}
          if(!(stats.triangles%8192)&&expired()){stats.partial.push('time cap');break draws}
          read(a,k);read(b,k+1);read(c,k+2);
          bounds.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c);
          if(!bounds.intersectsBox(region))continue;
          const normal=new Vector3().subVectors(b,a).cross(v.subVectors(c,a));
          if(normal.lengthSq()<1e-16)continue;
          const points=[a.clone(),b.clone(),c.clone()];
          let patch=points;
          for(const axis of axes){
            if(bounds.min[axis]<region.min[axis])patch=clip(patch,p=>p[axis]-region.min[axis]);
            if(bounds.max[axis]>region.max[axis])patch=clip(patch,p=>region.max[axis]-p[axis]);
          }
          if(patch.length<3)continue;
          faces.push({points,patch,normal:normal.normalize(),box:new Box3().setFromPoints(patch),
            o,instance:o.isInstancedMesh?j:null,triangle:Math.floor(k/3),material:m.id});
        }
      }
    }
  }
  faces.sort((a,b)=>a.box.min.x-b.box.min.x);
  // Reserve a separate short comparison window even after a collection cap.
  const deadline=performance.now()+75;
  pairs:for(let i=0;i<faces.length;i++){
    if(!(i%16)&&performance.now()>deadline){stats.partial.push('comparison time cap');break}
    const a=faces[i];
    bounds.copy(a.box).expandByScalar(tol);
    for(let j=i+1;j<faces.length;j++){
      const b=faces[j];
      if(b.box.min.x>bounds.max.x)break;
      if(!bounds.intersectsBox(b.box))continue;
      if(++stats.comparisons>100000||hits.length>=500){stats.partial.push('pair cap');break pairs}
      const hit=overlap(a,b,tol);
      if(!hit)continue;
      hits.push({first:owner(a.o,a.instance,a.triangle),second:owner(b.o,b.instance,b.triangle),
        materials:[a.material,b.material].join('/'),opposed:hit.opposed,
        cm2:+(hit.area*1e4).toFixed(2),gapMM:+(hit.gap*1000).toFixed(4),
        xyz:hit.center.toArray().map(x=>x.toFixed(4)).join(', ')});
    }
  }
  hits.sort((a,b)=>a.opposed-b.opposed||b.cm2-a.cm2);
  stats.faces=faces.length;stats.candidates=hits.length;stats.elapsedMS=Math.round(performance.now()-start);
  console.info('Surface overlap candidates',stats);
  console.table(hits.slice(0,30));
  return {stats,hits};
}
