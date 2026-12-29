import * as T from 'three';

// One opaque, depth-tested draw for distant pedestrians. The route owns
// position and facing. Accumulated distance drives the stride, including
// stops at crossings. No extra NPCs, animation mixers or collision bodies.
export function distantWalkers(parent) {
  const geometry = new T.IcosahedronGeometry(1, 0);
  const material = new T.MeshLambertMaterial();
  const states = new WeakMap();
  const joint = new T.Object3D(), origin = new T.Matrix4(), world = new T.Matrix4();
  let mesh, count = 0;
  function allocate(capacity) {
    const old = mesh;
    mesh = new T.InstancedMesh(geometry, material, capacity);
    mesh.name = 'Distant pedestrians';
    mesh.frustumCulled = false; // already culled per person
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if (old) {
      mesh.instanceMatrix.array.set(old.instanceMatrix.array);
      mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(capacity*3), 3);
      mesh.instanceColor.array.set(old.instanceColor.array);
      old.removeFromParent();
      old.dispose();
    }
    parent.add(mesh);
  }
  allocate(512);
  function part(x,y,z,w,h,d,color,pitch=0) {
    if (count === mesh.instanceMatrix.count) allocate(count*2);
    joint.position.set(x,y,z);
    joint.rotation.x = pitch;
    joint.scale.set(w,h,d);
    joint.updateMatrix();
    mesh.setMatrixAt(count,world.multiplyMatrices(origin,joint.matrix));
    mesh.setColorAt(count++,color);
  }
  function add(n) {
    const model=n.def.model || {}, clothes=model.outfit || {};
    let s=states.get(n);
    if (!s || s.model!==model) {
      s={model,x:n.x,z:n.z,phase:0,skin:new T.Color(model.skin || 0xc99167),
        top:new T.Color(clothes.top || 0x60739e),legs:new T.Color(clothes.bottom || 0x32374c),
        shoes:new T.Color(clothes.boots || 0x342b32),hair:new T.Color(model.hair?.color || 0x302539)};
      states.set(n,s);
    }
    const step=Math.hypot(n.x-s.x,n.z-s.z);
    s.x=n.x; s.z=n.z;
    if (step<1) s.phase+=step*4.4;
    const swing=step>.0001 && step<1 ? Math.sin(s.phase)*.48 : 0;
    const scale=(model.height || 1.72)/1.72;
    origin.makeRotationY(n.yaw).scale(joint.scale.setScalar(scale)).setPosition(n.x,n.y,n.z);
    part(0,1.12,0,.28,.39,.18,s.top);
    part(0,1.53,0,.153,.19,.16,s.skin);
    part(0,1.61,-.034,.169,.143,.17,s.hair);
    if (model.extras?.includes('backpack')) part(0,1.14,-.16,.22,.28,.118,s.legs);
    for (let side=-1; side<=1; side+=2) {
      const angle=side*swing, dz=Math.sin(angle), dy=Math.cos(angle);
      part(.108*side,.86-.39*dy,.39*dz,.115,.49,.116,s.legs,-angle);
      part(.108*side,.84-.76*dy,.76*dz+.05,.102,.09,.157,s.shoes);
      part(.234*side,1.34-.266*dy,-.266*dz,.086,.346,.093,s.top,angle);
      part(.234*side,1.34-.552*dy,-.552*dz,.075,.09,.075,s.skin);
    }
  }
  return {
    begin(){count=0},
    add,
    finish(){
      mesh.visible=count>0;
      mesh.count=count;
      if (!count) return;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
    },
    dispose(){mesh.removeFromParent();mesh.dispose();geometry.dispose();material.dispose()}
  };
}
