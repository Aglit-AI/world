import * as T from 'three';
import {horizon} from './skyline.js';

// One opaque, unshadowed draw per grove beyond the textured leaf cards.
// Keep each tree's original transform and measure its own species' crown.
const distantPaint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
function buildGrove(grove){
  const pos=[],rgb=[],index=[],point=new T.Vector3(),leaf=new T.Color(),wood=new T.Color('#785646');
  for(const set of grove.sets){
    const palm=set.name.endsWith('Palm'),pine=set.name.startsWith('pine_');
    const bounds=new T.Box3();
    for(const part of set.parts)if(part.leaves||palm){
      const geo=part.lods[2];
      if(!geo.boundingBox)geo.computeBoundingBox();
      bounds.union(geo.boundingBox);
    }
    if(bounds.isEmpty())continue;
    const {min,max}=bounds,cx=(min.x+max.x)/2,cz=(min.z+max.z)/2;
    const rx=(max.x-min.x)*.46,rz=(max.z-min.z)*.46;
    const base=palm?max.y*.63:Math.max(.45,min.y),h=max.y-base;
    set.ranges=new Uint32Array(set.rows.length+1);
    for(let i=0;i<set.rows.length;i++){
      const [matrix,tint]=set.rows[i];
      leaf.set(palm?'#689556':tint||'#68964e');
      function vertex(x,y,z,k,col=leaf){
        point.set(x,y,z).applyMatrix4(matrix);
        pos.push(point.x,point.y,point.z);
        rgb.push(col.r*k,col.g*k,col.b*k);
        return pos.length/3-1;
      }
      set.ranges[i]=index.length;
      // A tapered trunk connects the pivot to the crown, including trees
      // whose branches lean away from the base on the high-detail model.
      const foot=vertex(cx*.86,base+h*.39,cz*.86,.86,wood);
      const r=palm?.29:Math.min(.63,rx*.19);
      vertex(r,0,0,.67,wood);vertex(-r*.5,0,.87*r,.7,wood);vertex(-r*.5,0,-.87*r,.76,wood);
      index.push(foot,foot+2,foot+1,foot,foot+3,foot+2,foot,foot+1,foot+3);
      const tip=vertex(cx,max.y,cz,1.08),bottom=vertex(cx,base,cz,.44);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3,u=rx*Math.cos(a),v=rz*Math.sin(a);
        vertex(cx+u,base+h*(palm?.26:pine?.16:.39),cz+v,.63+.036*(j%3));
        const width=pine?.44:palm?.52:.74;
        vertex(cx+u*width,base+h*(palm?.85:.76),cz+v*width,.93);
        const a0=bottom+1+j*2,a1=bottom+1+((j+1)%6)*2;
        index.push(bottom,a0,a1,a0,a0+1,a1+1,a0,a1+1,a1,tip,a1+1,a0+1);
      }
    }
    set.ranges[set.rows.length]=index.length;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(index);
  grove.faces=geometry.index.array.slice();
  if(grove.mesh){
    grove.mesh.geometry.dispose();grove.mesh.geometry=geometry;
  }else{
    grove.mesh=new T.Mesh(geometry,distantPaint);
    grove.parent.add(grove.mesh);
  }
  grove.build=false;
}
function showGrove(grove){
  if(grove.build)buildGrove(grove);
  const geo=grove.mesh.geometry;
  let count=0;
  for(const {levels,ranges} of grove.sets)if(ranges){
    for(let i=0;i<levels.length;i++)if(levels[i]===3){
      geo.index.array.set(grove.faces.subarray(ranges[i],ranges[i+1]),count);
      count+=ranges[i+1]-ranges[i];
    }
  }
  grove.mesh.visible=count>0;
  geo.setDrawRange(0,count);
  if(count)geo.index.needsUpdate=true;
}

// Keep repeated vegetation instanced. Change individual tree detail in
// batches only after the camera travels, with overlap at each switching band.
export function canopy(){
  const sets=new Set(),groves=new WeakMap(),dirty=new Set();
  let px=Infinity,pz=Infinity,py=Infinity;
  const white=new T.Color(0xffffff),color=new T.Color();
  function update(set){
    const {rows,groups,levels,bush}=set;
    let changed=false;
    for(let i=0;i<rows.length;i++){
      const e=rows[i][0].elements,dx=e[12]-px,dz=e[14]-pz,dy=e[13]-py;
      const d=dx*dx+dz*dz+dy*dy*.5;
      const close=(bush?16:32)+(levels[i]===0?6:0),mid=levels[i]===1?110:94;
      // Stagger the hand-off by tree position so a flat grove cannot switch
      // all at once when seen from directly above. Bushes still stop nearby.
      const far=(bush?82:215+((e[12]*13+e[14]*17)&31))+(levels[i]<groups.length?12:0);
      const level=d>far*far?bush||d>(horizon+30)**2?4:3:
        d<close*close?0:bush||d<mid*mid?1:2;
      if(!bush&&(level===3)!==(levels[i]===3))dirty.add(set.grove);
      if(level!==levels[i]){changed=true;levels[i]=level}
    }
    if(!changed)return;
    for(const group of groups)for(const {mesh} of group)mesh.count=0;
    for(let i=0;i<rows.length;i++){
      if(levels[i]>=groups.length)continue;
      const [matrix,tint,bloom]=rows[i];
      for(const {mesh,base,leaves,flowers} of groups[levels[i]]){
        mesh.setMatrixAt(mesh.count,matrix);
        color.set((flowers&&bloom)||base||tint);
        if(leaves)color.lerp(white,.41);
        mesh.setColorAt(mesh.count++,color.multiplyScalar(leaves?1.06:1.24));
      }
    }
    for(const group of groups)for(const {mesh} of group){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
      mesh.boundingSphere=null;
    }
  }
  function add(parent,name,rows,parts,paint){
    const bush=name.startsWith('bush');
    const groups=Array.from({length:bush?2:3},(_,i)=>parts.map(part=>{
      const mesh=new T.InstancedMesh(part.lods[i],part.material,rows.length);
      mesh.receiveShadow=true;mesh.castShadow=i===0||!bush&&i===1;
      parent.add(mesh);
      return {mesh,base:paint[part.slot],leaves:part.leaves,flowers:part.slot==='Flowers'};
    }));
    const set={rows,groups,bush,name,parts,levels:new Uint8Array(rows.length).fill(255)};
    if(!bush){
      if(!groves.has(parent))groves.set(parent,{parent,sets:new Set()});
      const grove=set.grove=groves.get(parent);
      grove.sets.add(set);grove.build=true;
    }
    sets.add(set);
    groups[0][0].mesh.addEventListener('dispose',()=>{
      sets.delete(set);
      if(bush)return;
      const {grove}=set;
      grove.sets.delete(set);grove.build=true;
      if(!grove.sets.size){dirty.delete(grove);groves.delete(parent)}
      else if(grove.mesh)dirty.add(grove);
    });
    update(set);
  }
  function follow({x,y,z}){
    if((x-px)**2+(z-pz)**2+(y-py)**2>=25){
      px=x;py=y;pz=z;
      for(const set of sets)update(set);
    }
    for(const grove of dirty)showGrove(grove);
    dirty.clear();
  }
  return {add,follow};
}
