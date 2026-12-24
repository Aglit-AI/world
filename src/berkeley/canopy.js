import * as T from 'three';

// Keep repeated vegetation instanced. Change individual tree detail in
// batches only after the camera travels, with overlap at each switching band.
export function canopy(){
  const sets=new Set();
  let px=Infinity,pz=Infinity,py=Infinity;
  const white=new T.Color(0xffffff),color=new T.Color();
  function update(set){
    const {rows,groups,levels,bush}=set;
    let changed=false;
    for(let i=0;i<rows.length;i++){
      const e=rows[i][0].elements,dx=e[12]-px,dz=e[14]-pz,dy=e[13]-py;
      const d=dx*dx+dz*dz+dy*dy*.5;
      const close=(bush?16:32)+(levels[i]===0?6:0),mid=levels[i]===1?110:94;
      // Keep the skyline, but don't draw every shrub and crown across campus.
      const far=(bush?82:215)+(levels[i]<groups.length?12:0);
      const level=d>far*far?groups.length:d<close*close?0:groups.length===2||d<mid*mid?1:2;
      if(level!==levels[i]){changed=true;levels[i]=level}
    }
    if(!changed)return;
    for(const group of groups)for(const {mesh} of group)mesh.count=0;
    for(let i=0;i<rows.length;i++){
      if(levels[i]===groups.length)continue;
      const [matrix,tint]=rows[i];
      for(const {mesh,base,leaves} of groups[levels[i]]){
        mesh.setMatrixAt(mesh.count,matrix);
        color.set(base||tint);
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
      return {mesh,base:paint[part.slot],leaves:part.leaves};
    }));
    const set={rows,groups,bush,levels:new Uint8Array(rows.length).fill(255)};
    sets.add(set);
    groups[0][0].mesh.addEventListener('dispose',()=>sets.delete(set));
    update(set);
  }
  function follow({x,y,z}){
    if((x-px)**2+(z-pz)**2+(y-py)**2<25)return;
    px=x;py=y;pz=z;
    for(const set of sets)update(set);
  }
  return {add,follow};
}
